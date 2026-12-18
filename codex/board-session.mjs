import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  closeSync, constants, fstatSync, lstatSync, openSync, opendirSync, readFileSync, readlinkSync,
  readSync, realpathSync, statSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { localRead, manageLocal, physicalRoot, validateSettings } from './settings.mjs';
import { supportsBoardText } from './materialize.mjs';

const verifiedForms = new Set();
const hash = value => createHash('sha256').update(value).digest('hex');
const id = st => st.dev + ':' + st.ino;
const attrs = name => lstatSync(name, { bigint: true, throwIfNoEntry: false });
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const journal = /^rollout-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d-([a-f0-9-]{36})\.jsonl$/;
const limit = 8 << 20;

function requireProof(ok) {
  if (!ok) throw Error('Board evidence unavailable');
}

function directory(name) {
  const st = attrs(name);
  requireProof(st?.isDirectory());
  return id(st);
}

// Only a disposable probe can change cwd. A rename must not redirect a read through a new parent.
function inside(name, expected, fn) {
  const parent = directory('.');
  requireProof(directory(name) === expected);
  process.chdir(name);
  requireProof(directory('.') === expected && directory('..') === parent);
  const result = fn();
  requireProof(directory('.') === expected);
  process.chdir('..');
  requireProof(directory('.') === parent && directory(name) === expected);
  return result;
}

