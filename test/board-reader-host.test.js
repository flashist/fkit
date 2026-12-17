// `fkit board`'s reader answers only under a Host that names it (task 0538): localhost or an IP literal.
// It is run as the shipped process on a throwaway tree and probed over raw sockets, so the Host header
// (and its absence) is exactly what the test wrote, not what an HTTP client fills in.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';
import { createServer } from 'node:http';
import { execFile, execFileSync, spawn } from 'node:child_process';
import { connect } from 'node:net';
import {
  closeSync, constants, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, realpathSync, renameSync, rmSync,
  symlinkSync, writeFileSync,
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
    socket.write('HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: fkit-board/1\r\n'
      + `Fkit-Reader: ${fingerprint}\r\nFkit-Echo: ${echo}\r\nFkit-Challenge: ${'1'.repeat(32)}\r\n\r\n`);
  });
  await new Promise(resolve => peer.listen(0, '127.0.0.1', resolve));
  for (wrongEcho of [true, false]) {
    await assert.rejects(launch(root, peer.address().port), /--port 0/);
    assert.ok(peer.listening);
    assert.equal(disclosed, false);
  }
  assert.match(reader, /^[a-f0-9]{64}$/);
  const headers = 'Connection: Upgrade\r\nUpgrade: fkit-board/1\r\n'
    + `Fkit-Reader: ${reader}\r\nFkit-Challenge: ${'1'.repeat(32)}`;
  for (const change of [{ host: 'localhost' }, { method: 'POST' }, { extra: '{}\n' },
    { headers: headers + '\r\nOrigin: null' }, { headers: headers + '\r\nSec-Fetch-Mode: cors' },
    { headers: headers.replace('board/1', 'board/0') }]) {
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
async function isolated(t, name, hook = '', override = false) {
  const dir = join(root, name);
  const task = fixture(dir, name);
  const file = key => join(dir, key);
  const preload = file('fixture.cjs');
  writeFileSync(preload, `
    const fs = require('node:fs'), threads = require('node:worker_threads');
    const file = key => require('node:path').join(__dirname, key);
    const server = process.env.FIXTURE_SERVER === '1';
    ${hook}
    require('node:module').syncBuiltinESMExports();
  `);
  const args = ['--require', preload, cli, '--port'];
  const env = { ...process.env, FKIT_AIBOARD: '', UV_THREADPOOL_SIZE: '1' };
  const options = { cwd: dir, env: { ...env, FIXTURE_SERVER: '0' }, timeout: 12000 };
  if (override) writeFileSync(file('page.html'), 'initial');
  const proc = spawn(process.execPath, [...args, '0', ...(override ? ['--aiboard', 'page.html'] : [])],
    { cwd: dir, env: { ...env, FIXTURE_SERVER: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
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
  return { file, task, get, list, joinProject };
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
  const { file, get } = await isolated(t, name, `
    const cp = require('node:child_process'), run = cp.spawnSync;
    cp.spawnSync = (...args) => {
      const first = file(${JSON.stringify('ai-agents/sprints/' + firstName)});
      const other = file(${JSON.stringify('ai-agents/sprints/' + otherName)});
      if (!fs.existsSync(first)) return run(...args);
      // Both names were listed, but the dashboard and the reader each see a different one.
      fs.renameSync(other, file('aside'));
      const result = run(...args);
      fs.renameSync(first, file('gone'));
      fs.renameSync(file('aside'), other);
      return result;
    };
  `);
  const first = file('ai-agents/sprints/' + firstName);
  writeFileSync(first, '# Sprint 8\n\n> ## 🔄 In progress — 2026-12-10.\n');
  writeFileSync(file('ai-agents/sprints/' + otherName), '# Sprint 9\n\n> ## ✅ Done — 2026-12-11.\n');
  assert.equal((await get('api/board')).status, 503);
  renameSync(file('gone'), first);
  assert.equal((await (await get('api/check')).json()).ok, false);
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
    const check = await (await get('api/check')).json();
    const settled = await (await get('api/board')).json();
    const cards = settled.sprints.filter(s => s.id !== 'BACKLOG').map(s => [s.id, s.title, s.status]);
    assert.deepEqual([poll.status, check.ok, cards, readFileSync(file('calls'), 'utf8')],
      [503, false, [['S-009', 'Sprint 9', 'Done']], 'xxx']);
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
    renameSync(dir, file('original'));
    symlinkSync(file('original'), dir);
    writeFileSync(join(dir, original), '# Sprint 9\n\n> ## ✅ Done — 2026-12-11.\n');
    mkdirSync(file('incoming'));
    writeFileSync(file('incoming/' + collision), '# Sprint 8\n\n> ## 🔄 In progress — 2026-12-10.\n');
    writeFileSync(file('incoming/backlog.md'), '# Backlog\n');
    writeFileSync(file('calls'), '');
    const poll = async () => {
      const { sprints } = await (await get('api/board')).json();
      return sprints.filter(s => s.id !== 'BACKLOG').map(s => [s.id, s.title, s.status]);
    };
    const expected = [['S-009', 'Sprint 9', 'Done']];
    assert.deepEqual([await poll(), await poll(), readFileSync(file('calls'), 'utf8')], [expected, expected, 'x']);
  });
}

test('a post-probe sprint archive preserves Backlog and retries the moved detail', async t => {
  const { file, get } = await isolated(t, 'archive', `
    const read = fs.readFileSync;
    fs.readFileSync = (path, ...args) => {
      if (path === file('ai-agents/sprints/sprint-9.md') && fs.existsSync(path))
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
    detail.status, (await detail.json()).status], [200, ['BACKLOG'], 200, true, 200, 'Done']);
});

test('a same-name sprint replacement during a board or detail read cannot borrow the old record', async t => {
  const { file, get } = await isolated(t, 'replace-sprint', `
    const read = fs.readFileSync;
    fs.readFileSync = (path, ...args) => {
      if (path === file('ai-agents/sprints/sprint-9.md') && fs.existsSync(file('incoming')))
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
  const check = await (await get('api/check')).json();
  writeFileSync(open, original);
  assert.equal((await get('api/board')).status, 200);
  replace();
  const detail = await get('api/sprints/S-009');
  const settled = await (await get('api/sprints/S-008')).json();
  assert.deepEqual([poll.status, check.ok, detail.status, settled.id, settled.title, settled.status],
    [503, false, 503, 'S-008', 'Sprint 8', 'In progress']);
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
  assert.deepEqual([poll.status, board.tasks?.[0].id, board.sprints, check.ok,
    detail.status, (await detail.json()).status, readFileSync(file('calls'), 'utf8')],
    [200, '0001', [], true, 200, 'Done', 'xx']);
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
    const stat = fs.statSync;
    fs.statSync = (path, ...args) => {
      if (fs.existsSync(file('fault')) && path === fs.readFileSync(file('fault'), 'utf8'))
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
  if (server && !threads.isMainThread) {
    const stat = fs.statSync;
    fs.statSync = (path, ...args) => {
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
    for (const [object, key] of [[fs.realpathSync, 'native'], [fs.promises, 'realpath']]) {
      const original = object[key];
      object[key] = (path, ...args) => path === file('twin') ? path : original(path, ...args);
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
    const stat = fs.promises.stat;
    fs.promises.stat = async (path, ...args) => {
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
    const stat = fs.promises.stat;
    fs.promises.stat = async (path, ...args) => {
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
    if (server && threads.isMainThread) {
      const post = threads.Worker.prototype.postMessage;
      let started = false;
      threads.Worker.prototype.postMessage = function (job, ...args) {
        if (!started && job.operation === 'snapshot') {
          started = true;
          fs.promises.open(file('pipe'), 'r').then(fd => fd.close());
          fs.promises.stat(__dirname).then(() => fs.writeFileSync(file('drained'), ''));
        }
        return post.call(this, job, ...args);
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
    if (server && threads.isMainThread) {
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
      threads.Worker = class extends threads.Worker {
        constructor(...args) {
          super(...args);
          this.on('message', () => {
            if (fs.existsSync(file('waiting'))) setImmediate(() => fs.writeFileSync(file('finished'), ''));
          });
        }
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
