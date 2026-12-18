import { createInterface } from 'node:readline';
import { spawn, spawnSync } from 'node:child_process';
import { isAbsolute, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { atomicWrite, contained, effectiveSettings, loadSettings, ROLES } from './settings.mjs';
import { consultChain, adversarialChain, checkCarry } from './consult.mjs';
import { launchArgs } from './fkit.mjs';
import { OwnerQuestions, formFields } from './owner-question.mjs';
import { canChooseLanguage, LanguageDialogue, languageTool, normalizeLanguage } from './owner-language.mjs';
import { reviewSettings } from './models.mjs';
import { KIT, leadHandoff, leadShortcuts, ownership, supportsBoardText } from './materialize.mjs';
import { startupDiagnostic } from './diagnostics.mjs';
import { claudeResult } from './claude.mjs';
import { codexPreparationFailure, runCodexConsult } from './consult-runner.mjs';
import { registerTimelineInstance, startConsultTimeline, timelineParent } from './consult-timeline.mjs';

const [root, caller, chainArgument, mode = 'headless', runId, callerChoice, parentArgument, locale = 'en', boardArgument] = process.argv.slice(2);
if (!root || !ROLES.includes(caller)) throw Error('fkit MCP needs project root and caller role');
// MCP transports may filter environment variables; carry caller lineage explicitly.
const chain = JSON.parse(chainArgument ?? process.env.FKIT_CODEX_CHAIN ?? JSON.stringify([caller]));
if (!Array.isArray(chain) || chain.at(-1) !== caller || chain.some(r => !ROLES.includes(r)) || new Set(chain).size !== chain.length) throw Error('Caller does not match valid consult chain');
const jobs = new Map();
const requests = new Map();
let closing = false;
const send = value => { if (!closing) process.stdout.write(`${JSON.stringify(value)}\n`); };
const questions = new OwnerQuestions(send, normalizeLanguage(locale), () => {
  if (/^[a-z0-9-]+$/.test(runId ?? '')) atomicWrite(root, join(root, '.fkit/state', `owner-${runId}`), 'Owner question invoked; an answer is not implied.\n');
});
const languageEnabled = () => canChooseLanguage(caller, JSON.parse(callerChoice ?? 'null')?.runtime, mode, chain);
const language = new LanguageDialogue(root, questions);
const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
const parent = timelineParent(JSON.parse(parentArgument ?? 'null'), runId) ??
  timelineParent({ kind: 'consult', id: runId, unrecorded: true }, runId);
const registration = parent ? registerTimelineInstance(root, parent) : null;
let recordedJobs = 0;

function boardCandidate() {
  if (caller !== 'lead' || mode !== 'interactive' || chain.length !== 1 || parent?.kind !== 'session' ||
      !boardArgument || boardArgument.length > 16384) return;
  try {
    const { version, pin, model } = JSON.parse(boardArgument);
    if (JSON.parse(callerChoice)?.runtime === 'codex' && supportsBoardText(version) &&
        typeof model === 'string' && /^[a-f0-9]{64}$/.test(model) &&
        pin.root === root && isAbsolute(pin.path) && !pin.path.includes('\0') && resolve(pin.path) === root &&
        [pin.dir, pin.tree].every(s => typeof s === 'string' && /^\d+:\d+$/.test(s)))
      return { pin, model, runId };
  } catch { /* Optional launch evidence can be unavailable. */ }
}

const board = boardCandidate();
let linkUsed = false, lookup;

// The parent pipe and deadline must stay responsive even if a project stat blocks synchronously.
function superviseLookup() {
  const [wall, end, program] = process.argv.slice(1);
  const remaining = Math.min(Number(wall) - Date.now(), Number(BigInt(end) - process.hrtime.bigint()) / 1e6);
  if (remaining <= 0) process.exit(1);
  let child;
  const stop = () => {
    process.exitCode = 1;
    child?.kill('SIGKILL');
    process.stdin.destroy();
  };
  const timer = setTimeout(stop, remaining);
  process.stdin.on('end', stop).on('error', stop).resume();
  child = require('node:child_process').spawn(process.execPath,
    ['--max-old-space-size=256', '--input-type=module', '-e', program, wall, end],
    { stdio: [3, 1, 'ignore'] });
  child.on('error', stop).once('close', code => {
    clearTimeout(timer);
    if (code !== 0) process.exitCode = 1;
    process.stdin.destroy();
  });
}

async function readLink() {
  const [wall, end] = process.argv.slice(1);
  const remaining = () => Math.min(Number(wall) - Date.now(), Number(BigInt(end) - process.hrtime.bigint()) / 1e6);
  const ms = remaining();
  if (ms <= 0) return;
  const signal = AbortSignal.timeout(Math.ceil(ms));
  // Synchronous filesystem and decoding work can outlast the budget before abort is delivered.
  const inTime = () => !signal.aborted && remaining() > 0;
  let input = '';
  for await (const chunk of process.stdin) input += chunk;
  const { kit, pin, model, runId } = JSON.parse(input);
  if (!inTime()) return;
  const { pathToFileURL } = await import('node:url');
  const { observe } = await import(pathToFileURL(kit + '/codex/board-session.mjs'));
  const verify = () => observe({ pin, model });
  if (!inTime() || verify() !== true || !inTime()) return;
  const { lookupBoardLink } = await import(pathToFileURL(kit + '/bin/fkit-board.mjs'));
  const url = await lookupBoardLink({ pin, runId, signal, verify, inTime });
  if (inTime()) process.stdout.write(url);
}

function boardLink(id) {
  const wall = Date.now() + 1500, end = process.hrtime.bigint() + 1500000000n;
  const current = () => !closing && Date.now() < wall && process.hrtime.bigint() < end;
  return new Promise(resolve => {
    let guard, result = '', done = false;
    const finish = code => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      guard?.stdin?.destroy();
      guard?.stdio?.[3]?.destroy();
      guard?.stdout?.destroy();
      const port = /^http:\/\/127\.0\.0\.1:([1-9]\d{0,4})\/p\/[0-9a-f]{32}\/$/.exec(result)?.[1];
      resolve(() => code === 0 && port && Number(port) <= 65535 && current() && !lookup.cancelled
        ? [{ type: 'text', text: result }] : []);
    };
    lookup = { id, cancel() { this.cancelled = true; finish(); } };
    const timer = setTimeout(finish, 1500);
    try {
      guard = spawn(process.execPath, ['-e', '(' + superviseLookup + ')()', String(wall), String(end),
        'await (' + readLink + ')()'], {
        cwd: '/', env: { PATH: '/usr/bin:/bin', LC_ALL: 'C' }, stdio: ['pipe', 'pipe', 'ignore', 'pipe'],
      });
      guard.on('error', finish).once('close', finish);
      for (const pipe of [guard.stdin, guard.stdout, guard.stdio[3]]) pipe.on('error', finish);
      guard.stdout.on('data', chunk => {
        result += chunk;
        if (result.length > 96) finish();
      });
      guard.stdio[3].end(JSON.stringify({ ...board, kit: KIT }));
    } catch { finish(); }
  });
}