function project({ root, dir, tree, path = root }, model) {
  requireProof(physicalRoot(path).pin === dir && realpathSync.native(root) === root);
  process.chdir(root);
  requireProof(directory('.') === dir);
  const state = attrs('.fkit') ? directory('.fkit') : null;
  const preference = manageLocal({ path, pin: dir, state, operation: 'read' });
  requireProof(preference.value !== 'off');
  const settings = state && inside('.fkit', state, () => localRead('model-settings.json', limit).bytes);
  const loaded = settings ? validateSettings(JSON.parse(settings.toString('utf8'))) :
    { schemaVersion: 1, default: { runtime: 'codex', model: null }, roles: {} };
  requireProof(hash(JSON.stringify(loaded)) === model);
  inside('ai-agents', tree, () => {
    inside('knowledge-base', directory('knowledge-base'), () => {
      const text = localRead('PROJECT.md', limit).bytes?.toString('utf8');
      requireProof(text?.trim() && !/fkit:uninitialized|# <Project name>/.test(text));
    });
    for (const name of ['tasks', 'sprints']) inside(name, directory(name), () => {
      const d = opendirSync('.');
      try { d.readSync(); } finally { d.closeSync(); }
    });
  });
  const latest = manageLocal({ path, pin: dir, state, operation: 'read' });
  requireProof(latest.version === preference.version && directory('ai-agents') === tree);
  return true;
}

function system(file, args) {
  const result = spawnSync(file, args, {
    encoding: 'utf8', maxBuffer: 2 << 20, timeout: 650, killSignal: 'SIGKILL', stdio: ['ignore', 'pipe', 'ignore'],
  });
  if (file === '/usr/bin/pgrep' && !result.error && result.status === 1 && !result.stdout) return '';
  if (file === '/bin/ps' && result.error?.code === 'EPERM') return null;
  requireProof(!result.error && result.status === 0);
  return result.stdout;
}

function processInfo(pid) {
  if (process.platform === 'linux') {
    const path = '/proc/' + pid;
    const fields = readFileSync(path + '/stat', 'utf8').split(') ').at(-1).split(' ');
    requireProof(fields[0] !== 'Z' && /^\d+$/.test(fields[19]));
    return { pid, parent: Number(fields[1]), start: fields[19], exe: readlinkSync(path + '/exe') };
  }
  const row = system('/bin/ps', ['-ww', '-p', String(pid), '-o', 'ppid=,lstart=,comm=']);
  if (row === null) return null;
  const match = /^(\d+)\s+(.{24})\s+(.+)$/.exec(row.trim());
  requireProof(match && Number.isFinite(Date.parse(match[2])));
  return { pid, parent: Number(match[1]), start: match[2], exe: match[3] };
}

function native(info) {
  return /^codex(?:-(?:aarch64|x86_64)-(?:apple-darwin|unknown-linux-(?:gnu|musl)))?$/.test(basename(info.exe));
}

function verifyArgs(args, runId) {
  requireProof(uuid.test(runId) && args.includes(runId) && args.includes('mcp_servers.fkit_roles.args=') &&
    !args.includes('--dangerously-bypass-hook-trust') && !args.includes('hooks.state'));
}

const lost = Symbol('CLI identity lost');

function requireIdentity(matches, retained) {
  if (!matches && retained) throw lost;
  requireProof(matches);
}

// macOS can deny setuid ps. Only the launcher's own ChildProcess has an independently observed lifetime.
function directChild(pid, launcher, runId, retained) {
  requireProof(uuid.test(runId));
  const parent = ['-P', String(launcher)];
  const args = system('/usr/bin/pgrep', [...parent, '-fl', 'mcp_servers[.]fkit_roles[.]args=.*' + runId]);
  requireProof(args.startsWith(pid + ' '));
  verifyArgs(args, runId);
  const name = system('/usr/bin/pgrep', [...parent, '-x', 'codex']).trim();
  if (!retained && !name && system('/usr/bin/pgrep', [...parent, '-x', 'node']).trim().split('\n').includes(String(pid))) return null;
  requireProof(name === String(pid));
  const images = macDescriptors(pid, 'txt').filter(f => f.t === 'REG' && f.n && native({ exe: f.n }));
  requireProof(images.length === 1 && images[0].D && images[0].i);
  const key = hash(JSON.stringify([launcher, pid, args, images[0].D, images[0].i]));
  if (retained && retained.key !== key) throw lost;
  return { pid, key, direct: true };
}

function lineage({ pid, launcher, runId }, retained) {
  // A different observation method cannot prove replacement of the original process.
  if (retained?.direct) return directChild(pid, launcher, runId, retained);
  const entry = processInfo(pid);
  if (!entry && !retained) return directChild(pid, launcher, runId, retained);
  requireProof(entry);
  requireIdentity(entry.parent === launcher, retained);
  let cli = entry;
  if (!native(entry)) {
    const child = retained ? String(retained.pid) : system('/usr/bin/pgrep', ['-P', String(pid)]).trim();
    // A package launcher can still be resolving the native executable on the first sample.
    if (!child) return null;
    requireProof(/^[1-9]\d*$/.test(child) && Number.isSafeInteger(Number(child)));
    cli = processInfo(Number(child));
    requireProof(cli);
    requireIdentity(cli.parent === pid && native(cli), retained);
  }
  const key = hash(JSON.stringify([entry, cli]));
  if (retained && retained.key !== key) throw lost;
  const args = process.platform === 'linux' ? readFileSync('/proc/' + cli.pid + '/cmdline', 'utf8')
    : system('/bin/ps', ['-ww', '-p', String(cli.pid), '-o', 'command=']);
  verifyArgs(args, runId);
  return { pid: cli.pid, key };
}

function macDescriptors(pid, select) {
  const output = system('/usr/sbin/lsof', ['-nP', '-a', '-p', String(pid),
    ...(select ? ['-d', select] : []), '-F0pftaiDn']);
  const rows = output.split('\0\n');
  requireProof(rows.shift() === 'p' + pid && rows.pop() === '');
  return rows.map(row => Object.fromEntries(row.split('\0').map(s => [s[0], s.slice(1)])));
}

function macFiles(pid, dir, discover) {
  const files = macDescriptors(pid, discover ? null : 'cwd');
  const identity = file => BigInt(file.D) + ':' + BigInt(file.i);
  const cwd = files.filter(file => file.f === 'cwd');
  requireProof(cwd.length === 1 && cwd[0].t === 'DIR' && identity(cwd[0]) === dir);
  if (!discover) return;
  return files.filter(file => file.t === 'REG' && ['u', 'w'].includes(file.a) &&
    /^\d+$/.test(file.f) && file.n && journal.test(basename(file.n)))
    .map(file => ({ path: file.n, file: identity(file) }));
}

function linuxFiles(pid, dir, discover) {
  const proc = '/proc/' + pid;
  requireProof(id(statSync(proc + '/cwd', { bigint: true })) === dir);
  if (!discover) return;
  const entries = opendirSync(proc + '/fd');
  const files = [];
  try {
    for (let count = 0, entry; (entry = entries.readSync()); count++) {
      requireProof(count < 4096);
      const fd = proc + '/fd/' + entry.name;
      let path;
      try { path = readlinkSync(fd); }
      catch (e) { if (e.code === 'ENOENT') continue; throw e; }
      if (!journal.test(basename(path))) continue;
      const flags = /^flags:\s+([0-7]+)$/m.exec(readFileSync(proc + '/fdinfo/' + entry.name, 'utf8'));
      requireProof(flags);
      if (parseInt(flags[1], 8) & 3) files.push({ path, file: id(statSync(fd, { bigint: true })) });
    }
  } finally { entries.closeSync(); }
  return files;
}

function filesFor(pid, dir, discover) {
  return process.platform === 'linux' ? linuxFiles(pid, dir, discover) : macFiles(pid, dir, discover);
}

function ownerCall(payload, state, forms) {
  if (!forms || !['mcp_tool_call_begin', 'mcp_tool_call_end'].includes(payload.type)) return;
  const { invocation, call_id, turn_id } = payload;
  if (invocation?.server !== 'fkit_roles' || invocation.tool !== 'fkit_ask_owner') return;
  requireProof(state.context && turn_id === state.turn && typeof call_id === 'string' && call_id.trim());
  if (payload.type === 'mcp_tool_call_begin') {
    requireProof(!state.call);
    state.call = hash(call_id);
    return;
  }
  requireProof(state.call === hash(call_id));
  delete state.call;
  const result = payload.result?.Ok;
  if (!result || Object.keys(payload.result).length !== 1 || result.isError !== false ||
      result.content?.length !== 1 || result.content[0].type !== 'text') return;
  const answer = JSON.parse(result.content[0].text);
  if (answer?.action === 'accept' && answer.answered === true &&
      (answer.kind === undefined || answer.kind === 'custom' && typeof answer.comment === 'string' && answer.comment.trim()) &&
      typeof answer.answer === 'string' && answer.answer.trim()) state.ready = true;
}

function record({ type, timestamp, payload }, state, request, sid) {
  const time = Date.parse(timestamp);
  requireProof(typeof timestamp === 'string' && time >= (state.time ?? request.started) && time <= Date.now());
  state.time = time;
  requireProof(typeof type === 'string' && payload && typeof payload === 'object' && !Array.isArray(payload));
  if (!state.offset) {
    const start = Date.parse(payload.timestamp);
    requireProof(type === 'session_meta' && payload.id === sid && uuid.test(sid) &&
      payload.source === 'cli' && payload.originator === 'codex-tui' && payload.cwd === request.pin.root &&
      start >= request.started && start <= time && !payload.forked_from_id && !payload.parent_thread_id &&
      'codex-cli ' + payload.cli_version === request.version);
    return;
  }
  requireProof(type !== 'session_meta' && (payload.session_id === undefined || payload.session_id === sid) &&
    (payload.thread_id === undefined || payload.thread_id === sid));
  if (type === 'turn_context') {
    requireProof(state.turn && payload.turn_id === state.turn && payload.cwd === request.pin.root);
    state.context = true;
    return;
  }
  if (type === 'response_item') {
    requireProof(state.turn && ['additional_tools', 'message', 'reasoning'].includes(payload.type));
    return;
  }
  if (type === 'world_state' || type === 'token_usage_record') {
    requireProof(state.turn && (type === 'world_state' ? payload.turn_id === undefined : payload.turn_id === state.turn));
    return;
  }
  requireProof(type === 'event_msg');
  requireProof(typeof payload.type === 'string');
  if (payload.type === 'task_started') {
    requireProof(!state.turn && typeof payload.turn_id === 'string' && uuid.test(payload.turn_id));
    state.turn = payload.turn_id;
    return;
  }
  if (payload.type === 'item_completed') {
    requireProof(state.context && payload.thread_id === sid && payload.turn_id === state.turn);
    if (payload.item?.type === 'UserMessage') state.user = true;
    else if (payload.item?.type === 'AgentMessage') {
      requireProof(state.user);
      state.agent = true;
    } else if (payload.item?.type === 'HookPrompt') {
      // A blocked Stop continues this turn. Only a subsequent answer can qualify.
      requireProof(state.agent);
      delete state.agent;
    } else requireProof(payload.item?.type === 'Reasoning');
    return;
  }
  if (payload.type === 'task_complete') {
    requireProof(state.context && payload.turn_id === state.turn && !state.call &&
      payload.error == null && (payload.success === undefined || payload.success === true) &&
      (payload.status === undefined || payload.status === 'completed'));
    if (request.text && state.user && state.agent &&
        typeof payload.last_agent_message === 'string' && payload.last_agent_message.trim()) state.ready = true;
    delete state.turn;
    delete state.context;
    delete state.user;
    delete state.agent;
  } else if (request.forms && ['mcp_tool_call_begin', 'mcp_tool_call_end'].includes(payload.type)) {
    ownerCall(payload, state, request.forms);
  } else requireProof(['thread_settings_applied', 'token_count'].includes(payload.type));
}

function verifyJournalHome(home, path) {
  requireProof(home && realpathSync.native(home) === home && path.startsWith(join(home, 'sessions') + '/'));
}

// Only complete lines advance the cursor. Neither assistant text nor partial records leave this process.
function readJournal({ path, file }, request) {
  const state = request.cursor ?? { file, offset: 0 };
  const sid = journal.exec(basename(path))?.[1];
  requireProof(sid && state.file === file && path.startsWith('/') && realpathSync.native(path) === path);
  verifyJournalHome(request.home, path);
  const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const check = () => {
      const st = fstatSync(fd, { bigint: true });
      requireProof(st.isFile() && st.uid === BigInt(process.getuid()) && st.nlink === 1n && id(st) === file && id(attrs(path)) === file &&
        st.birthtimeMs >= BigInt(request.started) && st.size >= state.offset);
      return st;
    };
    const length = Math.min(limit, Number(check().size) - state.offset);
    const bytes = Buffer.alloc(length);
    let used = 0;
    while (used < length) {
      const n = readSync(fd, bytes, used, length - used, state.offset + used);
      requireProof(n);
      used += n;
    }
    let start = 0;
    for (let end; (end = bytes.indexOf(10, start)) >= 0; start = end + 1) {
      const line = new TextDecoder('utf8', { fatal: true }).decode(bytes.subarray(start, end));
      record(JSON.parse(line), state, request, sid);
      state.offset += end + 1 - start;
      if (state.ready) break;
    }
    requireProof(start || state.ready || length < limit);
    check();
    if (state.ready) verifyJournalHome(request.home, path);
    return state;
  } finally { closeSync(fd); }
}

