#!/usr/bin/env node
// ⛔ ONE GRAMMAR FOR SPRINT STATUS. conventions/sprint-status-vocabulary.md, under "The carrier — the
// line-3 banner": "The recognizer has exactly one implementation, in `dashboard.sh`. Do not re-state
// the regex anywhere else." So this file contains NO banner regex and none of the banner's markers.
// Open boards get identity AND status from the dashboard selection grammar; archived boards take
// their status from LOCATION, which the same convention names as the second carrier under "Location —
// the second carrier". So no banner marker, the banner's blockquoted-heading prefix, or the in-progress
// status literal may appear anywhere in this file — comments included; nothing here needs to quote
// those tokens to explain itself.
//
// ⚠️ TASK status is a DIFFERENT vocabulary and IS read here, deliberately. The convention's "Tell a
// task status from a sprint status by POSITION" rule is what makes that legitimate: a task status is
// the `## Status` field of a brief, a sprint status is a blockquoted H2 on line 3 of a board. Reading
// the former is not a second implementation of the latter. Only two task markers are ever matched
// (`🔄` and `🚧`); the rest of a task's status comes from which folder the task's directory is in,
// because the folder is the key (ADR-029) and the movers move folders.
//
import { createHash, randomBytes } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { once } from 'node:events';
import { createServer, request } from 'node:http';
import { isIPv4, isIPv6 } from 'node:net';
import { accessSync, constants, existsSync, closeSync, fstatSync, lstatSync, openSync, opendirSync, readSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { realpath, lstat } from 'node:fs/promises';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';

const DEFAULT_PORT = 8585;

// aiboard's own column vocabulary. NOT fkit's task vocabulary — the mapping between the two is
// mapTaskStatus() below, and it invents no value: `🚧 Blocked` rides aiboard's NATIVE `blocked` chip
// rather than becoming a fifth column, and `➡️ Moved` never reaches here at all (it is a row
// disposition, never a brief status — measured zero across all 411 briefs).
const COLUMNS = ['backlog', 'in-progress', 'done', 'cancelled'];

const TASK_BOARDS = ['backlog', 'done', 'cancelled'];
const TASK_DIR_RE = /^(\d{4})-/;
const TASK_ID_RE = /^\d{4}$/;

// The brief fields this reader consumes: the heading line, then the first NON-BLANK line under it.
// Briefs are written both with and without a blank line between the two, so `\n+` spans either.
//
// ⚠️ The `(?!## )` is what stops an EMPTY field from EATING the next heading. Without it, `## Priority`
// + blank + `## Status` matched with `## Status` as Priority's VALUE: the value was then discarded as
// bogus, but the regex had already CONSUMED the heading, so `## Status` was never matched as a field
// and the task's real status vanished. The lookahead makes the match fail at that position instead,
// so the scan resumes and finds `## Status`. Verified a no-op across all 411 live briefs.
const FIELD_RE = /^## (ID|Sprint|Priority|Status|Owner)[^\S\n]*\n+(?!## )([^\n]+)/gm;

// ⚠️ The exact marker `dashboard.sh` stamps on `select-active` output. Its own contract note says a
// consumer reading an unknown shape must REFUSE rather than guess, so an unrecognised marker is a
// startup failure here, not a silent degrade to `unresolved`.
const DASHBOARD_MARKER = '⟦fkit-dashboard v2⟧';

const DASHBOARD_TIMEOUT_MS = 30000;

// ── Path discovery — nothing is hard-coded to a machine ──────────────────────────────────────────

// fkit's root: walk up from this file until a directory holding `ai-agents/` is found.
export function findRoot(from = dirname(fileURLToPath(import.meta.url))) {
  let dir = resolve(from);
  for (;;) {
    if (existsSync(join(dir, 'ai-agents', 'tasks')) && existsSync(join(dir, 'ai-agents', 'sprints'))) return dir;
    const up = dirname(dir);
    if (up === dir) throw new Error(`fkit-board: no ai-agents/ tree found above ${from}`);
    dir = up;
  }
}

// `dashboard.sh` lives in the CANONICAL `claude/` tree. ⚠️ The `.claude/` copy is gitignored and
// re-created by fkit-claude-init.sh, so it is absent on the clean checkout this reader must start on;
// it is accepted as a fallback and never as the first choice.
export function findDashboard(root) {
  for (const rel of [join('claude', 'skills', 'fkit-status', 'dashboard.sh'),
                     join('.claude', 'skills', 'fkit-status', 'dashboard.sh')]) {
    const p = join(root, rel);
    if (existsSync(p)) return p;
  }
  throw new Error('fkit-board: dashboard.sh not found under claude/skills/fkit-status/ or '
    + '.claude/skills/fkit-status/. Sprint status has exactly one recognizer and this reader will not '
    + 'guess at it.');
}

// aiboard's web UI: by default the page copied into fkit at vendor/aiboard/ (ADR-058; provenance in
// its README), so `fkit board` works with no aiboard checkout anywhere.
//
// ⚠️ An EXPLICIT path that does not exist is an ERROR, never a fall-through to the default. Serving
// some other file because the one the owner named was missing is exactly the silent wrong answer the
// plan forbids.
export function resolveAiboard({ flag, env, home }) {
  // ⚠️ isFile, not exists. `existsSync` is TRUE for a DIRECTORY, so `--aiboard /some/dir` resolved,
  // the server started, and `/` then died with an EISDIR 500 — instead of the non-zero exit naming
  // all three ways that this function promises. What is being resolved is a FILE to serve.
  // R_OK too: a chmod-000 file is still a file, and would pass startup only to 500 on every GET /.
  const isFile = (p) => {
    try { accessSync(p, constants.R_OK); return statSync(p).isFile(); } catch { return false; }
  };
  const vendored = resolve(join(home, 'vendor', 'aiboard', 'index.html'));
  const fail = (why) => {
    const e = new Error(
      `fkit-board: ${why}\n`
      + 'It serves aiboard\'s web/index.html, chosen in this order:\n'
      + '  1. --aiboard <path>            (highest precedence)\n'
      + '  2. FKIT_AIBOARD=<path>         (environment)\n'
      + `  3. fkit's own copy             ${vendored}`);
    e.code = 'AIBOARD_UNRESOLVED';
    return e;
  };
  // `--aiboard "$UNSET"` is an explicit, empty path — refused like `--root ""`, not read as "not given".
  if (flag === '') throw fail('--aiboard was given an empty path.');
  if (flag !== undefined) {
    if (!isFile(flag)) throw fail(`--aiboard ${flag} is not a readable file.`);
    return { path: resolve(flag), how: '--aiboard' };
  }
  if (env) {
    if (!isFile(env)) throw fail(`FKIT_AIBOARD=${env} is not a readable file.`);
    return { path: resolve(env), how: 'FKIT_AIBOARD' };
  }
  if (isFile(vendored)) return { path: vendored, how: 'vendored' };
  throw fail('fkit\'s own copy of aiboard\'s page is missing, so this fkit install looks broken; '
    + '`fkit update` restores it.');
}

// The tree to READ. No flag → `cwd`, the folder this runs in, with no walk up: like every other fkit
// command, and a walk up could quietly serve some parent's tree (one in `~`, say).
//
// ⚠️ The same rule as resolveAiboard: a path that does not resolve is an ERROR, never a
// fall-through to fkit's own tree — serving one project's board under another's name is the silent
// wrong answer. isDirectory, not exists: a FILE named like the project must not pass. Every missing
// piece is named in one message, so a half-built tree is not fixed one error at a time.
export function resolveRoot({ flag, cwd = process.cwd() }) {
  // Preserve kernel resolution of aliases before ".." even in a helper started elsewhere.
  const original = flag === undefined ? cwd : !flag || isAbsolute(flag) ? flag : cwd + '/' + flag;
  let dir;
  try { if (original) dir = realpathSync.native(original); } catch {}
  const missing = [], unreadable = [];
  if (!dir) missing.push(flag === '' ? 'a path (it was given an empty string)' : 'the directory itself (no such path)');
  else {
    try {
      begin(identify(dir));
      for (const [folder, children] of [['tasks', TASK_BOARDS], ['sprints', ['done', 'cancelled']]]) {
        const path = join(dir, 'ai-agents', folder);
        if (!optionalStat(path)?.isDirectory()) { missing.push('ai-agents/' + folder + '/'); continue; }
        const names = entries(path);
        for (const child of children) if (names.includes(child)) entries(join(path, child));
      }
      verifyScan();
    } catch { unreadable.push('ai-agents (unsafe, missing or unreadable)'); }
  }
  if (missing.length || unreadable.length) {
    const label = flag === undefined ? `the current directory (${cwd})` : `--root ${JSON.stringify(flag)}`;
    const e = new Error(
      `fkit-board: ${label} is not a readable fkit project tree.\n`
      + (missing.length ? `  missing: ${missing.join(', ')}\n` : '')
      + (unreadable.length ? `  unreadable: ${unreadable.join(', ')}\n` : '')
      + 'It must be a directory holding both ai-agents/tasks/ and ai-agents/sprints/. '
      + 'fkit-board does not fall back to its own tree.'
      + (flag === undefined
        ? '\nRun `fkit board` in your project\'s folder (the one holding `ai-agents/`), or pass --root <path>.'
        : ''));
    e.code = 'ROOT_UNRESOLVED';
    throw e;
  }
  return { path: dir, how: flag === undefined ? 'cwd' : '--root' };
}

// ── Reading fkit's tree ──────────────────────────────────────────────────────────────────────────

function fields(text) {
  const out = {};
  for (const m of text.matchAll(FIELD_RE)) {
    const value = m[2].trim();
    // ⚠️ An EMPTY field followed by the next heading would otherwise capture that heading as its
    // value. First occurrence wins, matching the brief template's one-field-once shape.
    if (value === '' || value.startsWith('## ') || out[m[1]] !== undefined) continue;
    out[m[1]] = value;
  }
  return out;
}

// A board id usable as aiboard's `sprint` key. `Sprint 11` → `S-011`; `Backlog` → `BACKLOG`.
// ⚠️ A non-numeric sprint suffix (`Sprint 4c`) passes through UNPADDED rather than being coerced —
// `Sprint 4` and `Sprint 4c` are different sprints and must not collide.
export function boardId(identity) {
  if (!identity) return null;
  if (/^Backlog\b/.test(identity)) return 'BACKLOG';
  const m = /^Sprint\s+(\S+)/.exec(identity);
  if (!m) return null;
  return /^\d+$/.test(m[1]) ? `S-${m[1].padStart(3, '0')}` : `S-${m[1]}`;
}

// ⚠️ `plan-sprint-N.md` is an older board-naming convention, and dashboard.sh's file-name rung accepts
// exactly that one prefix (ADR-040 §3) — so an ARCHIVED `plan-sprint-4.md` keeps the `S-004` it had
// while open, when its H1 title and file name agree (an open board's id comes from its H1 first), and
// its tasks stay attached (task 0415). `plan-` is stripped only before `sprint-`.
// ⛔ The H1 is deliberately NOT read here: identity has one grammar, in dashboard.sh (ADR-041 §5).
function boardIdFromFile(file) {
  const stem = basename(file, '.md');
  if (stem === 'backlog') return 'BACKLOG';
  return boardId(stem.replace(/^(?:plan-)?sprint-/, 'Sprint ')) || `S-${stem}`;
}

// fkit's six-value task vocabulary → aiboard's four columns + its native `blocked` chip.
// ⛔ No value is invented. The FOLDER is authoritative (the movers move folders, ADR-029), with the
// single exception that an in-progress brief still sitting in backlog/ shows in-progress.
function mapTaskStatus(board, statusField) {
  if (board === 'backlog' && statusField.startsWith('🔄')) return 'in-progress';
  return board;
}

const MiB = 1024 * 1024;
const MAX_FILE = 8 * MiB;
const MAX_RESULT = 16 * MiB;
const clean = { PATH: '/usr/bin:/bin', LC_ALL: 'C' };
const attrs = name => lstatSync(name, { bigint: true, throwIfNoEntry: false });
const stamp = st => st && `${st.dev}:${st.ino}:${st.size}:${st.mtimeNs}:${st.ctimeNs}:${st.nlink}`;
function ensure(ok, message = 'Unsafe or changed project data') {
  if (!ok) throw new Error(message);
}

function enter(name, expected) {
  const before = directoryId(attrs(name));
  ensure(!expected || before === expected);
  process.chdir(name);
  ensure(directoryId(attrs('.')) === before);
  return before;
}

function atRoot(pin, fn) {
  const from = process.cwd();
  try {
    enter(pin.root, pin.dir);
    return fn();
  } finally { process.chdir(from); }
}

// Each descent holds the actual parent during lookup.
function under(pin, path, fn) {
  const rel = relative(pin.root, path).split('/');
  ensure(rel[0] === 'ai-agents' && !rel.includes('..'));
  const leaf = rel.pop();
  const parents = [];
  return atRoot(pin, () => {
    let id = pin.dir;
    for (const name of rel) {
      if (!attrs(name)) return undefined;
      parents.push([name, id]);
      id = enter(name, parents.length === 1 ? pin.tree : null);
    }
    const result = fn(leaf);
    while (parents.length) {
      const [name, parent] = parents.pop();
      enter('..', parent);
      ensure(directoryId(attrs(name)) === id);
      id = parent;
    }
    return result;
  });
}

let scan;
function begin(pin) {
  scan = { pin, input: 64 * MiB, entries: 100000, seen: new Map() };
}

function inspect(path, fn = (_, st) => st) {
  return under(scan.pin, path, name => {
    const st = attrs(name);
    ensure(!st || (!st.isSymbolicLink() && (!st.isFile() || st.nlink === 1n)));
    if (st?.isFile()) ensure(st.size <= MAX_FILE, 'File exceeds board limit');
    if (st && name === 'ai-agents' && path === join(scan.pin.root, name))
      ensure(directoryId(st) === scan.pin.tree);
    const ver = stamp(st);
    if (!st && scan.seen.get(path)) throw Object.assign(Error('Project data moved'), { moved: true });
    if (scan.seen.has(path)) ensure(scan.seen.get(path) === ver);
    else scan.seen.set(path, ver);
    return fn(name, st);
  });
}

function verifyScan() {
  let changed = false;
  for (const [path, version] of scan.seen) {
    const current = under(scan.pin, path, name => stamp(attrs(name)));
    if (current !== version && !current) throw Object.assign(Error('Project data moved'), { moved: true });
    changed ||= current !== version;
  }
  checkIdentity(scan.pin);
  ensure(!changed);
}

function optionalStat(path) { return inspect(path); }

// A mover can win between listing and the first stat, before scan.seen has a version.
function listedStat(path) {
  const st = optionalStat(path);
  if (!st) throw Object.assign(Error('Project data moved'), { moved: true });
  return st;
}

function entries(dir) {
  return inspect(dir, (name, st) => {
    if (!st) return [];
    const parent = directoryId(attrs('.'));
    const id = enter(name, directoryId(st));
    const stream = opendirSync('.', { encoding: 'buffer', bufferSize: 16 });
    const names = [];
    try {
      for (let item; (item = stream.readSync());) {
        ensure(--scan.entries >= 0 && (scan.input -= item.name.length) >= 0, 'Board directory limit exceeded');
        const text = item.name.toString();
        ensure(Buffer.from(text).equals(item.name));
        names.push(text);
      }
    } finally { stream.closeSync(); }
    enter('..', parent);
    ensure(directoryId(attrs(name)) === id);
    return names.sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
  }) ?? [];
}

function readIfPresent(path) {
  return inspect(path, (name, st) => {
    if (!st?.isFile()) return null;
    const fd = openSync(name, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    try {
      const verify = () => {
        const file = fstatSync(fd, { bigint: true });
        ensure(file.isFile() && file.nlink === 1n && stamp(st) === stamp(file) && stamp(attrs(name)) === stamp(file));
      };
      verify();
      const length = Number(st.size);
      ensure((scan.input -= length) >= 0, 'Board input limit exceeded');
      const bytes = Buffer.allocUnsafe(length + 1);
      let size = 0;
      while (size <= length) {
        const count = readSync(fd, bytes, size, length + 1 - size);
        if (!count) break;
        size += count;
      }
      verify();
      ensure(size === length);
      return bytes.toString('utf8', 0, size);
    } finally { closeSync(fd); }
  }) ?? null;
}

function listTaskDirs(root) {
  const out = [];
  for (const board of TASK_BOARDS) {
    const dir = join(root, 'ai-agents', 'tasks', board);
    for (const name of entries(dir)) {
      const m = TASK_DIR_RE.exec(name);
      if (!m) continue;
      const path = join(dir, name);
      if (!listedStat(path).isDirectory()) continue;
      const brief = join(path, 'brief.md');
      const file = optionalStat(brief);
      if (!file?.isFile()) continue;
      const labels = ['plan', 'review', 'worklog'].filter(label => optionalStat(join(path, label + '.md'))?.isFile());
      out.push({ id: m[1], board, name, path, brief, version: stamp(file), labels });
    }
  }
  return out;
}

function boardFileVersion(path) {
  const file = listedStat(path);
  return file.isFile() ? `${file.dev}:${file.ino}:${file.size}:${file.mtimeNs}:${file.ctimeNs}` : null;
}

function listBoardFiles(root) {
  const sprints = join(root, 'ai-agents', 'sprints');
  const out = [];
  const scan = (dir, location) => {
    for (const name of entries(dir)) {
      // The dashboard's open-board glob excludes dotfiles, so they cannot have candidates.
      if (!name.endsWith('.md') || (location === 'open' && name.startsWith('.'))) continue;
      const path = join(dir, name);
      const version = boardFileVersion(path);
      if (version) out.push({ name, path, location, version });
    }
  };
  scan(sprints, 'open');
  scan(join(sprints, 'done'), 'done');
  scan(join(sprints, 'cancelled'), 'cancelled');
  return out;
}

function readTask(entry) {
  const text = readIfPresent(entry.brief);
  if (text === null) return null;
  const f = fields(text);
  const h1 = /^# (.+)$/m.exec(text);
  const statusField = f.Status || '';
  const blocked = statusField.startsWith('🚧');
  const labels = [];
  if (statusField.includes('agent-closed')) labels.push('agent-closed');
  if (blocked) labels.push('blocked');
  labels.push(...entry.labels);
  if (!optionalStat(entry.brief)?.isFile()) return null;
  return {
    // ⚠️ The id is the FOLDER's 4-digit key and always a JSON STRING. aiboard's T-023 (all-digit
    // front-matter coerced to an int, `0013` → `13`) fires on aiboard's WRITE path, which this reader
    // never reaches — but the id must still survive the read path intact, so it is never Number()'d.
    id: entry.id,
    title: h1 ? h1[1].trim() : entry.name,
    status: mapTaskStatus(entry.board, statusField),
    sprint: boardId(f.Sprint),
    // ⛔ The board's REAL priority, not a flattened `medium`. `—` where a brief states none — that is
    // aiboard's own glyph for absence, and it is not one of fkit's status values.
    priority: f.Priority || '—',
    assignee: f.Owner || null,
    labels,
    blocked,
    blocked_by: [],
    blockers: [],
    // ⛔ Briefs carry no timestamps. A file mtime is a DIFFERENT claim and is not dressed up as one.
    created: null,
    updated: null,
    last_activity: null,
    stale: false,
    // ⛔ fkit has no comment store.
    comments_count: 0,
    last_comment_by: null,
    needs_reply: false,
    folder: entry.name,
    path: entry.path,
  };
}

function sprintFrame(files) {
  const open = files.filter(file => file.location === 'open');
  const chunks = [];
  let remaining = MAX_FILE;
  function field(text) {
    const length = Buffer.byteLength(text);
    ensure(length <= 65536 && (remaining -= length + 1) >= 0, 'Dashboard input too large');
    chunks.push(Buffer.from(text + '\0'));
  }
  field(String(open.length));
  const keys = new Set();
  for (const { name, text } of open) {
    const key = dashboardKey(name);
    ensure(!/[\n\t\r]/.test(name) && !keys.has(key) && !text.includes('\0'), 'Ambiguous dashboard input');
    keys.add(key);
    field(name);
    let start = 0;
    for (let i = 0; i < 3; i++) {
      const end = text.indexOf('\n', start);
      if (i !== 1) field(text.slice(start, end < 0 ? undefined : end));
      start = end < 0 ? text.length : end + 1;
    }
  }
  return Buffer.concat(chunks);
}

function selectActive(root, dashboard, files) {
  const script = Buffer.isBuffer(dashboard) ? dashboard : readFileSync(dashboard);
  const frame = sprintFrame(files);
  const r = spawnSync('/bin/bash', ['--noprofile', '--norc', '-c',
    'IFS= read -r -d "" script || exit 1; exec 3<&0; eval "$script"', 'dashboard.sh', 'select-framed', 'v1'],
    { cwd: root, env: clean, input: Buffer.concat([script, Buffer.from([0]), frame]),
      maxBuffer: MAX_RESULT, encoding: 'utf8', timeout: DASHBOARD_TIMEOUT_MS, killSignal: 'SIGKILL' });
  const problems = [];
  const byFile = new Map();
  if (r.error || ![0, 3].includes(r.status)) {
    problems.push('dashboard.sh could not be run.');
    return { byFile, problems, code: null };
  }
  const stdout = r.stdout || '';
  if (!stdout.includes(DASHBOARD_MARKER)) {
    problems.push(`dashboard.sh did not emit ${DASHBOARD_MARKER}; sprint status is not being read.`);
    return { byFile, problems, code: r.status };
  }
  for (const [line] of stdout.matchAll(/[^\n]+/g)) {
    if (!line.startsWith('candidate ')) continue;
    const rec = {};
    for (const m of line.matchAll(/(\w+)="([^"]*)"/g)) rec[m[1]] = m[2];
    if (rec.file) byFile.set(rec.file, byFile.has(rec.file) ? null : rec);
  }
  return { byFile, problems, code: r.status };
}

function dashboardKey(name) {
  return name.replaceAll('"', "'");
}

function captureBoards(files) {
  return files.map(f => {
    const text = readIfPresent(f.path);
    ensure(text !== null && boardFileVersion(f.path) === f.version);
    return { ...f, text };
  });
}

function readBoards(root, dashboard, boardFiles, tasks) {
  const present = captureBoards(boardFiles);
  const { byFile, problems } = selectActive(root, dashboard, present);
  const groups = new Map();
  for (const task of tasks) {
    if (!groups.has(task.sprint)) groups.set(task.sprint, {
      members: [], counts: Object.fromEntries(COLUMNS.map(c => [c, 0])),
    });
    const group = groups.get(task.sprint);
    group.members.push(task.id);
    group.counts[task.status]++;
  }
  let membership = MAX_RESULT;
  const boards = present.map(f => {
    let identity = '';
    let status;
    if (f.location === 'open') {
      const sel = byFile.get(dashboardKey(f.name));
      identity = sel?.identity || '';
      status = sel?.status || 'unresolved';
      if (sel === null) problems.push(`${f.name}: ambiguous candidate records from dashboard.sh.`);
      else if (!sel) problems.push(`${f.name}: no candidate record from dashboard.sh.`);
      else if (!sel.status) problems.push(`${f.name}: no candidate status from dashboard.sh.`);
    } else {
      // ⛔ LOCATION is the second carrier of the two terminal states. No banner is parsed here and no
      // extra subprocess is spent: `sprints/done/` is Done, `sprints/cancelled/` is Cancelled.
      status = f.location === 'done' ? 'Done' : 'Cancelled';
    }
    const id = (identity && boardId(identity)) || boardIdFromFile(f.name);
    const end = f.text.indexOf('\n');
    const title = f.text.slice(0, end < 0 ? undefined : end);
    const { members, counts } = groups.get(id) ?? { members: [], counts: Object.fromEntries(COLUMNS.map(c => [c, 0])) };
    ensure((membership -= members.length * 7 + 2) >= 0, 'Board membership limit exceeded');
    return {
      id,
      title: (title || f.name).replace(/^#+\s*/, '').trim().slice(0, 120),
      // ⚠️ The canonical status string, VERBATIM: exactly what `dashboard.sh` resolved for an open
      // board, or the location constant for an archived one. `unresolved` renders as `unresolved` and
      // is NEVER silently reported as `Backlog` or as active.
      status,
      identity: identity || null,
      // ⛔ NULL, DELIBERATELY. fkit's board format has NO goal field. Line 3 is the STATUS BANNER, so
      // publishing it here put the status in a field labelled "Goal" on every sprint card and in the
      // drawer's <dt>Goal</dt> — and stripping its blockquoted-heading prefix to do so was a SECOND
      // read of the one-grammar carrier (see the header's ONE GRAMMAR note). Both are fixed by not
      // reading line 3 at all. ⚠️ The prefix is not quoted here: assertion C scans this file's
      // COMMENTS too, and nothing here needs to spell the grammar out to explain itself.
      // ⚠️ "The first non-blank line AFTER the banner" was considered and rejected: the banner is a
      // blockquote spanning many lines, so finding where it ENDS is exactly the grammar this file may
      // not re-derive. aiboard renders `s.goal ? … : '—'`, so null degrades to its own absence glyph.
      goal: null,
      start: null,
      end: null,
      tasks: members,
      created: null,
      updated: null,
      folder: f.name,
      path: f.path,
      progress: {
        total: members.length,
        counts,
        percent: members.length ? Math.round((100 * counts.done) / members.length) : 0,
        remaining: counts.backlog + counts['in-progress'],
      },
    };
  });

  // ⚠️ Two board FILES can map to one id (`backlog.md` + `sprint-backlog.md` both become BACKLOG). Both
  // then list the same tasks, and /api/sprints/<id> opens only the first — the other board is silently
  // shadowed. This SAYS so, as a warning: nothing is merged or renamed, and `ok` on /api/check is not
  // flipped by it (owner ruling for 0412; 0411's residual R10). Names are sprints-relative — no path.
  const claims = new Map();
  boards.forEach((b, i) => {
    const f = present[i];
    const name = f.location === 'open' ? f.name : `${f.location}/${f.name}`;
    if (!claims.has(b.id)) claims.set(b.id, []);
    claims.get(b.id).push(name);
  });
  const warnings = [...claims].filter(([, files]) => files.length > 1);
  return { boards, problems, warnings, probeFailed: problems.length > 0 };
}

function warningLinks(warnings, prefix = '') {
  return warnings.map(([id, files]) =>
    `board id ${id} is claimed by ${files.length} files (${files.join(', ')}): each lists the same `
    + `tasks, and ${prefix}/api/sprints/${encodeURIComponent(id)} opens only ${files[0]}.`);
}

// ── The snapshot, and its mtime cache ────────────────────────────────────────────────────────────

export function makeReader({ root, dashboard }) {
  return pinnedReader(identify(realpathSync.native(root)), dashboard);
}

function pinnedReader(pin, dashboard) {
  let reader;
  function read(operation, value) {
    for (let attempt = 0; ; attempt++) {
      try {
        checkIdentity(pin);
        begin(pin);
        reader ??= scannedReader({ root: pin.root, dashboard });
        const result = reader[operation](value);
        verifyScan();
        return result;
      } catch (err) {
        reader = null;
        if (attempt || !(err.code === 'ENOENT' || err.moved)) throw err;
      }
    }
  }
  return {
    snapshot: () => read('snapshot'),
    problems: () => read('problems'),
    warnings: () => read('warnings'),
    check: prefix => read('check', prefix),
    taskDetail: id => read('taskDetail', id),
    sprintDetail: id => read('sprintDetail', id),
  };
}

// IPC reads keep the scan open through the final transfer check.
function scannedReader({ root, dashboard }) {
  let cached = null;

  function snapshot() {
    // Only child buckets are optional. Missing data roots must never replace good cards with an empty board.
    for (const folder of ['tasks', 'sprints']) ensure(optionalStat(join(root, 'ai-agents', folder))?.isDirectory());
    const taskDirs = listTaskDirs(root);
    const boardFiles = listBoardFiles(root);
    // Moves preserve mtimes, and adding a label file leaves the brief untouched.
    const key = createHash('sha256');
    for (const [path, version] of scan.seen) key.update(JSON.stringify([path, version]));
    for (const item of [...taskDirs, ...boardFiles]) key.update(JSON.stringify(item));
    const digest = key.digest('hex');
    if (cached && cached.key === digest) return cached;

    const read = taskDirs.map((e) => [e, readTask(e)]).filter(([, t]) => t);
    const tasks = read.map(([, t]) => t);
    const { boards, problems, warnings, probeFailed } = readBoards(root, dashboard, boardFiles, tasks);
    const data = {
      root: join(root, 'ai-agents'),
      name: `${basename(root)} (read-only)`,
      statuses: COLUMNS,
      tasks,
      sprints: boards,
      generated: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
      // ⭐ aiboard's UI ACTS on this: it shows the read-only badge, disables the new-task and
      // new-sprint buttons, strips `draggable` off every card, and renders the drawer without a single
      // control. The read-only promise is kept in the UI as well as at the HTTP layer.
      read_only: true,
    };
    // ⚠️ FIRST occurrence wins, because `taskDetail` finds its card with `tasks.find()`, which also
    // takes the first. A Map built by `.map()` keeps the LAST, so two folders sharing a 4-digit id
    // (a botched move leaving a copy in both backlog/ and done/) served one task's title and status
    // beside the OTHER task's brief and worklog. Zero duplicates exist today; the two lookups now
    // agree by construction rather than by luck.
    const byId = new Map();
    for (const [e] of read) if (!byId.has(e.id)) byId.set(e.id, e);
    const snap = { key: digest, data, problems, warnings, byId, boardFiles, probeFailed };
    // A snapshot that skipped a moved file is never cached: its key can equal the settled tree's.
    cached = read.length === taskDirs.length && !probeFailed ? snap : null;
    return snap;
  }

  // A mover can still relocate a folder between the snapshot and the detail read.
  function taskDetail(id) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const snap = snapshot();
      const task = snap.data.tasks.find((t) => t.id === id);
      if (!task) { if (cached === snap || snap.probeFailed) return null; continue; }
      const entry = snap.byId.get(id);
      const brief = readIfPresent(entry.brief);
      const worklog = readIfPresent(join(entry.path, 'worklog.md'));
      // A brief gone after the worklog read means a missing worklog may only be the move, not absence.
      if (brief === null || !optionalStat(entry.brief)?.isFile()) { cached = null; if (snap.probeFailed) return null; continue; }
      return {
        ...task,
        brief,
        comments: [],
        worklog: worklog === null ? [] : [{ timestamp: '', author: 'worklog.md', text: worklog }],
      };
    }
    return null;
  }

  // The board markdown is capped, because the biggest board is 855,821 characters and the drawer is
  // not a file viewer. ⚠️ A cap that does not SAY it cut is the same class of fault as a status field
  // labelled "Goal": the board shows you something and does not tell you it is partial.
  //
  // ⚠️ The marker LEADS the text rather than trailing it, and that placement is load-bearing: aiboard
  // renders the description as `(s.description || '').replace(/^## Tasks[\s\S]*$/m, '')` — everything
  // from a `## Tasks` heading onward is STRIPPED. A trailing marker survives only while no board puts
  // `## Tasks` inside the cap (true today, luck tomorrow). A leading one always renders.
  const DESCRIPTION_CAP = 20000;

  function sprintDetail(id) {
    const n = (x) => x.toLocaleString('en-US');
    for (let attempt = 0; attempt < 2; attempt++) {
      const snap = snapshot();
      const board = snap.data.sprints.find((s) => s.id === id);
      if (!board) { if (cached === snap || snap.probeFailed) return null; continue; }
      if (snap.probeFailed) throw new Error('Dashboard probe failed');
      const full = readIfPresent(board.path);
      if (full === null) { cached = null; continue; }
      const cut = full.length > DESCRIPTION_CAP;
      return {
        ...board,
        description: cut
          ? `⚠️ … truncated, ${n(DESCRIPTION_CAP)} of ${n(full.length)} characters …\n\n`
            + full.slice(0, DESCRIPTION_CAP)
          : full,
        tasks_detail: snap.data.tasks.filter((t) => t.sprint === id),
      };
    }
    return null;
  }

  return {
    snapshot() {
      const snap = snapshot();
      if (snap.probeFailed) throw new Error('Dashboard probe failed');
      return snap.data;
    },
    problems: () => snapshot().problems,
    warnings: () => warningLinks(snapshot().warnings),
    check(prefix) {
      const { problems, warnings } = snapshot();
      return { ok: !problems.length, problems, warnings: warningLinks(warnings, prefix) };
    },
    taskDetail,
    sprintDetail,
  };
}

// ── The server ───────────────────────────────────────────────────────────────────────────────────

// A site whose DNS name is re-pointed at 127.0.0.1 is same-origin to the browser; only the Host header
// names it, and an IP literal cannot be rebound. Same rule as board/server's refuseCrossSite.
function hostNamesThisServer(hostHeader, ownHost) {
  const m = /^(\[[^\]]*\]|[^:[\]]+)(?::\d*)?$/.exec(hostHeader ?? '');
  const name = m ? m[1].toLowerCase() : null;
  const bare = name?.startsWith('[') ? name.slice(1, -1) : name;
  const own = ownHost == null ? null : String(ownHost).toLowerCase().replace(/^\[(.*)\]$/, '$1');
  return name === 'localhost' || (bare !== null && (isIPv4(bare) || (name !== bare && isIPv6(bare)) || bare === own));
}


