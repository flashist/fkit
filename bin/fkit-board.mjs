#!/usr/bin/env node
// ⛔ ONE GRAMMAR FOR SPRINT STATUS. conventions/sprint-status-vocabulary.md, under "The carrier — the
// line-3 banner": "The recognizer has exactly one implementation, in `dashboard.sh`. Do not re-state
// the regex anywhere else." So this file contains NO banner regex and none of the banner's markers.
// Open boards get identity AND status from ONE `dashboard.sh select-active` call; archived boards take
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
import { once } from 'node:events';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { createServer, request } from 'node:http';
import { isIPv4, isIPv6 } from 'node:net';
import { accessSync, constants, existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { basename, dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fork, spawnSync } from 'node:child_process';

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
  const original = flag === undefined ? cwd : flag;
  let dir;
  try { if (original) dir = realpathSync.native(original); } catch {}
  const kind = (p) => {
    try { return statSync(p).isDirectory() ? 'dir' : 'other'; } catch { return 'missing'; }
  };
  const missing = [];
  if (flag === '') {
    missing.push('a path (it was given an empty string)');
  } else if (!dir || kind(dir) === 'missing') {
    missing.push('the directory itself (no such path)');
  } else if (kind(dir) === 'other') {
    missing.push('the directory itself (the path is not a directory)');
  } else {
    for (const sub of ['tasks', 'sprints']) {
      if (kind(join(dir, 'ai-agents', sub)) !== 'dir') missing.push(`ai-agents/${sub}/`);
    }
  }
  // A directory can stat successfully but still be unreadable. Name it before the first poll.
  const unreadable = [];
  if (!missing.length) {
    const probe = (rel, children) => {
      let names;
      try { names = readdirSync(join(dir, rel)); } catch (err) {
        unreadable.push(`${rel}/ (${err.code})`);
        return;
      }
      for (const c of children) if (names.includes(c)) probe(`${rel}/${c}`, []);
    };
    probe('ai-agents/tasks', TASK_BOARDS);
    probe('ai-agents/sprints', ['done', 'cancelled']);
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

function optionalStat(path, options) {
  try { return statSync(path, options); }
  catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
}

function entries(dir) {
  try { return readdirSync(dir).sort(); }
  catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

function listTaskDirs(root) {
  const out = [];
  for (const board of TASK_BOARDS) {
    const dir = join(root, 'ai-agents', 'tasks', board);
    for (const name of entries(dir)) {
      const m = TASK_DIR_RE.exec(name);
      if (!m) continue;
      const path = join(dir, name);
      if (!optionalStat(path)?.isDirectory()) continue;
      const brief = join(path, 'brief.md');
      const file = optionalStat(brief);
      if (!file?.isFile()) continue;
      const labels = ['plan', 'review', 'worklog'].filter(label => optionalStat(join(path, label + '.md'))?.isFile());
      const { mtimeMs, ctimeMs, size } = file;
      out.push({ id: m[1], board, name, path, brief, mtimeMs, ctimeMs, size, labels });
    }
  }
  return out;
}

function sprintDirectory(root) {
  const sprints = join(root, 'ai-agents', 'sprints');
  // A link can point elsewhere just for the dashboard call without changing the original directory.
  let path;
  try { path = realpathSync.native(sprints); }
  catch (err) {
    if (err.code !== 'ENOENT') throw err;
    return { path: sprints };
  }
  const dir = optionalStat(path, { bigint: true });
  return { path, version: dir && `${directoryId(dir)}:${dir.mtimeNs}:${dir.ctimeNs}` };
}

function boardFileVersion(path) {
  const file = optionalStat(path, { bigint: true });
  return file?.isFile() ? `${file.dev}:${file.ino}:${file.size}:${file.mtimeNs}:${file.ctimeNs}` : null;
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

// A mover can relocate a task folder or board between the listing and this read; that gap (ENOENT) is
// the only failure tolerated, and every other error still throws.
function readIfPresent(path) {
  try {
    return statSync(path).isFile() ? readFileSync(path, 'utf8') : null;
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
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

// ⚠️ ONE `select-active` call per snapshot covers EVERY open board. The per-board alternative —
// `status <board>`, one call each — was measured at ~240 ms for ten boards against a 3-second poll.
//
// ⚠️ MEASURED FROM HERE, which is the only figure that matters: this one call costs **92–110 ms** when
// spawned from inside Node, against 60–70 ms for the same command under `/usr/bin/time -p`. The gap is
// fork/exec overhead out of a larger process. It is the DOMINANT cost of a full snapshot (reading all
// 411 briefs is ~73 ms), which is what makes the mtime cache below worth its complexity.
//
// ⛔ Parsed BY KEY, never by position — the convention's "Parse by key, never by position. Field order
// is fixed so the output is diffable; it is not a licence to read field 3 positionally."
//
// ⚠️ spawnSync, so the exit code is read DIRECTLY off `status` and never through a pipe. Exit 3
// ("no sprint is eligible") is an ANSWER, not a failure: the candidate records are still parsed.
function selectActive(root, dashboard, sprints = join(root, 'ai-agents', 'sprints')) {
  const r = spawnSync('bash', [dashboard, 'select-active', sprints],
    { cwd: root, encoding: 'utf8', timeout: DASHBOARD_TIMEOUT_MS, killSignal: 'SIGKILL' });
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
  for (const line of stdout.split('\n')) {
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

function readBoardFile(f) {
  if (f.location !== 'open') return { text: readIfPresent(f.path) };
  // A same-name replacement can arrive after the dashboard has resolved the old file.
  const before = boardFileVersion(f.path);
  if (!before) return { text: null };
  const text = readIfPresent(f.path);
  if (text === null) return { text: null };
  const after = boardFileVersion(f.path);
  if (!after) return { text: null };
  return { text, replaced: before !== f.version || after !== f.version };
}

function readBoards(root, dashboard, boardFiles, tasks, probe) {
  // dashboard.sh splits records and fields before quoting them, even if the file vanishes during the probe.
  const unsafe = boardFiles.some(f => f.location === 'open' && /[\n\t]/.test(f.name));
  const { byFile, problems } = selectActive(root, dashboard, probe.path);
  // Later archives are ordinary missed reads and must still allow the detail retry.
  const changed = sprintDirectory(root).version !== probe.version;
  if (unsafe) problems.push('An open sprint filename contains a newline or tab that dashboard.sh cannot represent.');
  // dashboard.sh fact_value is lossy. A vanished file can leave its record behind for a namesake.
  const openKeys = new Set();
  for (const f of boardFiles) {
    if (f.location !== 'open') continue;
    const key = dashboardKey(f.name);
    if (openKeys.has(key)) byFile.set(key, null);
    openKeys.add(key);
  }
  const present = [];
  for (const f of boardFiles) {
    const { text, replaced } = readBoardFile(f);
    if (text !== null) present.push({ f, text, replaced });
  }
  if (changed && present.some(({ f }) => f.location === 'open'))
    problems.push('The open sprint directory changed during the dashboard refresh.');
  const boards = present.map(({ f, text, replaced }) => {
    let identity = '';
    let status;
    if (f.location === 'open' && (unsafe || changed || replaced)) {
      if (replaced) problems.push(`${f.name}: sprint file changed during the dashboard refresh.`);
      status = 'unresolved';
    } else if (f.location === 'open') {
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
    const lines = text.split('\n');
    const members = tasks.filter((t) => t.sprint === id);
    const counts = Object.fromEntries(COLUMNS.map((c) => [c, members.filter((t) => t.status === c).length]));
    return {
      id,
      title: (lines[0] || f.name).replace(/^#+\s*/, '').trim().slice(0, 120),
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
      tasks: members.map((t) => t.id),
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
    const { f } = present[i];
    const name = f.location === 'open' ? f.name : `${f.location}/${f.name}`;
    claims.set(b.id, (claims.get(b.id) || []).concat(name));
  });
  const warnings = [...claims].filter(([, files]) => files.length > 1);
  return { boards, problems, warnings, probeFailed: problems.length > 0, vanished: present.length < boardFiles.length };
}

function warningLinks(warnings, prefix = '') {
  return warnings.map(([id, files]) =>
    `board id ${id} is claimed by ${files.length} files (${files.join(', ')}): each lists the same `
    + `tasks, and ${prefix}/api/sprints/${encodeURIComponent(id)} opens only ${files[0]}.`);
}

// ── The snapshot, and its mtime cache ────────────────────────────────────────────────────────────

export function makeReader({ root, dashboard }) {
  let cached = null;

  function snapshot() {
    const taskDirs = listTaskDirs(root);
    const probe = sprintDirectory(root);
    const boardFiles = listBoardFiles(root);
    // Moves preserve mtimes, and adding a label file leaves the brief untouched.
    const key = JSON.stringify([taskDirs, boardFiles]);
    if (cached && cached.key === key) return cached;

    const read = taskDirs.map((e) => [e, readTask(e)]).filter(([, t]) => t);
    const tasks = read.map(([, t]) => t);
    const { boards, problems, warnings, vanished, probeFailed } = readBoards(root, dashboard, boardFiles, tasks, probe);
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
    const snap = { key, data, problems, warnings, byId, boardFiles, probeFailed };
    // A snapshot that skipped a moved file is never cached: its key can equal the settled tree's.
    cached = read.length === taskDirs.length && !vanished && !probeFailed ? snap : null;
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
      const { text: full, replaced } = readBoardFile(snap.boardFiles.find(f => f.path === board.path));
      if (replaced) { cached = null; throw new Error('Sprint file changed'); }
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
const PROTOCOL = 'fkit-board/1';
const REGISTER = '/_fkit/register';
const READ_MS = DASHBOARD_TIMEOUT_MS + 5000;
const HANDSHAKE_MS = 3000;
const MAX_WORKERS = 32;
const MAX_PENDING = 16;
const TOKEN = /^[a-f0-9]{32}$/;
const token = () => randomBytes(16).toString('hex');

function directoryId(info) {
  if (!info.isDirectory()) throw Object.assign(new Error('Expected a directory'), { code: 'ENOTDIR' });
  return `${info.dev}:${info.ino}`;
}

function identify(root) {
  const id = path => directoryId(statSync(path, { bigint: true }));
  return { root, dir: id(root), tree: id(join(root, 'ai-agents')) };
}

function sameIdentity(a, b) {
  return a.dir === b.dir && a.tree === b.tree;
}

async function checkJoin(pin) {
  const id = async path => directoryId(await stat(path, { bigint: true }));
  const [dir, tree, root] = await Promise.all([id(pin.root), id(join(pin.root, 'ai-agents')), realpath(pin.root)]);
  if (root !== pin.root || !sameIdentity({ dir, tree }, pin)) {
    throw Object.assign(new Error('Project changed'), { stale: true });
  }
}

function checkIdentity(pin) {
  try {
    if (sameIdentity(identify(pin.root), pin)) return;
  } catch (err) {
    if (err.code !== 'ENOENT' && err.code !== 'ENOTDIR') throw err;
  }
  throw Object.assign(new Error('Project moved or replaced. Run fkit board again.'), { stale: true });
}

function runReader({ dashboard, pin }) {
  let reader;
  parentPort.on('message', ({ operation, value }) => {
    try {
      if (pin) checkIdentity(pin);
      let result;
      if (!reader || operation === 'validate') {
        const { path: root } = resolveRoot({ flag: pin?.root ?? value });
        pin ??= identify(root);
        if (pin.root !== root) throw Object.assign(new Error('Expected a canonical project root'), { stale: true });
        checkIdentity(pin);
        if (operation === 'validate') {
          if (selectActive(root, dashboard).problems.length) {
            throw new Error(`fkit-board: ${dashboard} did not emit ${DASHBOARD_MARKER} successfully. `
              + 'Sprint status has exactly one recognizer and this reader will not guess at it.');
          }
          let targetCopy;
          try { targetCopy = findDashboard(root); } catch {}
          result = { pin, targetCopy };
        }
        reader ??= makeReader({ root, dashboard });
      }
      if (operation === 'page') {
        if (value) {
          if (!statSync(value).isFile()) throw new Error('Expected a regular page');
          result = readFileSync(value);
        }
      } else if (operation !== 'validate') result = reader[operation](value);
      checkIdentity(pin);
      parentPort.postMessage({ result });
    } catch (err) {
      parentPort.postMessage({ error: err.message, stale: err.stale });
    }
  });
}

const workers = new Set();
const pageProbes = new Map();
const joinProbes = new Map();

// A stalled filesystem can occupy every async thread in the listener. Keep joins
// and busy pickers independent, charging even timed-out children until close.
async function currentIdentity(pin, project) {
  const probes = project ? pageProbes : joinProbes;
  const key = project ?? JSON.stringify([pin.root, pin.dir, pin.tree]);
  const existing = probes.get(key);
  if (existing) return existing.result;
  if (probes.size >= (project ? MAX_WORKERS : MAX_PENDING)) throw new Error('Too many identity checks');
  const child = fork(fileURLToPath(import.meta.url), [project ? '--check-page' : '--check-join'], { stdio: 'ignore' });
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
    child.send(pin);
  });
  probes.set(key, { child, result });
  return result;
}

class Project {
  id = token();
  pending = [];
  stale = false;

  constructor(dashboard, pin) {
    this.dashboard = dashboard;
    this.pin = pin;
  }

  start() {
    if (workers.size >= MAX_WORKERS) throw new Error('Board reader at capacity');
    const worker = new Worker(new URL(import.meta.url), {
      workerData: { dashboard: this.dashboard, pin: this.pin },
    });
    this.worker = worker;
    workers.add(this);
    worker.on('message', ({ result, error, stale }) => {
      if (this.retiring) return;
      if (stale) return this.expire();
      const job = this.pending.shift();
      clearTimeout(job.timer);
      if (error) job.reject(new Error(error));
      else job.resolve(result);
    });
    worker.on('error', () => this.stop());
    worker.on('exit', () => {
      this.stop();
      workers.delete(this);
      this.worker = null;
      this.retiring = false;
    });
  }

  async call(operation, value) {
    if (this.stale || this.retiring || this.pending.length >= MAX_PENDING) {
      throw new Error('Project reader unavailable');
    }
    if (!this.worker) this.start();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => this.stop(), READ_MS);
      this.pending.push({ resolve, reject, timer });
      this.worker.postMessage({ operation, value });
    });
  }

  page(path) {
    if (path) return this.call('page', path);
    if (!this.pageCheck) {
      const check = this.pending.length
        ? currentIdentity(this.pin, this).then(valid => { if (!valid) this.expire(); })
        : this.call('page');
      this.pageCheck = check.finally(() => { this.pageCheck = null; });
    }
    return this.pageCheck;
  }

  expire() {
    this.stale = true;
    this.stop();
  }

  stop() {
    if (!this.worker || this.retiring) return;
    this.retiring = true;
    for (const job of this.pending.splice(0)) {
      clearTimeout(job.timer);
      job.reject(new Error('Project reader stopped or timed out'));
    }
    // Native reads can delay exit. Keep the slot until exit without delaying HTTP errors.
    void this.worker.terminate();
  }
}

function registry(first) {
  const projects = new Map([[first.id, first]]);
  const pending = new Map();
  const reservedRoots = new Set();

  async function register(pin, socket, deadline) {
    if (!await currentIdentity(pin)) throw new Error('Project moved or replaced');
    const live = () => !socket.destroyed && !socket.readableEnded && performance.now() < deadline;
    if (!live()) throw new Error('Registration expired');
    const key = pin.dir + '/' + pin.tree;
    const existing = pending.get(key);
    const waiters = existing?.waiters ?? new Set();
    waiters.add(live);
    socket.once('close', () => waiters.delete(live));
    if (existing) return existing.registration;
    if (pending.size >= MAX_PENDING) throw new Error('Too many pending registrations');
    // One timed-out client cannot cancel another launch waiting on the same validation.
    const registration = publish(pin, () => {
      if (![...waiters].some(active => active())) throw new Error('Registration expired');
    });
    pending.set(key, { registration, waiters });
    try { return await registration; }
    finally { pending.delete(key); }
  }

  async function publish(pin, requireWaiter) {
    for (const p of projects.values()) {
      if (p.stale) { projects.delete(p.id); continue; }
      if (sameIdentity(p.pin, pin)) {
        try {
          await p.call('validate');
          return p.id;
        } catch (err) {
          if (p.pin.root === pin.root) throw err;
          // A busy worker says nothing about a move. A verified new path can still
          // replace an old one stranded under an inaccessible parent.
          if (!p.stale && await currentIdentity(p.pin).catch(error => {
            if (error.code === 'EACCES' || error.code === 'EPERM') return false;
            throw error;
          })) throw err;
        }
      } else if (p.pin.root !== pin.root) continue;
      requireWaiter();
      p.expire();
      projects.delete(p.id);
    }
    // A repeat already owns a slot. A second replacement must not race the first at the same path.
    if (reservedRoots.has(pin.root)) throw new Error('Project registration in progress');
    if (projects.size + reservedRoots.size >= MAX_WORKERS) throw new Error('Board reader at capacity');
    const project = new Project(first.dashboard, pin);
    reservedRoots.add(pin.root);
    try {
      const retiring = [...workers].filter(p => p.retiring &&
        (p.pin.root === pin.root || sameIdentity(p.pin, pin)));
      await Promise.all(retiring.map(p => once(p.worker, 'exit', { signal: AbortSignal.timeout(HANDSHAKE_MS) })));
      requireWaiter();
      await project.call('validate');
      requireWaiter();
      projects.set(project.id, project);
      return project.id;
    } catch (err) {
      project.stop();
      throw err;
    } finally {
      reservedRoots.delete(pin.root);
    }
  }

  function list() {
    return [...projects.values()].filter(p => !p.stale)
      .map(p => ({ id: p.id, name: basename(p.pin.root) || '/' }));
  }

  return { projects, list, register };
}

function frame(socket) {
  return new Promise((resolve, reject) => {
    let buffer = Buffer.alloc(0);
    function fail() { reject(new Error('Invalid board registration')); }
    socket.once('error', fail);
    socket.once('close', fail);
    socket.on('data', chunk => {
      if (buffer.length + chunk.length > 16384) return socket.destroy();
      buffer = Buffer.concat([buffer, chunk]);
      const end = buffer.indexOf(10);
      if (end === -1) return;
      if (end !== buffer.length - 1) return socket.destroy();
      try { resolve(JSON.parse(buffer.toString('utf8'))); }
      catch { socket.destroy(); }
    });
  });
}

function validUpgrade(message, fingerprint) {
  const h = message.headers;
  return h.connection?.toLowerCase() === 'upgrade' && h.upgrade === PROTOCOL &&
    h['fkit-reader'] === fingerprint && !('content-length' in h || 'transfer-encoding' in h);
}

function acceptJoins(server, fingerprint, register) {
  const sockets = new Set();
  server.on('close', () => { for (const socket of sockets) socket.destroy(); });
  server.on('upgrade', async (req, socket, head) => {
    socket.on('error', () => socket.destroy());
    const client = req.headers['fkit-challenge'];
    if (!fingerprint || sockets.size >= MAX_PENDING || head.length || req.method !== 'GET' ||
        req.url !== REGISTER || socket.remoteAddress !== HOST ||
        req.headers.host !== `${HOST}:${socket.localPort}` || req.headersDistinct.host?.length !== 1 ||
        Object.keys(req.headers).some(k => /^(origin$|sec-fetch-|sec-websocket-)/.test(k)) ||
        !validUpgrade(req, fingerprint) || !TOKEN.test(client)) {
      return socket.end('HTTP/1.1 403 Forbidden\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n');
    }

    sockets.add(socket);
    let timer = setTimeout(() => socket.destroy(), HANDSHAKE_MS);
    socket.once('close', () => { clearTimeout(timer); sockets.delete(socket); });
    const challenge = token();
    socket.write(`HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: ${PROTOCOL}\r\n`
      + `Cache-Control: no-store\r\nFkit-Reader: ${fingerprint}\r\nFkit-Echo: ${client}\r\n`
      + `Fkit-Challenge: ${challenge}\r\n\r\n`);
    try {
      const { echo, root, dir, tree } = await frame(socket);
      if (echo !== challenge || typeof root !== 'string' || !isAbsolute(root) ||
          ![dir, tree].every(id => typeof id === 'string' && /^-?\d+:-?\d+$/.test(id))) {
        return socket.destroy();
      }
      clearTimeout(timer);
      const timeout = READ_MS + 1000;
      timer = setTimeout(() => socket.destroy(), timeout);
      const id = await register({ root, dir, tree }, socket, performance.now() + timeout);
      socket.end(JSON.stringify({ id }) + '\n');
    } catch {
      socket.destroy();
    }
  });
}

function joinServer(port, fingerprint, pin) {
  return new Promise((resolve, reject) => {
    const challenge = token();
    let upgraded;
    const req = request({
      host: HOST, port, path: REGISTER, agent: false, headers: {
        Host: `${HOST}:${port}`,
        Connection: 'Upgrade', Upgrade: PROTOCOL, 'Fkit-Reader': fingerprint, 'Fkit-Challenge': challenge,
      },
    });
    let timer = setTimeout(fail, HANDSHAKE_MS);
    function fail() {
      clearTimeout(timer);
      req.destroy();
      upgraded?.destroy();
      reject(new Error('Board registration refused'));
    }
    req.on('error', fail);
    req.on('response', res => { res.destroy(); fail(); });
    req.on('upgrade', async (res, socket, head) => {
      upgraded = socket;
      const echo = res.headers['fkit-challenge'];
      if (res.statusCode !== 101 || head.length || !validUpgrade(res, fingerprint) ||
          res.headers['fkit-echo'] !== challenge || !TOKEN.test(echo)) return fail();
      clearTimeout(timer);
      timer = setTimeout(fail, READ_MS + 2000);
      try {
        socket.write(JSON.stringify({ echo, ...pin }) + '\n');
        const { id } = await frame(socket);
        if (typeof id !== 'string' || !TOKEN.test(id)) return fail();
        clearTimeout(timer);
        socket.destroy();
        resolve(id);
      } catch { fail(); }
    });
    req.end();
  });
}

function boardControls(project, state, flash, renderTask, renderSprint) {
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
      (${boardControls.toString()})(project, state, flash, renderTask, renderSprint);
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

function startServer({ first, page, fingerprint, port }) {
  const { projects, list, register } = registry(first);
  const server = createServer(async (req, res) => {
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
    if (!hostNamesThisServer(req.headers.host, HOST)) {
      return json(403, { error: 'read refused: the Host header does not name this board server' });
    }

    const path = req.url.split('?')[0];
    if (fingerprint && path === '/api/projects') return json(200, list());
    const scoped = fingerprint && /^\/p\/([a-f0-9]{32})(\/.*)$/.exec(path);
    const project = scoped ? projects.get(scoped[1]) : first;
    if (!project || project.stale) return notFound();
    const route = scoped ? scoped[2] : path;
    try {
      if (route === '/' || route === '/index.html') {
        const type = 'text/html; charset=utf-8';
        const bytes = await project.page(fingerprint ? undefined : page);
        if (project.stale) return notFound();
        if (!fingerprint) return send(200, bytes, type);
        const nonce = token();
        res.setHeader('Content-Security-Policy', `default-src 'none'; script-src 'nonce-${nonce}'; `
          + "style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
        res.setHeader('Referrer-Policy', 'no-referrer');
        return send(200, page(project.id, nonce), type);
      }
      let data;
      if (route === '/api/board') data = await project.call('snapshot');
      else if (route === '/api/check') data = await project.call('check', scoped ? '/p/' + project.id : '');
      else if (/^\/api\/tasks\/\d{4}$/.test(route)) data = await project.call('taskDetail', route.slice(11));
      else if (/^\/api\/sprints\/[^/]+$/.test(route)) {
        data = await project.call('sprintDetail', decodeURIComponent(route.slice(13)));
      }
      return data && !project.stale ? json(200, data) : notFound();
    } catch (err) {
      if (project.stale || err instanceof URIError) return notFound();
      return json(503, { error: 'fkit-board: project read unavailable' });
    }
  });

  acceptJoins(server, fingerprint, register);
  server.on('close', () => {
    for (const project of workers) project.stop();
    for (const { child } of [...pageProbes.values(), ...joinProbes.values()]) child.kill('SIGKILL');
  });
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
  + '  The first launch stays open. Repeat in other trusted projects to join the same install.\n'
  + '  Open the printed project link or switch with the picker. Links expire when the server stops.\n'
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
  const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const flag = arg(argv, '--root');
  const dashboard = findDashboard(home);
  if (!statSync(dashboard).isFile()) throw new Error('fkit-board: dashboard.sh is not a regular file.');
  const first = new Project(dashboard);
  try {
    const { pin, targetCopy } = await first.call('validate', flag);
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
      return benchmark(root, dashboard);
    }

    const aiboard = resolveAiboard({ flag: arg(argv, '--aiboard'), env: process.env.FKIT_AIBOARD, home });
    const bytes = readFileSync(aiboard.path);
    const shared = aiboard.how === 'vendored';
    const page = shared ? adaptPage(bytes) : aiboard.path;
    const fingerprint = shared && createHash('sha256').update(home).update(readFileSync(fileURLToPath(import.meta.url)))
      .update(readFileSync(dashboard)).update(bytes).digest('hex');
    const banner = (actualPort, id, action) => {
      const path = shared ? `/p/${id}/` : '/';
      process.stdout.write(`fkit-board  http://${HOST}:${actualPort}${path}   (read-only — ${action})\n`
        + treeLine + `  aiboard  ${aiboard.path}  (${aiboard.how})\n` + statusLine + noteLine);
    };
    const server = startServer({ first, page, fingerprint, port });
    server.once('listening', () => banner(server.address().port, first.id, 'Ctrl+C to stop'));
    server.once('error', async err => {
      first.stop();
      if (err.code === 'EADDRINUSE' && port) {
        if (shared) {
          try {
            const id = await joinServer(port, fingerprint, pin);
            return banner(port, id, 'joined running board');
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

function benchmark(root, dashboard) {
  let snap;
  for (let i = 0; i < 3; i++) {
    const fresh = makeReader({ root, dashboard });
    const t0 = process.hrtime.bigint();
    snap = fresh.snapshot();
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    process.stdout.write(`full recompute (fresh reader, no cache): ${ms.toFixed(1)} ms\n`);
  }
  const warm = makeReader({ root, dashboard });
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

// realpath both sides: the launcher passes a path that may run through a symlink, and Node's
// import.meta.url is always the real one — a plain compare silently skipped main() with exit 0.
const isMain = () => {
  try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; }
};
if (!isMainThread && workerData?.dashboard) {
  runReader(workerData);
} else if (isMainThread && process.send && ['--check-page', '--check-join'].includes(process.argv[2])) {
  // A stopped listener can no longer enforce the deadline on a stalled join.
  const disconnected = () => process.exit(1);
  process.once('disconnect', disconnected);
  process.once('message', async pin => {
    try {
      if (process.argv[2] === '--check-join') await checkJoin(pin);
      else checkIdentity(pin);
      process.send('valid');
    } catch (err) {
      const stale = err.stale || err.code === 'ENOENT' || err.code === 'ENOTDIR';
      process.send(stale ? 'stale' : err.code || 'unavailable');
    }
    process.off('disconnect', disconnected);
    process.disconnect();
  });
} else if (isMainThread && process.argv[1] && isMain()) {
  main(process.argv.slice(2)).then(code => { process.exitCode = code; }, err => {
    process.stderr.write(err.message + '\n');
    process.exitCode = 2;
  });
}
