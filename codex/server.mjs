import { createInterface } from 'node:readline';
import { spawn, spawnSync } from 'node:child_process';
import { isAbsolute, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { atomicWrite, contained, effectiveSettings, loadSettings, ROLES } from './settings.mjs';
import { consultChain, adversarialChain, checkCarry } from './consult.mjs';
import { launchArgs } from './fkit.mjs';
import { diagnosticBoundary, isolatedRoot, matchesExercise, observeForm } from './owner-form-observer.mjs';
import { DeliveryFailed, OwnerQuestions, formFields } from './owner-question.mjs';
import { canChooseLanguage, LanguageDialogue, languageTool, normalizeLanguage } from './owner-language.mjs';
import { reviewSettings } from './models.mjs';
import { KIT, checkShipPolicy, leadHandoff, leadShortcuts, ownership, supportsBoardText } from './materialize.mjs';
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
const send = value => { if (!closing) return process.stdout.write(`${JSON.stringify(value)}\n`); };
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
const launch = JSON.parse(callerChoice ?? 'null');
const claims = new Set();
const writing = new Map();
let sprintLoop = false;
let shipLoop;

function blob(bytes) {
  const result = spawnSync('git', ['hash-object', '--stdin'], { cwd: root, input: bytes, encoding: 'utf8' });
  if (result.status !== 0) throw Error('Cannot hash ship evidence');
  return result.stdout.trim();
}

function liveLines(text) {
  let fence;
  const lines = text.split(/\r\n?|\n/).filter(line => {
    if (fence) {
      const end = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line)?.[1];
      if (end?.[0] === fence[0] && end.length >= fence.length) fence = undefined;
      return false;
    }
    fence = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    return !fence;
  });
  if (fence) throw Error('Unterminated evidence fence');
  return lines;
}

function validUtc(value) {
  return typeof value === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 19) === value.slice(0, 19);
}

function validAnswer(entry) {
  return (entry?.answered === undefined || entry.answered === true) &&
    (entry?.action === undefined || entry.action === 'accept') && entry?.kind !== 'explain' &&
    typeof entry?.answer === 'string' && entry.answer.trim() &&
    typeof entry.channel === 'string' && entry.channel.trim() &&
    validUtc(entry.utc);
}

function reviewStatus(line) {
  return line.replace(/^Codex: \[[^\]]+\] \S+ completed(?: \(partial\))? — /i, '')
    .replace(/^(?:>\s*|(?:[-+*]|\d{1,9}[.)])\s+)+/, '')
    .replace(/^(?:⚠️?|[*_(]|\s)+/, '')
    .replace(/^(?:(?:Decision|Verdict):[*_]*\s*)?🟡\s*[*_]*/i, '');
}

function partialBanner(line) {
  const marker = /^(?:\[?(?:claude-fallback — )?NOT model-diverse|\[?PARTIAL(?: review)?|model diversity unverified|shared model)(?=$|(?:\.|_{1,2})(?![\p{L}\p{M}\p{N}_])|[\]:;)*]|\s+[—–⚠-])/iu;
  return marker.test(reviewStatus(line));
}

function failedPass(line) {
  const status = reviewStatus(line);
  if (/^(?:(?:Codex|Problems|Review outcome): )?(?:plan review (?:incomplete|not run)|(?:Codex |required )?pass (?:missing|not run)|missing (?:required )?pass)/i.test(status)) return true;
  const failure = /(?:^|[—–:;.\]]\s*)(?:Codex returned )?(?:no usable (?:role )?response|failed spawn|spawn failed|adversarial pass failed or incomplete)\b/i;
  if (!/^(?:Codex|Problems|Review outcome|Final pass):/i.test(line) && !partialBanner(line)) {
    return status.search(failure) === 0;
  }
  const details = status.replace(/“[^”]*”|‘[^’]*’|"[^"]*"|(?<!\w)'[^']*'|`[^`]*`/g, ' ');
  return failure.test(details);
}

