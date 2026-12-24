// `fkit board`'s reader answers only under a Host that names it (task 0538): localhost or an IP literal.
// It is run as the shipped process on a throwaway tree and probed over raw sockets, so the Host header
// (and its absence) is exactly what the test wrote, not what an HTTP client fills in.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';
import { createServer, request } from 'node:http';
import { createInterface } from 'node:readline';
import { randomBytes, randomUUID } from 'node:crypto';
import { execFile, execFileSync, spawn } from 'node:child_process';
import { connect } from 'node:net';
import { openBoardSession, lookupBoardLink } from '../bin/fkit-board.mjs';
import {
  closeSync, constants, copyFileSync, existsSync, linkSync, truncateSync, mkdirSync, mkdtempSync, openSync, readFileSync, realpathSync, renameSync, rmSync,
  statSync, symlinkSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = dirname(dirname(fileURLToPath(import.meta.url)));
const TITLE = 'Demo task for the host check';
const PATHS = ['/', '/api/board', '/api/check', '/api/tasks/0001', '/api/sprints/BACKLOG'];

const cli = join(REPO, 'bin', 'fkit-board.mjs');
let root;
let child;
let exited;
let port;
let first;

before(async () => {
  root = mkdtempSync(join(realpathSync(tmpdir()), 'fkit-board-host-'));
  mkdirSync(join(root, 'ai-agents', 'tasks', 'backlog', '0001-demo'), { recursive: true });
  mkdirSync(join(root, 'ai-agents', 'sprints'), { recursive: true });
  writeFileSync(join(root, 'ai-agents', 'tasks', 'backlog', '0001-demo', 'brief.md'),
    `# ${TITLE}\n\n## ID\n0001\n\n## Sprint\nBacklog\n\n## Status\n📋 To do\n`);
  writeFileSync(join(root, 'ai-agents', 'sprints', 'backlog.md'),
    '# Backlog\n\n| ID | Task | Status |\n|---|---|---|\n| 0001 | Demo | 📋 To do |\n');

  child = spawn(process.execPath, [cli, '--root', root, '--port', '0'],
    { env: { ...process.env, FKIT_AIBOARD: '', BROWSER: 'true' }, stdio: ['ignore', 'pipe', 'pipe'] });
  exited = new Promise((resolve) => child.once('exit', resolve));
  port = await new Promise((resolve, reject) => {
    let out = '';
    let err = '';
    const timer = setTimeout(() => reject(new Error(`no banner in 15 s; stderr: ${err}`)), 15000);
    child.stdout.on('data', (d) => {
      out += d;
      const m = /http:\/\/127\.0\.0\.1:(\d+)(\/p\/[a-f0-9]{32})\//.exec(out);
      if (m) { first = m[2]; clearTimeout(timer); resolve(Number(m[1])); }
    });
    child.stderr.on('data', (d) => { err += d; });
    child.once('exit', (code) => { clearTimeout(timer); reject(new Error(`reader exited ${code}: ${err}`)); });
  });
});

after(async () => {
  if (child && child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
  if (exited) await exited;
  if (root) rmSync(root, { recursive: true, force: true });
});

function send({ path, host, method = 'GET', version = '1.1', headers = 'Connection: close', extra = '' }) {
  const head = `${method} ${path} HTTP/${version}\r\n${host === undefined ? '' : `Host: ${host}\r\n`}`
    + `${headers}\r\n\r\n${extra}`;
  return new Promise((resolve, reject) => {
    const socket = connect(port, '127.0.0.1');
    const chunks = [];
    socket.setTimeout(10000, () => socket.destroy(new Error('no answer in 10 s')));
    socket.on('data', (d) => chunks.push(d));
    socket.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8');
      const split = text.indexOf('\r\n\r\n');
      resolve({ status: Number(text.split(' ')[1]), body: text.slice(split + 4) });
    });
    socket.on('error', reject);
    socket.write(head);
  });
}

test('local host names and IP literals get the board', async () => {
  for (const name of ['127.0.0.1', 'localhost', 'LocalHost', '[::1]', '127.0.0.2']) {
    for (const path of PATHS) {
      const { status } = await send({ path, host: `${name}:${port}` });
      assert.equal(status, 200, `${name} ${path}`);
    }
  }
  const { body } = await send({ path: '/api/board', host: `localhost:${port}` });
  assert.ok(body.includes(TITLE), 'the allowed answer carries the board data the refused one must not');
});

test('any other host name is refused with 403 and no board data or path', async () => {
  for (const name of ['evil.example', '127.0.0.1.evil.example']) {
    for (const path of PATHS) {
      const { status, body } = await send({ path, host: `${name}:${port}` });
      assert.equal(status, 403, `${name} ${path}`);
      assert.deepEqual(JSON.parse(body), { error: 'read refused: the Host header does not name this board server' });
      assert.ok(!body.includes(TITLE) && !body.includes(root), `${name} ${path} leaked`);
    }
  }
});

test('no Host: 403 from the reader on HTTP/1.0, 400 from Node on HTTP/1.1', async () => {
  const old = await send({ path: '/api/board', version: '1.0' });
  assert.equal(old.status, 403);
  assert.ok(!old.body.includes(TITLE) && !old.body.includes(root));
  const modern = await send({ path: '/api/board' });
  assert.equal(modern.status, 400);
  assert.ok(!modern.body.includes(TITLE) && !modern.body.includes(root));
});

test('a non-GET is still 405, whatever its Host', async () => {
  for (const name of ['127.0.0.1', 'evil.example']) {
    const { status } = await send({ path: '/api/board', host: `${name}:${port}`, method: 'POST' });
    assert.equal(status, 405, name);
  }
});

function fixture(path, title) {
  const task = join(path, 'ai-agents/tasks/backlog/0001-example');
  mkdirSync(task, { recursive: true });
  mkdirSync(join(path, 'ai-agents/sprints/done'), { recursive: true });
  writeFileSync(join(task, 'brief.md'), `# ${title}\n\n## Sprint\nBacklog\n`);
  writeFileSync(join(path, 'ai-agents/sprints/backlog.md'), `# Backlog\n\n${title}\n`);
  writeFileSync(join(path, 'ai-agents/sprints/done/backlog.md'), '# Backlog\n');
  return task;
}

async function launch(path, listener = port, ...args) {
  const { stdout } = await promisify(execFile)(process.execPath,
    [cli, '--root', path, '--port', String(listener), ...args],
    { timeout: 12000, env: { ...process.env, FKIT_AIBOARD: '' } });
  const url = new URL(stdout.match(/http:\/\/\S+/)[0]);
  assert.equal(url.origin, `http://127.0.0.1:${listener}`);
  assert.match(url.pathname, /^\/p\/[a-f0-9]{32}\/$/);
  return url.pathname.slice(0, -1);
}

async function read(path) {
  const { status, body } = await send({ path, host: 'localhost' });
  assert.equal(status, 200, path);
  return JSON.parse(body);
}

test('concurrent launches and aliases reuse one scoped project, legacy reads stay on the first', async () => {
  const path = join(root, 'second');
  fixture(path, 'Second project');
  mkdirSync(join(path, 'child'));
  symlinkSync(join(path, 'child'), join(root, 'alias'));
  const [second, again] = await Promise.all([launch(path), launch(join(root, 'alias') + '/..')]);
  assert.equal(second, again);
  assert.notEqual(second, first);
  assert.equal(await launch(root), first);
  const projects = await read('/api/projects');
  assert.deepEqual(projects.map(p => '/p/' + p.id), [first, second]);
  assert.ok(projects.every(p => Object.keys(p).sort().join() === 'id,name'));
  for (const prefix of ['', first, second]) {
    const title = prefix === second ? 'Second project' : TITLE;
    const data = await read(prefix + '/api/board');
    assert.equal(data.read_only, true);
    assert.equal(data.tasks[0].title, title);
    assert.ok((await read(prefix + '/api/tasks/0001')).brief.includes(title));
  }
  assert.ok((await read(second + '/api/sprints/BACKLOG')).description.includes('Second project'));
  const { ok, warnings } = await read(second + '/api/check');
  assert.equal(ok, true);
  assert.ok(warnings[0].includes(second + '/api/sprints/BACKLOG'));
  assert.equal((await send({ path: second + '/', host: 'localhost' })).status, 200);
  await assert.rejects(launch(join(root, 'absent')), /not a readable fkit project/);
  await assert.rejects(launch(path, port, '--aiboard', join(path, 'ai-agents/sprints/backlog.md')), /--port 0/);
  assert.deepEqual(await read('/api/projects'), projects);
});

test('project routes enforce Host, GET and opaque IDs', async () => {
  for (const path of ['/api/projects', first + '/', first + '/api/board', first + '/api/check']) {
    assert.equal((await send({ path, host: 'foreign.example' })).status, 403);
    assert.equal((await send({ path, host: 'localhost', method: 'POST' })).status, 405);
  }
  for (const path of ['/p//api/board', '/p/bad/', '/p/' + '0'.repeat(32) + '/api/board',
    first + '/api/sprints/%', '/_fkit/register']) {
    assert.equal((await send({ path, host: 'localhost' })).status, 404);
  }
});

test('replaced roots and ai-agents trees need new links and non-regular inputs are skipped', async () => {
  const path = join(root, 'moves');
  const task = fixture(path, 'Original');
  const pipe = join(path, 'ai-agents/tasks/backlog/0002-pipe');
  mkdirSync(pipe);
  execFileSync('mkfifo', [join(pipe, 'brief.md'), join(task, 'worklog.md'), join(path, 'ai-agents/sprints/pipe.md')]);
  let prefix = await launch(path);
  const data = await read(prefix + '/api/board');
  assert.equal(data.tasks.length, 1);
  assert.equal(data.sprints.length, 2);
  assert.deepEqual((await read(prefix + '/api/tasks/0001')).worklog, []);
  for (const dir of [join(path, 'ai-agents'), path]) {
    renameSync(dir, dir + '-old');
    fixture(path, 'Replacement');
    const before = prefix;
    for (const suffix of ['/api/board', '/', '/api/tasks/0001']) {
      assert.equal((await send({ path: before + suffix, host: 'localhost' })).status, 404);
    }
    prefix = await launch(path);
    assert.notEqual(prefix, before);
    assert.equal((await read(prefix + '/api/board')).tasks[0].title, 'Replacement');
  }
});

test('a renamed root rejoins on the first launch with or without a forwarding symlink', async () => {
  let path = join(root, 'original');
  fixture(path, 'Renamed');
  let prefix = await launch(path);
  for (const forward of [false, true]) {
    const moved = path + '-moved';
    renameSync(path, moved);
    if (forward) symlinkSync(moved, path);
    const before = prefix;
    prefix = await launch(moved);
    assert.equal((await read(prefix + '/api/board')).root, join(moved, 'ai-agents'));
    assert.equal((await send({ path: before + '/api/board', host: 'localhost' })).status, 404);
    assert.equal(await launch(forward ? path : moved), prefix);
    path = moved;
  }
});