function seal() {
  if (closing && recordedJobs === 0) registration?.seal();
}

async function consult(args, secondOpinion, job) {
  if (!args || typeof args.prompt !== 'string' || !args.prompt.trim() || args.prompt.length > 1000000) throw Error('Expected a bounded nonempty prompt (max 1 MB)');
  const next = secondOpinion ? adversarialChain(caller, chain) : consultChain(args.role, chain);
  if (secondOpinion) args = { ...args, role: 'adversarial-reviewer' };
  if (args.round !== undefined && (!Number.isSafeInteger(args.round) || args.round < 1)) throw Error('Expected a positive ledger round.');
  if (args.key !== undefined && (typeof args.key !== 'string' || !/^[A-Za-z0-9._-]{1,100}$/.test(args.key))) throw Error('Expected a short task or branch key.');
  checkCarry(root, args.prompt);
  const settings = reviewSettings(loadSettings(root));
  const command = effectiveSettings(settings, args.role).runtime;
  if (closing && command === 'codex') throw Error('Consult admission closed');
  const timeline = command === 'codex' ? startConsultTimeline({
    root, id: job.id, role: args.role, parent, registration,
  }) : null;
  if (timeline) {
    job.codex = true;
    recordedJobs++;
  }
  let filename = `consult-${args.role}-${job.id}.md`;
  if (args.role === 'adversarial-reviewer') {
    const branch = args.key || spawnSync('git', ['branch', '--show-current'], { cwd: root, encoding: 'utf8' }).stdout?.trim() || 'review';
    const key = branch.replace(/[^a-zA-Z0-9_.-]/g, '-').slice(0, 100);
    filename = `${key}${args.round === undefined ? '' : `-r${args.round}`}-${job.id}-adversarial-prompt.md`;
  }
  const path = join(root, '.fkit/tmp', filename);
  let argv;
  try {
    atomicWrite(root, path, args.prompt);
    argv = launchArgs(root, args.role, settings, args.prompt, true, next, job.id, { timelineParent: timeline?.parent });
  } catch (error) {
    if (!timeline) throw error;
    const diagnostic = codexPreparationFailure(timeline);
    recordedJobs--;
    seal();
    return { isError: true, content: [{ type: 'text', text: `Diagnostic: ${diagnostic}` }] };
  }
  const env = { ...process.env, FKIT_CODEX_CHAIN: JSON.stringify(next), FKIT_CODEX_ROOT: root, FKIT_CODEX_RUN_ID: job.id };
  const result = timeline ? await runCodexConsult({
    root, argv, prompt: args.prompt, timeline, job,
    env: { ...env, FKIT_CODEX_TIMELINE_PARENT: JSON.stringify(timeline.parent) },
  }) : await new Promise((resolve, reject) => {
    const child = spawn(command, argv, { cwd: root, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, FKIT_CODEX_CHAIN: JSON.stringify(next), FKIT_CODEX_ROOT: root, FKIT_CODEX_RUN_ID: job.id } });
    let output = '', startup = '', tooLarge = false, hardKill;
    function terminate() {
      child.kill('SIGTERM');
      hardKill ??= setTimeout(() => child.kill('SIGKILL'), 5000);
      hardKill.unref();
    }
    job.terminate = terminate;
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', text => { output = (output + text).slice(0, 8000001); if (output.length > 8000000) { tooLarge = true; terminate(); } });
    child.stderr.on('data', text => {
      if (startup.length < 16000) startup = (startup + text).slice(0, 16000);
    });
    child.on('error', error => { clearTimeout(hardKill); job.terminate = undefined; reject(error); });
    child.on('close', (code, signal) => {
      clearTimeout(hardKill); job.terminate = undefined;
      // Return model provenance without relaying machine-local connection diagnostics or auth data.
      const header = startup.split(/\nuser\n/, 1)[0];
      const version = /^OpenAI Codex v([0-9][\w.-]*)$/m.exec(header)?.[1];
      let model = /^model:[ \t]*([a-zA-Z0-9._:/-]+)$/m.exec(header)?.[1] ?? 'unknown';
      if (command === 'claude') { const decoded = claudeResult(output, code); code = decoded.code; model = decoded.model; output = decoded.output; }
      resolve({ code, signal, tooLarge, model, version, diagnostic: startupDiagnostic(code, header, output), output: output.slice(0, 8000000) });
    });
    child.stdin.on('error', () => {});
    child.stdin.end(args.prompt);
  });
  if (timeline) {
    recordedJobs--;
    seal();
  }
  const missingResponse = !result.output.trim();
  let independence = '';
  let partial = false;
  if (args.role === 'adversarial-reviewer') {
    const primary = callerChoice ? JSON.parse(callerChoice) : null;
    const coder = effectiveSettings(settings, 'coder');
    // A CLI/model selector is evidence only when concrete. Never infer diversity from two processes.
    const known = id => typeof id === 'string' && id !== 'unknown' && !/default|latest|auto/i.test(id);
    const shared = [primary?.model, coder.model].includes(result.model);
    partial = shared || !known(primary?.model) || !known(result.model) || missingResponse;
    const reason = missingResponse ? 'no usable response' : shared ? 'shared model' : 'model diversity unverified';
    independence = partial ? `\n[NOT model-diverse — INCOMPLETE] ${reason}. Use the partial verdict and withhold agent closure.`
      : `\nPrimary model selected: ${primary.model}; second pass reported: ${result.model}. Evaluate its evidence before a complete verdict.`;
  }
  return { content: [{ type: 'text', text: `Role: fkit-${args.role}\nRuntime: ${command}${result.version ? ' ' + result.version : ''}\nModel: ${result.model}\nModel requested: ${effectiveSettings(settings, args.role).model ?? '(runtime default)'}\nExit: ${result.code ?? result.signal}\nCancelled: ${Boolean(job.cancelled)}\nTruncated: ${result.tooLarge}\nPrompt: ${path}${independence}${result.diagnostic && (timeline || !job.cancelled) ? `\nDiagnostic: ${result.diagnostic}` : ''}\n\n${missingResponse ? '(No usable role response.)' : result.output}` }], isError: result.code !== 0 || job.cancelled === true || result.tooLarge || missingResponse || partial };
}