function reviewRound(lines, number, final) {
  const [header, classification] = lines;
  const prefix = 'Round ' + number + ' blob: ';
  const draft = header.slice(prefix.length);
  if (!header.startsWith(prefix) || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(draft)) return;
  const roles = ['architect'];
  if (/^Classification: (product change|unclear) — \S/.test(classification)) roles.push('producer');
  else if (!/^Classification: code-only — \S/.test(classification)) return;

  const votes = lines.slice(1).filter(line => /^Round\b/i.test(line));
  if (votes.length !== roles.length || lines.filter(line => /^Classification:/i.test(line)).length !== 1) return;
  let rejected = false;
  for (const role of roles) {
    const label = 'Round ' + number + ': ' + role + ' — ';
    const vote = votes.find(line => line.startsWith(label));
    const result = /^(APPROVE|CHANGES REQUESTED) — (\S+) — \S/.exec(vote?.slice(label.length) ?? '');
    if (result?.[2] !== draft) return;
    if (result[1] === 'CHANGES REQUESTED') rejected = true;
  }

  if (final && rejected) return;
  const codex = lines.filter(line => /^Codex:/i.test(line));
  if (!codex.length && rejected && !lines.some(partialBanner)) {
    return { draft, roles, partial: false, beforeCodex: true };
  }
  const pass = /^Codex: \[(codex|claude-fallback — NOT model-diverse)\] (\S+) completed( \(partial\))? — \S/.exec(codex[0]);
  if (codex.length !== 1 || pass?.[2] !== draft || lines.indexOf(codex[0]) < lines.indexOf(votes.at(-1))) return;
  const partial = Boolean(pass[3]);
  if (!partial && (pass[1] !== 'codex' || lines.some(partialBanner))) return;
  return { draft, roles, partial };
}

function validReview(review, authority) {
  const { attempt, plan, outcome } = authority;
  const lines = liveLines(review.toString('utf8'));
  const headings = lines.filter(line => line.startsWith('## Attempt '));
  const heading = headings.at(-1);
  const prefix = '## Attempt ' + attempt + ' — ';
  if (!heading?.startsWith(prefix) || !heading.slice(prefix.length).trim() ||
      headings.filter(line => line.startsWith(prefix)).length !== 1) return false;
  const section = lines.slice(lines.lastIndexOf(heading) + 1).map(line => line.trimStart());
  const one = prefix => {
    const matches = section.filter(line => line.startsWith(prefix));
    return matches.length === 1 ? matches[0] : '';
  };
  const begin = '===PLAN-REVIEW RECORD BEGIN===';
  const end = '===PLAN-REVIEW RECORD END===';
  const record = section.slice(section.indexOf(begin) + 1, section.indexOf(end));
  const switchLine = one('Switch line:');
  const on = 'Switch line: Plan review: on — the default for fkit-sprint-ship-loop runs (owner ruling 2026-10-24, ADR-059), run ';
  const run = /^\S+ started (\S+)$/.exec(switchLine.slice(on.length));
  if (!switchLine.startsWith(on) || !validUtc(run?.[1]) || !record.includes(switchLine) ||
      section.some(line => /^\s*(?:Switch line:|Plan review: (?:on|off)\b)/i.test(line) && line !== switchLine)) return false;
  if (one(begin) !== begin || one(end) !== end || section.indexOf(begin) >= section.indexOf(end) ||
      one('Problems:') !== 'Problems: none' || !record.includes('Problems: none') ||
      one('Plan blob: ') !== 'Plan blob: ' + plan || record.includes('Plan blob: ' + plan) ||
      one('Review outcome: ') !== 'Review outcome: ' + outcome || record.includes('Review outcome: ' + outcome) ||
      section.some(failedPass)) return false;

  const starts = [];
  for (const [index, line] of record.entries()) {
    if (/^Round \d+ blob:/i.test(line)) starts.push(index);
  }
  if (!starts.length) return false;
  const before = section.slice(0, section.indexOf(begin) + 1).concat(record.slice(0, starts[0]));
  const after = section.slice(section.indexOf(end) + 1);
  if ([...before, ...after].some(line => /^(?:Round\b|Classification:|Codex:)/i.test(line)) ||
      [...before, ...record].some(line => line.startsWith('Final pass: '))) return false;
  if (outcome === 'Reviewed' && [...before, ...after].some(partialBanner)) return false;
  const rounds = starts.map((start, i) => reviewRound(record.slice(start, starts[i + 1]), i + 1, i === starts.length - 1));
  const last = rounds.at(-1);
  if (rounds.some(round => !round) || last.draft !== plan ||
      rounds.some((round, i) => round.beforeCodex && round.draft === rounds[i + 1].draft) ||
      outcome !== (rounds.some(round => round.partial) ? 'Reviewed (partial)' : 'Reviewed')) return false;

  const passes = section.filter(line => line.startsWith('Final pass: '));
  const expected = last.roles.map(role => 'Final pass: ' + role + ' ' + plan + ' APPROVE');
  expected.push('Final pass: adversarial-reviewer ' + plan + ' completed');
  return passes.length === expected.length && expected.every(line => passes.includes(line));
}