test('an incompatible upgrade never gets the root, browser and premature upgrades are refused', async t => {
  let wrongEcho = true;
  let reader;
  let disclosed = false;
  const peer = createServer();
  t.after(() => peer.close());
  peer.on('upgrade', (req, socket, head) => {
    reader = req.headers['fkit-reader'];
    disclosed ||= req.url !== '/_fkit/register' || JSON.stringify(req.headers).includes(root) || head.length > 0;
    socket.on('data', () => { disclosed = true; socket.end(); });
    socket.on('end', () => socket.end());
    socket.on('error', () => socket.destroy());
    const echo = wrongEcho ? '0'.repeat(32) : req.headers['fkit-challenge'];
    const fingerprint = wrongEcho ? reader : '0'.repeat(64);
    socket.write('HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: fkit-board/2\r\n'
      + `Fkit-Reader: ${fingerprint}\r\nFkit-Echo: ${echo}\r\nFkit-Challenge: ${'1'.repeat(32)}\r\n\r\n`);
  });
  await new Promise(resolve => peer.listen(0, '127.0.0.1', resolve));
  for (wrongEcho of [true, false]) {
    await assert.rejects(launch(root, peer.address().port), /--port 0/);
    assert.ok(peer.listening);
    assert.equal(disclosed, false);
  }
  assert.match(reader, /^[a-f0-9]{64}$/);
  const headers = 'Connection: Upgrade\r\nUpgrade: fkit-board/2\r\n'
    + `Fkit-Reader: ${reader}\r\nFkit-Challenge: ${'1'.repeat(32)}`;
  for (const change of [{ host: 'localhost' }, { method: 'POST' }, { extra: '{}\n' },
    { headers: headers + '\r\nOrigin: null' }, { headers: headers + '\r\nSec-Fetch-Mode: cors' },
    { headers: headers.replace('board/2', 'board/1') }]) {
    const response = await send({ path: '/_fkit/register', host: `127.0.0.1:${port}`, headers, ...change });
    assert.equal(response.status, 403);
  }
});

test('a warm board follows a sprint move and every task label file without touching the brief', async () => {
  const path = join(root, 'cached');
  const task = fixture(path, 'Cached');
  const sprint = join(path, 'ai-agents/sprints/sprint-7.md');
  writeFileSync(sprint, '# Sprint 7\n');
  const prefix = await launch(path);
  const board = () => read(prefix + '/api/board');
  const status = data => data.sprints.find(s => s.id === 'S-007').status;
  assert.equal(status(await board()), 'unresolved');
  renameSync(sprint, join(dirname(sprint), 'done/sprint-7.md'));
  assert.equal(status(await board()), 'Done');
  for (const label of ['plan', 'review', 'worklog']) {
    const file = join(task, label + '.md');
    writeFileSync(file, 'present');
    assert.deepEqual((await board()).tasks[0].labels, [label]);
    rmSync(file);
    assert.deepEqual((await board()).tasks[0].labels, []);
  }
});

// Preload only in disposable processes so failure paths need no switches in the shipped reader.
function installReader(file, hook) {
  const preload = file('fixture.cjs');
  writeFileSync(preload, `
    const fs = require('node:fs');
    const file = key => require('node:path').join(__dirname, key);
    const worker = process.argv[2] === '--reader';
    const server = process.argv.includes('0') || process.env.FIXTURE_SERVER === '1';
    if (server && !process.send) {
      const children = require('node:child_process'), launch = children.spawn;
      children.spawn = (exe, args, opts) => launch(exe, args, { ...opts, env: { ...opts.env, FIXTURE_SERVER: '1' } });
    }
    ${hook}
    require('node:module').syncBuiltinESMExports();
  `);
  // The clean bootstrap deliberately drops inherited preloads. Instrument this fixture install only.
  const reader = file('bin/fkit-board.mjs');
  mkdirSync(dirname(reader));
  for (const rel of ['vendor/aiboard/index.html', 'claude/skills/fkit-status/dashboard.sh']) {
    mkdirSync(dirname(file(rel)), { recursive: true });
    copyFileSync(join(REPO, rel), file(rel));
  }
  const instrument = `import { createRequire } from 'node:module';
    if (globalThis.boardSource) createRequire(${JSON.stringify(reader)})(${JSON.stringify(preload)});`;
  writeFileSync(reader, readFileSync(cli, 'utf8').replace("import { createHash", instrument + "\nimport { createHash"));
  return reader;
}

async function isolated(t, name, hook = '', override = false) {
  const dir = join(root, name);
  const task = fixture(dir, name);
  const file = key => join(dir, key);
  const reader = installReader(file, hook);
  const args = [reader, '--port'];
  const env = { ...process.env, FKIT_AIBOARD: '', UV_THREADPOOL_SIZE: '1' };
  const options = { cwd: dir, env, timeout: 12000 };
  if (override) writeFileSync(file('page.html'), 'initial');
  const proc = spawn(process.execPath, [...args, '0', ...(override ? ['--aiboard', 'page.html'] : [])],
    { cwd: dir, env, stdio: ['ignore', 'pipe', 'pipe'] });
  const closed = once(proc, 'close');
  t.after(async () => { proc.kill('SIGKILL'); await closed; });
  const banner = await Promise.race([
    once(proc.stdout, 'data', { signal: AbortSignal.timeout(12000) }).then(([data]) => String(data)),
    closed.then(() => { throw new Error('No reader banner'); }),
  ]);
  const url = new URL(banner.match(/http:\/\/\S+/)[0]);
  const get = path => fetch(new URL(path, url), { signal: AbortSignal.timeout(10000) });
  const list = async () => (await get('/api/projects')).json();
  const joinProject = async path => {
    const { stdout } = await promisify(execFile)(process.execPath, [...args, url.port, '--root', path], options);
    return new URL(stdout.match(/http:\/\/\S+/)[0]).pathname;
  };
  return { file, task, get, list, joinProject, port: Number(url.port) };
}

test('hidden open drafts outside dashboard discovery do not hide visible cards', async () => {
  const path = join(root, 'drafts');
  fixture(path, 'Visible');
  writeFileSync(join(path, 'ai-agents/sprints/.draft.md'), '# Sprint 42\n');
  const prefix = await launch(path);
  const board = await read(prefix + '/api/board');
  assert.equal(board.tasks[0].title, 'Visible');
  assert.deepEqual(board.sprints.map(s => s.id), ['BACKLOG', 'BACKLOG']);
  assert.equal((await read(prefix + '/api/check')).ok, true);
});

test('dashboard filename substitutions match only unambiguous sprint candidates', async t => {
  const { file, get } = await isolated(t, 'quoted', `
    const cp = require('node:child_process'), run = cp.spawnSync;
    cp.spawnSync = (...args) => {
      const result = run(...args);
      const candidate = result.stdout.split('\\n').find(line => line.startsWith("candidate file=\\"plan'one.md\\""));
      if (fs.existsSync(file('omit'))) result.stdout = result.stdout.replace(candidate, '');
      if (fs.existsSync(file('duplicate'))) result.stdout = result.stdout.replace(candidate, candidate + '\\n' + candidate);
      return result;
    };
  `);
  const quoted = file('ai-agents/sprints/plan"one.md');
  const other = file("ai-agents/sprints/plan'one.md");
  writeFileSync(quoted, '# Sprint 8\n\n> ## 🔄 In progress — 2026-12-10.\n');
  const board = async () => {
    const response = await get('api/board');
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.equal(data.tasks[0].title, 'quoted');
    assert.equal(data.sprints.find(s => s.id === 'S-008').status, 'In progress');
  };
  await board();
  writeFileSync(other, '# Sprint 9\n');
  assert.equal((await get('api/board')).status, 503);
  writeFileSync(file('omit'), '');
  assert.equal((await get('api/board')).status, 503);
  rmSync(other);
  assert.equal((await get('api/board')).status, 503);
  rmSync(file('omit'));
  writeFileSync(file('duplicate'), '');
  assert.equal((await get('api/board')).status, 503);
  rmSync(file('duplicate'));
  await board();
});

async function checkVanishedSprint(t, name, firstName, otherName) {
  const { file, get } = await isolated(t, name);
  const first = file('ai-agents/sprints/' + firstName);
  writeFileSync(first, '# Sprint 8\n\n> ## 🔄 In progress — 2026-12-10.\n');
  writeFileSync(file('ai-agents/sprints/' + otherName), '# Sprint 9\n\n> ## ✅ Done — 2026-12-11.\n');
  assert.equal((await get('api/board')).status, 503);
  assert.equal((await get('api/check')).status, 503);
  renameSync(first, file('gone'));
  const settled = await get('api/board');
  assert.equal(settled.status, 200);
  const { sprints } = await settled.json();
  assert.deepEqual(sprints.filter(s => s.id !== 'BACKLOG').map(s => [s.id, s.title, s.status]),
    [['S-009', 'Sprint 9', 'Done']]);
  assert.equal((await (await get('api/check')).json()).ok, true);
}

test('a vanished sprint cannot lend its dashboard record to a colliding filename', async t => {
  await checkVanishedSprint(t, 'collision', 'plan"one.md', "plan'one.md");
});

test('a vanished sprint cannot lend a newline-split dashboard record to another file', async t => {
  await checkVanishedSprint(t, 'newline', 'prefix\nsprint-9.md', 'sprint-9.md');
});

test('a vanished sprint cannot lend a tab-split dashboard field to another file', async t => {
  await checkVanishedSprint(t, 'tab', 'sprint-9.md\textra.md', 'sprint-9.md');
});