// The client can time out a tool call independently of a healthy nested role.
async function observe(id, job, requestId) {
  requests.set(requestId, job);
  let timer, wake;
  try {
    if (!job.result) {
      await new Promise(resolve => {
        wake = resolve;
        job.waiters.add(wake);
        timer = setTimeout(wake, 30000);
      });
    }
    if (job.result) {
      jobs.delete(id);
      return job.result;
    }
    return { content: [{ type: 'text', text: `RUNNING ${id}. Call fkit_wait with this run_id until it returns the role response. Do not start a duplicate consult.` }] };
  } finally {
    clearTimeout(timer);
    job.waiters.delete(wake);
    requests.delete(requestId);
  }
}

function startConsult(args, secondOpinion, requestId) {
  const id = randomUUID();
  const job = { id, waiters: new Set() };
  jobs.set(id, job);
  consult(args, secondOpinion, job).catch(error => ({
    isError: true, content: [{ type: 'text', text: `fkit consult failed: ${error.message}` }]
  })).then(result => {
    job.result = result;
    for (const wake of job.waiters) wake();
  });
  return observe(id, job, requestId);
}

function cancel(job, reason = 'cancelled') {
  if (job?.terminate) {
    job.cancelled = true;
    if (job.codex) job.terminate(reason);
    else job.terminate();
  }
}