const HOST = '127.0.0.1';
const PROTOCOL = 'fkit-board/2';
const REGISTER = '/_fkit/register';
const LOOKUP = '/_fkit/lookup';
const LINK_MS = 1500;
const marked = new WeakMap();
const READ_MS = DASHBOARD_TIMEOUT_MS + 5000;
const HANDSHAKE_MS = 3000;
const MAX_WORKERS = 32;
const MAX_PENDING = 16;
const TOKEN = /^[a-f0-9]{32}$/;
const token = () => randomBytes(16).toString('hex');

function directoryId(info) {
  if (!info?.isDirectory()) throw Object.assign(new Error('Expected a directory'), { code: 'ENOTDIR' });
  return `${info.dev}:${info.ino}`;
}

function identify(root) {
  const dir = directoryId(attrs(root));
  const tree = atRoot({ root, dir }, () => directoryId(attrs('ai-agents')));
  return { root, dir, tree };
}

function sameIdentity(a, b) {
  return a.dir === b.dir && a.tree === b.tree;
}

async function checkJoin(pin) {
  const id = async path => directoryId(await lstat(path, { bigint: true }));
  const [dir, tree, root] = await Promise.all([id(pin.root), id(join(pin.root, 'ai-agents')), realpath(pin.root)]);
  if (root !== pin.root || !sameIdentity({ dir, tree }, pin)) {
    throw Object.assign(new Error('Project changed'), { stale: true });
  }
}