for (const [kind, collision, original] of [
  ['quote', 'plan"one.md', "plan'one.md"],
  ['newline', 'prefix\nsprint-9.md', 'sprint-9.md'],
  ['tab', 'sprint-9.md\textra.md', 'sprint-9.md'],
]) {
  test(`a ${kind} collision after the scan cannot publish or cache a mixed sprint`, async t => {
    const { file, get } = await isolated(t, 'late-' + kind, `
      const cp = require('node:child_process'), run = cp.spawnSync;
      cp.spawnSync = (...args) => {
        if (!fs.existsSync(file('calls'))) return run(...args);
        fs.appendFileSync(file('calls'), 'x');
        if (!fs.existsSync(file('incoming'))) return run(...args);
        // Swapping directories leaves the listed files' cache metadata intact.
        const dir = file('ai-agents/sprints');
        fs.renameSync(dir, file('aside'));
        fs.renameSync(file('incoming'), dir);
        const result = run(...args);
        fs.renameSync(dir, file('gone'));
        fs.renameSync(file('aside'), dir);
        return result;
      };
    `);
    writeFileSync(file('ai-agents/sprints/' + original), '# Sprint 9\n\n> ## ✅ Done — 2026-12-11.\n');
    mkdirSync(file('incoming'));
    writeFileSync(file('incoming/' + collision), '# Sprint 8\n\n> ## 🔄 In progress — 2026-12-10.\n');
    writeFileSync(file('incoming/backlog.md'), '# Backlog\n');
    writeFileSync(file('calls'), '');
    const poll = await get('api/board');
    renameSync(file('gone'), file('incoming'));
    const check = await get('api/check');
    const settled = await (await get('api/board')).json();
    const cards = settled.sprints.filter(s => s.id !== 'BACKLOG').map(s => [s.id, s.title, s.status]);
    assert.deepEqual([poll.status, check.status, cards, readFileSync(file('calls'), 'utf8')],
      [503, 503, [['S-009', 'Sprint 9', 'Done']], 'xxx']);
  });

  test(`a transient sprint symlink swap cannot supply a ${kind} collision to the probe`, async t => {
    const { file, get } = await isolated(t, 'link-' + kind, `
      const cp = require('node:child_process'), run = cp.spawnSync;
      cp.spawnSync = (...args) => {
        if (!fs.existsSync(file('calls'))) return run(...args);
        fs.appendFileSync(file('calls'), 'x');
        const dir = file('ai-agents/sprints');
        fs.renameSync(dir, file('aside'));
        fs.symlinkSync(file('incoming'), dir);
        try { return run(...args); }
        finally {
          fs.unlinkSync(dir);
          fs.renameSync(file('aside'), dir);
        }
      };
    `);
    const dir = file('ai-agents/sprints');
    writeFileSync(join(dir, original), '# Sprint 9\n\n> ## ✅ Done — 2026-12-11.\n');
    mkdirSync(file('incoming'));
    writeFileSync(file('incoming/' + collision), '# Sprint 8\n\n> ## 🔄 In progress — 2026-12-10.\n');
    writeFileSync(file('incoming/backlog.md'), '# Backlog\n');
    writeFileSync(file('calls'), '');
    const poll = async () => {
      const res = await get('api/board');
      if (res.status === 503) return 'refused';
      const { sprints } = await res.json();
      return sprints.filter(s => s.id !== 'BACKLOG').map(s => [s.id, s.title, s.status]);
    };
    const expected = [['S-009', 'Sprint 9', 'Done']];
    for (let i = 0; i < 2; i++) {
      const result = await poll();
      if (result !== 'refused') assert.deepEqual(result, expected);
    }
    assert.ok(readFileSync(file('calls')).length > 0);
  });
}

test('a post-probe sprint archive preserves Backlog and retries the moved detail', async t => {
  const { file, get } = await isolated(t, 'archive', `
    const read = fs.openSync;
    fs.openSync = (path, ...args) => {
      if (path === 'sprint-9.md' && fs.existsSync(path))
        fs.renameSync(path, file('ai-agents/sprints/done/sprint-9.md'));
      return read(path, ...args);
    };
  `);
  rmSync(file('ai-agents/sprints/done/backlog.md'));
  const open = file('ai-agents/sprints/sprint-9.md');
  const archived = file('ai-agents/sprints/done/sprint-9.md');
  writeFileSync(open, '# Sprint 9\n\n> ## 🔄 In progress — 2026-12-10.\n');
  const poll = await get('api/board');
  const board = await poll.json();
  renameSync(archived, open);
  const backlog = await get('api/sprints/BACKLOG');
  renameSync(archived, open);
  const check = await (await get('api/check')).json();
  renameSync(archived, open);
  const detail = await get('api/sprints/S-009');
  assert.deepEqual([poll.status, board.sprints?.map(s => s.id), backlog.status, check.ok,
    detail.status, (await detail.json()).status], [200, ['BACKLOG', 'S-009'], 200, true, 200, 'Done']);
});

test('a same-name sprint replacement during a board or detail read cannot borrow the old record', async t => {
  const { file, get } = await isolated(t, 'replace-sprint', `
    const read = fs.openSync;
    fs.openSync = (path, ...args) => {
      if (path === 'sprint-9.md' && fs.existsSync(file('incoming')))
        fs.renameSync(file('incoming'), path);
      return read(path, ...args);
    };
  `);
  const open = file('ai-agents/sprints/sprint-9.md');
  const original = '# Sprint 9\n\n> ## ✅ Done — 2026-12-11.\n';
  const replace = () => writeFileSync(file('incoming'), '# Sprint 8\n\n> ## 🔄 In progress — 2026-12-10.\n');
  writeFileSync(open, original);
  replace();
  const poll = await get('api/board');
  writeFileSync(open, original);
  replace();
  const check = await get('api/check');
  writeFileSync(open, original);
  assert.equal((await get('api/board')).status, 200);
  replace();
  const detail = await get('api/sprints/S-009');
  const settled = await (await get('api/sprints/S-008')).json();
  assert.deepEqual([poll.status, check.status, detail.status, settled.id, settled.title, settled.status],
    [503, 503, 503, 'S-008', 'Sprint 8', 'In progress']);
});

test('archiving the only open sprint during the probe keeps tasks and retries the moved detail', async t => {
  const { file, get } = await isolated(t, 'sole-sprint', `
    const cp = require('node:child_process'), run = cp.spawnSync;
    cp.spawnSync = (...args) => {
      const open = file('ai-agents/sprints/sprint-9.md');
      if (fs.existsSync(open)) fs.renameSync(open, file('ai-agents/sprints/done/sprint-9.md'));
      if (fs.existsSync(file('calls'))) fs.appendFileSync(file('calls'), 'x');
      return run(...args);
    };
  `);
  rmSync(file('ai-agents/sprints/backlog.md'));
  rmSync(file('ai-agents/sprints/done/backlog.md'));
  const open = file('ai-agents/sprints/sprint-9.md');
  const archived = file('ai-agents/sprints/done/sprint-9.md');
  writeFileSync(open, '# Sprint 9\n\n> ## 🔄 In progress — 2026-12-10.\n');
  const poll = await get('api/board');
  const board = await poll.json();
  renameSync(archived, open);
  const check = await (await get('api/check')).json();
  renameSync(archived, open);
  writeFileSync(file('calls'), '');
  const detail = await get('api/sprints/S-009');
  assert.deepEqual([poll.status, board.tasks?.[0].id, board.sprints?.map(s => s.status), check.ok,
    detail.status, (await detail.json()).status, readFileSync(file('calls'), 'utf8')],
    [200, '0001', ['Done'], true, 200, 'Done', 'xx']);
});

test('sprint details reject failed probes but accept explicit unresolved status', async t => {
  const { file, get } = await isolated(t, 'detail', `
    const cp = require('node:child_process'), run = cp.spawnSync;
    cp.spawnSync = (...args) => {
      fs.appendFileSync(file('calls'), 'x');
      if (fs.existsSync(file('fail'))) return { status: 1, stdout: '' };
      const result = run(...args);
      if (fs.existsSync(file('omit'))) {
        result.stdout = result.stdout.split('\\n').filter(line => !line.startsWith('candidate file="sprint-7.md"')).join('\\n');
      }
      return result;
    };
  `);
  const sprint = file('ai-agents/sprints/sprint-7.md');
  const detail = 'api/sprints/S-007';
  writeFileSync(sprint, '# Sprint 7\n\n> ## 🔄 In progress — 2026-12-10.\n');
  assert.equal((await (await get(detail)).json()).status, 'In progress');
  writeFileSync(sprint, '# Sprint 7\n');
  for (const mode of ['fail', 'omit']) {
    writeFileSync(file(mode), '');
    for (const route of ['api/board', detail, 'api/sprints/missing']) {
      const count = readFileSync(file('calls')).length;
      assert.equal((await get(route)).status, route.endsWith('missing') ? 404 : 503, mode + ' ' + route);
      assert.equal(readFileSync(file('calls')).length, count + 1);
    }
    rmSync(file(mode));
  }
  assert.equal((await (await get(detail)).json()).status, 'unresolved');
  assert.equal((await (await get('api/check')).json()).ok, true);
});

test('failed dashboard refreshes cannot publish fallback cards and recover without edits', async t => {
  const { file, task, get } = await isolated(t, 'probe', `
    const cp = require('node:child_process'), run = cp.spawnSync;
    cp.spawnSync = (...args) => fs.existsSync(file('fail'))
      ? { status: Number(fs.readFileSync(file('fail'))), stdout: '' } : run(...args);
  `);
  assert.equal((await get('api/board')).status, 200);
  writeFileSync(join(task, 'brief.md'), '# Changed during failure\n');
  for (const code of [1, 0]) {
    writeFileSync(file('fail'), String(code));
    const response = await get('api/board');
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: 'fkit-board: project read unavailable' });
    assert.equal((await (await get('api/check')).json()).ok, false);
  }
  rmSync(file('fail'));
  assert.equal((await (await get('api/board')).json()).tasks[0].title, 'Changed during failure');
});

test('inconclusive task and sprint stats refuse the whole refresh and leave the link usable', async t => {
  const { file, task, get } = await isolated(t, 'stat', `
    const stat = fs.lstatSync;
    fs.lstatSync = (path, ...args) => {
      if (fs.existsSync(file('fault')) && require('node:path').resolve(path) === fs.readFileSync(file('fault'), 'utf8'))
        throw Object.assign(new Error('fixture'), { code: 'EIO' });
      return stat(path, ...args);
    };
  `);
  assert.equal((await get('api/board')).status, 200);
  for (const path of [task, join(task, 'brief.md'), file('ai-agents/sprints/backlog.md')]) {
    writeFileSync(file('fault'), path);
    assert.equal((await get('api/board')).status, 503);
    rmSync(file('fault'));
    const board = await (await get('api/board')).json();
    assert.equal(board.tasks.length, 1);
    assert.equal(board.sprints.length, 2);
  }
  for (const name of ['tasks', 'sprints']) {
    const dir = file('ai-agents/' + name);
    renameSync(dir, file('removed'));
    try {
      for (const path of PATHS.slice(1)) assert.equal((await get(path.slice(1))).status, 503, name + path);
    } finally { renameSync(file('removed'), dir); }
    const board = await (await get('api/board')).json();
    assert.equal(board.tasks.length, 1);
    assert.equal(board.sprints.length, 2);
  }
});

test('both custom HTML routes read the latest bytes and reject a non-file', async t => {
  const { file, get } = await isolated(t, 'custom', '', true);
  assert.equal(await (await get('/')).text(), 'initial');
  const bytes = Buffer.from([65, 13, 10, 255]);
  writeFileSync(file('page.html'), bytes);
  for (const route of ['/', '/index.html']) {
    assert.deepEqual(Buffer.from(await (await get(route)).arrayBuffer()), bytes);
  }
  rmSync(file('page.html'));
  mkdirSync(file('page.html'));
  assert.equal((await get('/')).status, 503);
});

const holdWorker = `
  if (server && worker) {
    const stat = fs.lstatSync;
    fs.lstatSync = (path, ...args) => {
      if (path === file('slow') && fs.existsSync(file('hold'))) {
        fs.writeFileSync(file('waiting'), '');
        const signal = new Int32Array(new SharedArrayBuffer(4));
        while (fs.existsSync(file('hold'))) Atomics.wait(signal, 0, 0, 10);
      }
      return stat(path, ...args);
    };
  }
`;