export function observe(request) {
  const { pin, model, retained, cursor, discover } = request;
  if (model) return project(pin, model);
  let cli;
  try { cli = lineage(request, retained); }
  catch (err) {
    if (retained) {
      if (err === lost) return { lost: true };
      // A failed process listing alone cannot distinguish a transient error from a reaped child.
      try { process.kill(retained.pid, 0); }
      catch (error) { if (error.code === 'ESRCH') return { lost: true }; }
    }
    throw err;
  }
  if (!cli && discover && !retained) return {};
  const files = filesFor(cli.pid, pin.dir, discover);
  if (!discover) return { cli };
  if (!files.length && !cursor) return { cli };
  requireProof(files.length === 1);
  const next = readJournal(files[0], request);
  lineage(request, cli);
  const after = filesFor(cli.pid, pin.dir, true);
  requireProof(after.length === 1 && after[0].file === next.file);
  return { cli, cursor: next };
}

export async function follow({ controller, pin, model, probe, sample, version, link, ...run }) {
  const { signal } = controller;
  const key = process.platform + '/' + version;
  const text = supportsBoardText(version), forms = verifiedForms.has(key);
  if ((!text && !forms) || await sample !== true || signal.aborted) return;
  const home = process.env.CODEX_HOME ?? join(homedir(), '.codex');
  let retained, cursor;
  while (!cursor?.ready) {
    const observed = await probe({ ...run, pin, version, home, text, forms, discover: true, retained, cursor }, signal);
    if (signal.aborted || !observed || observed.lost) return;
    retained = observed.cli;
    cursor = observed.cursor;
    if (!cursor?.ready) await delay(1000, undefined, { signal });
  }

  const { openBoardSession } = await import('../bin/fkit-board.mjs');
  let backoff = 250, recovering = false;
  while (!signal.aborted) {
    const attempt = new AbortController();
    const active = AbortSignal.any([signal, attempt.signal]);
    const end = Date.now() + 45000, start = performance.now();
    const timer = setTimeout(() => attempt.abort(), 45000);
    let admitted = false;
    const live = async (phase, connection) => {
      const checking = AbortSignal.any([active, connection]);
      if (phase !== 'renew' && await probe({ pin, model }, checking) !== true) {
        if (!checking.aborted) controller.abort();
        return false;
      }
      const evidence = await probe({ ...run, pin, retained }, checking);
      if (checking.aborted) return false;
      if (!evidence) return false;
      if (evidence.lost || evidence.cli?.key !== retained.key) {
        controller.abort();
        return false;
      }
      return admitted || (Date.now() < end && performance.now() - start < 45000);
    };
    try {
      if (await live('start', active)) {
        const session = await openBoardSession({ pin, signal: active, live, runId: link ? run.runId : undefined });
        admitted = true;
        recovering = true;
        clearTimeout(timer);
        backoff = 250;
        await session.closed;
      }
    } catch {
      // A lost control or competing bind can recover only while the original CLI still owns this run.
    } finally {
      clearTimeout(timer);
      attempt.abort();
    }
    // Bind races already retry inside the original admission deadline.
    if (!recovering || signal.aborted) return;
    await delay(backoff, undefined, { signal });
    backoff = Math.min(backoff * 2, 10000);
  }
}