function checkIdentity(pin) {
  try {
    if (realpathSync.native(pin.root) === pin.root && sameIdentity(identify(pin.root), pin)) return;
  } catch (err) {
    if (err.code !== 'ENOENT' && err.code !== 'ENOTDIR') throw err;
  }
  throw Object.assign(new Error('Project moved or replaced. Run fkit board again.'), { stale: true });
}

const FRAME = 64 * 1024;
const bootstrap = `
  const load = source => {
    globalThis.boardSource = source;
    import('data:text/javascript;base64,' + source.toString('base64')).catch(() => process.exit(2));
  };
  if (process.send && process.argv[2] !== '--client') process.once('message', ({ source, settings }) => {
    globalThis.boardSettings = settings;
    load(source);
  });
  else load(require('node:fs').readFileSync(process.argv[1]));
`;

// The watchdog is outside the reader group so it can reap Bash even after the reader dies.
const watchdog = `
  const { Socket } = require('node:net');
  const stop = () => {
    try { process.kill(-Number(process.argv[1]), 'SIGKILL'); } catch {}
    process.exit();
  };
  const timer = setTimeout(stop, ${READ_MS + 1000});
  for (const fd of [0, 3]) new Socket({ fd, readable: true, writable: false }).on('data', () => timer.refresh())
    .on('end', stop).on('error', stop);
`;

function helper(mode, settings) {
  const child = spawn(process.execPath, ['--max-old-space-size=256', '-e', bootstrap, '--', process.argv[1], mode], {
    cwd: '/', detached: true, env: clean, serialization: 'advanced', stdio: ['pipe', 'ignore', 'ignore', 'ipc'],
  });
  child.stdin.on('error', () => child.kill('SIGKILL'));
  child.send({ source: globalThis.boardSource, settings }, err => { if (err) child.kill('SIGKILL'); });
  return child;
}

function watch() {
  const guard = spawn(process.execPath, ['-e', watchdog, String(process.pid)], {
    detached: true, env: clean, stdio: [0, 'ignore', 'ignore', 'pipe'],
  });
  const stop = () => process.exit(1);
  guard.on('error', stop).on('exit', stop);
  guard.stdio[3].on('error', stop);
  setInterval(() => guard.stdio[3].write('.'), 1000).unref();
  process.once('disconnect', stop);
}