async function reached(path) {
  const deadline = Date.now() + 5000;
  while (!existsSync(path)) {
    assert.ok(Date.now() < deadline, 'fixture did not reach ' + path);
    await delay(10);
  }
}

test('model only: distinct canonical names of a busy directory cannot evict its ID', async t => {
  const { file, get, list, joinProject } = await isolated(t, 'aliases', holdWorker + `
    for (const [object, key] of [[fs.realpathSync, 'native'], [fs.promises, 'realpath'], [fs, 'lstatSync'], [fs.promises, 'lstat']]) {
      const original = object[key];
      object[key] = (path, ...args) => path === file('twin') ? key.startsWith('lstat') ? original(file('slow'), ...args) : path : original(path, ...args);
    }
  `);
  fixture(file('slow'), 'Slow');
  symlinkSync(file('slow'), file('twin'));
  const path = await joinProject(file('slow'));
  assert.equal(await joinProject(file('twin')), path);
  const before = await list();
  writeFileSync(file('hold'), '');
  const reads = Array.from({ length: 17 }, () => get(path + 'api/board'));
  try {
    await reached(file('waiting'));
    assert.equal((await Promise.race(reads)).status, 503);
    await assert.rejects(joinProject(file('twin')), { code: 2 });
    assert.deepEqual(await list(), before);
    assert.equal((await get(path)).status, 200);
  } finally { rmSync(file('hold')); }
  assert.equal((await Promise.all(reads)).filter(r => r.ok).length, 16);
  assert.equal(await joinProject(file('twin')), path);
});

test('a stalled metadata read cannot block another project’s HTML or its picker', async t => {
  const { file, get, joinProject } = await isolated(t, 'pool', holdWorker + `
    const stat = fs.promises.lstat;
    fs.promises.lstat = async (path, ...args) => {
      if (path === file('slow') && fs.existsSync(file('hold'))) {
        const open = fs.promises.open(file('pipe'), 'r');
        fs.writeFileSync(file('waiting'), '');
        await (await open).close();
      }
      return stat(path, ...args);
    };
  `);
  fixture(file('slow'), 'Slow');
  const path = await joinProject(file('slow'));
  execFileSync('mkfifo', [file('pipe')]);
  writeFileSync(file('hold'), '');
  const slow = Promise.all([get(path), get(path + 'index.html')]);
  try {
    await reached(file('waiting'));
    assert.match(await (await get('')).text(), /id="projectPicker"/);
    assert.equal((await get('/api/projects')).status, 200);
  } finally {
    rmSync(file('hold'));
    const fd = openSync(file('pipe'), constants.O_RDWR | constants.O_NONBLOCK);
    try { await slow; } finally { closeSync(fd); }
  }
});

test('stalled registration metadata cannot block healthy repeat or new CLI joins', async t => {
  const { file, joinProject, list } = await isolated(t, 'joins', `
    const stat = fs.promises.lstat;
    fs.promises.lstat = async (path, ...args) => {
      if (server && path === file('slow') && fs.existsSync(file('hold'))) {
        const blocked = fs.promises.open(file('pipe'), 'r');
        fs.appendFileSync(file('waiting'), 'x');
        await (await blocked).close();
      }
      return stat(path, ...args);
    };
  `);
  fixture(file('slow'), 'Slow');
  fixture(file('new'), 'New');
  const slow = await joinProject(file('slow'));
  const before = await list();
  execFileSync('mkfifo', [file('pipe')]);
  writeFileSync(file('hold'), '');
  const repeats = Promise.allSettled([joinProject(file('slow')), joinProject(file('slow'))]);
  try {
    await reached(file('waiting'));
    assert.equal(await joinProject(file('.')), '/p/' + before[0].id + '/');
    const added = await joinProject(file('new'));
    assert.equal(readFileSync(file('waiting'), 'utf8'), 'x');
    assert.deepEqual(await list(), [...before, { id: added.split('/')[2], name: 'new' }]);
  } finally {
    rmSync(file('hold'));
    const fd = openSync(file('pipe'), constants.O_RDWR | constants.O_NONBLOCK);
    try { await repeats; } finally { closeSync(fd); }
  }
  for (const result of await repeats) assert.deepEqual(result, { status: 'fulfilled', value: slow });
});

test('busy projects can open the picker with the shared filesystem pool blocked', async t => {
  const { file, get, joinProject } = await isolated(t, 'busy', `
    if (server && !process.send) {
      const cp = require('node:child_process'), launch = cp.spawn;
      let started = false;
      cp.spawn = (...args) => {
        const child = launch(...args);
        const send = child.send;
        child.send = function (job, ...rest) {
          if (!started && job.operation === 'snapshot') {
            started = true;
            const opens = Array.from({ length: 4 }, () => fs.promises.open(file('pipe'), 'r'));
            Promise.all(opens).then(fds => Promise.all(fds.map(fd => fd.close())));
            fs.promises.lstat(__dirname).then(() => fs.writeFileSync(file('drained'), ''));
          }
          return send.call(this, job, ...rest);
        };
        return child;
      };
    } else if (server) {
      const cp = require('node:child_process'), run = cp.spawnSync;
      cp.spawnSync = (...args) => {
        if (fs.existsSync(file('hold'))) {
          fs.writeFileSync(require('node:path').join(args[2].cwd, 'polling'), '');
          const signal = new Int32Array(new SharedArrayBuffer(4));
          while (fs.existsSync(file('hold'))) Atomics.wait(signal, 0, 0, 10);
        }
        return run(...args);
      };
    }
  `);
  fixture(file('slow'), 'Slow');
  const path = await joinProject(file('slow'));
  execFileSync('mkfifo', [file('pipe')]);
  writeFileSync(file('hold'), '');
  const polls = Promise.all([get(path + 'api/board'), get('api/board')]);
  try {
    await Promise.all([reached(file('slow/polling')), reached(file('polling'))]);
    const pages = await Promise.all([get(path), get(''), get('index.html')]);
    assert.deepEqual(pages.map(r => r.status), [200, 200, 200]);
    for (const page of pages) assert.match(await page.text(), /id="projectPicker"/);
    assert.equal((await get('/api/projects')).status, 200);
    renameSync(file('slow/ai-agents'), file('slow/previous'));
    fixture(file('slow'), 'Replaced');
    assert.equal((await get(path)).status, 404);
    assert.equal(existsSync(file('drained')), false);
  } finally {
    rmSync(file('hold'));
    const fd = openSync(file('pipe'), constants.O_RDWR | constants.O_NONBLOCK);
    try { await reached(file('drained')); } finally { closeSync(fd); }
    await polls;
  }
  assert.deepEqual((await polls).map(r => r.status), [404, 200]);
});

test('an expired join cannot publish after validation finishes, a fresh retry can', async t => {
  const { file, list, joinProject } = await isolated(t, 'deadline', holdWorker + `
    if (server && !process.send) {
      const schedule = global.setTimeout;
      global.setTimeout = (fn, ms, ...args) => {
        if (ms !== 36000 || !fs.existsSync(file('hold'))) return schedule(fn, ms, ...args);
        const timer = setInterval(() => {
          if (!fs.existsSync(file('waiting'))) return;
          clearInterval(timer);
          fn();
        }, 10);
        return timer;
      };
      const cp = require('node:child_process'), start = cp.spawn;
      cp.spawn = (...args) => {
        const proc = start(...args);
        // Hold termination until a late validation reply has actually crossed the pipe.
        const kill = proc.kill.bind(proc);
        proc.kill = signal => fs.existsSync(file('hold')) && fs.existsSync(file('waiting')) || kill(signal);
        proc.on('message', msg => {
          if (msg.result && fs.existsSync(file('waiting'))) setImmediate(() => {
            fs.writeFileSync(file('finished'), '');
            kill('SIGKILL');
          });
        });
        return proc;
      };
    }
  `);
  fixture(file('slow'), 'Late');
  const before = await list();
  writeFileSync(file('hold'), '');
  try { await assert.rejects(joinProject(file('slow')), { code: 2 }); }
  finally { rmSync(file('hold')); }
  await reached(file('finished'));
  assert.deepEqual(await list(), before);
  await joinProject(file('slow'));
  assert.equal((await list()).length, before.length + 1);
});

test('warm cards, checks and drawers refuse links and recover on the original project ID', async () => {
  const a = join(root, 'safe'), b = join(root, 'outside');
  const task = fixture(a, 'Allowed');
  const outside = fixture(b, 'Other project');
  writeFileSync(join(outside, 'worklog.md'), 'Other project');
  writeFileSync(join(task, 'worklog.md'), 'Allowed');
  const prefix = await launch(a);
  const paths = ['tasks', 'tasks/backlog', 'tasks/backlog/0001-example',
    'tasks/backlog/0001-example/brief.md', 'tasks/backlog/0001-example/worklog.md',
    'sprints', 'sprints/backlog.md', 'sprints/done', 'sprints/done/backlog.md'];
  for (const registered of [false, true]) {
    if (registered) await launch(b);
    for (const rel of paths) {
      const current = join(a, 'ai-agents', rel);
      assert.equal((await read(prefix + '/api/board')).tasks[0].title, 'Allowed');
      renameSync(current, join(a, 'removed'));
      symlinkSync(join(b, 'ai-agents', rel), current);
      try {
        for (const route of ['/api/board', '/api/check', '/api/tasks/0001', '/api/sprints/BACKLOG']) {
          const res = await send({ path: prefix + route, host: 'localhost' });
          assert.equal(res.status, 503, rel + route);
          assert.doesNotMatch(res.body, /Other project/);
        }
      } finally {
        unlinkSync(current);
        renameSync(join(a, 'removed'), current);
      }
    }
  }
  linkSync(join(outside, 'brief.md'), join(task, 'plan.md'));
  assert.equal((await send({ path: prefix + '/api/board', host: 'localhost' })).status, 503);
  rmSync(join(task, 'plan.md'));
  assert.equal((await read(prefix + '/api/tasks/0001')).worklog[0].text, 'Allowed');
});

test('oversize or ambiguous data fails locally and cannot poison a later refresh', async () => {
  const a = join(root, 'limits');
  const task = fixture(a, 'Small');
  const log = join(task, 'worklog.md');
  const prefix = await launch(a);
  const detail = () => send({ path: prefix + '/api/tasks/0001', host: 'localhost' });
  writeFileSync(log, 'small');
  assert.equal((await detail()).status, 200);
  truncateSync(log, 8 * 1024 * 1024 + 1);
  assert.equal((await detail()).status, 503);
  truncateSync(log, 4 * 1024 * 1024);
  assert.equal((await detail()).status, 503);
  assert.equal((await read('/api/board')).tasks[0].title, TITLE);
  writeFileSync(log, 'recovered');
  const bad = join(a, 'ai-agents/sprints/sprint-1.md');
  writeFileSync(bad, '# Sprint 1\0broken\n');
  assert.equal((await detail()).status, 503);
  rmSync(bad);
  assert.equal(JSON.parse((await detail()).body).worklog[0].text, 'recovered');
});