function dispatchRecord(binding, prompt) {
  const { parentRun, policy, task, attempt, intent, phase, worker } = binding;
  const fail = reason => { throw Error('NEEDS-DECISION: ' + reason); };
  if (typeof parentRun !== 'string' || !/^[a-z0-9-]+$/.test(parentRun) ||
      typeof task !== 'string' || !/^\d{4}$/.test(task) || !Number.isSafeInteger(attempt) || attempt < 1 ||
      typeof intent !== 'string' || !/^[a-z0-9-]+$/.test(intent) ||
      !['Build', 'Process-review'].includes(phase)) fail('malformed dispatch');
  checkShipPolicy(root, policy);
  const state = contained(root, join(root, '.fkit/state'));
  const path = contained(root, join(state, `ship-${parentRun}-${task}-${attempt}.json`));
  const record = JSON.parse(readFileSync(path, 'utf8'));
  const { authority, dispatches } = record;
  const current = dispatches.at(-1);
  if (authority.root !== parentRun || authority.policy !== policy || authority.task !== task || authority.attempt !== attempt ||
      record.status !== 'In progress' || record.decision !== 'resolved' || current?.intent !== intent ||
      current.role !== 'coder' || current.phase !== phase || current.status !== (worker ? 'bound' : 'pending') ||
      current.worker !== worker || current.result !== undefined ||
      (current.decision !== undefined && current.decision !== 'resolved') || dispatches.slice(0, -1).some(d => d.status !== 'completed' || d.decision !== 'resolved' ||
        !d.worker || !d.intent || !d.result || d.intent === intent || d.worker === worker)) {
    fail('stale, completed, superseded or conflicting dispatch intent');
  }
  const prefix = 'ship-' + parentRun + '-' + task + '-';
  const previous = new Map();
  for (const name of readdirSync(state)) {
    if (!name.startsWith(prefix) || !name.endsWith('.json') || name === prefix + attempt + '.json') continue;
    const number = Number(name.slice(prefix.length, -5));
    const earlier = JSON.parse(readFileSync(contained(root, join(state, name)), 'utf8'));
    if (!Number.isSafeInteger(number) || number < 1 || number >= attempt ||
        earlier.authority.root !== parentRun || earlier.authority.task !== task || earlier.authority.attempt !== number ||
        earlier.decision !== 'resolved' || earlier.dispatches.some(d => d.status !== 'completed' || d.decision !== 'resolved' ||
          !d.worker || !d.intent || !d.result)) fail('outstanding or superseded attempt');
    previous.set(number, earlier);
  }
  const folder = authority.folder;
  if (typeof folder !== 'string' || !folder.startsWith(`ai-agents/tasks/backlog/${task}-`) || !/^ai-agents\/tasks\/backlog\/\d{4}-[^/\\\s]+$/.test(folder)) fail('invalid task folder');
  for (const board of ['backlog', 'done', 'cancelled']) {
    const matches = readdirSync(contained(root, join(root, 'ai-agents/tasks', board))).filter(name => name.startsWith(task + '-'));
    if (matches.length !== (board === 'backlog' ? 1 : 0)) fail('ambiguous or moved task');
  }
  const read = name => readFileSync(contained(root, join(root, folder, name)));
  const plan = read('plan.md');
  const brief = read('brief.md');
  const line = 'Authority: ' + JSON.stringify(authority);
  const log = liveLines(read('worklog.md').toString('utf8'));
  const status = 'In progress brief: ' + blob(brief);
  const briefText = brief.toString('utf8');
  const fields = ['execution', 'channel', 'utc', 'presented', 'brief', 'outcome'];
  const liveBrief = liveLines(briefText).join('\n');
  const statusFields = liveBrief.match(/^## Status\n.*$/gm);
  const ids = liveBrief.match(/^## ID\n.*$/gm);
  if (fields.some(key => !authority[key]?.trim()) || !validUtc(authority.utc) || !validUtc(authority.presented) ||
      Date.parse(authority.utc) > Date.parse(authority.presented) || !Array.isArray(authority.answers) ||
      !authority.answers.every(entry => typeof entry?.question === 'string' && entry.question.trim() && validAnswer(entry)) ||
      (authority.basis === 'ADR-064' ? authority.approval !== undefined :
        authority.basis !== 'explicit' || !validAnswer(authority.approval) ||
        Date.parse(authority.approval.utc) < Date.parse(authority.presented)) ||
      log.filter(s => s === line).length !== 1 || log.filter(s => s.startsWith('Authority: ')).at(-1) !== line ||
      log.filter(s => s.startsWith('In progress brief: ')).at(-1) !== status || log.indexOf(line) >= log.lastIndexOf(status) ||
      statusFields?.length !== 1 || statusFields[0] !== '## Status\n🔄 In progress' ||
      ids?.length !== 1 || ids[0] !== '## ID\n' + task ||
      blob(briefText.replace(/^(## Status\r?\n)🔄 In progress$/m, '$1🔲 Backlog')) !== authority.brief ||
      blob(plan) !== authority.plan ||
      !plan.length || !Buffer.from(plan.toString()).equals(plan)) fail('missing or conflicting live authority, brief or plan');
  if (authority.review === 'Plan review: off (--no-plan-review)') {
    if (authority.reviewBlob || authority.outcome !== authority.review) fail('conflicting opt-out evidence');
    if (readdirSync(contained(root, join(root, folder))).includes('plan-review.md')) {
      const lines = liveLines(read('plan-review.md').toString('utf8'));
      const heading = /^## Attempt (\d+)\b/;
      if (lines.some(line => Number(heading.exec(line.trimStart())?.[1]) >= attempt)) fail('conflicting opt-out evidence');
    }
  } else {
    const review = read('plan-review.md');
    if (authority.review !== `plan-review.md#Attempt ${attempt}` || blob(review) !== authority.reviewBlob ||
        !validReview(review, authority)) fail('missing or stale review');
  }
  const header = [
    'Caller: fkit-sprint-ship-loop', 'Worker role: ' + phase, 'Intent: ' + intent, line,
    `plan: ${folder}/plan.md  blob ${authority.plan} (git hash-object)`,
    'Plan bytes: ' + plan.length,
  ].join('\n') + '\n';
  const paste = header + plan.toString() + '\n';
  const instructions = prompt.slice(paste.length);
  if (!prompt.startsWith(paste) || !instructions.trim() ||
      /^[ \t]*(?:Caller|Worker role|Intent|Authority|Plan bytes):|^[ \t]*plan: \S+\/plan\.md\b/mi.test(instructions) ||
      (phase === 'Process-review' && !instructions.includes("Mark's 2026-12-25 ruling, ADR-064 D5"))) fail('malformed, pointer-only, truncated or conflicting carry');
  return { path, record, current, previous };
}

function bindDispatch(args, job) {
  if (!sprintLoop || caller !== 'lead' || mode !== 'interactive' || chain.length !== 1 || parent?.kind !== 'session' ||
      parent.id !== runId || launch?.runtime !== 'codex' || args.role !== 'coder' || args.expectedRuntime !== 'codex') {
    throw Error('NEEDS-DECISION: dispatch requires a live interactive Codex Lead sprint root and Codex Coder');
  }
  const { task, attempt, intent, phase } = args.dispatch;
  if (claims.has(intent)) throw Error('NEEDS-DECISION: duplicate dispatch intent');
  const binding = { parentRun: runId, policy: launch.shipPolicy, task, attempt, intent, phase };
  const { path, record, current, previous } = dispatchRecord(binding, args.prompt);
  const history = writing.get(task) ?? [];
  const conflict = () => { throw Error('NEEDS-DECISION: outstanding or superseded writing dispatch'); };
  previous.set(attempt, { ...record, dispatches: record.dispatches.slice(0, -1) });
  for (const [number, saved] of previous) {
    const entries = history.filter(entry => entry.attempt === number);
    if (entries.length !== saved.dispatches.length) conflict();
    for (const [index, entry] of entries.entries()) {
      const d = saved.dispatches[index];
      if (!entry.job.collected || d.role !== 'coder' || d.result !== entry.job.collected ||
          (number === attempt && !['DONE', 'NEEDS-DECISION'].includes(d.result)) ||
          entry.intent !== d.intent || entry.phase !== d.phase || entry.job.id !== d.worker ||
          entry.authority !== JSON.stringify(saved.authority) ||
          (entry.completed && entry.completed !== JSON.stringify(d))) conflict();
      entry.completed = JSON.stringify(d);
    }
  }
  if (history.some(entry => !previous.has(entry.attempt))) conflict();
  checkCarry(root, args.prompt);
  claims.add(intent);
  history.push({ attempt, intent, phase, job, authority: JSON.stringify(record.authority) });
  writing.set(task, history);
  current.status = 'bound';
  current.worker = job.id;
  atomicWrite(root, path, JSON.stringify(record));
  return { ...binding, worker: job.id };
}

function checkWorker() {
  const binding = launch?.shipParent;
  if (!binding) return;
  checkShipPolicy(root, binding.policy);
  if (!binding.worker) return;
  if (caller !== 'coder' || mode !== 'headless' || chain.join('/') !== 'lead/coder' || binding.worker !== runId ||
      binding.policy !== launch.shipPolicy) throw Error('NEEDS-DECISION: worker binding mismatch');
  const path = contained(root, join(root, '.fkit/tmp', `consult-coder-${runId}.md`));
  dispatchRecord(binding, readFileSync(path, 'utf8'));
}

checkWorker();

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
  const settings = reviewSettings(loadSettings(root));
  const command = effectiveSettings(settings, args.role).runtime;
  if (args.expectedRuntime !== undefined && (!['codex', 'claude'].includes(args.expectedRuntime) || args.expectedRuntime !== command)) {
    throw Error('Consult runtime mismatch. Stop before spawn.');
  }
  const codexSprint = mode !== 'native-owner' && args.role === 'coder' && /^\s*Caller:\s*fkit-sprint-ship-loop\b/.test(args.prompt);
  if (codexSprint && !args.expectedRuntime) throw Error('Sprint Coder requires expectedRuntime');
  if (codexSprint) checkShipPolicy(root, launch?.shipPolicy);
  if (args.dispatch !== undefined && (!codexSprint || !args.dispatch)) throw Error('NEEDS-DECISION: unexpected dispatch');
  if (codexSprint && (!sprintLoop || !/^Caller: fkit-sprint-ship-loop\nWorker role: (Plan|Verify|Build|Process-review)\n/.test(args.prompt))) {
    throw Error('NEEDS-DECISION: missing live sprint driver or malformed worker role');
  }
  if (codexSprint && command === 'codex' && /^Caller: fkit-sprint-ship-loop\nWorker role: (Build|Process-review)\n/.test(args.prompt) && !args.dispatch) {
    throw Error('NEEDS-DECISION: missing writing dispatch');
  }
  let shipParent;
  if (args.dispatch) {
    try {
      shipParent = bindDispatch(args, job);
    } catch (error) {
      if (error.message.startsWith('NEEDS-DECISION:')) throw error;
      throw Error('NEEDS-DECISION: invalid or missing dispatch evidence. ' + error.message);
    }
  } else if (codexSprint) {
    shipParent = { parentRun: runId, policy: launch.shipPolicy };
  }
  if (!args.dispatch) checkCarry(root, args.prompt);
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
    argv = launchArgs(root, args.role, settings, args.prompt, true, next, job.id, { timelineParent: timeline?.parent, shipParent });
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
  if (shipParent?.worker && !job.cancelled && !result.tooLarge && !result.signal) {
    if (result.reason === 'exit-failure' && result.code > 0) {
      job.outcome = 'EXIT ' + result.code;
    } else if (result.reason === 'success' && result.code === 0) {
      const markers = result.output.trim().match(/^[ \t]*(?:DONE|NEEDS-DECISION|BLOCKED)\b/gm);
      if (markers?.length === 1 && result.output.trim().startsWith(markers[0])) job.outcome = markers[0];
    }
  }
  const missingResponse = !result.output.trim();
  const isError = result.code !== 0 || Boolean(result.signal) || job.cancelled === true || result.tooLarge || missingResponse;
  let evidence = '';
  if (args.role === 'adversarial-reviewer') {
    if (secondOpinion) {
      evidence = `\nPrimary model requested: ${launch?.model ?? '(runtime default)'}\nPrimary runtime model: unknown to this dispatcher`;
    }
    if (isError) {
      evidence += '\nAdversarial pass failed or incomplete. Keep grounded findings only. A usable pass is still required.';
    } else if (!secondOpinion) {
      evidence = '\nDispatcher context (provisional) — compare same-run runtime models before recording the round.' +
        ' For shared or unverified models include the partial verdict, warning and precise reason above findings.' +
        ' Check scope and usability separately. Diversity alone is warning-only.';
    } else {
      const reason = result.model === 'unknown' ? 'adversarial runtime model unknown' : 'primary runtime model unavailable here';
      evidence += `\n🟡 Partial review — model comparison unverified here.\n⚠️ [NOT model-diverse — INCOMPLETE] Model diversity unverified (${reason}).` +
        ' Reconcile same-run runtime evidence. Check scope and usability separately. Diversity alone is warning-only.';
    }
  } else if (args.role === 'reviewer' && !isError) {
    evidence = '\nCompare this primary runtime Model with the reported adversarial runtime model for this review.' +
      ' Ignore selectors. For shared or unverified identities keep 🟡 Partial review and the reason above findings.' +
      ' Check both passes before delegation.';
  }
  return { content: [{ type: 'text', text: `Role: fkit-${args.role}\nRuntime: ${command}${result.version ? ' ' + result.version : ''}\nModel: ${result.model}\nModel requested: ${effectiveSettings(settings, args.role).model ?? '(runtime default)'}\nExit: ${result.code ?? result.signal}\nCancelled: ${Boolean(job.cancelled)}\nTruncated: ${result.tooLarge}\nPrompt: ${path}${evidence}${result.diagnostic && (timeline || !job.cancelled) ? `\nDiagnostic: ${result.diagnostic}` : ''}\n\n${missingResponse ? '(No usable role response.)' : result.output}` }], isError };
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
      if (!job.cancelled) job.collected = job.outcome;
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

function privateObserver() {
  if (launch?.diagnoseOwnerForm !== true || launch.runtime !== 'codex' || launch.shipParent ||
      caller !== 'lead' || mode !== 'interactive' || chain.length !== 1 || !chainArgument ||
      parent?.kind !== 'session' || locale !== 'en' || boardArgument !== undefined) return;
  try {
    const boundary = diagnosticBoundary();
    if (isolatedRoot(root, boundary)) return observeForm(boundary.take());
  } catch {}
}

let observer = privateObserver();
let stage = 'initialize';

function disarm() {
  observer?.stop();
  observer = undefined;
}

function routeObservation(request) {
  try {
    if (!observer.alive() || shipLoop || sprintLoop || jobs.size || requests.size || lookup || closing) return disarm();
    if (stage === 'active') {
      if (questions.active.size !== 1) return disarm();
      if (typeof request.method !== 'string' &&
          (questions.pending.has(request.id) || questions.settledOwnerForms.has(request.id))) return;
      if (request.method === 'notifications/cancelled' && !('id' in request) &&
          !('result' in request) && !('error' in request) && questions.active.has(request.params?.requestId)) return;
      return disarm();
    }
    if (request.jsonrpc !== '2.0' || 'result' in request || 'error' in request) return disarm();
    if (stage === 'initialize') {
      if (request.method !== 'initialize' || !('id' in request)) return disarm();
      stage = 'initialized';
      return;
    }
    if (!questions.supported || questions.active.size || questions.pending.size || questions.settledOwnerForms.size) return disarm();
    if (stage === 'initialized' && request.method === 'notifications/initialized' && !('id' in request)) {
      stage = 'discovery';
      return;
    }
    if (stage !== 'listed' && request.method === 'tools/list' && 'id' in request) {
      stage = 'listed';
      return;
    }
    if (!matchesExercise(request) || !isolatedRoot(root, diagnosticBoundary())) return disarm();
    stage = 'active';
  } catch { disarm(); }
}

input.on('line', async line => {
  let request;
  try {
    request = JSON.parse(line);
    if (observer) routeObservation(request);
    if (questions.respond(request, observer)) return;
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
      if (observer && !questions.supported) disarm();
      if (mode === 'interactive' && !questions.supported && /^[a-z0-9-]+$/.test(runId ?? '')) atomicWrite(root, join(root, '.fkit/state', `owner-form-unavailable-${runId}`), 'No form support; prose questions must wait for owner answers.\n');
      result = { protocolVersion: request.params?.protocolVersion ?? '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'fkit-roles', version: '0.1.0' } };
    }
    else if (request.method === 'ping') result = {};
    else if (request.method === 'tools/list') {
      const promptSchema = { type: 'object', properties: { prompt: { type: 'string', description: 'Scope, context and required output. Include approved plan faithfully where required.' } }, required: ['prompt'], additionalProperties: false };
      const tools = [{ name: 'fkit_skill', description: 'Load a procedure owned by this role or the handoff instructions for a Lead shortcut.', annotations: { readOnlyHint: true }, inputSchema: { type: 'object', properties: { name: { type: 'string', description: 'Exact fkit skill name' } }, required: ['name'], additionalProperties: false } }];
      if (caller !== 'adversarial-reviewer') tools.push({
        name: 'fkit_consult', description: 'Consult a fresh fkit role. Two hops maximum, no cycles. Codex Lead sprint Coder calls require expectedRuntime. Codex sprint writing calls require dispatch.',
        inputSchema: { ...promptSchema, properties: {
          ...promptSchema.properties, role: { type: 'string', enum: ROLES },
          expectedRuntime: { type: 'string', enum: ['codex', 'claude'] },
          dispatch: { type: 'object', additionalProperties: false, required: ['task', 'attempt', 'intent', 'phase'], properties: {
            task: { type: 'string', pattern: '^\\d{4}$' }, attempt: { type: 'integer', minimum: 1 },
            intent: { type: 'string', pattern: '^[a-z0-9-]+$' }, phase: { type: 'string', enum: ['Build', 'Process-review'] },
          } },
        }, required: ['role', 'prompt'] },
      });
      if (caller !== 'adversarial-reviewer') tools.push({ name: 'fkit_wait', description: 'Wait for an existing consultation. Repeat after RUNNING. Set cancel only to stop that worker.', inputSchema: { type: 'object', properties: { run_id: { type: 'string' }, cancel: { type: 'boolean' } }, required: ['run_id'], additionalProperties: false } });
      if (caller === 'reviewer') tools.push({ name: 'fkit_adversarial', description: 'Run the reviewer independent read-only second opinion in a fresh context. Does not consume an ordinary consult hop; the adversarial role remains a leaf.', inputSchema: { ...promptSchema, properties: { ...promptSchema.properties, key: { type: 'string', description: 'Task ID or branch key' }, round: { type: 'integer', minimum: 1, description: 'Current ledger round' } } } });
      if (caller !== 'adversarial-reviewer' && mode === 'interactive' && chain.length === 1 && questions.supported) tools.push({ name: 'fkit_ask_owner', description: 'Request an owner form and wait for the actual response. Capability and request acceptance do not prove display or approval. The custom option opens a separate text question. Never request credentials.', inputSchema: { type: 'object', properties: { ...formFields, shipLoop: { type: 'string', enum: ['fkit-sprint-ship-loop', 'fkit-task-ship-loop'], description: 'Only for a decision in the named active Codex loop. Five minutes per form step.' }, options: { type: 'array', items: { type: 'string' }, maxItems: 4 } }, required: ['question'], additionalProperties: false } });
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
      // A rejected ask must not supersede a pending language choice.
      if (request.params.arguments?.operation === 'ask') questions.assertCanAsk();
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
        checkShipPolicy(root, launch?.shipPolicy);
        shipLoop = name;
        if (name === 'fkit-sprint-ship-loop') {
          sprintLoop = true;
          content += '\nEffective Coder runtime: ' + effectiveSettings(reviewSettings(loadSettings(root)), 'coder').runtime;
        }
        atomicWrite(root, join(root, '.fkit/state', `shiploop-${runId}`), 'Ship loop active.\n');
      }
      checkWorker();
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
      const args = request.params.arguments;
      if (args?.shipLoop !== undefined && args.shipLoop !== shipLoop) throw Error('Missing or mismatched ship loop');
      if (args?.shipLoop) checkShipPolicy(root, launch?.shipPolicy);
      const answer = await questions.ask(args, request.id, args?.shipLoop ? 300000 : undefined, { ownerForm: true, observer });
      result = { content: [{ type: 'text', text: JSON.stringify(answer) }] };
    }
    else { send({ jsonrpc: '2.0', id: request.id, error: { code: -32601, message: 'Unknown method or tool' } }); return; }
    send({ jsonrpc: '2.0', id: request.id, result });
  } catch (error) {
    if (observer) disarm();
    if (!request) send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Invalid JSON request' } });
    else if (error instanceof DeliveryFailed && request.params?.name === 'fkit_ask_owner') {
      const instruction = launch?.diagnoseOwnerForm
        ? 'Stop the private exercise. No retry or chat fallback.'
        : 'Inform the owner immediately in their language. Offer to reopen the same form here only on explicit request. Retry grants no consent. No chat fallback.';
      send({ jsonrpc: '2.0', id: request.id, result: { isError: true, content: [{ type: 'text', text: `${error.message} ${instruction}` }] } });
    }
    else if ('id' in request) send({ jsonrpc: '2.0', id: request.id, result: { isError: true, content: [{ type: 'text', text: `fkit consult failed: ${error.message}` }] } });
  }
});
function close() {
  if (closing) return;
  closing = true;
  disarm();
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