function encode(value) {
  const frames = [];
  let current, offset = 0, length = 0;
  function append(text) {
    const bytes = Buffer.byteLength(text);
    ensure((length += bytes) <= MAX_RESULT, 'Encoded board response too large');
    for (let start = 0; start < text.length;) {
      if (!current || FRAME - offset < 4) {
        if (current) frames.push(current.subarray(0, offset));
        current = Buffer.allocUnsafe(FRAME);
        offset = 0;
      }
      const end = Math.min(start + ((FRAME - offset) >> 2), text.length);
      const stop = end < text.length && /[\uD800-\uDBFF]/.test(text[end - 1]) ? end - 1 : end;
      const next = stop === start ? start + 2 : stop;
      offset += current.write(text.slice(start, next), offset);
      start = next;
    }
  }
  function emit(item) {
    if (item === null || typeof item !== 'object') return append(JSON.stringify(item));
    const array = Array.isArray(item);
    append(array ? '[' : '{');
    let first = true;
    for (const key of Object.keys(item)) {
      if (!first) append(',');
      first = false;
      if (!array) append(JSON.stringify(key) + ':');
      emit(item[key]);
    }
    append(array ? ']' : '}');
  }
  if (Buffer.isBuffer(value)) {
    ensure(value.length <= MAX_RESULT);
    for (let at = 0; at < value.length; at += FRAME) frames.push(value.subarray(at, at + FRAME));
    length = value.length;
  } else {
    emit(value);
    frames.push(current.subarray(0, offset));
  }
  return { frames, length };
}

function runReader({ dashboard, pin }) {
  let reader, output;
  function run(operation, value) {
    if (pin) checkIdentity(pin);
    if (operation === 'validate') {
      const { path: root } = resolveRoot(pin ? { flag: pin.root } : value);
      pin ??= scan.pin;
      ensure(pin.root === root && sameIdentity(pin, scan.pin));
      listTaskDirs(root);
      if (selectActive(root, dashboard, captureBoards(listBoardFiles(root))).problems.length)
        throw Error('fkit-board: dashboard.sh did not emit ' + DASHBOARD_MARKER + ' successfully.');
      let targetCopy;
      try { targetCopy = findDashboard(root); } catch {}
      verifyScan();
      return { result: { pin, targetCopy } };
    }
    begin(pin);
    reader ??= scannedReader({ root: pin.root, dashboard });
    let result;
    if (operation === 'page') {
      if (!value) return { result: null };
      const fd = openSync(value, constants.O_RDONLY | constants.O_NONBLOCK);
      try {
        const st = fstatSync(fd);
        ensure(st.isFile() && st.size <= MAX_FILE);
        result = Buffer.alloc(st.size);
        ensure(readSync(fd, result) === result.length && fstatSync(fd).size === result.length);
      } finally { closeSync(fd); }
    } else result = reader[operation](value);
    if (result === null) { verifyScan(); return { result: null }; }
    const encoded = encode(result);
    verifyScan();
    output = encoded.frames.values();
    return { length: encoded.length };
  }
  process.on('message', ({ operation, value, next, discard }) => {
    if (discard) { output = undefined; return; }
    if (next) {
      const { done, value: chunk } = output.next();
      if (done) {
        output = undefined;
        try { verifyScan(); }
        catch (err) {
          reader = null;
          return process.send({ error: 'Project changed during transfer', stale: err.stale });
        }
      }
      return process.send(done ? { done } : { chunk });
    }
    for (let attempt = 0; ; attempt++) {
      try { return process.send(run(operation, value)); }
      catch (err) {
        reader = null;
        if (!attempt && (err.code === 'ENOENT' || err.moved) && operation !== 'validate') continue;
        return process.send({ error: err.message.slice(0, 1024), stale: err.stale });
      }
    }
  });
}

const workers = new Set();
const admissions = new Set();
const pageProbes = new Map();
const joinProbes = new Map();

// A stalled filesystem can occupy every async thread in the listener. Keep joins
// and busy pickers independent, charging even timed-out children until close.
async function currentIdentity(pin, project, stage) {
  const probes = project ? pageProbes : joinProbes;
  const key = project ?? stage;
  const existing = probes.get(key);
  if (existing) return existing.result;
  if (probes.size >= MAX_PENDING) throw new Error('Too many identity checks');
  const child = helper(project ? '--check-page' : '--check-join', pin);
  const result = new Promise((resolve, reject) => {
    let reply;
    const timer = setTimeout(() => {
      reject(new Error('Identity check timed out'));
      child.kill('SIGKILL');
    }, HANDSHAKE_MS);
    child.on('error', reject);
    child.once('message', value => { reply = value; });
    child.once('close', code => {
      clearTimeout(timer);
      probes.delete(key);
      if (code === 0 && (reply === 'valid' || reply === 'stale')) resolve(reply === 'valid');
      else reject(Object.assign(new Error('Identity check failed'), { code: reply }));
    });
  });
  probes.set(key, { child, result });
  return result;
}

let credits = 0;
const reserved = new Map();
function reserve(project, bytes, socket) {
  const key = keyOf(project.pin);
  const used = reserved.get(key) ?? 0;
  if (marked.has(socket) && (credits + bytes > 48 * MiB || used + bytes > 16 * MiB)) return false;
  if (!socket || socket.destroyed || !Number.isSafeInteger(bytes) || bytes < 0 || bytes > MAX_RESULT ||
      credits + bytes > 64 * MiB || used + bytes > 32 * MiB) return false;
  credits += bytes;
  reserved.set(key, used + bytes);
  socket.once('close', () => {
    credits -= bytes;
    const left = reserved.get(key) - bytes;
    if (left) reserved.set(key, left);
    else reserved.delete(key);
  });
  return true;
}

class Project {
  id = token();
  pending = [];
  stale = false;
  sockets = new Set();

  constructor(dashboard, pin, pool = workers) {
    this.pool = pool;
    this.dashboard = dashboard;
    this.pin = pin;
  }

  start() {
    if (this.pool.size >= (this.pool === workers ? MAX_WORKERS : MAX_PENDING)) throw new Error('Board reader at capacity');
    const worker = helper('--reader', { dashboard: this.dashboard, pin: this.pin });
    this.worker = worker;
    this.pool.add(this);
    worker.on('message', message => {
      if (worker !== this.worker || this.retiring) return;
      if (message.ready) return this.dispatch(true);
      if (message.stale) return this.expire();
      const job = this.pending[0];
      if (!job) return this.stop();
      if (job.mark && !job.inTime()) return this.remove(job);
      if (message.length !== undefined) {
        if (!reserve(this, message.length, job.socket)) {
          worker.send({ discard: true });
          return this.finish({ error: 'No response capacity' });
        }
        job.left = message.length;
        job.frames = [];
        return worker.send({ next: true });
      }
      if (message.chunk) {
        if (message.chunk.length > FRAME || (job.left -= message.chunk.length) < 0) return this.stop();
        job.frames.push(message.chunk);
        return worker.send({ next: true });
      }
      if (message.done && job.left !== 0) return this.stop();
      this.finish(message);
    });
    worker.on('error', () => {
      if (worker === this.worker && !this.retiring) this.stop();
    });
    worker.on('close', () => {
      if (worker !== this.worker) return;
      const replace = this.replacing;
      if (!replace) this.stop();
      this.pool.delete(this);
      this.worker = null;
      this.ready = this.retiring = this.replacing = false;
      if (replace && !this.stale) {
        this.prune();
        if (this.pending.length) {
          try { this.start(); } catch { this.stop(); }
        }
      }
    });
  }

  prune() {
    for (const job of [...this.pending]) {
      if (!job.started && (!job.inTime() || job.socket?.destroyed)) this.remove(job);
    }
    if (!this.pending.length && !this.replacing) this.affected = false;
  }

  dispatch(ready = false) {
    // A late ready frame can beat the timer for an already expired startup.
    if (this.affected) this.prune();
    if (this.retiring) return;
    if (ready) this.ready = true;
    const job = this.pending[0];
    if (job && this.ready && !job.started) {
      job.started = true;
      this.worker.send({ operation: job.operation, value: job.value });
    }
  }

  finish({ error, result, done }) {
    const job = this.pending.shift();
    clearTimeout(job.timer);
    if (error) job.reject(new Error(error));
    else job.resolve(done ? job.frames : result);
    this.dispatch();
  }

  remove(job) {
    const index = this.pending.indexOf(job);
    if (index < 0) return;
    this.pending.splice(index, 1);
    clearTimeout(job.timer);
    job.reject(Error('Read cancelled or expired'));
    if (job.mark && (job.started || !this.ready)) {
      // Only this read could have started. Its successors still belong to their original callers.
      this.retiring = this.replacing = true;
      this.worker.kill('SIGKILL');
    }
    if (!this.pending.length && !this.replacing) {
      // A stalled replacement has no startup timer left once its last caller goes away.
      if (this.affected && !this.ready) return this.stop();
      this.affected = false;
    }
  }

  available() {
    return !this.stale && !this.retiring && !this.pending.length && !this.pageCheck && !pageProbes.has(this);
  }

  async call(operation, value, socket) {
    const mark = marked.get(socket);
    if (this.stale || (this.retiring && !this.replacing) || this.pending.length >= MAX_PENDING ||
        (mark && (!this.available() || !mark.valid() || socket.destroyed)))
      throw new Error('Project reader unavailable');
    if (!mark && this.pending.length === MAX_PENDING - 1 && this.pending[0].mark)
      this.remove(this.pending[0]);
    if (!this.worker) this.start();
    return new Promise((resolve, reject) => {
      const ms = mark ? LINK_MS : READ_MS;
      // The lookup clock starts before any of its GETs and can expire before their timers fire.
      const withinJob = deadline(ms);
      const inTime = mark ? () => withinJob() && !socket.destroyed && mark.valid() : withinJob;
      const job = { operation, value, socket, resolve, reject, mark, inTime };
      job.timer = setTimeout(() => {
        if (mark || (this.affected && !job.started)) this.remove(job);
        else this.stop();
      }, ms);
      if (mark) this.affected = true;
      this.pending.push(job);
      socket?.once('close', () => {
        if (!this.pending.includes(job)) return;
        if (job.started && !mark) {
          if (this.pending.length === 1) this.stop();
          return;
        }
        this.remove(job);
      });
      this.dispatch();
    });
  }

  page(path, socket) {
    if (path || marked.has(socket)) return this.call('page', path, socket);
    if (!this.pageCheck) {
      const busy = this.pending.some(job => !job.mark);
      // A later page can use a newly free identity slot even while this fallback is queued.
      if (this.affected && (!busy || pageProbes.size >= MAX_PENDING)) return this.call('page', undefined, socket);
      const check = busy
        ? currentIdentity(this.pin, this).then(valid => { if (!valid) this.expire(); })
        : this.call('page');
      this.pageCheck = check.finally(() => { this.pageCheck = null; });
    }
    return this.pageCheck;
  }

  expire(revoke = false) {
    if (this.stale) return;
    this.stale = true;
    this.onStale?.();
    for (const socket of this.sockets) if (revoke || socket.bytesWritten) socket.destroy();
    pageProbes.get(this)?.child.kill('SIGKILL');
    this.stop();
  }

  stop() {
    this.replacing = this.affected = false;
    for (const job of this.pending.splice(0)) {
      clearTimeout(job.timer);
      job.reject(new Error('Project reader stopped or timed out'));
    }
    // Native reads can delay exit. Keep the slot until exit without delaying HTTP errors.
    if (!this.worker || this.retiring) return;
    this.retiring = true;
    this.worker.kill('SIGKILL');
  }
}

const ADMIT_MS = 45000;
const ROUTES = ['/', '/api/board', '/api/check'];
const keyOf = pin => pin.dir + '/' + pin.tree;
const deadline = ms => {
  const end = performance.now() + ms, wall = Date.now() + ms;
  return () => performance.now() < end && Date.now() < wall;
};

function writeFrame(socket, frame) {
  if (!socket.destroyed) socket.write(JSON.stringify(frame) + '\n');
}

function frames(socket, receive) {
  let buffer = Buffer.alloc(0);
  socket.on('error', () => socket.destroy());
  socket.on('end', () => socket.destroy());
  socket.on('data', chunk => {
    buffer = Buffer.concat([buffer, chunk]);
    try {
      while (!socket.destroyed) {
        const end = buffer.indexOf(10);
        if (end < 0) return ensure(buffer.length <= 16384);
        ensure(end <= 16384);
        const frame = JSON.parse(buffer.toString('utf8', 0, end));
        buffer = buffer.subarray(end + 1);
        receive(frame);
      }
    } catch { socket.destroy(); }
  });
}