function pins(path) {
  const id = dir => {
    const { dev, ino } = statSync(dir, { bigint: true });
    return dev + ':' + ino;
  };
  return { root: path, dir: id(path), tree: id(join(path, 'ai-agents')) };
}

async function freePort() {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const value = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return value;
}

async function eventually(condition, ms = 5000) {
  const end = performance.now() + ms;
  while (!await condition()) {
    assert.ok(performance.now() < end, 'condition did not settle in ' + ms + ' ms');
    await delay(20);
  }
}

function sessions(t, listener, open = openBoardSession) {
  const get = path => fetch('http://127.0.0.1:' + listener + path, { signal: AbortSignal.timeout(5000) });
  const list = async () => (await get('/api/projects')).json();
  const start = (path, live = () => true, pin = pins(path), runId) => {
    const control = new AbortController();
    const cancel = () => control.abort();
    t.after(cancel);
    const ready = open({ pin, runId, live, port: listener, signal: control.signal });
    return { ready, cancel };
  };
  const rebind = async () => {
    const server = createServer();
    await eventually(async () => {
      server.listen(listener, '127.0.0.1');
      try { await once(server, 'listening'); return true; }
      catch (err) { assert.equal(err.code, 'EADDRINUSE'); return false; }
    });
    await new Promise(resolve => server.close(resolve));
  };
  return { start, get, list, rebind };
}

// Admission only guarantees a local write. Observe complete tags after the reader's data handler.
const tagHook = `
  {
    const proto = require('node:http').Server.prototype, emit = proto.emit;
    proto.emit = function (event, req, socket, ...args) {
      const result = emit.call(this, event, req, socket, ...args);
      if (event === 'upgrade' && req.url === '/_fkit/register') {
        require('node:readline').createInterface({ input: socket }).on('line', line => {
          const frame = JSON.parse(line);
          if (frame.tag && frame.proof && !socket.destroyed) {
            fs.appendFileSync(file('tags'), 'x');
            if (fs.existsSync(file('watch-first'))) {
              fs.unlinkSync(file('watch-first'));
              socket.once('close', () => fs.writeFileSync(file('first-closed'), ''));
            }
          }
        }).on('error', () => {});
      }
      return result;
    };
  }
`;

function waitForTags(file, count) {
  return eventually(() => existsSync(file('tags')) && statSync(file('tags')).size === count);
}

async function taggedReader(hook = '') {
  const dir = mkdtempSync(join(root, 'tagged-kit-'));
  const file = key => join(dir, key);
  const path = installReader(file, tagHook + hook);
  return { file, path, reader: await import(path) };
}

test('automatic cold and warm contenders share IDs until the last lease, never legacy reads',
  { timeout: 25000 }, async t => {
    const listener = await freePort();
    const { file, reader } = await taggedReader();
    writeFileSync(file('watch-first'), '');
    const { start, list, get, rebind } = sessions(t, listener, reader.openBoardSession);
    const a = join(root, 'cold-a'), b = join(root, 'cold-b');
    for (const path of [a, b]) {
      const task = fixture(path, path);
      writeFileSync(join(task, 'worklog.md'), 'log ' + path);
    }
    const runId = randomUUID();
    const lookup = (path = a, key = runId, verify = () => true) => reader.lookupBoardLink({
      pin: pins(path), runId: key, verify, port: listener, signal: AbortSignal.timeout(1500),
    });
    const firstA = start(a, undefined, undefined, runId), secondA = start(a), firstB = start(b);
    const [one, two, other] = await Promise.all([firstA.ready, secondA.ready, firstB.ready]);
    assert.equal(one.id, two.id);
    assert.notEqual(one.id, other.id);
    await waitForTags(file, 1);
    assert.equal(new URL(await lookup()).pathname, '/p/' + one.id + '/');
    await assert.rejects(lookup(b));
    await assert.rejects(lookup(a, randomUUID()));
    const duplicate = start(a, undefined, undefined, runId);
    await duplicate.ready;
    await waitForTags(file, 2);
    await assert.rejects(lookup());
    duplicate.cancel();
    await eventually(() => lookup().then(() => true, () => false));
    assert.equal((await list()).length, 2);
    for (const [path, session] of [[a, one], [a, two], [b, other]]) {
      const warm = start(path);
      assert.equal((await warm.ready).id, session.id);
      warm.cancel();
      const prefix = '/p/' + session.id;
      const data = await (await get(prefix + '/api/board')).json();
      assert.equal(data.tasks[0].title, path);
      assert.equal(data.root, join(path, 'ai-agents'));
      const detail = await (await get(prefix + '/api/tasks/0001')).json();
      assert.ok(detail.brief.includes(path));
      assert.equal(detail.worklog[0].text, 'log ' + path);
      assert.ok((await (await get(prefix + '/api/sprints/BACKLOG')).json()).description.includes(path));
    }
    for (const path of PATHS) assert.equal((await get(path)).status, 404);
    // The synchronous check must not release the other socket's recheck before the reader drops this claim.
    let removed = false;
    await assert.rejects(lookup(a, runId, () => {
      firstA.cancel();
      const pause = new Int32Array(new SharedArrayBuffer(4)), end = performance.now() + 1000;
      while (!existsSync(file('first-closed')) && performance.now() < end) Atomics.wait(pause, 0, 0, 5);
      removed = existsSync(file('first-closed'));
      return true;
    }), /Lookup lost/);
    assert.ok(removed, 'reader must drop the tagged claim before the final recheck');
    await one.closed;
    await assert.rejects(lookup());
    assert.equal((await get('/p/' + two.id + '/')).status, 200);
    secondA.cancel();
    await eventually(async () => (await list()).length === 1);
    assert.equal((await get('/p/' + two.id + '/api/board')).status, 404);
    assert.equal((await get('/p/' + other.id + '/api/check')).status, 200);
    const again = start(a);
    assert.notEqual((await again.ready).id, one.id);
    again.cancel();
    firstB.cancel();
    await rebind();
    const recovered = start(a, undefined, undefined, runId);
    const replacement = await recovered.ready;
    assert.notEqual(replacement.id, one.id);
    await waitForTags(file, 3);
    assert.equal(new URL(await lookup()).pathname, '/p/' + replacement.id + '/');
    assert.equal((await get('/p/' + one.id + '/')).status, 404);
    recovered.cancel();
    await rebind();
  });

test('automatic waiter cancellation and stale pins cannot publish or evict a manual project',
  { timeout: 20000 }, async t => {
    const { start, list } = sessions(t, port);
    const path = join(root, 'unconfirmed');
    fixture(path, 'Unconfirmed');
    const before = await list();
    const held = () => {
      const waiting = Promise.withResolvers(), release = Promise.withResolvers();
      const client = start(path, phase => {
        if (phase !== 'confirm') return true;
        waiting.resolve();
        return release.promise;
      });
      return { ...client, waiting: waiting.promise, release: release.resolve };
    };
    for (const both of [true, false]) {
      const a = held(), b = held();
      await Promise.all([a.waiting, b.waiting]);
      assert.deepEqual(await list(), before);
      a.cancel();
      await assert.rejects(a.ready);
      if (both) {
        b.cancel();
        await assert.rejects(b.ready);
        b.release(true);
        a.release(true);
        assert.deepEqual(await list(), before);
      } else {
        b.release(true);
        const { id } = await b.ready;
        a.release(true);
        assert.equal((await list()).length, before.length + 1);
        assert.equal(await launch(path), '/p/' + id);
        b.cancel();
        await assert.rejects(start(path, phase => phase !== 'confirm').ready);
        await assert.rejects(start(path, () => true, { ...pins(path), tree: '0:0' }).ready);
        assert.equal(await launch(path), '/p/' + id);
      }
    }
  });

async function heldConnection(t, listener, headers = '') {
  const socket = connect(listener, '127.0.0.1');
  socket.on('error', () => socket.destroy());
  t.after(() => socket.destroy());
  await once(socket, 'connect', { signal: AbortSignal.timeout(3000) });
  if (headers) socket.write(headers);
  return socket;
}

test('automatic first gives the first manual controller all manual pins until disconnect',
  { timeout: 20000 }, async t => {
    const listener = await freePort();
    const { start, list, get, rebind } = sessions(t, listener);
    const a = join(root, 'held'), b = join(root, 'remaining');
    fixture(a, 'Held');
    fixture(b, 'Remaining');
    const primary = start(a), secondary = start(b);
    const [{ id }, other] = await Promise.all([primary.ready, secondary.ready]);
    const manual = spawn(process.execPath, [cli, '--port', String(listener), '--root', a],
      { env: { ...process.env, FKIT_AIBOARD: '' } });
    t.after(() => manual.kill());
    const [banner] = await once(manual.stdout, 'data', { signal: AbortSignal.timeout(5000) });
    assert.ok(String(banner).includes('/p/' + id + '/'));
    assert.equal(await launch(a, listener), '/p/' + id);
    assert.equal(await launch(b, listener), '/p/' + other.id);
    const third = await launch(root, listener);
    primary.cancel();
    await (await primary.ready).closed;
    assert.equal((await get('/p/' + id + '/')).status, 200);
    assert.equal((await get('/')).status, 404);
    manual.kill('SIGTERM');
    await eventually(async () => (await list()).length === 1);
    assert.equal((await get(third + '/api/board')).status, 404);
    assert.equal((await get('/p/' + id + '/')).status, 404);
    assert.equal((await get('/p/' + other.id + '/')).status, 200);
    secondary.cancel();
    await rebind();
  });