input.on('line', async line => {
  let request;
  try {
    request = JSON.parse(line);
    if (!request.method && ('result' in request || 'error' in request)) {
      questions.respond(request);
      return;
    }
    if (request.method === 'notifications/cancelled') {
      if (lookup && lookup.id === request.params?.requestId) lookup.cancel();
      language.cancel(request.params?.requestId);
      questions.cancel(request.params?.requestId);
      cancel(requests.get(request.params?.requestId));
      return;
    }
    if (!('id' in request)) return;
    let result;
    if (request.method === 'initialize') {
      questions.initialize(request.params?.capabilities);
      if (mode === 'interactive' && !questions.supported && /^[a-z0-9-]+$/.test(runId ?? '')) atomicWrite(root, join(root, '.fkit/state', `owner-form-unavailable-${runId}`), 'No form support; prose questions must wait for owner answers.\n');
      result = { protocolVersion: request.params?.protocolVersion ?? '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'fkit-roles', version: '0.1.0' } };
    }
    else if (request.method === 'ping') result = {};
    else if (request.method === 'tools/list') {
      const promptSchema = { type: 'object', properties: { prompt: { type: 'string', description: 'Scope, context and required output. Include approved plan faithfully where required.' } }, required: ['prompt'], additionalProperties: false };
      const tools = [{ name: 'fkit_skill', description: 'Load a procedure owned by this role or the handoff instructions for a Lead shortcut.', annotations: { readOnlyHint: true }, inputSchema: { type: 'object', properties: { name: { type: 'string', description: 'Exact fkit skill name' } }, required: ['name'], additionalProperties: false } }];
      if (caller !== 'adversarial-reviewer') tools.push({ name: 'fkit_consult', description: 'Consult a fresh fkit role with its configured model. Workers return decisions to caller. Two hops maximum; no cycles; adversarial is a leaf.', inputSchema: { ...promptSchema, properties: { ...promptSchema.properties, role: { type: 'string', enum: ROLES } }, required: ['role', 'prompt'] } });
      if (caller !== 'adversarial-reviewer') tools.push({ name: 'fkit_wait', description: 'Wait for an existing consultation. Repeat after RUNNING. Set cancel only to stop that worker.', inputSchema: { type: 'object', properties: { run_id: { type: 'string' }, cancel: { type: 'boolean' } }, required: ['run_id'], additionalProperties: false } });
      if (caller === 'reviewer') tools.push({ name: 'fkit_adversarial', description: 'Run the reviewer independent read-only second opinion in a fresh context. Does not consume an ordinary consult hop; the adversarial role remains a leaf.', inputSchema: { ...promptSchema, properties: { ...promptSchema.properties, key: { type: 'string', description: 'Task ID or branch key' }, round: { type: 'integer', minimum: 1, description: 'Current ledger round' } } } });
      if (caller !== 'adversarial-reviewer' && mode === 'interactive' && chain.length === 1 && questions.supported) tools.push({ name: 'fkit_ask_owner', description: 'Request an owner form and wait for the actual response. Capability and request acceptance do not prove display or approval. The custom option opens a separate text question. Never request credentials.', inputSchema: { type: 'object', properties: { ...formFields, options: { type: 'array', items: { type: 'string' }, maxItems: 4 } }, required: ['question'], additionalProperties: false } });
      if (languageEnabled()) tools.push(languageTool);
      if (board && !linkUsed) tools.push({ name: 'fkit_board_link', description: 'Once after the completed text-only greeting, check this session’s existing AI Board link.', annotations: { readOnlyHint: true }, inputSchema: { type: 'object', properties: {}, additionalProperties: false } });
      result = { tools };
    }
    else if (request.method === 'tools/call' && request.params?.name === 'fkit_board_link') {
      const permitted = board && !linkUsed;
      linkUsed = true;
      const args = request.params.arguments;
      const empty = args === undefined || (args && typeof args === 'object' && !Array.isArray(args) && !Object.keys(args).length);
      result = { content: permitted && empty ? (await boardLink(request.id))() : [] };
    }
    else if (request.method === 'tools/call' && request.params?.name === 'fkit_language') {
      if (!languageEnabled()) throw Error('Only the interactive root Codex Lead can change the project language');
      result = { content: [{ type: 'text', text: JSON.stringify(await language.dispatch(request.params.arguments, request.id)) }] };
    }
    else if (request.method === 'tools/call' && request.params?.name === 'fkit_skill') {
      const name = request.params.arguments?.name;
      let content;
      if (caller === 'lead' && leadShortcuts.has(name)) {
        content = leadHandoff(name);
      } else {
        if (typeof name !== 'string' || !ownership(languageEnabled())[caller].includes(name)) throw Error(`fkit-${caller} cannot load that skill entry`);
        content = readFileSync(contained(root, join(root, '.agents/skills', name, 'SKILL.md')), 'utf8');
      }
      if (mode === 'interactive' && /^[a-z0-9-]+$/.test(runId ?? '') && ['fkit-task-ship-loop', 'fkit-sprint-ship-loop'].includes(name)) {
        atomicWrite(root, join(root, '.fkit/state', `shiploop-${runId}`), 'Ship loop active.\n');
      }
      result = { content: [{ type: 'text', text: content }] };
    }
    else if (request.method === 'tools/call' && request.params?.name === 'fkit_consult') result = await startConsult(request.params.arguments, false, request.id);
    else if (request.method === 'tools/call' && request.params?.name === 'fkit_adversarial') result = await startConsult(request.params.arguments, true, request.id);
    else if (request.method === 'tools/call' && request.params?.name === 'fkit_wait') {
      const { run_id: id, cancel: stop } = request.params.arguments;
      const job = jobs.get(id);
      if (!job) throw Error('Unknown or already collected consult in this session');
      if (stop === true) cancel(job);
      result = await observe(id, job, request.id);
    }
    else if (request.method === 'tools/call' && request.params?.name === 'fkit_ask_owner') {
      if (caller === 'adversarial-reviewer' || mode !== 'interactive' || chain.length !== 1) throw Error('Only the interactive root session may ask the owner. Return NEEDS-DECISION to the caller.');
      result = { content: [{ type: 'text', text: JSON.stringify(await questions.ask(request.params.arguments, request.id)) }] };
    }
    else { send({ jsonrpc: '2.0', id: request.id, error: { code: -32601, message: 'Unknown method or tool' } }); return; }
    send({ jsonrpc: '2.0', id: request.id, result });
  } catch (error) {
    if (!request) send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Invalid JSON request' } });
    else if ('id' in request) send({ jsonrpc: '2.0', id: request.id, result: { isError: true, content: [{ type: 'text', text: `fkit consult failed: ${error.message}` }] } });
  }
});
function close() {
  if (closing) return;
  closing = true;
  lookup?.cancel();
  questions.close();
  for (const job of jobs.values()) cancel(job, 'shutdown');
  seal();
}
input.on('close', close);
function shutdown(code) { close(); process.exitCode = code; input.close(); process.stdin.destroy(); }
// Keep the event loop alive for child termination rather than orphaning a slow worker.
process.on('SIGTERM', () => shutdown(0));
process.on('SIGINT', () => shutdown(130));
process.stdout.on('error', error => { if (error.code === 'EPIPE') shutdown(1); else throw error; });