function registry(first, dashboard, shutdown) {
  const projects = new Map(), pending = new Map(), grants = new Map(), clients = new Set();
  const instance = token();
  const markers = new Map();
  let controller, empty = !first;
  const startup = deadline(5000);
  if (first) publish(first, true);

  function publish(project, manual) {
    project.manual = manual;
    project.claims = new Set();
    project.onStale = () => {
      projects.delete(project.id);
      for (const owner of project.claims) owner.socket.destroy();
      for (const waiter of pending.get(keyOf(project.pin))?.waiters ?? []) {
        if (waiter.stage.project === project) waiter.socket.destroy();
      }
    };
    projects.set(project.id, project);
  }

  function detach(client) {
    const stage = client.stage;
    if (!stage) return;
    client.stage = null;
    for (const grant of client.tokens ?? []) grants.delete(grant);
    client.probe?.expire(true);
    client.probe = null;
    stage.waiters.delete(client);
    if (!stage.waiters.size) {
      pending.delete(keyOf(stage.pin));
      joinProbes.get(stage)?.child.kill('SIGKILL');
      stage.validation?.stop();
    }
  }

  function release(project) {
    if (project.manual || project.claims.size) return;
    const stage = pending.get(keyOf(project.pin));
    if (stage?.project === project) {
      // The public ID dies now. A waiter that already saw it must repeat every probe.
      stage.project = new Project(dashboard, stage.pin);
      for (const waiter of stage.waiters) {
        if (!waiter.generation) continue;
        writeFrame(waiter.socket, { retired: waiter.generation });
        drop(waiter);
      }
    }
    project.expire(true);
  }

  function drop(client) {
    if (!clients.delete(client)) return;
    client.socket.destroy();
    for (const socket of client.lookups ?? []) socket.destroy();
    clearTimeout(client.timer);
    clearInterval(client.interval);
    detach(client);
    if (client.project) {
      client.project.claims.delete(client);
      release(client.project);
    }
    if (controller === client) {
      controller = null;
      for (const project of projects.values()) {
        project.manual = false;
        release(project);
      }
    }
    if (!first && !empty && !clients.size) shutdown();
  }

  function active(client) {
    const { socket } = client;
    return clients.has(client) && !socket.destroyed && !socket.readableEnded &&
      (!client.stage || client.inTime()) && (!client.lease || client.lease());
  }

  function sweep() {
    if (empty && !startup()) return shutdown();
    for (const client of clients) if (!active(client)) drop(client);
  }

  // A slow or failed repeat must never run validation on the serving worker.
  async function prepare(stage) {
    const { pin } = stage;
    ensure(await currentIdentity(pin, null, stage) && stage.waiters.size);
    for (const p of projects.values()) {
      if (sameIdentity(p.pin, pin)) {
        if (p.pin.root === pin.root || await currentIdentity(p.pin, null, stage).catch(error => {
          if (['EACCES', 'EPERM'].includes(error.code)) return false;
          throw error;
        })) {
          ensure(p.pending.length < MAX_PENDING);
          stage.project = p;
          break;
        }
      } else if (p.pin.root !== pin.root) continue;
      stage.previous = p;
    }
    ensure(stage.waiters.size);
    stage.project ??= new Project(dashboard, pin);
    const probe = new Project(dashboard, stage.project.pin, admissions);
    stage.validation = probe;
    try { await probe.call('validate'); }
    finally { probe.stop(); }
  }

  function attach(client) {
    sweep();
    ensure(active(client));
    const { stage, automatic, socket } = client;
    const { project, previous } = stage;
    ensure(!project.stale && stage.waiters.has(client) && pending.get(keyOf(stage.pin)) === stage);
    if (!projects.has(project.id)) {
      ensure(projects.size < MAX_WORKERS || projects.has(previous?.id));
      previous?.expire(true);
      publish(project, false);
    }
    clearTimeout(client.timer);
    detach(client);
    if (automatic) {
      project.claims.add(client);
      client.project = project;
      writeFrame(socket, { id: project.id, admitted: true });
    } else {
      project.manual = true;
      if (!first && !controller) {
        controller = client;
        writeFrame(socket, { id: project.id, hold: true });
      } else {
        clients.delete(client);
        socket.end(JSON.stringify({ id: project.id }) + '\n');
      }
    }
  }

  async function confirm(client, message) {
    const { stage, probe } = client;
    ensure(active(client) && client.renewed && probe && message.id === stage.project.id &&
      message.confirm === client.generation && client.success.size === ROUTES.length && !client.confirming);
    client.confirming = true;
    await probe.call('page', undefined, client.socket);
    attach(client);
  }

  function challenge(client) {
    if (!active(client)) return drop(client);
    const nonce = token();
    const valid = deadline(10000);
    client.challenges.set(nonce, valid);
    client.lease ??= valid;
    writeFrame(client.socket, { challenge: nonce });
  }

  function renew(client, nonce) {
    const valid = client.challenges.get(nonce);
    ensure(active(client) && valid?.());
    // Delayed replies can't buy time beyond the original challenge's deadline.
    client.lease = valid;
    client.renewed = true;
    for (const key of client.challenges.keys()) {
      client.challenges.delete(key);
      if (key === nonce) break;
    }
  }

  function register(pin, socket, automatic) {
    sweep();
    ensure(!socket.destroyed);
    const key = keyOf(pin);
    let stage = pending.get(key);
    ensure([...clients].filter(c => c.stage).length < MAX_PENDING);
    if (stage) ensure(stage.pin.root === pin.root);
    else {
      ensure(![...pending.values()].some(other => other.pin.root === pin.root));
      stage = { pin, waiters: new Set() };
      pending.set(key, stage);
    }
    empty = false;
    const ms = automatic ? ADMIT_MS : READ_MS + 1000;
    const client = { stage, socket, automatic, inTime: deadline(ms), challenges: new Map() };
    client.timer = setTimeout(() => drop(client), ms);
    stage.waiters.add(client);
    clients.add(client);
    socket.once('close', () => drop(client));
    if (automatic) {
      challenge(client);
      client.interval = setInterval(() => challenge(client), 2000);
    }
    stage.ready ??= prepare(stage);
    stage.ready.then(() => {
      ensure(active(client) && !stage.project.stale);
      if (!automatic) return attach(client);
      ensure(stage.project.pin.root === pin.root);
      const id = stage.project.id;
      client.probe = new Project(dashboard, pin, admissions);
      client.probe.id = id;
      client.generation = token();
      client.success = new Set();
      client.tokens = ROUTES.map(route => {
        const grant = token();
        grants.set(grant, { client, route });
        return grant;
      });
      writeFrame(socket, { id, instance, generation: client.generation, grants: client.tokens });
    }).catch(() => drop(client));
    return message => {
      ensure(automatic);
      if ('tag' in message) {
        ensure(active(client) && client.project && !client.tag && Object.keys(message).length === 2 &&
          [message.tag, message.proof].every(s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s)));
        client.tag = message.tag;
        client.proof = message.proof;
        client.lookups = new Set();
      } else if (message.renew) renew(client, message.renew);
      else confirm(client, message).catch(() => drop(client));
    };
  }

  function lookup(socket, tag, inTime) {
    ensure(typeof tag === 'string' && /^[a-f0-9]{64}$/.test(tag));
    function match() {
      sweep();
      const found = [...clients].filter(owner => owner.tag === tag);
      return found.length === 1 ? found[0] : null;
    }
    const owner = match();
    ensure(owner && active(owner));
    const { project, generation, proof } = owner;
    const id = project.id;
    const valid = () => !socket.destroyed && !socket.readableEnded && inTime() &&
      match() === owner && active(owner) && owner.generation === generation &&
      projects.get(id) === project && !project.stale && project.claims.has(owner);
    ensure(valid());
    owner.lookups.add(socket);
    const reads = ROUTES.map(token);
    const state = { project, reads, valid, index: 0 };
    for (const key of reads) markers.set(key, state);
    socket.once('close', () => {
      owner.lookups.delete(socket);
      for (const key of reads) markers.delete(key);
      state.read?.destroy();
    });
    const claim = { proof, instance, generation, id, pin: project.pin };
    writeFrame(socket, { ...claim, reads });
    let sent = false;
    return message => {
      ensure(!sent && valid() && state.index === ROUTES.length && Object.keys(message).length === 1 &&
        typeof message.recheck === 'string' && TOKEN.test(message.recheck));
      sent = true;
      writeFrame(socket, { ...claim, echo: message.recheck });
    };
  }

  function mark(req, res, project, route) {
    const key = req.headers['fkit-lookup'];
    const state = markers.get(key);
    if (!state || state.project !== project || state.reads[state.index] !== key ||
        ROUTES[state.index] !== route || !state.valid()) return false;
    markers.delete(key);
    const socket = req.socket;
    state.read = socket;
    marked.set(socket, state);
    res.once('finish', () => {
      if (res.statusCode === 200 && state.valid()) {
        state.index++;
        state.read = null;
      }
    });
    return true;
  }

  function probe(req, res, id, route) {
    const grant = req.headers['fkit-grant'];
    const entry = grants.get(grant);
    if (!entry || entry.route !== route) return;
    const { client } = entry;
    if (!active(client) || client.probe.id !== id || req.headers['fkit-instance'] !== instance ||
        req.headers['fkit-generation'] !== client.generation) return;
    grants.delete(grant);
    res.setHeader('Fkit-Instance', instance);
    res.setHeader('Fkit-Generation', client.generation);
    res.once('finish', () => {
      if (res.statusCode === 200 && active(client)) client.success.add(route);
    });
    return client.probe;
  }

  function list(socket) {
    const listed = [...projects.values()];
    for (const p of listed) p.sockets.add(socket);
    socket.once('close', () => { for (const p of listed) p.sockets.delete(socket); });
    return listed.map(p => ({ id: p.id, name: basename(p.pin.root) || '/' }));
  }

  return { projects, register, list, sweep, probe, lookup, mark };
}

function validUpgrade(message, fingerprint) {
  const h = message.headers;
  return h.connection?.toLowerCase() === 'upgrade' && h.upgrade === PROTOCOL &&
    h['fkit-reader'] === fingerprint && !('content-length' in h || 'transfer-encoding' in h);
}

function acceptJoins(server, fingerprint, register, lookup, claim) {
  const controls = new Set(), lookups = new Set();
  server.on('upgrade', (req, socket, head) => {
    if (!claim(socket)) return;
    const client = req.headers['fkit-challenge'];
    const reading = req.url === LOOKUP;
    const sockets = reading ? lookups : controls;
    if (!fingerprint || sockets.size >= (reading ? 4 : 48) || head.length || req.method !== 'GET' ||
        (!reading && req.url !== REGISTER) || socket.remoteAddress !== HOST ||
        req.headers.host !== HOST + ':' + socket.localPort || req.headersDistinct.host?.length !== 1 ||
        Object.keys(req.headers).some(k => /^(origin$|sec-fetch-|sec-websocket-)/.test(k)) ||
        !validUpgrade(req, fingerprint) || !TOKEN.test(client)) {
      return socket.end('HTTP/1.1 403 Forbidden\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n');
    }
    sockets.add(socket);
    const ms = reading ? LINK_MS : HANDSHAKE_MS;
    const inTime = deadline(ms);
    const timer = setTimeout(() => socket.destroy(), ms);
    socket.once('close', () => { clearTimeout(timer); sockets.delete(socket); });
    const challenge = token();
    socket.write('HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: ' + PROTOCOL + '\r\n'
      + 'Cache-Control: no-store\r\nFkit-Reader: ' + fingerprint + '\r\nFkit-Echo: ' + client + '\r\n'
      + 'Fkit-Challenge: ' + challenge + '\r\n\r\n');
    let control;
    frames(socket, message => {
      if (control) return control(message);
      if (reading) {
        ensure(inTime() && message.echo === challenge && Object.keys(message).length === 2);
        control = lookup(socket, message.tag, inTime);
        return;
      }
      const { echo, root, dir, tree, automatic } = message;
      ensure(echo === challenge && typeof automatic === 'boolean' && typeof root === 'string' &&
        isAbsolute(root) && [dir, tree].every(id => typeof id === 'string' && /^-?\d+:-?\d+$/.test(id)));
      clearTimeout(timer);
      try { control = register({ root, dir, tree }, socket, automatic); }
      catch (err) {
        // Capacity and conflicting reservations are definitive, even before the first challenge.
        writeFrame(socket, { refused: true });
        throw err;
      }
    });
  });
}