test('automatic reader sheds incomplete headers and releases stalled transfers on last exit',
  { timeout: 25000 }, async t => {
    const listener = await freePort();
    const { file, reader } = await taggedReader(`
      const proto = require('node:http').ServerResponse.prototype, end = proto.end;
      const original = proto.write;
      proto.write = function (...args) {
        if (this.req.headers.hold === 'yes' && this.statusCode === 200) {
          this.flushHeaders();
          return false;
        }
        return original.apply(this, args);
      };
      proto.end = function (body, ...args) {
        if (this.req.headers['fkit-lookup'] && this.req.url.endsWith('/') && this.statusCode === 503)
          fs.writeFileSync(file('refusal'), body);
        return end.call(this, body, ...args);
      };
    `);
    const { start, get, list, rebind } = sessions(t, listener, reader.openBoardSession);
    const a = join(root, 'pressure'), b = join(root, 'responsive');
    const task = fixture(a, 'Large');
    fixture(b, 'Small');
    writeFileSync(join(task, 'worklog.md'), 'x'.repeat(7 * 1024 * 1024));
    const runId = randomUUID();
    const lookup = () => reader.lookupBoardLink({ pin: pins(a), runId, verify: () => true, port: listener, signal: AbortSignal.timeout(1500) });
    const large = start(a, undefined, undefined, runId), small = start(b);
    const [{ id }, other] = await Promise.all([large.ready, small.ready]);
    await waitForTags(file, 1);
    const path = '/p/' + id + '/api/tasks/0001';
    const terminalEvents = new Map();
    const assertOpen = socket => {
      assert.equal(terminalEvents.get(socket), undefined, 'held socket ended unexpectedly');
      assert.ok(!socket.destroyed && !socket.readableEnded);
    };
    const hold = async () => {
      const socket = await heldConnection(t, listener, 'GET ' + path + ' HTTP/1.1\r\nHost: localhost\r\nHold: yes\r\n\r\n');
      for (const event of ['end', 'error', 'close']) {
        socket.once(event, () => terminalEvents.set(socket, event));
      }
      const [chunk] = await once(socket, 'data', { signal: AbortSignal.timeout(5000) });
      socket.pause();
      assert.match(String(chunk), /^HTTP\/1\.1 200/);
      socket.resume();
      assertOpen(socket);
      return socket;
    };
    const stalled = [];
    for (let i = 0; i < 3; i++) stalled.push(await hold());
    stalled.forEach(assertOpen);
    await assert.rejects(lookup());
    assert.ok(existsSync(file('refusal')), 'expected a marked HTML 503 while output was held');
    assert.deepEqual(JSON.parse(readFileSync(file('refusal'), 'utf8')), { error: 'No response capacity' });
    stalled.forEach(assertOpen);
    stalled.push(await hold());
    stalled.forEach(assertOpen);
    const busy = await get(path);
    assert.equal(busy.status, 503);
    stalled.forEach(assertOpen);
    for (let i = 0; i < 44; i++) await heldConnection(t, listener, i % 2 ? 'GET / HTTP/1.1\r\nHost:' : '');
    assert.equal((await list()).length, 2);
    assert.equal((await get('/p/' + other.id + '/api/tasks/0001')).status, 200);
    stalled.forEach(assertOpen);
    for (const socket of stalled) socket.destroy();
    await eventually(async () => {
      const reply = await get(path);
      await reply.arrayBuffer();
      return reply.ok;
    });
    const repeat = start(a);
    assert.equal((await repeat.ready).id, id);
    repeat.cancel();
    assert.equal(new URL(await lookup()).pathname, '/p/' + id + '/');
    const last = await hold();
    const silent = await heldConnection(t, listener);
    const partial = await heldConnection(t, listener, 'GET /_fkit/register HTTP/1.1\r\nConnection: Upgrade\r\n');
    assertOpen(last);
    small.cancel();
    large.cancel();
    last.resume();
    await eventually(() => [silent, partial, last].every(s => s.destroyed));
    await rebind();
  });

test('routed sockets count after the job completes, across aliases, until actual close', async t => {
  const host = await isolated(t, 'route-limit', tagHook + `
    if (server && !process.send) {
      const response = require('node:http').ServerResponse.prototype;
      const end = response.end;
      response.end = function (...args) {
        if (this.req.headers.hold && this.statusCode === 200) {
          fs.appendFileSync(file('flushing'), 'x');
          return this;
        }
        return end.apply(this, args);
      };
    }
  `);
  const { file, joinProject, get } = host;
  const path = file('routed');
  fixture(path, 'Busy');
  symlinkSync(path, file('routed-alias'));
  const prefix = await joinProject(path);
  const alias = await joinProject(file('routed-alias'));
  assert.equal(alias, prefix);
  const lead = await linked(t, host, path);
  const sockets = [];
  const reply = await get('api/board');
  const listener = Number(new URL(reply.url).port);
  for (let i = 0; i < 32; i++) {
    if (i === 31) {
      await assert.rejects(lead.link());
      assert.equal((await linked(t, host, path)).id, lead.id);
    }
    const request = 'GET ' + prefix + 'api/check HTTP/1.1\r\nHost: localhost\r\nHold: yes\r\n\r\n';
    const socket = await heldConnection(t, listener, request);
    sockets.push(socket);
    await eventually(() => existsSync(file('flushing')) && statSync(file('flushing')).size === i + 1);
  }
  assert.equal((await get(alias + 'api/board')).status, 503);
  assert.equal((await get('api/board')).status, 200);
  for (const socket of sockets) socket.destroy();
  await eventually(async () => (await get(alias + 'api/board')).ok);
});

test('each staged HTTP route needs its own live grant even after another waiter publishes',
  { timeout: 20000 }, async t => {
    const path = join(root, 'grants');
    fixture(path, 'Grants');
    const { start, list } = sessions(t, port);
    const peer = createServer();
    let handshake;
    peer.on('upgrade', (req, socket) => {
      handshake = req.headers;
      socket.destroy();
    });
    peer.listen(0, '127.0.0.1');
    await once(peer, 'listening');
    try { await assert.rejects(launch(path, peer.address().port)); }
    finally { peer.close(); }

    const stage = async () => {
      const req = request({
        host: '127.0.0.1', port, path: '/_fkit/register', agent: false,
        headers: { ...handshake, host: '127.0.0.1:' + port, 'fkit-challenge': randomBytes(16).toString('hex') },
      });
      req.end();
      const [res, socket] = await once(req, 'upgrade', { signal: AbortSignal.timeout(5000) });
      t.after(() => socket.destroy());
      const write = frame => socket.write(JSON.stringify(frame) + '\n');
      const staged = Promise.withResolvers();
      createInterface({ input: socket }).on('line', line => {
        const data = JSON.parse(line);
        if (data.challenge) write({ renew: data.challenge });
        else staged.resolve(data);
      });
      write({ echo: res.headers['fkit-challenge'], ...pins(path), automatic: true });
      const { id, instance, generation, grants } = await staged.promise;
      const probe = async (index, route = index, key = generation) => {
        const url = 'http://127.0.0.1:' + port + '/p/' + id + ['/', '/api/board', '/api/check'][route];
        const response = await fetch(url, { signal: AbortSignal.timeout(5000), headers: {
          'Fkit-Grant': grants[index], 'Fkit-Instance': instance, 'Fkit-Generation': key,
        } });
        await response.arrayBuffer();
        return response.status;
      };
      return { id, probe, generation, socket, write };
    };
    const before = await list();
    for (let held = 0; held < 3; held++) {
      const [one, two] = await Promise.all([stage(), stage()]);
      assert.equal(one.id, two.id);
      assert.notEqual(one.generation, two.generation);
      assert.equal(await one.probe(held, held, two.generation), 404);
      assert.equal(await one.probe(held, (held + 1) % 3), 404);
      for (let i = 0; i < held; i++) {
        assert.equal(await one.probe(i), 200);
        assert.equal(await one.probe(i), 404);
      }
      assert.equal((await send({ path: '/p/' + one.id + '/', host: 'localhost' })).status, 404);
      one.socket.destroy();
      assert.deepEqual(await list(), before);
      assert.equal(await one.probe(held), 404);
      const other = start(path);
      assert.equal((await other.ready).id, two.id);
      assert.equal(await one.probe(held), 404);
      const closed = once(two.socket, 'close', { signal: AbortSignal.timeout(3000) });
      two.write({ id: two.id, confirm: one.generation });
      await closed;
      assert.equal((await list()).length, before.length + 1);
      other.cancel();
      await eventually(async () => (await list()).length === before.length);
    }
  });

test('quiet leases expire independently of HTTP polling and a suspended launcher must rejoin',
  { timeout: 23000 }, async t => {
    const listener = await freePort();
    const { file, path, reader } = await taggedReader();
    const { start, get, list, rebind } = sessions(t, listener, reader.openBoardSession);
    const a = join(root, 'suspended'), b = join(root, 'quiet');
    fixture(a, 'Suspended');
    fixture(b, 'Quiet');
    const quiet = start(b);
    const bSession = await quiet.ready;
    const runId = randomUUID();
    const lookup = () => reader.lookupBoardLink({ pin: pins(a), port: listener, runId, verify: () => true, signal: AbortSignal.timeout(1500) });
    const code = [
      'const { openBoardSession } = await import(process.argv[1]);',
      'const session = await openBoardSession({ pin: JSON.parse(process.argv[2]), port: Number(process.argv[3]),',
      '  runId: process.argv[4], signal: new AbortController().signal, live: () => true });',
      'console.log(session.id); await session.closed;',
    ].join('\n');
    const launcher = spawn(process.execPath, ['--input-type=module', '-e', code, path, JSON.stringify(pins(a)), String(listener), runId],
      { cwd: a });
    t.after(() => launcher.kill('SIGKILL'));
    const closed = once(launcher, 'close');
    const [id] = await Promise.race([
      once(launcher.stdout, 'data', { signal: AbortSignal.timeout(5000) }),
      closed.then(() => { throw Error('Synthetic launcher stopped before admission'); }),
    ]);
    const prefix = '/p/' + String(id).trim();
    await waitForTags(file, 1);
    assert.equal((await get(prefix + '/api/board')).status, 200);
    launcher.kill('SIGSTOP');
    assert.equal(new URL(await lookup()).pathname, prefix + '/');
    const pipe = await heldConnection(t, listener);
    let bytes = '';
    pipe.on('data', chunk => { bytes += chunk; });
    pipe.write('GET /api/projects HTTP/1.1\r\nHost: localhost\r\n\r\nGET ' + prefix +
      '/api/board HTTP/1.1\r\nHost: localhost\r\n\r\n');
    await eventually(async () => (await list()).length === 1, 11000);
    assert.equal(bytes.includes('Suspended'), false);
    await assert.rejects(lookup());
    assert.equal((await get(prefix + '/')).status, 404);
    assert.equal((await get('/p/' + bSession.id + '/api/board')).status, 200);
    launcher.kill('SIGCONT');
    assert.deepEqual(await closed, [0, null]);
    const fresh = start(a);
    assert.notEqual('/p/' + (await fresh.ready).id, prefix);
    fresh.cancel();
    quiet.cancel();
    await rebind();
  });

test('a waiter repeats verification when the last published claim disappears mid-confirmation',
  { timeout: 12000 }, async t => {
    const { start, list, get, rebind } = sessions(t, await freePort());
    const a = join(root, 'retired');
    fixture(a, 'Retired');
    const owner = start(a);
    const { id } = await owner.ready;
    const held = Promise.withResolvers(), late = Promise.withResolvers();
    let confirmations = 0;
    const next = start(a, phase => {
      if (phase !== 'confirm' || ++confirmations !== 1) return true;
      held.resolve();
      return late.promise;
    });
    await held.promise;
    owner.cancel();
    const replacement = await next.ready;
    late.resolve(true);
    assert.notEqual(replacement.id, id);
    assert.equal(confirmations, 2);
    assert.equal((await get('/p/' + id + '/')).status, 404);
    assert.deepEqual(await list(), [{ name: 'retired', id: replacement.id }]);
    next.cancel();
    await rebind();
  });

