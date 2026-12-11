import { spawn } from 'node:child_process';
import { consultDiagnostic, startupDiagnostic } from './diagnostics.mjs';

const MAX_OUTPUT = 8000000;
const STARTUP_LIMIT = 16000;
const GRACE_MS = 5000;
const precise = value => typeof value === 'string' && /^\d{1,24}$/.test(value);

function launchEvidence(buffer, cutoff) {
  for (const line of buffer.trim().split('\n').reverse()) {
    try {
      const item = JSON.parse(line);
      if (!precise(item.throughNs) || BigInt(item.throughNs) < BigInt(cutoff.orderNs)) continue;
      if (typeof item.mcp !== 'boolean' || typeof item.shell !== 'boolean') continue;
      const launches = item.launches;
      if (!Array.isArray(launches) || launches.length > 16 ||
        launches.some(x => !Number.isSafeInteger(x?.pid) || x.pid <= 0 || !precise(x.earliestNs) ||
          !precise(x.observedNs) || BigInt(x.earliestNs) > BigInt(x.observedNs) || BigInt(x.observedNs) > BigInt(item.throughNs))) continue;
      if (new Set(launches.map(x => x.pid)).size !== launches.length) continue;
      const after = launches.filter(x => BigInt(x.earliestNs) > BigInt(cutoff.orderNs)).map(x => x.pid);
      const instances = launches.filter(x => BigInt(x.observedNs) < BigInt(cutoff.orderNs)).map(x => x.pid);
      const boundary = launches.some(x => BigInt(x.earliestNs) <= BigInt(cutoff.orderNs) &&
        BigInt(x.observedNs) >= BigInt(cutoff.orderNs));
      return { mcp: item.mcp, shell: item.shell, instances, after, boundary };
    } catch {}
  }
  return null;
}

export function codexPreparationFailure(timeline) {
  return consultDiagnostic(timeline.finish('preparation-failure', { response: 'absent' }));
}

export function runCodexConsult({ root, argv, prompt, env, timeline, job, cli = false, deadlineMs, observeLaunch = false }) {
  return new Promise(resolve => {
    let child, output = '', startup = '', evidence = '';
    let reason, expiry, code, signal, grace, deadline;
    let launched = false, exited = false, finished = false, answer = false, graceExpired = false;
    const pipes = [
      { name: 'stdout', destination: process.stdout, closed: false, forced: false },
      { name: 'stderr', destination: process.stderr, closed: false, forced: false },
    ];
    const stdio = ['pipe', ...pipes.map(pipe => cli && pipe.destination.isTTY ? 'inherit' : 'pipe')];
    if (observeLaunch) stdio.push('pipe');
    const response = () => answer ? 'observed' : stdio[1] === 'inherit' || pipes[0].forced ? 'unknown' : 'absent';

    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(grace);
      clearTimeout(deadline);
      if (job) job.terminate = undefined;
      reason ??= code === 0 ? 'success' : 'exit-failure';
      const summary = timeline.finish(reason, { code, signal, response: response() }, expiry,
        expiry && evidence.length <= STARTUP_LIMIT ? launchEvidence(evidence, expiry) : null);
      const header = startup.split(/\nuser\n/, 1)[0];
      const version = /^OpenAI Codex v([0-9][\w.-]*)$/m.exec(header)?.[1];
      const model = /^model:[ \t]*([a-zA-Z0-9._:/-]+)$/m.exec(header)?.[1] ?? 'unknown';
      const category = launched && reason === 'exit-failure' && !answer ? startupDiagnostic(code, header, output) : null;
      resolve({
        code, signal, reason, version, model, output: output.slice(0, MAX_OUTPUT),
        tooLarge: output.length > MAX_OUTPUT,
        diagnostic: consultDiagnostic({ ...summary, category, degraded: summary.degraded || pipes.some(pipe => pipe.forced) }),
      });
    }

    function send(signalName) {
      const delivered = !exited && child.kill(signalName);
      timeline.record('signal', { signal: signalName, delivered });
    }

    function forceDrain() {
      for (const pipe of pipes) {
        if (!pipe.source || pipe.closed) continue;
        pipe.forced = true;
        pipe.source.destroy();
      }
      child.stdio[3]?.destroy();
    }

    function terminate(why = 'cancelled', firstSignal = 'SIGTERM') {
      if (reason) return;
      reason = why;
      clearTimeout(deadline);
      send(firstSignal);
      grace = setTimeout(() => {
        graceExpired = true;
        if (exited) forceDrain();
        else send('SIGKILL');
      }, GRACE_MS);
      grace.unref();
    }

    try {
      child = spawn('codex', argv, { cwd: root, stdio, env });
    } catch {
      reason = 'launch-failure';
      finish();
      return;
    }
    if (job) job.terminate = terminate;
    child.once('spawn', () => {
      launched = true;
      timeline.record('spawned', { pid: child.pid });
      if (!Number.isSafeInteger(deadlineMs) || deadlineMs <= 0 || reason) return;
      deadline = setTimeout(() => {
        const cutoff = process.hrtime.bigint();
        expiry = { tick: Number(cutoff / 1000000n), orderNs: String(cutoff), deadlineMs, response: response() };
        timeline.record('deadline', { ...expiry, reason: 'deadline' });
        terminate('deadline');
      }, deadlineMs);
    });
    child.once('error', () => { reason ??= launched ? 'exit-failure' : 'launch-failure'; });
    child.once('exit', (exitCode, exitSignal) => {
      code = exitCode;
      signal = exitSignal;
      exited = true;
      timeline.record('exit', { code, signal });
      if (graceExpired) forceDrain();
    });
    child.once('close', () => queueMicrotask(finish));
    for (const pipe of pipes) {
      pipe.source = child[pipe.name];
      if (!pipe.source) continue;
      pipe.source.once('close', () => {
        pipe.closed = true;
        timeline.record(pipe.name + '-closed', { forced: pipe.forced });
      });
      pipe.source.on('error', () => { pipe.forced = true; });
    }
    if (!cli) child.stdout?.setEncoding('utf8');
    child.stdout?.on('data', chunk => {
      if (!answer && chunk.toString().trim()) {
        answer = true;
        timeline.record('answer', { response: 'observed' });
      }
      if (cli) return;
      output = (output + chunk).slice(0, MAX_OUTPUT + 1);
      if (output.length > MAX_OUTPUT) terminate('output-limit');
    });
    if (!cli) child.stderr?.setEncoding('utf8');
    child.stderr?.on('data', chunk => {
      if (startup.length < STARTUP_LIMIT) startup = (startup + chunk).slice(0, STARTUP_LIMIT);
    });
    if (cli) {
      for (const pipe of pipes) pipe.source?.pipe(pipe.destination, { end: false });
    }
    child.stdio[3]?.setEncoding('utf8');
    child.stdio[3]?.on('data', chunk => {
      if (evidence.length <= STARTUP_LIMIT) evidence += chunk.slice(0, STARTUP_LIMIT + 1);
    });
    child.stdin.on('error', () => {});
    child.stdin.end(prompt);
  });
}