function upgrade(port, fingerprint, signal, path = REGISTER, inTime) {
  return new Promise((resolve, reject) => {
    const challenge = token();
    if (inTime) ensure(inTime());
    const req = request({
      host: HOST, port, path, agent: false, signal, headers: {
        Host: HOST + ':' + port,
        Connection: 'Upgrade', Upgrade: PROTOCOL, 'Fkit-Reader': fingerprint, 'Fkit-Challenge': challenge,
      },
    });
    const timer = setTimeout(fail, HANDSHAKE_MS);
    function fail(err = Error('Board registration refused')) {
      clearTimeout(timer);
      req.destroy();
      reject(err);
    }
    req.on('error', err => {
      // Last-owner shutdown can win at accept. Even a partial HTTP reply rules out a silent loss.
      if (signal && !signal.aborted && req.socket?.bytesRead === 0 &&
          (err.code === 'ECONNRESET' || err.code === 'EPIPE')) {
        clearTimeout(timer);
        return resolve(null);
      }
      fail(err);
    });
    req.on('response', res => { res.destroy(); fail(); });
    req.on('upgrade', (res, socket, head) => {
      clearTimeout(timer);
      const echo = res.headers['fkit-challenge'];
      if (socket.remoteAddress !== HOST || socket.remotePort !== port || res.statusCode !== 101 || head.length || !validUpgrade(res, fingerprint) ||
          res.headers['fkit-echo'] !== challenge || !TOKEN.test(echo)) {
        socket.destroy();
        return fail();
      }
      socket.on('error', () => socket.destroy());
      resolve({ socket, echo });
    });
    req.end();
  });
}

async function joinServer(port, fingerprint, pin) {
  const { socket, echo } = await upgrade(port, fingerprint);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => socket.destroy(), READ_MS + 2000);
    socket.once('close', () => {
      clearTimeout(timer);
      reject(Error('Board registration lost'));
    });
    frames(socket, ({ id, hold }) => {
      ensure(typeof id === 'string' && TOKEN.test(id));
      clearTimeout(timer);
      if (!hold) socket.destroy();
      resolve({ id, hold });
    });
    writeFrame(socket, { echo, ...pin, automatic: false });
  });
}

function bundle(home, dashboard, bytes, source = globalThis.boardSource) {
  const fingerprint = createHash('sha256').update(home).update(source)
    .update(dashboard).update(bytes).digest('hex');
  return { dashboard, fingerprint, page: adaptPage(bytes) };
}

function pagePolicy(nonce) {
  return `default-src 'none'; script-src 'nonce-${nonce}'; `
    + "style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
}

async function verifyRoutes({ pin, port, id, instance, generation, grants, reads, signal, inTime }, page) {
  const get = (route, index) => new Promise((resolve, reject) => {
    if (inTime) ensure(inTime());
    const req = request({
      host: HOST, port, path: '/p/' + id + route, agent: false, signal,
      headers: reads ? { 'Fkit-Lookup': reads[index] } : {
        'Fkit-Grant': grants[index], 'Fkit-Instance': instance, 'Fkit-Generation': generation,
      },
    }, async res => {
      try {
        const h = res.headers;
        const length = Number(h['content-length']);
        ensure(res.socket.remoteAddress === HOST && res.socket.remotePort === port &&
          res.statusCode === 200 && h['cache-control'] === 'no-store' && !h['content-encoding'] &&
          (reads || (h['fkit-instance'] === instance && h['fkit-generation'] === generation)) &&
          Number.isSafeInteger(length) && length > 0 && length <= MAX_RESULT);
        const chunks = [];
        let size = 0;
        for await (const chunk of res) {
          ensure((size += chunk.length) <= length);
          chunks.push(chunk);
        }
        ensure(res.complete && size === length);
        const body = Buffer.concat(chunks);
        if (!index) {
          const nonce = /script-src 'nonce-([a-f0-9]{32})'/.exec(h['content-security-policy'])?.[1];
          ensure(nonce && h['content-security-policy'] === pagePolicy(nonce) && h['content-type'] === 'text/html; charset=utf-8' &&
            body.equals(Buffer.from(page(id, nonce))));
        } else {
          ensure(h['content-type'] === 'application/json; charset=utf-8');
          const value = JSON.parse(new TextDecoder('utf8', { fatal: true }).decode(body));
          if (index === 1) {
            boardValidators().validate(value);
            ensure(value.root === join(pin.root, 'ai-agents'));
          } else ensure(value.ok === true && Array.isArray(value.problems) && !value.problems.length &&
            Array.isArray(value.warnings) && value.warnings.every(w => typeof w === 'string'));
        }
        resolve();
      } catch (err) { res.destroy(); reject(err); }
    });
    req.on('error', reject);
    req.on('upgrade', (_, socket) => { socket.destroy(); reject(Error('Invalid probe')); });
    req.end();
  });
  for (const [index, route] of ROUTES.entries()) await get(route, index);
  if (inTime) ensure(inTime());
  checkIdentity(pin);
}

// The launcher keeps the only lease. Filesystem waits and decoding untrusted project data stay disposable.
function admissionHelper() {
  watch();
  const home = resolve(dirname(process.argv[1]), '..');
  const dashboard = readFileSync(findDashboard(home));
  const bytes = readFileSync(resolveAiboard({ home }).path);
  const { fingerprint, page } = bundle(home, dashboard, bytes);
  process.send({ fingerprint });
  process.on('message', async message => {
    try {
      if (message.bind) {
        const child = spawn(process.execPath, ['-e', bootstrap, '--', process.argv[1], '--listener'], {
          cwd: '/', env: clean, detached: true, stdio: ['ignore', 'ignore', 'ignore', 'ipc'], serialization: 'advanced',
        });
        child.on('error', () => process.exit(2));
        child.unref();
        child.send({ source: globalThis.boardSource, settings: { dashboard, bytes, port: message.bind } },
          err => { if (err) process.exit(2); child.disconnect(); });
      } else {
        await verifyRoutes(message, page);
        process.send({ verified: message.id });
      }
    } catch { process.exit(2); }
  });
}

function boardUrl(host, port, id) {
  return 'http://' + host + ':' + port + (id ? '/p/' + id + '/' : '/');
}

function correlation(runId) {
  const hash = domain => createHash('sha256').update('fkit-board/' + domain + '/' + runId).digest('hex');
  return { tag: hash('lookup'), proof: hash('proof') };
}

export async function lookupBoardLink({ pin, runId, verify, signal, port = DEFAULT_PORT, inTime = deadline(LINK_MS) }) {
  ensure(!signal.aborted && inTime());
  const file = fileURLToPath(import.meta.url);
  const home = resolve(dirname(file), '..');
  const { fingerprint, page } = bundle(home, readFileSync(findDashboard(home)),
    readFileSync(resolveAiboard({ home }).path), readFileSync(file));
  const { tag, proof } = correlation(runId);
  signal.throwIfAborted();
  const { socket, echo } = await upgrade(port, fingerprint, signal, LOOKUP, inTime);
  const { remoteAddress, remotePort } = socket;
  const controller = new AbortController();
  const active = AbortSignal.any([signal, controller.signal]);
  const live = () => !active.aborted && inTime();
  const stop = () => socket.destroy();
  signal.addEventListener('abort', stop, { once: true });
  try {
    ensure(live());
    return await new Promise((resolve, reject) => {
      let claim, challenge;
      socket.once('close', () => {
        controller.abort();
        reject(Error('Lookup lost'));
      });
      frames(socket, message => {
        const { id, instance, generation, reads } = message;
        ensure(live() && message.proof === proof && message.pin.root === pin.root &&
          sameIdentity(message.pin, pin) && Object.keys(message.pin).length === 3 &&
          Object.keys(message).length === 6 && [id, instance, generation].every(s => typeof s === 'string' && TOKEN.test(s)));
        if (claim) {
          ensure(challenge && message.echo === challenge && id === claim.id &&
            instance === claim.instance && generation === claim.generation);
          return resolve(boardUrl(remoteAddress, remotePort, id));
        }
        ensure(Array.isArray(reads) && reads.length === ROUTES.length && new Set(reads).size === reads.length &&
          reads.every(s => typeof s === 'string' && TOKEN.test(s)));
        claim = { id, instance, generation };
        verifyRoutes({ id, pin, port, reads, signal: active, inTime: live }, page).then(() => {
          ensure(live() && verify() === true);
          challenge = token();
          ensure(live());
          writeFrame(socket, { recheck: challenge });
        }).catch(reject);
      });
      writeFrame(socket, { echo, tag });
    });
  } finally {
    signal.removeEventListener('abort', stop);
    controller.abort();
    stop();
  }
}

export async function openBoardSession(options) {
  const inTime = deadline(ADMIT_MS);
  const limit = performance.now() + ADMIT_MS;
  const budget = { remaining: 8 };
  for (let backoff = 50; inTime(); backoff = Math.min(backoff * 2, 1000)) {
    const session = await attemptSession(options, inTime, limit, budget);
    if (session) return session;
    if (!budget.remaining) break;
    await delay(Math.min(backoff, limit - performance.now()), undefined, { signal: options.signal });
  }
  throw Error('Board admission expired');
}

async function attemptSession({ pin, signal, live, runId, port = DEFAULT_PORT }, inTime, limit, budget) {
  signal.throwIfAborted();
  ensure(typeof live === 'function' && Number.isInteger(port) && port > 0 && port <= 65535);
  const { root, dir, tree } = pin;
  const controller = new AbortController();
  const stop = () => controller.abort();
  const active = controller.signal;
  const timer = setTimeout(stop, limit - performance.now());
  signal.addEventListener('abort', stop, { once: true });
  let socket, helper, watchdog, retired = false, admitted = false;
  const closed = new Promise(resolve => active.addEventListener('abort', () => {
    clearTimeout(timer);
    clearTimeout(watchdog);
    signal.removeEventListener('abort', stop);
    helper?.kill('SIGKILL');
    socket?.destroy();
    resolve();
  }, { once: true }));
  const check = async phase => {
    active.throwIfAborted();
    ensure(await live(phase, active) === true && !active.aborted && (admitted || inTime()));
  };
  const admission = async () => {
    helper = spawn(process.execPath, ['--max-old-space-size=256', '-e', bootstrap, '--',
      fileURLToPath(import.meta.url), '--client'], {
      cwd: '/', detached: true, env: clean, stdio: ['pipe', 'ignore', 'ignore', 'ipc'], serialization: 'advanced',
    });
    helper.stdin.on('error', stop);
    helper.on('error', stop);
    helper.once('close', () => { if (!admitted) stop(); });
    const [{ fingerprint }] = await once(helper, 'message', { signal: active });
    ensure(/^[a-f0-9]{64}$/.test(fingerprint));
    await check('reserve');
    let connection;
    for (let attempt = 0; ; attempt++) {
      ensure(inTime() && !active.aborted && budget.remaining > 0);
      budget.remaining--;
      try { connection = await upgrade(port, fingerprint, active); break; }
      catch (err) {
        if (err.code !== 'ECONNREFUSED' || !budget.remaining || !inTime() || active.aborted) throw err;
        if (!attempt) helper.send({ bind: port });
        await delay(Math.min(25 * 2 ** attempt, 400), undefined, { signal: active });
      }
    }
    if (!connection) {
      retired = !active.aborted;
      stop();
      return;
    }
    socket = connection.socket;
    if (active.aborted || !inTime()) { socket.destroy(); throw Error('Admission cancelled'); }
    // Last-owner shutdown can close a compatible upgrade before registration reaches the reader.
    let unanswered = true;
    socket.once('data', () => { unanswered = false; });
    socket.once('close', () => {
      if (unanswered && !active.aborted) retired = true;
      stop();
    });
    return new Promise(resolve => {
      let staged, generation, confirmed, renewal;
      const verify = async ({ id, instance, generation, grants }) => {
        const result = once(helper, 'message', { signal: active });
        helper.send({ id, instance, generation, grants, port, pin: { root, dir, tree } });
        ensure((await result)[0].verified === staged);
        await renewal;
        await check('confirm');
        confirmed = true;
        writeFrame(socket, { id: staged, confirm: generation });
      };
      frames(socket, message => {
        ensure(!active.aborted && (admitted || inTime()));
        if (message.challenge) {
          ensure(typeof message.challenge === 'string' && TOKEN.test(message.challenge));
          clearTimeout(watchdog);
          watchdog = setTimeout(stop, 10000);
          if (!renewal) {
            renewal = check('renew').then(() => writeFrame(socket, { renew: message.challenge }))
              .catch(stop).finally(() => { renewal = null; });
          }
        } else if (message.retired) {
          ensure(!admitted && generation === message.retired);
          retired = true;
          stop();
        } else if (message.admitted === true) {
          ensure(confirmed && !admitted && message.id === staged);
          admitted = true;
          if (runId) writeFrame(socket, correlation(runId));
          clearTimeout(timer);
          helper.kill('SIGKILL');
          helper = null;
          resolve({ id: staged, closed });
        } else {
          ensure(!staged && Array.isArray(message.grants) && message.grants.length === ROUTES.length &&
            [message.id, message.instance, message.generation, ...message.grants]
              .every(value => typeof value === 'string' && TOKEN.test(value)));
          staged = message.id;
          generation = message.generation;
          verify(message).catch(stop);
        }
      });
      writeFrame(socket, { echo: connection.echo, root, dir, tree, automatic: true });
    });
  };
  try {
    const session = await Promise.race([admission(), closed]);
    if (retired) return;
    ensure(session && !active.aborted, 'Board admission unavailable');
    return session;
  } catch (err) { stop(); throw err; }
}