test('empty automatic startup closes silent and partial connections without any accepted control',
  { timeout: 13000 }, async t => {
    const listener = await freePort();
    const folder = join(root, 'empty-reader');
    fixture(folder, 'Empty');
    const { list, rebind } = sessions(t, listener);
    // Replace the synthetic launcher's Upgrade with a picker read so the contender stays empty.
    const code = [
      "import http from 'node:http'; import { syncBuiltinESMExports } from 'node:module';",
      'const request = http.request;',
      "http.request = options => request({ ...options, path: '/api/projects', headers: {} });",
      'syncBuiltinESMExports();',
      'const { openBoardSession } = await import(process.argv[1]);',
      'await openBoardSession({ pin: JSON.parse(process.argv[2]), port: Number(process.argv[3]),',
      '  signal: new AbortController().signal, live: () => true }).catch(() => {});',
    ].join('\n');
    const proc = spawn(process.execPath, ['--input-type=module', '-e', code, cli, JSON.stringify(pins(folder)), String(listener)],
      { cwd: folder });
    t.after(() => proc.kill('SIGKILL'));
    const [exit] = await once(proc, 'close', { signal: AbortSignal.timeout(5000) });
    assert.equal(exit, 0);
    assert.deepEqual(await list(), []);
    const silent = await heldConnection(t, listener);
    const partial = await heldConnection(t, listener, 'GET / HTTP/1.1\r\nHost: ');
    await eventually(() => silent.destroyed && partial.destroyed);
    await rebind();
  });

test('a substituted probe page, a healthy wrong project or a failed check denies only that admission',
  { timeout: 20000 }, async t => {
    const host = await isolated(t, 'probe-faults', tagHook + `
      if (server && !process.send) {
        const proto = require('node:http').ServerResponse.prototype;
        const set = proto.setHeader;
        proto.setHeader = function (name, value) {
          if (this.req.headers['fkit-lookup'] && name === 'Content-Security-Policy' && fs.existsSync(file('fault')) &&
              fs.readFileSync(file('fault'), 'utf8') === 'nonce') value = value.replace(/nonce-[a-f0-9]{32}/, 'nonce-' + '0'.repeat(32));
          return set.call(this, name, value);
        };
        for (const name of ['write', 'end']) {
          const original = proto[name];
          proto[name] = function (chunk, ...args) {
            if (chunk && (this.req.headers['fkit-grant'] || this.req.headers['fkit-lookup']) && fs.existsSync(file('fault'))) {
              const fault = fs.readFileSync(file('fault'), 'utf8');
              if (fault === 'page' && this.req.url.endsWith('/')) {
                chunk = String(chunk).replace(/const project = '[a-f0-9]{32}'/, "const project = '" + 'f'.repeat(32) + "'");
              } else if (fault === 'json' && this.req.url.endsWith('/api/board')) {
                chunk = Buffer.alloc(chunk.length, 33);
              } else if (fault === 'root' && this.req.url.endsWith('/api/board')) {
                chunk = Buffer.from(String(chunk).replace('/alpha/ai-agents', '/bravo/ai-agents'));
              } else if (fault === 'check' && this.req.url.endsWith('/api/check')) {
                chunk = Buffer.from(String(chunk).replace('"ok":true', '"ok":null'));
              }
            }
            return original.call(this, chunk, ...args);
          };
        }
      }
    `);
    const { file, get, list } = host;
    fixture(file('alpha'), 'Alpha');
    fixture(file('bravo'), 'Bravo');
    const pin = pins(file('alpha'));
    const { openBoardSession: open } = await import(file('bin/fkit-board.mjs'));
    const initial = await list();
    const listener = Number(new URL((await get('')).url).port);
    for (const fault of ['page', 'root', 'check', 'none']) {
      writeFileSync(file('fault'), fault);
      const control = new AbortController();
      try {
        const result = open({ pin, live: () => true, signal: control.signal, port: listener });
        if (fault === 'none') assert.ok((await result).id);
        else {
          await assert.rejects(result);
          assert.deepEqual(await list(), initial);
          assert.equal((await get('api/board')).status, 200);
        }
      } finally { control.abort(); }
    }
    const lead = await linked(t, host, file('alpha'));
    for (const fault of ['page', 'root', 'check', 'json', 'nonce']) {
      writeFileSync(file('fault'), fault);
      await assert.rejects(lead.link());
      assert.equal((await get('/p/' + lead.id + '/')).status, 200);
    }
    unlinkSync(file('fault'));
    const url = new URL(await lead.link());
    assert.equal(url.pathname, '/p/' + lead.id + '/');
    const invalid = await fetch(url, { headers: { 'Fkit-Lookup': randomBytes(16).toString('hex') }, signal: AbortSignal.timeout(2000) });
    assert.equal(invalid.status, 404);
    assert.equal((await get(url.pathname)).status, 200);
  });

async function linked(t, host, path) {
  const reader = await import(host.file('bin/fkit-board.mjs'));
  const pin = pins(path), runId = randomUUID(), port = host.port;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  t.after(cancel);
  const count = statSync(host.file('tags'), { throwIfNoEntry: false })?.size ?? 0;
  const { id } = await reader.openBoardSession({ pin, port, runId, live: () => true, signal: controller.signal });
  await waitForTags(host.file, count + 1);
  const link = (signal = AbortSignal.timeout(1500)) => reader.lookupBoardLink({ pin, runId, port, signal, verify: () => true });
  return { id, link, cancel, prefix: '/p/' + id + '/' };
}

test('stalled lookup handshakes have four slots independent of normal controls', { timeout: 12000 }, async t => {
  const fake = createServer();
  let headers;
  fake.on('upgrade', (req, socket) => { headers = req.headers; socket.destroy(); });
  fake.listen(0, '127.0.0.1');
  await once(fake, 'listening');
  try { await assert.rejects(launch(root, fake.address().port)); }
  finally { fake.close(); }
  const upgrade = path => new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port, path: '/_fkit/' + path, agent: false,
      signal: AbortSignal.timeout(3000),
      headers: { ...headers, host: '127.0.0.1:' + port, 'fkit-challenge': randomBytes(16).toString('hex') } });
    req.on('error', reject).on('response', res => { res.resume(); resolve(res.statusCode); });
    req.on('upgrade', (res, socket) => {
      socket.on('error', () => socket.destroy());
      t.after(() => socket.destroy());
      resolve(socket);
    });
    req.end();
  });
  // Keep incomplete headers below the shedding threshold until each upgrade has its slot.
  const held = [];
  while (held.length < 44) {
    const length = Math.min(8, 44 - held.length);
    held.push(...await Promise.all(Array.from({ length }, () => upgrade('register'))));
  }
  held.push(...await Promise.all(Array.from({ length: 4 }, () => upgrade('lookup'))));
  assert.ok(held.every(s => s.destroyed === false));
  assert.equal(await upgrade('lookup'), 403);
  const { start } = sessions(t, port);
  const session = start(root);
  assert.equal('/p/' + (await session.ready).id, first);
  assert.ok(held.every(s => !s.destroyed));
  session.cancel();
  for (const socket of held) socket.destroy();
  await assert.rejects(lookupBoardLink({ pin: pins(root), runId: randomUUID(), port,
    verify: () => true, signal: AbortSignal.timeout(1500) }));
});

// Hold real IPC at the fixture's process boundary so job and socket order need no sleeps.
const queueHook = `
  if (server && !process.send) {
    const cp = require('node:child_process'), spawn = cp.spawn;
    const append = (key, data = 'x') => fs.appendFileSync(file(key), data);
    const hold = (key, resume) => {
      const tick = setInterval(() => {
        if (fs.existsSync(file(key))) return;
        clearInterval(tick);
        resume();
      }, 5);
    };
    const http = require('node:http').Server.prototype, emit = http.emit;
    let lookupEnd, lookupWall, pageWorker;
    http.emit = function (event, req, res, ...args) {
      if (event === 'upgrade' && req.url === '/_fkit/lookup') {
        lookupEnd = performance.now() + 1500;
        if (fs.existsSync(file('lookup-only'))) {
          // Separate the deadlines even if the first GET arrives in the same millisecond.
          const now = Date.now;
          lookupWall = now() - 1 + 1500;
          Date.now = () => lookupWall - 1500;
          try { return emit.call(this, event, req, res, ...args); }
          finally { Date.now = now; }
        }
      }
      const serving = event === 'request' && !req.headers['fkit-grant'];
      if (serving && req.headers['fkit-lookup']) res.on('finish', () => append('marked', res.statusCode + ' ' + req.url + '\\n'));
      const ordinary = serving && !req.headers['fkit-lookup'];
      const running = ordinary && pageWorker && !pageWorker.killed;
      if (ordinary && fs.existsSync(file('short-wall'))) {
        // Age only this queued job past 35 s. Leave both its timer and the 40 s HTTP timeout pending.
        const now = Date.now;
        Date.now = () => now() - 35001;
        try { return emit.call(this, event, req, res, ...args); }
        finally { Date.now = now; append('aged'); }
      }
      const result = emit.call(this, event, req, res, ...args);
      if (ordinary && fs.existsSync(file('count')))
        append('count', running && pageWorker.killed && performance.now() < lookupEnd ? 'k' : 'x');
      return result;
    };
    const timeout = global.setTimeout;
    global.setTimeout = (fn, ms, ...args) => {
      if (ms === 35000 && fs.existsSync(file('short'))) {
        fs.unlinkSync(file('short'));
        if (fs.existsSync(file('defer'))) return timeout(() => hold('defer', fn), 0);
        ms = 250;
      }
      return timeout(fn, ms, ...args);
    };
    cp.spawn = (...args) => {
      const child = spawn(...args), send = child.send, emit = child.emit;
      const identity = args[1].includes('--check-page');
      let target, stalled;
      child.send = function (msg, ...rest) {
        if (msg.settings) target = (msg.settings.pin ?? msg.settings).root;
        if (stalled && msg.next) append('late-next');
        if (msg.operation && target === file('target') && fs.existsSync(file('log')))
          append('log', child.pid + ' ' + msg.operation + '\\n');
        const block = msg.operation === 'snapshot' && fs.existsSync(file('block-data')) && fs.existsSync(target + '/busy');
        const page = msg.operation === 'page' && target === file('target') && fs.existsSync(file('block-page'));
        if (block || page) {
          stalled = page;
          if (page) pageWorker = child;
          append(page ? 'waiting-page' : 'waiting-data');
          hold(page ? 'block-page' : 'block-data', () => { if (child.connected) send.call(child, msg, ...rest); });
          return true;
        }
        return send.call(child, msg, ...rest);
      };
      child.emit = function (event, ...rest) {
        if (event === 'message' && target === file('target')) {
          const late = () => {
            // Cross the deadline inside this callback, before timers can run.
            const running = !child.killed;
            const now = Date.now;
            Date.now = () => lookupWall ?? now() + 1501;
            try { emit.call(child, event, ...rest); }
            finally { Date.now = now; }
            append('late-kill', String(running && child.killed));
          };
          if (rest[0].ready && fs.existsSync(file('cold'))) {
            stalled = true;
            append('waiting-cold');
            if (fs.existsSync(file('late'))) late();
            return true;
          }
          const key = rest[0].result === null ? 'late-page' : rest[0].length !== undefined && 'late-length';
          if (key && fs.existsSync(file(key))) {
            stalled = true;
            append('waiting-reply');
            hold(key, late);
            return true;
          }
        }
        if (event === 'close' && identity && fs.existsSync(target + '/busy')) {
          append('identities');
          hold(require('node:path').relative(__dirname, target) + '/busy', () => emit.call(child, event, ...rest));
          return true;
        }
        if (event === 'close' && stalled) {
          append('retired');
          hold('retire', () => {
            emit.call(child, event, ...rest);
            emit.call(child, 'message', { stale: true });
            emit.call(child, 'error', Error('retired'));
            append('released');
          });
          return true;
        }
        return emit.call(this, event, ...rest);
      };
      return child;
    };
  }
`;

async function queued(t, name) {
  const host = await isolated(t, name, tagHook + queueHook);
  const { file, get } = host;
  fixture(file('target'), 'Target');
  const lead = await linked(t, host, file('target'));
  const set = key => writeFileSync(file(key), '');
  const release = key => unlinkSync(file(key));
  const wait = (key, n = 1) => eventually(() => existsSync(file(key)) && statSync(file(key)).size >= n);
  // A failed assertion can tear down the reader before the test awaits its held requests.
  const pending = [];
  const track = promise => {
    pending.push(promise.catch(() => {}));
    return promise;
  };
  t.after(() => Promise.all(pending));
  const read = (path = 'api/board') => track(get(lead.prefix + path).then(async res => {
    await res.arrayBuffer();
    return res.status;
  }));
  const stall = async () => {
    set('block-page');
    set('retire');
    set('log');
    set('waiting-page');
    const abort = new AbortController();
    const omitted = track(assert.rejects(lead.link(AbortSignal.any([abort.signal, AbortSignal.timeout(3000)]))));
    await wait('waiting-page');
    set('count');
    return { abort, omitted };
  };
  return { ...host, set, release, wait, read, lead, stall, track };
}

test('marked HTML yields to 15 ordinary jobs in either order and keeps staged admission usable',
  { timeout: 18000 }, async t => {
    const host = await queued(t, 'queue');
    const { file, read, lead, wait, release, set, stall } = host;
    set('block-data');
    set('target/busy');
    set('count');
    const jobs = Array.from({ length: 15 }, () => read());
    await wait('count', 15);
    await wait('waiting-data');
    await assert.rejects(lead.link());
    const refusal = '503 ' + lead.prefix + '\n';
    await wait('marked', refusal.length);
    assert.equal(readFileSync(file('marked'), 'utf8'), refusal);
    release('target/busy');
    assert.equal((await linked(t, host, file('target'))).id, lead.id);
    release('block-data');
    assert.deepEqual(await Promise.all(jobs), Array(15).fill(200));
    const { omitted } = await stall();
    const arrivals = Array.from({ length: 15 }, () => read());
    await wait('count', 15);
    assert.equal(readFileSync(file('count'), 'utf8'), 'x'.repeat(14) + 'k');
    await wait('retired');
    await omitted;
    release('block-page');
    assert.equal((await linked(t, host, file('target'))).id, lead.id);
    arrivals.push(read());
    await wait('count', 16);
    release('retire');
    assert.deepEqual(await Promise.all(arrivals), Array(16).fill(200));
  });

test('marked retirement preserves ordinary deadlines, disconnects and exactly-once dispatch',
  { timeout: 12000 }, async t => {
    const { file, read, lead, wait, release, set, stall, port } = await queued(t, 'retirement');
    const { abort, omitted } = await stall();
    const first = read('api/check');
    await wait('count');
    abort.abort();
    await omitted;
    await wait('retired');
    set('short');
    const expired = read('api/tasks/0001');
    await wait('count', 2);
    const socket = await heldConnection(t, port, 'GET ' + lead.prefix + 'api/tasks/0001 HTTP/1.1\r\nHost: localhost\r\n\r\n');
    await wait('count', 3);
    socket.destroy();
    const second = read();
    await wait('count', 4);
    assert.equal(await expired, 503);
    release('block-page');
    release('retire');
    assert.deepEqual(await Promise.all([first, second]), [200, 200]);
    const log = readFileSync(file('log'), 'utf8').trim().split('\n').map(line => line.split(' '));
    assert.deepEqual(log.map(row => row[1]), ['page', 'check', 'snapshot']);
    assert.notEqual(log[0][0], log[1][0]);
    assert.equal(log[1][0], log[2][0]);
    assert.equal(new URL(await lead.link()).pathname, lead.prefix);
  });

test('retirement close before timer delivery never dispatches an expired ordinary job', { timeout: 12000 }, async t => {
  const { file, read, wait, release, set, stall } = await queued(t, 'retirement-close');
  const { abort, omitted } = await stall();
  const first = read('api/check');
  await wait('count');
  abort.abort();
  await omitted;
  await wait('retired');
  const second = read();
  await wait('count', 2);
  set('short-wall');
  const expired = read('api/tasks/0001');
  await wait('aged');
  release('short-wall');
  release('block-page');
  release('retire');
  assert.deepEqual(await Promise.all([first, second, expired]), [200, 200, 503]);
  assert.match(readFileSync(file('log'), 'utf8'), /^\d+ page\n(\d+) check\n\1 snapshot\n$/);
});

test('cold marked timeout releases its worker and slot before ordinary use', { timeout: 10000 }, async t => {
  const { set, wait, release, read, lead } = await queued(t, 'cold-link');
  set('cold');
  const omitted = assert.rejects(lead.link(AbortSignal.timeout(4000)));
  await wait('waiting-cold');
  await omitted;
  await wait('released');
  release('cold');
  assert.equal(await read(), 200);
});

test('a stalled replacement retires when its last ordinary request expires', { timeout: 10000 }, async t => {
  const { set, wait, release, read, stall, file } = await queued(t, 'cold-replacement');
  const { abort, omitted } = await stall();
  set('short');
  set('defer');
  const expired = read();
  await wait('count');
  abort.abort();
  await omitted;
  await wait('retired');
  set('cold');
  release('block-page');
  release('retire');
  await wait('waiting-cold');
  release('defer');
  assert.equal(await expired, 503);
  await wait('released', 2);
  assert.match(readFileSync(file('log'), 'utf8'), /^\d+ page\n$/);
  release('cold');
  assert.equal(await read(), 200);
});

for (const limit of ['marked job', 'lookup']) {
  test(`a cold ready event after the ${limit} deadline retires the worker before timers run`, { timeout: 10000 }, async t => {
    const { set, wait, release, read, lead, file } = await queued(t, 'late-ready-' + limit);
    if (limit === 'lookup') set('lookup-only');
    set('cold');
    set('late');
    set('log');
    await assert.rejects(lead.link());
    await wait('late-kill', 4);
    assert.equal(readFileSync(file('late-kill'), 'utf8'), 'true');
    await wait('released');
    assert.equal(readFileSync(file('log'), 'utf8'), '');
    release('cold');
    assert.equal(await read(), 200);
  });
}

for (const kind of ['page', 'length', 'lookup-length']) {
  test(`an overdue marked ${kind} reply retires the worker and preserves ordinary work`, { timeout: 10000 }, async t => {
    const reply = kind === 'page' ? 'late-page' : 'late-length';
    const { file, set, wait, release, read, lead, track } = await queued(t, 'late-' + kind);
    if (kind === 'lookup-length') set('lookup-only');
    set('log');
    set('count');
    set(reply);
    const omitted = track(assert.rejects(lead.link()));
    await wait('waiting-reply');
    const ordinary = read('api/check');
    await wait('count');
    release(reply);
    await wait('late-kill', 4);
    assert.equal(readFileSync(file('late-kill'), 'utf8'), 'true');
    assert.ok(!existsSync(file('late-next')));
    await omitted;
    assert.equal(await ordinary, 200);
    const log = readFileSync(file('log'), 'utf8').trim().split('\n').map(line => line.split(' '));
    assert.deepEqual(log.map(row => row[1]), kind === 'page' ? ['page', 'check'] : ['page', 'snapshot', 'check']);
    assert.notEqual(log[0][0], log.at(-1)[0]);
  });
}

test('a queued fallback cannot hide a newly free page identity slot', { timeout: 30000 }, async t => {
  const { file, joinProject, get, set, release, wait, stall, read, track } = await queued(t, 'identity-links');
  const paths = [];
  for (let base = 0; base < 16; base += 4) {
    paths.push(...await Promise.all(Array.from({ length: 4 }, (_, i) => {
      const path = file('p' + (base + i));
      fixture(path, 'Busy');
      return joinProject(path);
    })));
  }
  set('block-data');
  for (let i = 0; i < 16; i++) set('p' + i + '/busy');
  const stalled = paths.map(path => track(get(path + 'api/board')));
  await wait('waiting-data', 16);
  const busy = paths.slice(0, 15).map(path => track(get(path)));
  await wait('identities', 15);
  const one = await stall();
  const behind = read();
  await wait('count');
  assert.equal(await read(''), 200);
  release('block-page');
  release('retire');
  one.abort.abort();
  await one.omitted;
  assert.equal(await behind, 200);

  const last = track(get(paths[15]));
  await wait('identities', 16);
  const two = await stall();
  const alone = read('');
  await wait('count');
  two.abort.abort();
  await two.omitted;
  release('block-page');
  release('retire');
  assert.equal(await alone, 200);

  const three = await stall();
  const ordinary = read();
  await wait('count');
  const fallback = read('');
  await wait('count', 2);
  release('p15/busy');
  assert.equal((await last).status, 200);
  assert.equal(await read(''), 200);
  three.abort.abort();
  await three.omitted;
  release('block-page');
  release('retire');
  for (let i = 0; i < 15; i++) release('p' + i + '/busy');
  release('block-data');
  assert.deepEqual(await Promise.all([ordinary, fallback]), [200, 200]);
  for (const res of await Promise.all([...busy, ...stalled])) assert.equal(res.status, 200);
});

test('retiring worker still occupies its slot when two registered projects need one', { timeout: 45000 }, async t => {
  const host = await queued(t, 'worker-headroom');
  const { file, get, joinProject, release, wait, stall, lead, list } = host;
  for (let base = 0; base < 29; base += 4) {
    await Promise.all(Array.from({ length: Math.min(4, 29 - base) }, async (_, i) => {
      const path = file('warm' + (base + i));
      fixture(path, 'Warm');
      const prefix = await joinProject(path);
      assert.equal((await get(prefix)).status, 200);
    }));
  }
  fixture(file('cold-a'), 'Cold A');
  fixture(file('cold-b'), 'Cold B');
  const cold = await linked(t, host, file('cold-a'));
  const { abort, omitted } = await stall();
  abort.abort();
  await omitted;
  await wait('retired');
  lead.cancel();
  await eventually(async () => (await list()).length === 31);
  const other = await joinProject(file('cold-b'));
  await assert.rejects(cold.link());
  assert.equal((await get(other)).status, 200);
  release('block-page');
  release('retire');
  await wait('released');
  assert.equal(new URL(await cold.link()).pathname, cold.prefix);
});