function boardValidators() {
  const strings = a => Array.isArray(a) && a.every(v => typeof v === 'string');
  const columns = ['backlog', 'in-progress', 'done', 'cancelled'];
  const count = n => Number.isSafeInteger(n) && n >= 0;
  function task(t) {
    return typeof t.id === 'string' && /^\d{4}$/.test(t.id) && typeof t.title === 'string' &&
      columns.includes(t.status) && typeof t.priority === 'string' && strings(t.labels) &&
      (t.sprint === null || typeof t.sprint === 'string') &&
      (t.assignee === null || typeof t.assignee === 'string') &&
      Array.isArray(t.blockers) && t.blockers.length === 0 && typeof t.blocked === 'boolean' &&
      typeof t.stale === 'boolean' && t.comments_count === 0 && t.last_activity === null;
  }
  function sprint(s) {
    return typeof s.id === 'string' && s.id && typeof s.title === 'string' &&
      typeof s.status === 'string' && s.goal === null && s.start === null && s.end === null &&
      count(s.progress.total) && count(s.progress.percent) && columns.every(c => count(s.progress.counts[c]));
  }
  function validate(data) {
    if (data.read_only !== true || typeof data.name !== 'string' ||
        JSON.stringify(data.statuses) !== JSON.stringify(columns) ||
        !Array.isArray(data.tasks) || !data.tasks.every(task) ||
        !Array.isArray(data.sprints) || !data.sprints.every(sprint)) throw new Error('Invalid board');
  }

  return { validate, task, sprint };
}

function boardControls(project, state, flash, renderTask, renderSprint, validators) {
  const picker = document.getElementById('projectPicker');
  window.addEventListener('pageshow', () => { picker.value = project; });
  picker.onchange = () => { location.href = '/p/' + picker.value + '/'; };

  async function get(path) {
    const response = await fetch(path, { signal: AbortSignal.timeout(38000) });
    if (!response.ok) throw new Error('Cannot read board');
    return response.json();
  }
  const api = path => get('/p/' + project + path);

  let refreshing = false;
  async function refreshProjects() {
    if (refreshing) return;
    refreshing = true;
    try {
      const projects = await get('/api/projects');
      if (!projects.every(p => /^[a-f0-9]{32}$/.test(p.id) && typeof p.name === 'string')) return;
      const options = projects.map(({ id, name }) => {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = projects.some(p => p.id !== id && p.name === name)
          ? name + ' · ' + id.slice(0, 8) : name;
        return option;
      });
      if (!projects.some(p => p.id === project)) options.unshift(new Option('Project unavailable', project));
      if (options.some((o, i) => o.value !== picker[i]?.value || o.text !== picker[i]?.text) ||
          options.length !== picker.length) {
        picker.replaceChildren(...options);
      }
      if (picker.value !== project) picker.value = project;
    } catch {
      flash('Cannot refresh project list', true);
    } finally {
      refreshing = false;
    }
  }
  refreshProjects();
  setInterval(refreshProjects, 3000);

  const { validate, task, sprint } = validators();

  let busy = false;
  let latest;
  async function select(kind, id) {
    latest = { kind, id };
    if (busy) return;
    busy = true;
    try {
      while (latest) {
        const current = latest;
        try {
          const detail = await api('/api/' + current.kind + '/' + encodeURIComponent(current.id));
          if (current !== latest) continue;
          if (detail.id !== current.id) throw new Error('Invalid detail');
          if (current.kind === 'tasks' && task(detail)) renderTask(detail);
          else if (current.kind === 'sprints' && sprint(detail) && detail.tasks_detail.every(task)) renderSprint(detail);
          else throw new Error('Invalid detail');
        } catch {
          if (current === latest) flash('Cannot open details', true);
        } finally {
          if (current === latest) latest = null;
        }
      }
    } finally {
      busy = false;
    }
  }
  return { api, validate, showTask: id => select('tasks', id), showSprint: id => select('sprints', id),
    cancel: () => { latest = null; } };
}

function adaptPage(bytes) {
  // Every insertion depends on the exact upstream markup pinned in vendor/aiboard/README.md.
  if (createHash('sha256').update(bytes).digest('hex') !==
      '3b32c9e8f0311a73ab87a7de2af790534294f04af1eac25c5d757ef29b1a0dc6') {
    throw new Error('fkit-board: incompatible vendored page, restore the page shipped with this reader.');
  }
  let html = bytes.toString();
  function replace(from, to, code) {
    const start = html.indexOf(from);
    const end = html.indexOf(to, start + from.length);
    if (start < 0 || end < 0) throw new Error('fkit-board: incompatible page insertion points');
    html = html.slice(0, start) + code + '\n  ' + html.slice(end);
  }
  replace('async function api(', 'function flash(', `
    const { api, validate, showTask, showSprint, cancel } =
      (${boardControls.toString()})(project, state, flash, renderTask, renderSprint, ${boardValidators.toString()});
    let loading = false;`);
  replace('async function mutate(', 'function render()', '');
  replace('async function showTask(', 'state.open = { kind: \'task\'', 'function renderTask(t) {');
  replace('async function showSprint(', 'state.open = { kind: \'sprint\'', 'function renderSprint(s) {');
  replace('// ---- modal forms', 'const ref = e.target.closest', "document.addEventListener('click', (e) => {");
  replace("document.addEventListener('change'", "$('#overlay').onclick", '');
  replace("$('#modal').addEventListener", "$('#tabBoard').onclick",
    "document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });");
  replace("$('#newTask').onclick", 'setInterval(() =>', '');
  replace("    .replace(/\\[(", "    .replace(/\\b(T-", '');
  html = html
    .replace('<script>', '<script nonce="FKIT_NONCE">')
    .replace('<header>', '<header>\n  <label>Project <select id="projectPicker" style="max-width:42vw"></select></label>')
    .replace('id="newTask"', 'id="newTask" disabled').replace('id="newSprint"', 'id="newSprint" disabled')
    .replace('class="ro" hidden', 'class="ro"')
    .replace('const store =', "const project = 'FKIT_PROJECT'; const store =")
    .replaceAll("'aiboard.' + k", "'aiboard.' + project + '.' + k")
    .replace("(src || '').split", "(src || '').replace(/\\r\\n?/g, '\\n').split")
    .replace("out.push('<p>'", "if (!buf.length) buf.push(lines[i++]); out.push('<p>'")
    .replace('async function load(force) {', 'async function load(force) { if (loading) return; loading = true;')
    .replace("const fresh = await api('/api/board');", "const fresh = await api('/api/board'); validate(fresh);")
    .replace('state.hovering || dragId', 'state.hovering')
    .replace('!!state.data.read_only', 'true')
    .replace("flash('cannot reach server', true); }", "flash('cannot reach server', true); } finally { loading = false; }")
    .replace('function closeDrawer() {', 'function closeDrawer() { cancel();')
    .replace('No sprints yet. Use “+ Sprint” or <code>aiboard sprint new "Name"</code>.', 'No sprints yet.')
    .replaceAll(' ${t.priority}"', ' ${PRIORITIES.includes(t.priority) ? t.priority : ""}"')
    .replace('ro ? t.priority :', 'ro ? esc(t.priority) :')
    .replace('ro ? s.status :', 'ro ? esc(s.status) :')
    .replace(/\$\{([st]\.(?:id|status|priority|sprint))\}/g, '${esc($1)}');
  return (id, nonce) => html.replace('FKIT_PROJECT', id).replace('FKIT_NONCE', nonce);
}

function startServer({ first, page, fingerprint, port, dashboard = first?.dashboard }) {
  const open = new Set(), headers = new Map(), routed = new Map();
  const { projects, list, register, sweep, probe, lookup, mark } = registry(first, dashboard, shutdown);
  let closing = false, serving = 0;
  const tick = setInterval(sweep, 100);
  tick.unref();

  function shutdown() {
    if (closing) return;
    closing = true;
    clearInterval(tick);
    server.close();
    for (const socket of open) socket.destroy();
    for (const project of [...workers, ...admissions]) project.stop();
    for (const { child } of [...pageProbes.values(), ...joinProbes.values()]) child.kill('SIGKILL');
  }

  const claim = socket => {
    sweep();
    if (closing || !headers.has(socket) || !headers.get(socket).valid()) { socket.destroy(); return false; }
    clearTimeout(headers.get(socket).timer);
    headers.delete(socket);
    return true;
  };
  const server = createServer({ maxHeaderSize: 16384 }, async (req, res) => {
    const socket = req.socket;
    if (!claim(socket)) return;
    res.shouldKeepAlive = false;
    socket.on('data', () => socket.destroy());
    const timeout = setTimeout(() => socket.destroy(), READ_MS + 5000);
    socket.once('close', () => clearTimeout(timeout));

    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const send = (code, body, type = 'application/json; charset=utf-8') => {
      res.writeHead(code, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body) });
      res.end(body);
    };
    const json = (code, value) => send(code, JSON.stringify(value));
    const notFound = () => json(404, { error: 'not found' });
    if (req.method !== 'GET') {
      return json(405, { error: 'fkit-board is read-only: it serves GET and nothing else. Nothing is ever written.' });
    }
    if (req.headersDistinct.host?.length !== 1 || !hostNamesThisServer(req.headers.host, HOST)) {
      return json(403, { error: 'read refused: the Host header does not name this board server' });
    }

    const path = req.url.split('?')[0];
    if (req.headers['transfer-encoding'] || Number(req.headers['content-length'] ?? 0) !== 0)
      return json(400, { error: 'No request body allowed' });
    const reading = 'fkit-lookup' in req.headers;
    if (reading && ('fkit-grant' in req.headers || req.url !== path || !path.startsWith('/p/'))) return notFound();
    if (fingerprint && path === '/api/projects') return json(200, list(socket));
    const scoped = fingerprint && /^\/p\/([a-f0-9]{32})(\/.*)$/.exec(path);
    const probing = 'fkit-grant' in req.headers;
    const project = probing
      ? scoped && probe(req, res, scoped[1], scoped[2])
      : scoped ? projects.get(scoped[1]) : first;
    if (!project || project.stale || (reading && (!scoped || !mark(req, res, project, scoped[2])))) return notFound();
    const key = keyOf(project.pin);
    // Leave independent room for admission even when public responses stall.
    const needed = () => [...projects.values()].filter(p => !p.worker || p.retiring).length;
    if ((routed.get(key) ?? 0) >= (reading ? 24 : 32) || serving >= (reading ? 48 : probing ? 64 : 56) ||
        (reading && (!project.available() || (!project.worker && workers.size + needed() > MAX_WORKERS))))
      return json(503, { error: 'Project capacity reached' });
    serving++;
    routed.set(key, 1 + (routed.get(key) ?? 0));
    project.sockets.add(socket);
    socket.once('close', () => {
      serving--;
      project.sockets.delete(socket);
      const left = routed.get(key) - 1;
      if (left) routed.set(key, left);
      else routed.delete(key);
    });
    function live() {
      if (reading) return marked.get(socket).valid();
      sweep();
      return true;
    }
    async function stream(frames, type = 'application/json; charset=utf-8') {
      if (!live()) return socket.destroy();
      if (!frames || project.stale) return notFound();
      if (socket.destroyed) return;
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': frames.reduce((sum, b) => sum + b.length, 0) });
      for (const bytes of frames) {
        if (!live() || project.stale || socket.destroyed) return socket.destroy();
        if (!res.write(bytes)) {
          const controller = new AbortController();
          const abort = () => controller.abort();
          socket.once('close', abort);
          try { await once(res, 'drain', { signal: controller.signal }); }
          catch { return socket.destroy(); }
          finally { socket.off('close', abort); }
        }
      }
      if (!live()) return socket.destroy();
      if (!project.stale && !socket.destroyed) res.end();
    }
    const route = scoped ? scoped[2] : path;
    try {
      if (route === '/' || route === '/index.html') {
        const type = 'text/html; charset=utf-8';
        const bytes = await project.page(fingerprint ? undefined : page, socket);
        if (!live()) return socket.destroy();
        if (project.stale) return notFound();
        if (!fingerprint) return stream(bytes, type);
        const nonce = token();
        res.setHeader('Content-Security-Policy', pagePolicy(nonce));
        res.setHeader('Referrer-Policy', 'no-referrer');
        const html = page(project.id, nonce);
        if (reading && !live()) return socket.destroy();
        if (!reserve(project, Buffer.byteLength(html), socket)) return json(503, { error: 'No response capacity' });
        return send(200, html, type);
      }
      let data;
      if (route === '/api/board') data = await project.call('snapshot', undefined, socket);
      else if (route === '/api/check') data = await project.call('check', scoped ? '/p/' + project.id : '', socket);
      else if (/^\/api\/tasks\/\d{4}$/.test(route)) data = await project.call('taskDetail', route.slice(11), socket);
      else if (/^\/api\/sprints\/[^/]+$/.test(route)) {
        data = await project.call('sprintDetail', decodeURIComponent(route.slice(13)), socket);
      }
      return stream(data);
    } catch (err) {
      if (project.stale || err instanceof URIError) return notFound();
      return json(503, { error: 'fkit-board: project read unavailable' });
    }
  });

  server.prependListener('connection', socket => {
    socket.on('error', () => socket.destroy());
    sweep();
    if (closing || open.size >= 160) return socket.destroy();
    open.add(socket);
    if (headers.size >= 32 || open.size >= 152) {
      const oldest = headers.keys().next().value;
      if (oldest) {
        clearTimeout(headers.get(oldest).timer);
        headers.delete(oldest);
        oldest.destroy();
      }
    }
    headers.set(socket, { timer: setTimeout(() => socket.destroy(), HANDSHAKE_MS), valid: deadline(HANDSHAKE_MS) });
    socket.once('close', () => {
      open.delete(socket);
      clearTimeout(headers.get(socket)?.timer);
      headers.delete(socket);
    });
  });
  acceptJoins(server, fingerprint, register, lookup, claim);
  server.on('close', () => clearInterval(tick));
  if (!first) setTimeout(sweep, 5000).unref();
  server.listen(port, HOST);
  return server;
}

// ── CLI ──────────────────────────────────────────────────────────────────────────────────────────

function arg(argv, name) {
  const i = argv.indexOf(name);
  return i >= 0 && i + 1 < argv.length ? argv[i + 1] : undefined;
}

const VALUE_FLAGS = ['--root', '--port', '--aiboard'];
const USAGE = 'usage: fkit board [--root <path>] [--port <n>] [--aiboard <path>] [--bench]\n'
  + '       (in a checkout: npm run board -- [options])\n'
  + '  --root <path>     read that project\'s ai-agents/ instead of the current folder\'s\n'
  + `  --port <n>        listen on 127.0.0.1:<n> (default ${DEFAULT_PORT}; 0 picks a free port)\n`
  + '  --aiboard <path>  serve this aiboard index.html instead of fkit\'s copy (or FKIT_AIBOARD)\n'
  + '  --bench           print the snapshot cost and exit; starts no server\n'
  + '  -h, --help        print this and exit\n'
  + '  Leave the first manual terminal open. Repeat in other trusted projects to join the picker.\n'
  + '  Ctrl+C there clears manual registrations. If it started the server, all links expire\n'
  + '  and automatic sessions can rejoin. If automatic serving started first, only projects\n'
  + '  with live automatic sessions keep their links.\n'
  + '  Local processes are trusted. Page overrides run alone. For conflicts use --port 0.\n'
  + '  Requests are answered only under localhost or an IP address; any other host name gets 403.\n';

async function main(argv) {
  if (argv.includes('--help') || argv.includes('-h')) {
    process.stdout.write(USAGE);
    return 0;
  }
  // ⚠️ `arg()` reads neither `--<flag>=<value>` nor a trailing `--<flag>` with no value — both would
  // come back `undefined` and silently fall back (to the current folder, fkit's own page, or the default
  // port). Each is refused here instead. So is a SECOND one: `arg()` takes the first, so the other would
  // be silently ignored — never validated, and a trailing bare one would slip past the "needs a" check.
  for (const [flag, meta, noun, fallback] of [
    ['--root', '<path>', 'a path', 'its own tree'],
    ['--aiboard', '<path>', 'a path', 'its own copy of the page'],
    ['--port', '<n>', 'a number', 'its default port'],
  ]) {
    const tail = `fkit-board does not fall back to ${fallback}.\n`;
    if (argv.filter((a) => a === flag).length > 1) {
      process.stderr.write(`fkit-board: ${flag} given more than once; give exactly one ${flag} ${meta}. ${tail}`);
      return 2;
    }
    if (argv.some((a) => a.startsWith(`${flag}=`))) {
      process.stderr.write(`fkit-board: write ${flag} ${meta} (a space, not "="). ${tail}`);
      return 2;
    }
    if (argv.includes(flag) && arg(argv, flag) === undefined) {
      process.stderr.write(`fkit-board: ${flag} needs ${noun}: ${flag} ${meta}. ${tail}`);
      return 2;
    }
  }
  // A typo would otherwise be ignored and a blocking server started in its place.
  for (let i = 0; i < argv.length; i++) {
    if (VALUE_FLAGS.includes(argv[i])) { i++; continue; }
    if (argv[i] === '--bench') continue;
    process.stderr.write(`fkit-board: unknown argument ${JSON.stringify(argv[i])}.\n${USAGE}`);
    return 2;
  }
  // Digits only: Number() would read "" and " " as 0 (a random port) and also take "0x10" or "1e3".
  const portArg = arg(argv, '--port');
  const port = portArg === undefined ? DEFAULT_PORT : (/^\d+$/.test(portArg) ? Number(portArg) : NaN);
  if (!Number.isInteger(port) || port > 65535) {
    process.stderr.write(`fkit-board: --port must be an integer 0-65535, got ${JSON.stringify(portArg)}.\n`);
    return 2;
  }

  // `home` is fkit itself, the checkout or install folder above bin/ — where the TOOLS live. `root` is
  // the tree being READ.
  const home = resolve(dirname(process.argv[1]), '..');
  const flag = arg(argv, '--root');
  const dashboard = findDashboard(home);
  if (!statSync(dashboard).isFile()) throw new Error('fkit-board: dashboard.sh is not a regular file.');
  const captured = readFileSync(dashboard);
  const first = new Project(captured);
  try {
    const { pin, targetCopy } = await first.call('validate', { flag, cwd: process.cwd() });
    first.pin = pin;
    const { root } = pin;
    const foreign = root !== realpathSync.native(home);
    const treeLine = `  tree     ${join(root, 'ai-agents')}${flag === undefined ? '' : '  (--root)'}\n`;
    const statusLine = `  status   ${dashboard}`
      + `${foreign ? "  (fkit's own — the target's copy is not used)" : ''}\n`;
    const noteLine = foreign && targetCopy
      ? '  note     this project carries its own dashboard.sh; it is NOT used. If that install is older '
        + 'than this fkit,\n           its own /fkit-status may read boards differently from this board.\n'
      : '';
    if (argv.includes('--bench')) {
      first.stop();
      if (foreign) process.stdout.write(treeLine + statusLine);
      return benchmark(pin, captured);
    }

    const aiboard = resolveAiboard({ flag: arg(argv, '--aiboard'), env: process.env.FKIT_AIBOARD, home });
    const shared = aiboard.how === 'vendored';
    const bytes = shared && readFileSync(aiboard.path);
    const { fingerprint, page } = shared ? bundle(home, captured, bytes) : { page: aiboard.path };
    const banner = (actualPort, id, action) => {
      const url = boardUrl(HOST, actualPort, shared ? id : null);
      process.stdout.write(`fkit-board  ${url}   (read-only — ${action})\n`
        + treeLine + `  aiboard  ${aiboard.path}  (${aiboard.how})\n` + statusLine + noteLine);
    };
    const server = startServer({ first, page, fingerprint, port });
    server.once('listening', () => banner(server.address().port, first.id, 'Ctrl+C to stop'));
    server.once('error', async err => {
      first.stop();
      if (err.code === 'EADDRINUSE' && port) {
        if (shared) {
          try {
            const { id, hold } = await joinServer(port, fingerprint, pin);
            return banner(port, id, hold ? 'Ctrl+C to stop manual access' : 'joined running board');
          } catch {}
        }
        process.stderr.write(`fkit-board: port ${port} is in use and cannot accept this project. `
          + 'Use --port 0 for a free port or restart your board. Page overrides run alone.\n');
      } else {
        process.stderr.write(`fkit-board: ${err.message}\n`);
      }
      process.exitCode = 2;
    });
    return 0;
  } catch (err) {
    first.stop();
    throw err;
  }
}

function benchmark(pin, dashboard) {
  let snap;
  for (let i = 0; i < 3; i++) {
    const fresh = pinnedReader(pin, dashboard);
    const t0 = process.hrtime.bigint();
    snap = fresh.snapshot();
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    process.stdout.write(`full recompute (fresh reader, no cache): ${ms.toFixed(1)} ms\n`);
  }
  const warm = pinnedReader(pin, dashboard);
  warm.snapshot();
  for (let i = 0; i < 3; i++) {
    const t0 = process.hrtime.bigint();
    warm.snapshot();
    process.stdout.write(`cache hit (re-stat ${snap.tasks.length} briefs + board files, then memo): `
      + `${(Number(process.hrtime.bigint() - t0) / 1e6).toFixed(2)} ms\n`);
  }
  process.stdout.write(`corpus: ${snap.tasks.length} tasks, ${snap.sprints.length} boards, `
    + `${Buffer.byteLength(JSON.stringify(snap))} payload bytes\n`);
  return 0;
}

const isMain = () => {
  try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; }
};
if (globalThis.boardSource && process.argv[2] === '--listener' && globalThis.boardSettings) {
  const { dashboard, bytes, port } = globalThis.boardSettings;
  const home = resolve(dirname(process.argv[1]), '..');
  startServer({ ...bundle(home, dashboard, bytes), port }).once('error', () => process.exit(2));
} else if (globalThis.boardSource && process.send && process.argv[2] === '--client') {
  admissionHelper();
} else if (process.send && globalThis.boardSource) {
  watch();
  if (process.argv[2] === '--reader') {
    runReader(globalThis.boardSettings);
    process.send({ ready: true });
  } else {
    const pin = globalThis.boardSettings;
    let reply;
    try {
      if (process.argv[2] === '--check-join') await checkJoin(pin);
      checkIdentity(pin);
      reply = 'valid';
    } catch (err) {
      const stale = err.stale || err.code === 'ENOENT' || err.code === 'ENOTDIR';
      reply = stale ? 'stale' : err.code || 'unavailable';
    }
    process.send(reply, () => process.exit(0));
  }
} else if (globalThis.boardSource) {
  main(process.argv.slice(2)).then(code => { process.exitCode = code; }, err => {
    process.stderr.write(err.message + '\n');
    process.exitCode = 2;
  });
} else if (import.meta.main ?? isMain()) {
  const env = { ...clean, FKIT_AIBOARD: process.env.FKIT_AIBOARD ?? '' };
  const args = ['--', fileURLToPath(import.meta.url), ...process.argv.slice(2)];
  if (typeof process.execve === 'function') {
    process.execve(process.execPath, [process.execPath, '-e', bootstrap, ...args], env);
  } else {
    // Older Node cannot replace the foreground process. EOF also covers an uncatchable parent exit.
    const guarded = `
      new (require('node:net').Socket)({ fd: 3, readable: true, writable: false })
        .on('end', () => process.exit()).on('error', () => process.exit(1)).resume().unref();
    ` + bootstrap;
    const child = spawn(process.execPath, ['-e', guarded, ...args], {
      env, stdio: ['inherit', 'inherit', 'inherit', 'pipe'],
    });
    child.once('exit', (code, signal) => {
      if (signal) process.kill(process.pid, signal);
      else process.exitCode = code;
    });
  }
}
