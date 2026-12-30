
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { promisify } from 'node:util';
import { execFile, spawn, spawnSync } from 'node:child_process';
import { appendFileSync, chmodSync, copyFileSync, existsSync, lstatSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmdirSync, rmSync, writeFileSync, mkdirSync, symlinkSync, unlinkSync } from 'node:fs';
import { constants as osConstants, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { createHash, randomUUID } from 'node:crypto';
import { KIT, ownership } from '../codex/materialize.mjs';
import { launchArgs } from '../codex/fkit.mjs';
import { loadSettings } from '../codex/settings.mjs';
import { runCodexConsult } from '../codex/consult-runner.mjs';
import { registerTimelineInstance, startConsultTimeline } from '../codex/consult-timeline.mjs';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'fkit codex '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'bin'));
  writeFileSync(join(root, 'bin/codex'), `#!/usr/bin/env node
const fs = require('node:fs');
const args = process.argv.slice(2);
if (args[0] === '--version') console.log('codex-cli 0.175.0');
else if (args[0] === 'debug') console.log(JSON.stringify({models:[{id:'primary'},{id:'second'}]}));
else if (args.includes('list')) {
  if (!args.includes('features.plugins=false')) process.exit(1);
  console.log(JSON.stringify([{name:'external',enabled:true}]));
} else if (args.includes('exec')) {
  fs.appendFileSync('calls.jsonl', JSON.stringify(args) + '\\n');
  fs.readFileSync(0);
  console.error('model: ' + args[args.indexOf('--model') + 1]);
  console.log('Grounded findings for fixture');
}
`, { mode: 0o755 });
  const env = { ...process.env, PATH: join(root, 'bin') + ':' + process.env.PATH, FKIT_NO_UPDATE_CHECK: '1' };
  function cli(...args) {
    const result = spawnSync(join(KIT, 'bin/fkit'), args, { cwd: root, env, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  }
  async function cliAsync(...args) {
    const result = await runCli(root, env, args, '', 20000);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  }
  return { root, env, cli, cliAsync };
}

// Independent projects can exercise language and board settings during the mandatory 30-second poll.
describe('Codex role sessions', { concurrency: 4 }, () => {
  test('a slow consult can be polled and collected or explicitly cancelled', { timeout: 90000 }, pollConsult);
  describe('Project language and procedure setup', { concurrency: 2 }, languageContracts);
  describe('Board settings', { concurrency: false }, () => {
    test('automatic board settings are checkout-local and independent of runtime setup', boardSettings);
    test('parallel setup and preference saves retain all ignore entries', parallelSetup);
    test('board eligibility stays bound to the original checkout, tree and settings', boardEligibility);
    test('disposable Codex observer accepts only a matching complete root turn', boardRecords);
  });
  test('public launcher preserves the terminal and excludes nested or ambiguous selections', boardLaunch);
});

test('Lead board lookup is scoped, disposable and single-use across MCP calls', { timeout: 30000 }, boardLinkTransport);

test('Lead binds a writing intent in project state once through the dispatcher', async t => {
  const project = fixture(t);
  await project.cliAsync('setup');
  const { root } = project;
  const runId = randomUUID();
  const args = [join(KIT, 'codex/server.mjs'), root, 'lead', '["lead"]', 'interactive', runId,
    JSON.stringify({ runtime: 'codex', shipPolicy: 'ADR-064/v3' }), JSON.stringify({ kind: 'session', id: runId })];
  const loop = 'fkit-sprint-ship-loop';
  for (const shipPolicy of [undefined, 'ADR-064/v2']) {
    const stale = await ownerSession(t, project, { args: [...args.slice(0, 5), randomUUID(), JSON.stringify({ runtime: 'codex', shipPolicy })] });
    await stale.finish(stale.start({ name: loop }, 'fkit_skill'), /Missing or mixed/);
  }
  const session = await ownerSession(t, project, { args });
  const call = (name, body) => session.result(session.start(body, name));
  assert.ok(!(await call('fkit_skill', { name: loop })).isError);
  const skill = join(root, '.agents/skills/fkit-plan-task/SKILL.md');
  const current = readFileSync(skill, 'utf8');
  writeFileSync(skill, current.replace('ADR-064/v3', 'ADR-064/v2'));
  await session.finish(session.start({ ...ordinary, shipLoop: loop }, 'fkit_ask_owner'), /Missing or mixed/);
  writeFileSync(skill, current);
  const task = '9101';
  const folder = 'ai-agents/tasks/backlog/9101-fixture';
  const plan = 'Write a summary.\n';
  const brief = '## ID\n9101\n## Status\n🔄 In progress\n';
  const hash = text => createHash('sha1').update('blob ' + Buffer.byteLength(text) + '\0').update(text).digest('hex');
  const review = 'Plan review: off (--no-plan-review)';
  const authority = { root: runId, task, attempt: 1, policy: 'ADR-064/v3', folder, plan: hash(plan),
    brief: hash(brief.replace('🔄 In progress', '🔲 Backlog')), review, outcome: review,
    execution: 'Run fixture', channel: 'fixture', utc: '2026-12-25T12:00:00Z', presented: '2026-12-25T12:01:00Z',
    answers: [], basis: 'ADR-064' };
  const line = 'Authority: ' + JSON.stringify(authority);
  mkdirSync(join(root, folder), { recursive: true });
  writeFileSync(join(root, folder, 'brief.md'), brief);
  writeFileSync(join(root, folder, 'plan.md'), plan);
  writeFileSync(join(root, folder, 'worklog.md'), line + '\nIn progress brief: ' + hash(brief) + '\n');
  const state = join(root, '.fkit/state', 'ship-' + runId + '-9101-1.json');
  const intent = randomUUID();
  const dispatch = { task, attempt: 1, intent, phase: 'Build' };
  const pending = { authority, status: 'In progress', decision: 'resolved',
    dispatches: [{ role: 'coder', intent, phase: 'Build', status: 'pending' }] };
  writeFileSync(state, JSON.stringify(pending));
  const prompt = ['Caller: fkit-sprint-ship-loop', 'Worker role: Build', 'Intent: ' + intent, line,
    'plan: ' + folder + '/plan.md  blob ' + authority.plan + ' (git hash-object)',
    'Plan bytes: ' + Buffer.byteLength(plan), plan, 'Fixture only.'].join('\n');
  const consult = () => call('fkit_consult', { role: 'coder', expectedRuntime: 'codex', prompt, dispatch });
  const result = await consult();
  assert.ok(!result.isError, result.content[0].text);
  const bytes = readFileSync(state, 'utf8');
  const { worker } = JSON.parse(bytes).dispatches[0];
  assert.match(worker, /^[a-f0-9-]{36}$/);
  assert.deepEqual(JSON.parse(bytes), { ...pending,
    dispatches: [{ ...pending.dispatches[0], status: 'bound', worker }] });
  assert.equal(readFileSync(join(root, '.fkit/tmp', 'consult-coder-' + worker + '.md'), 'utf8'), prompt);
  assert.equal((await consult()).isError, true);
  assert.equal(readFileSync(state, 'utf8'), bytes);
  assert.equal(readFileSync(join(root, 'calls.jsonl'), 'utf8').trim().split('\n').length, 1);
});

async function checkSetup(t) {
  const project = fixture(t);
  const { root, cliAsync } = project;
  writeFileSync(join(root, 'AGENTS.md'), '# Owner instructions\n');
  await cliAsync('setup');
  const brief = join(root, 'ai-agents/tasks/backlog/fixture.md');
  writeFileSync(brief, 'Keep this brief');
  await cliAsync('setup');
  assert.match(readFileSync(join(root, 'AGENTS.md'), 'utf8'), /^# Owner instructions/m);
  assert.equal(readFileSync(brief, 'utf8'), 'Keep this brief');
  const map = ownership();
  const installed = readdirSync(join(root, '.agents/skills')).sort();
  assert.deepEqual(installed, [...new Set(Object.values(map).flat())].sort());
  for (const [role, skills] of Object.entries(map)) {
    const preview = JSON.parse(await cliAsync(role, '--preview'));
    assert.equal(preview.settings.runtime, 'codex');
    assert.equal(preview.settings.model, null);
    assert.deepEqual(preview.skills, skills);
    const allowed = role !== 'adversarial-reviewer';
    const name = 'fkit-html-info';
    assert.equal(preview.skills.includes(name), allowed);
    const path = join(root, '.agents/skills', name, 'SKILL.md');
    const flags = launchArgs(root, role, loadSettings(root), '', false);
    const picker = flags.find(flag => flag.startsWith('skills.config='));
    assert.ok(picker.includes(`{path=${JSON.stringify(path)},enabled=${allowed}}`));
    const session = await ownerSession(t, project, { role, forms: false });
    const reply = await session.result(session.start({ name }, 'fkit_skill'));
    assert.equal(reply.isError === true, !allowed, role);
    if (allowed) assert.equal(reply.content[0].text, readFileSync(path, 'utf8'));
    session.server.stdin.end();
    assert.equal(preview.skills.includes('fkit-language'), role === 'lead');
    assert.equal(preview.sandbox, role === 'adversarial-reviewer' ? 'read-only' : 'workspace-write');
  }
  const shared = map.lead.filter(name => name !== 'fkit-language');
  for (const args of [['lead', '--exec', 'task'], ['lead', '--prompt-file', 'task.md'], ['consult', 'lead'], ['lead', '--runtime', 'claude']]) {
    assert.deepEqual(JSON.parse(await cliAsync(...args, '--preview')).skills, shared);
  }
  for (const role of ['lead', 'producer', 'wiki', 'coder']) {
    const flags = launchArgs(root, role, loadSettings(root), '', false);
    const picker = flags.find(flag => flag.startsWith('skills.config='));
    for (const [name, owner] of [['fkit-status', 'producer'], ['fkit-wiki-sync', 'wiki']]) {
      const path = join(root, '.agents/skills', name, 'SKILL.md');
      assert.ok(picker.includes(`{path=${JSON.stringify(path)},enabled=${role === 'lead' || role === owner}}`));
      assert.ok(readFileSync(path, 'utf8').includes(`call fkit_consult with role "${owner}"`));
    }
  }
}

test('installed HTML reports are inert, private and preserve unrelated entries on failure', async t => {
  const { root, env, cliAsync } = fixture(t);
  for (const key of Object.keys(env)) {
    if (key.startsWith('GIT_')) delete env[key];
  }
  const gitEnv = { ...env, PATH: process.env.PATH };
  await cliAsync('setup');
  const state = join(root, '.fkit');
  const helper = '.agents/skills/fkit-html-info/render.sh';
  const input = [
    'title 🟡 Check', 'warning Partial — [redacted]', 'summary 42.00 ms', 'action Review',
    'section Findings', 'text </p><script>bad()</script> & $(touch unexpected)',
    'table Runs', 'column Name', 'column Result', 'cell A', 'cell Skipped', 'end', 'done', '',
  ].join('\n');
  const name = /^report-[0-9]+-[0-9]+-[0-9]+\.html$/;
  const render = (data = input, args = [helper], cwd = root) =>
    spawnSync('bash', args, { cwd, input: data, encoding: 'utf8',
      env: { ...env, FIXTURE_PATH: process.env.PATH } });
  const run = command => render(input, ['-c', command, 'fixture', helper]);
  function save() {
    const result = render();
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /^\.fkit\/report-[\d-]+\.html\n$/);
    const path = join(root, result.stdout.trim());
    assert.equal(lstatSync(path).mode & 0o777, 0o600);
    assert.equal(lstatSync(path).nlink, 1);
    return path;
  }
  const first = save();
  const html = readFileSync(first, 'utf8');
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /🟡 Check.*Partial — \[redacted\].*42\.00 ms.*Findings.*<table>.*Skipped/s);
  assert.match(html, /&lt;script&gt;bad\(\)&lt;\/script&gt; &amp; \$\(touch unexpected\)/);
  assert.doesNotMatch(html, /<script|href=|src=/i);
  assert.equal(existsSync(join(root, 'unexpected')), false);

  gitTimelineProject(root, true, gitEnv);
  const git = join(root, 'bin/git');
  writeFileSync(git, `#!/bin/sh
echo 'first use diagnostic' >&2
PATH="$FIXTURE_PATH" exec git "$@"
`, { mode: 0o755 });
  Object.assign(env, {
    TERM: 'xterm-256color', CLICOLOR: '1', CLICOLOR_FORCE: '1',
    LS_COLWIDTHS: '24:1:1:1:1:1:1:1', BLOCKSIZE: '1',
  });
  const second = save();
  assert.notEqual(second, first);
  const unrelated = join(state, 'keep');
  writeFileSync(unrelated, 'unrelated');
  const before = readdirSync(state).sort();
  function failure(result, pattern) {
    assert.equal(result.status, 1, result.stderr);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, pattern);
    assert.equal(readFileSync(unrelated, 'utf8'), 'unrelated');
    for (const path of [first, second]) assert.equal(readFileSync(path, 'utf8'), html);
  }
  function refused(result, pattern) {
    failure(result, pattern);
    assert.doesNotMatch(result.stderr, /cleanup|remain|retained/i);
    assert.deepEqual(readdirSync(state).sort(), before);
  }
  function retained(result, pattern) {
    failure(result, pattern);
    const added = readdirSync(state).filter(entry => !before.includes(entry));
    assert.equal(added.length, 1);
    assert.match(added[0], name);
    before.push(added[0]);
    before.sort();
    const path = join(state, added[0]);
    assert.equal(lstatSync(path).mode & 0o777, 0o600);
    return path;
  }

  refused(render(input.replace('cell A\n', '')), /Invalid/);
  refused(render(input.replace('section', 'unknown')), /Invalid/);
  const folded = ['-O', 'nocasematch', helper];
  refused(render(input.replace('title', 'TITLE'), folded), /Invalid/);
  const limited = 'trap "" XFSZ; ulimit -f 1; exec bash "$1"';
  const long = input.replace('table Runs', 'text Valid record\n'.repeat(4096) + 'table Runs');
  refused(render(long, ['-c', limited, 'fixture', helper]), /^Cannot prepare report input\. Cause unknown\.\n$/);
  const partial = retained(run(limited),
    /^Cannot write complete report\. Cause unknown\.\nA private file .*may remain/);
  assert.ok(lstatSync(partial).size < Buffer.byteLength(html));
  if (process.platform === 'linux') assert.equal(lstatSync(partial).size, 0);
  for (const command of ['exec bash "$1" >&-', 'set -o pipefail; bash "$1" | :']) {
    const complete = retained(run(command), /^Cannot deliver report path\. The verified file was retained/);
    assert.equal(readFileSync(complete, 'utf8'), html);
  }

  if (process.platform === 'darwin') {
    const acl = 'everyone allow read,file_inherit';
    assert.equal(spawnSync('chmod', ['+a', acl, state]).status, 0);
    refused(render(), /privacy/);
    assert.equal(spawnSync('chmod', ['-a', acl, state]).status, 0);
  }
  if (process.getuid() !== 0) {
    const mode = lstatSync(state).mode & 0o777;
    chmodSync(state, 0o500);
    try {
      refused(render(), /^Cannot create report file\. Cause unknown\.\n$/);
    } finally {
      chmodSync(state, mode);
    }
  }

  const fixed = ['-c', 'unset RANDOM; RANDOM=7; source "$1"', 'fixture', join(root, helper)];
  const target = 'report-7-7-7.html';
  const collision = join(state, target);
  before.push(target);
  before.sort();
  writeFileSync(collision, 'previous');
  refused(render(input, fixed), /already exists/);
  assert.equal(readFileSync(collision, 'utf8'), 'previous');
  unlinkSync(collision);
  symlinkSync('missing', collision);
  refused(render(input, fixed), /already exists/);
  assert.ok(lstatSync(collision).isSymbolicLink());
  unlinkSync(collision);
  before.splice(before.indexOf(target), 1);

  const ignore = join(root, '.gitignore');
  const negated = '.fkit/\n!.fkit/\n';
  writeFileSync(ignore, negated);
  refused(render(), /Git exclusion/);
  assert.equal(readFileSync(ignore, 'utf8'), negated);
  writeFileSync(ignore, '');
  mkdirSync(join(root, 'git'));
  writeFileSync(join(root, 'git/ignore'), '.fkit/\n');
  refused(run('GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.excludesFile GIT_CONFIG_VALUE_0="$PWD/git/ignore" exec bash "$1"'),
    /Git exclusion/);
  refused(run('XDG_CONFIG_HOME="$PWD" exec bash "$1"'), /Git exclusion/);
  writeFileSync(ignore, '.fkit/\n');
  refused(run('GIT_CONFIG_COUNT=0 exec bash "$1"'), /Git exclusion/);
  refused(run('GIT_CONFIG_NOSYSTEM=1 exec bash "$1"'), /Git exclusion/);
  refused(run('GIT_LITERAL_PATHSPECS=1 exec bash "$1"'), /Git exclusion/);
  const sub = join(root, 'Project[1]');
  mkdirSync(join(sub, '.fkit'), { recursive: true });
  const nested = render(input, fixed, sub);
  assert.equal(nested.status, 0, nested.stderr);
  assert.equal(nested.stdout, `.fkit/${target}\n`);
  const nestedFile = join(sub, '.fkit', target);
  assert.equal(readFileSync(nestedFile, 'utf8'), html);
  unlinkSync(nestedFile);
  for (const alias of ['Project[1]/.fkit', 'PROJECT[1]/.FKIT']) {
    const dir = join(root, alias);
    mkdirSync(dir, { recursive: true });
    const path = join(dir, target);
    writeFileSync(path, 'tracked');
    const stage = spawnSync('git', ['--literal-pathspecs', 'add', '-f', '--', path], { cwd: root, env: gitEnv });
    assert.equal(stage.status, 0, stage.stderr.toString());
    const indexed = spawnSync('git', ['ls-files', '--cached'], { cwd: root, env: gitEnv, encoding: 'utf8' });
    assert.equal(indexed.stdout.trim(), `${alias}/${target}`);
    unlinkSync(path);
    refused(render(input, fixed, sub), /Git exclusion/);
    assert.deepEqual(readdirSync(join(sub, '.fkit')), []);
    assert.equal(spawnSync('git', ['read-tree', '--empty'], { cwd: root, env: gitEnv }).status, 0);
  }

  const listing = join(root, 'bin/ls');
  writeFileSync(listing, `#!/bin/sh
set -e
export PATH="$FIXTURE_PATH"
case "$2" in
  report-*.html)
    if [ -s "$2" ]; then
      changed=$(sed 's/42[.]00 ms/42.00 MS/' "$2")
      printf '%s' "$changed" > "$2"
    fi ;;
esac
exec ls "$@"
`, { mode: 0o755 });
  const changed = retained(render(input, folded), /Cannot verify report bytes.*may remain/s);
  assert.equal(readFileSync(changed, 'utf8'), process.platform === 'linux' ? '' : html.replace('42.00 ms', '42.00 MS'));
  unlinkSync(listing);

  for (const late of [false, true]) {
    writeFileSync(listing, `#!/bin/sh
set -e
export PATH="$FIXTURE_PATH"
case "$2" in
  report-*.html)
    ${late ? '[ -s "$2" ] || exec ls "$@"' : ''}
    if [ ! -e ../original ]; then
      mv "$2" ../original
      printf unrelated > "$2"
    fi ;;
esac
exec ls "$@"
`, { mode: 0o755 });
    const swapped = retained(render(), /identity.*may remain/s);
    unlinkSync(listing);
    assert.equal(readFileSync(swapped, 'utf8'), 'unrelated');
    const original = join(root, 'original');
    assert.equal(readFileSync(original, 'utf8'), late && process.platform !== 'linux' ? html : '');
    unlinkSync(original);
  }

  writeFileSync(git, `#!/bin/sh
set -e
export PATH="$FIXTURE_PATH"
if [ "$3" = ls-files ]; then
  mv ../.fkit ../pinned
  mkdir -m 0700 ../.fkit
  printf unrelated > ../.fkit/keep
fi
exec git "$@"
`);
  const replaced = render();
  unlinkSync(git);
  const replacement = join(root, 'replacement');
  renameSync(state, replacement);
  renameSync(join(root, 'pinned'), state);
  refused(replaced, /location changed/);
  assert.deepEqual(readdirSync(replacement), ['keep']);
  assert.equal(readFileSync(join(replacement, 'keep'), 'utf8'), 'unrelated');

  mkdirSync(join(state, '.git'));
  before.push('.git');
  before.sort();
  refused(render(), /Git exclusion/);
  renameSync(state, join(root, 'original'));
  symlinkSync('original', state);
  refused(render(), /real \.fkit/);
});

test('review dispatcher rejects foreign skills and treats selectors as requests only', async t => {
  const { root, env, cli } = fixture(t);
  cli('setup');
  const worker = spawn(process.execPath, [join(KIT, 'codex/server.mjs'), root, 'reviewer',
    '["coder","reviewer"]', 'headless', 'fixture', JSON.stringify({runtime:'codex',model:'primary'})], { cwd: root, env });
  const lines = createInterface({ input: worker.stdout })[Symbol.asyncIterator]();
  t.after(() => worker.kill());
  let id = 0;
  async function call(name, args) {
    worker.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: ++id, method: 'tools/call', params: { name, arguments: args } }) + '\n');
    return JSON.parse((await lines.next()).value).result;
  }
  assert.equal((await call('fkit_skill', {name:'fkit-task-done'})).isError, true);
  assert.equal((await call('fkit_consult', {role:'coder',prompt:'cycle'})).isError, true);
  const scope = { key:'0042', round:1, prompt:'Inspect the fixture only' };
  cli('configure', '--model', 'primary');
  const independent = await call('fkit_adversarial', scope);
  assert.equal(independent.isError, false, independent.content[0].text);
  assert.match(independent.content[0].text, /Model: second\nModel requested: second\n/);
  assert.match(independent.content[0].text, /Primary model requested: primary\nPrimary runtime model: unknown/);
  assert.match(independent.content[0].text, /NOT model-diverse — INCOMPLETE.*unverified/);
  cli('configure', '--role-model', 'adversarial-reviewer=primary');
  const shared = await call('fkit_adversarial', scope);
  assert.equal(shared.isError, false, shared.content[0].text);
  assert.match(shared.content[0].text, /Model: primary\nModel requested: primary\n/);
  assert.match(shared.content[0].text, /NOT model-diverse — INCOMPLETE.*unverified/);
  assert.doesNotMatch(shared.content[0].text, /shared model|withhold agent closure|Codex unavailable/i);
  assert.equal(readdirSync(join(root, '.fkit/tmp')).filter(name => name.startsWith('0042-r1-')).length, 2);
  const args = JSON.parse(readFileSync(join(root,'calls.jsonl'),'utf8').trim().split('\n')[0]);
  assert.equal(args[args.indexOf('--sandbox') + 1], 'read-only');
  assert.ok(args.includes('mcp_servers.external.enabled=false'));
  assert.ok(args.includes('approval_policy="never"'));
  const stopped = once(worker, 'exit');
  worker.stdin.end();
  await stopped;
});

async function pollConsult(t) {
  const { root, env, cli } = fixture(t);
  gitTimelineProject(root);
  cli('setup');
  // Gate completion on the caller so a wait handle must cross the actual MCP transport.
  const executable = join(root, 'bin/codex');
  writeFileSync(executable, readFileSync(executable, 'utf8').replace(
    "console.log('Grounded findings for fixture');",
    `const gate = setInterval(() => {
      if (fs.existsSync('release-' + process.env.FKIT_CODEX_RUN_ID)) {
        clearInterval(gate);
        console.log('Worker completed');
      }
    }, 20);
    fs.appendFileSync('started', process.env.FKIT_CODEX_RUN_ID + '\\n');`));
  const server = spawn(process.execPath, [join(KIT, 'codex/server.mjs'), root, 'lead', '["lead"]'], { cwd: root, env });
  t.after(() => server.kill());
  let nextId = 0;
  const responses = new Map();
  createInterface({ input: server.stdout }).on('line', line => {
    const { id, result } = JSON.parse(line);
    responses.get(id)(result);
    responses.delete(id);
  });
  function call(name, args) {
    const id = ++nextId;
    return new Promise(resolve => {
      responses.set(id, resolve);
      server.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: args } }) + '\n');
    });
  }
  const [first, second] = await Promise.all(['one', 'two'].map(prompt => call('fkit_consult', { role: 'coder', prompt })));
  const handle = result => /^RUNNING ([0-9a-f-]+)\./.exec(result.content[0].text)[1];
  const firstId = handle(first), secondId = handle(second);
  assert.notEqual(firstId, secondId);
  const cancelled = await call('fkit_wait', { run_id: secondId, cancel: true });
  assert.equal(cancelled.isError, true);
  assert.match(cancelled.content[0].text, /Cancelled: true/);
  assert.equal(journalFor(root, secondId).events.at(-1).reason, 'cancelled');
  const starts = readFileSync(join(root, 'started'), 'utf8').trim().split('\n');
  assert.deepEqual(starts.sort(), [firstId, secondId].sort());
  writeFileSync(join(root, 'release-' + firstId), '');
  const result = await call('fkit_wait', { run_id: firstId });
  assert.equal(result.isError, false);
  assert.match(result.content[0].text, /Worker completed/);
  assert.equal(journalFor(root, firstId).events.at(-1).reason, 'success');
  assert.equal((await call('fkit_wait', { run_id: firstId })).isError, true);
  assert.equal(readFileSync(join(root, 'calls.jsonl'), 'utf8').trim().split('\n').length, 2);
  const stopped = once(server, 'exit');
  server.stdin.end();
  await stopped;
}

const timelineDirectory = root => join(root, '.fkit/consult-timeline');
const workerExecutable = root => join(root, 'bin/codex');

function gitTimelineProject(root, ignored = true, env = process.env) {
  const init = spawnSync('git', ['init', '-q'], { cwd: root, env, encoding: 'utf8' });
  assert.equal(init.status, 0, init.stderr);
  if (ignored) writeFileSync(join(root, '.gitignore'), '.fkit/\n');
}

function journalFor(root, id) {
  const store = timelineDirectory(root);
  if (!existsSync(store)) return null;
  for (const slot of readdirSync(store)) {
    const dir = join(store, slot, id);
    const file = join(dir, id + '.jsonl');
    if (!existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    return { dir, text, events: text.trim().split('\n').map(JSON.parse) };
  }
  return null;
}

function journalOwners(root) {
  const store = timelineDirectory(root);
  return readdirSync(store).flatMap(slot => readdirSync(join(store, slot)).flatMap(id => {
    const filename = join(store, slot, id, 'owner.json');
    return existsSync(filename) ? [JSON.parse(readFileSync(filename, 'utf8'))] : [];
  }));
}

function ageJournal(dir) {
  const file = join(dir, 'owner.json');
  const meta = JSON.parse(readFileSync(file, 'utf8'));
  writeFileSync(file, JSON.stringify({ ...meta, created: Date.now() - 8 * 24 * 60 * 60 * 1000 }));
}

function modifyStub(root, before, after) {
  const file = workerExecutable(root);
  const source = readFileSync(file, 'utf8');
  assert.ok(source.includes(before));
  writeFileSync(file, source.replace(before, () => after));
}

function probe(t, env, root, role, args, job = {}, deadlineMs) {
  const id = randomUUID();
  const timeline = startConsultTimeline({ root, id, role });
  const result = runCodexConsult({
    root, argv: args, prompt: 'PARENT_PROMPT_MARKER', timeline, job, deadlineMs,
    observeLaunch: deadlineMs !== undefined,
    env: { ...env, FKIT_CODEX_ROOT: root, FKIT_CODEX_RUN_ID: id, FKIT_CODEX_TIMELINE_PARENT: JSON.stringify(timeline.parent) },
  });
  t.after(() => job.terminate?.('shutdown'));
  return { id, result };
}

test('Codex timeout snapshots preserve observed work and the cutoff', { timeout: 45000 }, async t => {
  const { root, env, cli } = fixture(t);
  gitTimelineProject(root);
  cli('setup');
  modifyStub(root, "if (args[0] === '--version')", `if (args[0] === 'timeline-probe') {
  const { spawn } = require('node:child_process');
  const { createInterface } = require('node:readline');
  const { join } = require('node:path');
  const parent = JSON.parse(process.env.FKIT_CODEX_TIMELINE_PARENT);
  const root = process.env.FKIT_CODEX_ROOT;
  const mode = args[1];
  const serverArgs = [${JSON.stringify(join(KIT, 'codex/server.mjs'))}, root, 'coder',
    '["coder"]', 'headless', parent.id, '{"runtime":"codex"}', JSON.stringify(parent)];
  const launches = [];
  function launch(command, argv, options, earliestNs = String(process.hrtime.bigint())) {
    const child = spawn(command, argv, options);
    launches.push({pid:child.pid, earliestNs, observedNs:String(process.hrtime.bigint())});
    return child;
  }
  const child = launch(process.execPath, serverArgs, { stdio: ['pipe', 'pipe', 'inherit'] });
  const closed = new Promise(resolve => child.on('close', resolve));
  const completed = new Promise(resolve => createInterface({input: child.stdout}).on('line', resolve));
  let shellClosed, replacementClosed;
  const pending = ['outstanding', 'answered-outstanding', 'grandchild'].includes(mode);
  child.stdin.write(JSON.stringify({jsonrpc:'2.0', id:1, method:'tools/call', params:{name:'fkit_consult',
    arguments:{role:mode === 'grandchild' ? 'reviewer' : 'architect',
      prompt:mode === 'grandchild' ? 'NESTED_GRANDCHILD_MARKER' : mode === 'answered-outstanding' ? 'NESTED_ANSWER_STALL_MARKER'
      : mode === 'outstanding' ? 'NESTED_STALL_MARKER' : 'NESTED_PROMPT_MARKER'}}}) + '\\n');
  process.stderr.write('PARENT_STREAM_MARKER ' + root);
  const hold = setInterval(() => {}, 1000);
  if (!pending) completed.then(async () => {
    if (mode === 'unsealed') child.kill('SIGKILL');
    else child.stdin.end();
    if (mode === 'claimless' || mode === 'claimed') {
      fs.writeFileSync(join(root, 'shell-prompt.md'), 'NESTED_STALL_MARKER');
      const shell = launch(${JSON.stringify(join(KIT, 'bin/fkit'))},
        ['consult', 'wiki', '--prompt-file', 'shell-prompt.md'],
        {cwd:root, stdio:'ignore', env:{...process.env, FKIT_CODEX_CHAIN:'["coder"]',
          FKIT_CODEX_TIMELINE_PARENT:mode === 'claimed' ? JSON.stringify(parent) : ''}});
      shellClosed = () => new Promise(resolve => {
        shell.on('close', resolve);
        if (!shell.kill('SIGINT')) resolve();
      });
    }
    if (mode === 'gap') {
      await closed;
      for (let index = 0; index < 256; index++) {
        fs.mkdirSync(join(root, '.fkit/consult-timeline', String(index)), {recursive:true});
      }
      const replacement = launch(process.execPath, serverArgs, {stdio:['pipe','pipe','inherit']});
      replacementClosed = new Promise(resolve => replacement.once('close', resolve));
      createInterface({input:replacement.stdout}).once('line', () => replacement.stdin.end());
      replacement.stdin.write(JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'fkit_consult',
        arguments:{role:'wiki',prompt:'SUBSTITUTE_PROMPT_MARKER'}}}) + '\\n');
    }
  });
  process.on('SIGTERM', async () => {
    if (['boundary', 'registered-after', 'unregistered-after', 'unaccounted-after'].includes(mode)) {
      const journal = join(root, '.fkit/consult-timeline', String(parent.slot), parent.id, parent.id + '.jsonl');
      const cutoff = fs.readFileSync(journal, 'utf8').trim().split('\\n').map(JSON.parse).find(row => row.event === 'deadline');
      // The cutoff is the barrier that releases this generation's launch.
      const arrivalArgs = mode === 'unregistered-after'
        ? [...serverArgs.slice(0, -1), JSON.stringify({kind:'consult', id:parent.id, unrecorded:true})]
        : serverArgs;
      const arrival = launch(process.execPath, arrivalArgs, {stdio:['pipe','pipe','inherit']},
        mode === 'boundary' ? cutoff.orderNs : undefined);
      if (mode === 'unaccounted-after') launches.pop();
      const arrivalClosed = new Promise(resolve => arrival.once('close', resolve));
      createInterface({input:arrival.stdout}).once('line', () => arrival.stdin.end());
      arrival.stdin.write(JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'fkit_consult',
        arguments:{role:'wiki',prompt:'LATER_PROMPT_MARKER'}}}) + '\\n');
      await arrivalClosed;
    }
    if (pending) child.stdin.end();
    await closed;
    if (shellClosed) await shellClosed();
    if (replacementClosed) await replacementClosed;
    if (mode !== 'no-evidence') fs.writeSync(3, JSON.stringify({mcp:true, shell:mode !== 'claimless', launches,
      throughNs:String(process.hrtime.bigint())}) + '\\n');
    if (mode === 'late') process.stdout.write('LATE_ANSWER_MARKER');
    clearInterval(hold);
  });
} else if (args[0] === '--version')`);
  modifyStub(root, "  fs.readFileSync(0);", `  const prompt = fs.readFileSync(0, 'utf8');
  if (prompt === 'NESTED_STALL_MARKER') { setInterval(() => {}, 1000); return; }
  if (prompt === 'NESTED_ANSWER_STALL_MARKER') {
    process.stdout.write('NESTED_ANSWER_MARKER');
    setInterval(() => {}, 1000);
    return;
  }
  if (prompt === 'NESTED_GRANDCHILD_MARKER') {
    const { spawn } = require('node:child_process');
    const { createInterface } = require('node:readline');
    const key = 'mcp_servers.fkit_roles.args=';
    const server = spawn(process.execPath, JSON.parse(args.find(arg => arg.startsWith(key)).slice(key.length)),
      {stdio:['pipe','pipe','inherit']});
    createInterface({input:server.stdout}).once('line', () => server.stdin.end());
    server.stdin.write(JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'fkit_adversarial',
      arguments:{prompt:'GRANDCHILD_PROMPT_MARKER'}}}) + '\\n');
    setInterval(() => {}, 1000);
    return;
  }`);
  const cases = ['sealed', 'unsealed', 'outstanding', 'answered-outstanding', 'late', 'claimless', 'claimed',
    'grandchild', 'boundary', 'registered-after', 'unregistered-after', 'unaccounted-after', 'no-evidence'];
  const fixtureDeadline = 3000;
  async function verifyCutoff(scenario, { id, result }) {
    const value = await result;
    const journal = journalFor(root, id);
    assert.ok(journal, scenario);
    assert.equal(value.reason, 'deadline', value.diagnostic);
    assert.match(value.diagnostic, new RegExp(`Consult timed out; run .*deadline ${fixtureDeadline} ms`));
    const deadline = journal.events.findIndex(x => x.event === 'deadline');
    const signal = journal.events.findIndex(x => x.event === 'signal');
    const exit = journal.events.findIndex(x => x.event === 'exit');
    const settled = journal.events.findIndex(x => x.event === 'settled');
    assert.ok(deadline >= 0 && deadline < signal && signal < exit && exit < settled);
    const { snapshot } = journal.events.find(x => x.event === 'deadline-snapshot');
    if (scenario === 'no-evidence') {
      const known = [...snapshot.completed, ...snapshot.unplaced];
      assert.ok(known.some(call => call.role === 'architect' && call.completed !== false));
      assert.equal(snapshot.complete, false);
      assert.match(value.diagnostic, /architect/);
      return;
    }
    const shell = ['claimless', 'claimed'].includes(scenario);
    assert.equal(snapshot.last.role, shell ? 'wiki' : scenario === 'grandchild' ? 'adversarial-reviewer' : 'architect',
      scenario + ': ' + value.diagnostic);
    assert.equal(snapshot.last.event, scenario === 'answered-outstanding' ? 'answer'
      : shell || scenario === 'outstanding' ? 'spawned' : 'nested-finish', scenario);
    assert.ok(snapshot.last.ageMs > 0);
    assert.ok(value.diagnostic.includes(snapshot.last.ageMs + ' ms before expiry'));
    assert.equal(snapshot.response, 'absent');
    assert.match(value.diagnostic, /final response at expiry: absent; pause cause unknown/);
    const pending = ['outstanding', 'answered-outstanding', 'grandchild'].includes(scenario);
    assert.equal(snapshot.completed.length, pending ? 0 : 1);
    assert.equal(snapshot.outstanding.length, shell || pending ? 1 : 0);
    assert.equal(snapshot.complete, !['unsealed', 'claimless', 'boundary', 'unaccounted-after'].includes(scenario), scenario);
    if (scenario === 'boundary' || scenario.endsWith('-after')) {
      const registrations = readdirSync(join(journal.dir, 'instances'));
      assert.equal(registrations.length, scenario === 'unregistered-after' ? 1 : 2);
      const later = journalOwners(root).filter(owner => owner.parent?.id === id && owner.role === 'wiki');
      assert.equal(later.length, 1);
      const laterStart = journalFor(root, later[0].id).events.find(event => event.event === 'nested-start');
      assert.ok(BigInt(laterStart.orderNs) > BigInt(journal.events[deadline].orderNs));
      if (scenario === 'unregistered-after') assert.equal(later[0].instance, null);
      else assert.ok(later[0].instance);
      assert.deepEqual(snapshot.unplaced, []);
    }
    assert.match(value.diagnostic, scenario === 'sealed' ? /completed: 1 .*outstanding: 0/ : /outstanding:/);
    if (scenario === 'late') assert.equal(journal.events.at(-1).response, 'observed');
    for (const marker of [root, 'PROMPT_MARKER', 'STREAM_MARKER', 'LATE_ANSWER_MARKER', 'Grounded findings']) {
      assert.ok(!journal.text.includes(marker), marker);
      assert.ok(!value.diagnostic.includes(marker), marker);
    }
  }
  for (let first = 0; first < cases.length; first += 3) {
    const runs = [];
    for (const scenario of cases.slice(first, first + 3)) {
      const run = probe(t, env, root, 'coder', ['timeline-probe', scenario], {}, fixtureDeadline);
      runs.push({ scenario, run });
      // Starting another recorder synchronously can delay this one's spawn callback past the first nested call.
      const stop = Date.now() + fixtureDeadline;
      while (!journalFor(root, run.id)?.events.some(row => row.event === 'spawned')) {
        if (Date.now() >= stop) assert.fail(scenario + ': worker launch was not recorded');
        await new Promise(resolve => setTimeout(resolve, 20));
      }
    }
    await Promise.all(runs.map(({ scenario, run }) => verifyCutoff(scenario, run)));
  }
  const gap = probe(t, env, root, 'coder', ['timeline-probe', 'gap'], {}, fixtureDeadline);
  const value = await gap.result;
  const { snapshot } = journalFor(root, gap.id).events.find(row => row.event === 'deadline-snapshot');
  assert.equal(snapshot.completed.length, 1);
  assert.equal(snapshot.outstanding.length, 0);
  assert.equal(snapshot.complete, false);
  assert.match(value.diagnostic, /completed: unknown .*outstanding: unknown/);
});

test('fast launch failures have a run ID and no successful launch or deadline', async t => {
  const { root, env } = fixture(t);
  gitTimelineProject(root);
  const { id, result } = probe(t, { ...env, PATH: join(root, 'missing-executable-marker') }, root, 'coder',
    ['PRIVATE_ARG_MARKER'], {}, 100);
  const value = await result;
  assert.equal(value.reason, 'launch-failure');
  assert.ok(value.diagnostic.includes('Worker launch failed; run ' + id));
  for (const marker of [root, 'missing-executable-marker', 'PRIVATE_ARG_MARKER', 'PROMPT_MARKER']) {
    assert.ok(!value.diagnostic.includes(marker));
    assert.ok(!journalFor(root, id).text.includes(marker));
  }
  assert.deepEqual(journalFor(root, id).events.map(event => event.event).filter(event => ['spawned', 'deadline', 'exit'].includes(event)), []);
});

test('a timeout without an ignored store retains observations from its own process', async t => {
  const { root, env } = fixture(t);
  gitTimelineProject(root, false);
  modifyStub(root, "if (args[0] === '--version')", `if (args[0] === 'run-without-store') {
  setInterval(() => {}, 1000);
} else if (args[0] === '--version')`);
  const { result } = probe(t, env, root, 'coder', ['run-without-store'], {}, 250);
  assert.match((await result).diagnostic, /last observed work spawned .* before expiry/);
  assert.equal(existsSync(timelineDirectory(root)), false);
});

test('equal cutoff times preserve known calls without inventing their cutoff state', async t => {
  const { root } = fixture(t);
  gitTimelineProject(root);
  const parentId = randomUUID();
  const timeline = startConsultTimeline({ root, id: parentId, role: 'coder' });
  const registration = registerTimelineInstance(root, timeline.parent);
  assert.ok(registration);
  const cutoff = process.hrtime.bigint() + 10_000_000_000n;
  const tick = Number(cutoff / 1000000n);
  const childIds = [randomUUID(), randomUUID(), randomUUID()];
  for (const [i, childId] of childIds.entries()) {
    const child = startConsultTimeline({ root, id: childId, role: 'architect', parent: timeline.parent, registration });
    child.record('answer', { response: 'observed' });
    child.finish('success', { code: 0, response: 'observed' });
    const { dir, events } = journalFor(root, childId);
    const file = join(dir, childId + '.jsonl');
    const boundaryEvent = i === 0 ? 'nested-start' : 'nested-finish';
    for (const event of events) {
      if (i < 2 && event.event === boundaryEvent) {
        event.tick = tick;
        event.orderNs = String(cutoff);
      }
      if (i === 2 && ['answer', 'nested-finish'].includes(event.event)) {
        event.orderNs = String(cutoff - (event.event === 'answer' ? 2n : 1n));
        event.tick = Number(BigInt(event.orderNs) / 1000000n);
      }
    }
    writeFileSync(file, events.map(row => JSON.stringify(row)).join('\n') + '\n');
  }
  registration.seal();
  const expiry = { tick, orderNs: String(cutoff), deadlineMs: 1, response: 'absent' };
  timeline.record('deadline', { ...expiry, reason: 'deadline' });
  timeline.finish('deadline', { response: 'absent' }, expiry, { mcp: false, shell: false, instances: [] });
  const { snapshot } = journalFor(root, parentId).events.find(row => row.event === 'deadline-snapshot');
  assert.equal(snapshot.complete, false);
  assert.deepEqual(snapshot.unplaced.map(call => call.id).sort(), childIds.slice(0, 2).sort());
  assert.deepEqual(snapshot.completed.map(call => call.id), [childIds[2]]);
  assert.deepEqual(snapshot.outstanding, []);
  assert.equal(snapshot.last.id, childIds[2]);
  assert.equal(snapshot.last.event, 'nested-finish');

  const cases = [
    { label: 'empty census', complete: true },
    { label: 'strictly late open call', offset: 1n, complete: true },
    { label: 'strictly late open call with a sequence gap', offset: 1n, gap: true, complete: false },
    { label: 'open call tied with cutoff', offset: 0n, complete: false, unplaced: 1 },
    { label: 'open call before cutoff', offset: -1n, complete: false, outstanding: 1 },
  ];
  for (const scenario of cases) {
    await t.test(scenario.label, t => {
      const { root } = fixture(t);
      gitTimelineProject(root);
      const parent = startConsultTimeline({ root, id: randomUUID(), role: 'coder' });
      const instance = registerTimelineInstance(root, parent.parent);
      assert.ok(instance);
      instance.seal();
      const cutoff = process.hrtime.bigint();
      if (scenario.offset !== undefined) {
        const childId = randomUUID();
        startConsultTimeline({ root, id: childId, role: 'wiki', parent: { kind: 'consult', id: parent.id, unrecorded: true } });
        assert.equal(journalOwners(root).find(owner => owner.id === childId).instance, null);
        const { dir, events } = journalFor(root, childId);
        assert.deepEqual(events.map(event => event.event), ['accepted', 'nested-start']);
        const start = cutoff + scenario.offset;
        for (const event of events) {
          event.tick = Number(start / 1000000n);
          event.orderNs = String(start);
        }
        if (scenario.gap) events[1].seq++;
        writeFileSync(join(dir, childId + '.jsonl'), events.map(row => JSON.stringify(row)).join('\n') + '\n');
      }
      const expiry = { tick: Number(cutoff / 1000000n), orderNs: String(cutoff), deadlineMs: 1, response: 'absent' };
      parent.record('deadline', { ...expiry, reason: 'deadline' });
      parent.finish('deadline', { response: 'absent' }, expiry, { mcp: true, shell: true, instances: [process.pid] });
      const { snapshot } = journalFor(root, parent.id).events.find(row => row.event === 'deadline-snapshot');
      assert.equal(snapshot.complete, scenario.complete);
      assert.deepEqual(snapshot.completed, []);
      assert.equal(snapshot.outstanding.length, scenario.outstanding ?? 0);
      assert.equal(snapshot.unplaced.length, scenario.unplaced ?? 0);
    });
  }
});

test('a consult stops appending and pruning if its journal or store becomes Git-visible', { timeout: 8000 }, async t => {
  for (const change of ['unignored', 'tracked', 'tracked-sibling']) {
    const { root, env } = fixture(t);
    gitTimelineProject(root);
    modifyStub(root, "if (args[0] === '--version')", `if (args[0] === 'git-visibility') {
  fs.writeFileSync('worker-ready', '');
  const timer = setInterval(() => {
    if (!fs.existsSync('release-worker')) return;
    clearInterval(timer);
    console.log('CHILD_RESPONSE_MARKER');
  }, 10);
} else if (args[0] === '--version')`);
    const older = probe(t, env, root, 'coder', ['exec']);
    assert.equal((await older.result).code, 0);
    const olderDir = journalFor(root, older.id).dir;
    const { id, result } = probe(t, env, root, 'coder', ['git-visibility']);
    const stop = Date.now() + 2500;
    while (!existsSync(join(root, 'worker-ready')) || !journalFor(root, id)?.events.some(row => row.event === 'spawned')) {
      if (Date.now() >= stop) assert.fail('Worker visibility fixture did not start');
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    const { dir, text: before } = journalFor(root, id);
    ageJournal(olderDir);
    if (change === 'unignored') writeFileSync(join(root, '.gitignore'), '');
    else {
      const file = change === 'tracked' ? join(dir, id + '.jsonl') : join(timelineDirectory(root), 'tracked-sibling');
      if (change === 'tracked-sibling') writeFileSync(file, 'Preserve this tracked file');
      const tracked = spawnSync('git', ['add', '-f', '--', file], { cwd: root, encoding: 'utf8' });
      assert.equal(tracked.status, 0, tracked.stderr);
    }
    writeFileSync(join(root, 'release-worker'), '');
    const value = await result;
    assert.equal(value.code, 0);
    assert.match(value.output, /CHILD_RESPONSE_MARKER/);
    assert.match(value.diagnostic, /timeline coverage incomplete/);
    assert.equal(journalFor(root, id).text, before);
    assert.equal(existsSync(join(dir, 'settled.json')), false);
    assert.ok(journalFor(root, older.id));
    assert.ok(existsSync(join(olderDir, 'gate')));
    if (change === 'tracked-sibling') {
      assert.equal(readFileSync(join(timelineDirectory(root), 'tracked-sibling'), 'utf8'), 'Preserve this tracked file');
    }
  }
});

test('a Git ignore lapse at worker launch leaves a partial journal that can be reclaimed after recovery', { timeout: 12000 }, t => {
  const { root, env } = fixture(t);
  gitTimelineProject(root);
  writeFileSync(join(root, 'fixture.md'), 'test fixture');
  writeFileSync(join(root, 'bin/git'), `#!/usr/bin/env node
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const args = process.argv.slice(2);
// Pin the lapse to the identity write so it cannot race the worker's startup.
const lapse = args[0] === 'check-ignore' && args.at(-1).endsWith('/worker.json') && !fs.existsSync('ignore-lapsed');
if (lapse) fs.writeFileSync('.gitignore', '');
const check = spawnSync('git', args, {stdio:'inherit', env:{...process.env, PATH:${JSON.stringify(process.env.PATH)}}});
if (lapse) fs.writeFileSync('ignore-lapsed', '');
process.exit(check.status ?? 1);
`, { mode: 0o755 });
  modifyStub(root, "  console.log('Grounded findings for fixture');", `
  if (process.env.FIXTURE_IGNORE_LAPSE === 'yes') {
    const timer = setInterval(() => {
      if (!fs.existsSync('ignore-lapsed')) return;
      clearInterval(timer);
      fs.writeFileSync('.gitignore', '.fkit/\\n');
      console.log('CHILD_RESPONSE_MARKER');
      process.exitCode = 7;
    }, 10);
  } else console.log('Grounded findings for fixture');`);
  const call = flag => spawnSync(join(KIT, 'bin/fkit'), ['consult', 'coder', '--prompt-file', 'fixture.md'], {
    cwd: root, env: { ...env, FKIT_CODEX_CHAIN: '[]', FIXTURE_IGNORE_LAPSE: flag }, encoding: 'utf8', timeout: 8000,
  });
  const result = call('yes');
  assert.equal(result.status, 7, result.stderr);
  assert.match(result.stdout, /CHILD_RESPONSE_MARKER/);
  assert.match(result.stderr, /timeline coverage incomplete/);
  const [claim] = journalOwners(root);
  const { dir, events } = journalFor(root, claim.id);
  const launch = events.find(row => row.event === 'spawned');
  assert.ok(launch);
  assert.equal(events.some(row => row.event === 'settled'), false);
  assert.equal(JSON.parse(readFileSync(join(dir, 'worker.json'), 'utf8')).pid, launch.pid);
  assert.deepEqual(JSON.parse(readFileSync(join(dir, 'settled.json'), 'utf8')), { reason: 'exit-failure' });

  ageJournal(dir);
  assert.equal(call('no').status, 0);
  assert.equal(existsSync(dir), false);
  const [replacement] = journalOwners(root);
  assert.equal(replacement.slot, claim.slot);
  assert.notEqual(replacement.id, claim.id);
});

test('public Codex consult preserves output and exit status and verifies journal storage', t => {
  const { root, env } = fixture(t);
  gitTimelineProject(root, false);
  const prompt = join(root, 'fixture-prompt.md');
  writeFileSync(prompt, 'PUBLIC_PROMPT_MARKER');
  modifyStub(root, "  console.log('Grounded findings for fixture');", `
  if (process.env.FIXTURE_PUBLIC === 'large') process.stdout.write(Buffer.alloc(8100000, 65));
  else if (process.env.FIXTURE_PUBLIC === 'interrupt') process.kill(process.pid, 'SIGINT');
  else {
    console.log('PUBLIC_RESPONSE_MARKER');
    console.error('PUBLIC_STDERR_MARKER');
    process.exitCode = 7;
  }`);
  function consult(scenario) {
    return spawnSync(join(KIT, 'bin/fkit'), ['consult', 'coder', '--prompt-file', 'fixture-prompt.md'], {
      cwd: root, env: { ...env, FKIT_CODEX_CHAIN: '[]', FIXTURE_PUBLIC: scenario }, encoding: 'utf8', maxBuffer: 12000000,
    });
  }
  const unignored = consult('failure');
  assert.equal(unignored.status, 7, unignored.stderr);
  assert.match(unignored.stdout, /PUBLIC_RESPONSE_MARKER/);
  assert.match(unignored.stderr, /timeline coverage incomplete/);
  assert.equal(existsSync(timelineDirectory(root)), false);

  writeFileSync(join(root, '.gitignore'), '.fkit/\n');
  const ignored = consult('failure');
  assert.equal(ignored.status, 7, ignored.stderr);
  const diagnostic = ignored.stderr.split('\n').find(line => line.startsWith('Diagnostic:'));
  assert.match(diagnostic, /Worker exited unsuccessfully; run [0-9a-f-]+; exit code 7; final response: observed/);
  const id = diagnostic.match(/run ([0-9a-f-]+)/)[1];
  for (const marker of [root, 'PUBLIC_PROMPT_MARKER', 'PUBLIC_STDERR_MARKER', 'PUBLIC_RESPONSE_MARKER', 'fixture-prompt.md']) {
    assert.ok(!journalFor(root, id).text.includes(marker), marker);
    assert.ok(!diagnostic.includes(marker), marker);
  }
  const output = consult('large');
  assert.equal(output.status, 0, output.stderr);
  assert.equal(output.stdout.length, 8100000);
  const interrupted = consult('interrupt');
  assert.equal(interrupted.status, 130, interrupted.stderr);
  assert.match(interrupted.stderr, /signal SIGINT/);
  const missing = spawnSync(join(KIT, 'bin/fkit'), ['consult', 'coder', '--prompt-file', 'MISSING_PROMPT_PATH_MARKER'], {
    cwd: root, env: { ...env, FKIT_CODEX_CHAIN: '[]' }, encoding: 'utf8',
  });
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /Diagnostic: Consult preparation failed; run [0-9a-f-]+;/);
  assert.ok(!missing.stderr.includes('MISSING_PROMPT_PATH_MARKER'));

  const tracked = join(timelineDirectory(root), 'tracked-fixture');
  writeFileSync(tracked, 'TRACKED_MARKER');
  const stage = spawnSync('git', ['add', '-f', '--', '.fkit/consult-timeline/tracked-fixture'], { cwd: root, encoding: 'utf8' });
  assert.equal(stage.status, 0, stage.stderr);
  const before = readdirSync(timelineDirectory(root)).sort();
  const refused = consult('failure');
  assert.equal(refused.status, 7);
  assert.match(refused.stderr, /timeline coverage incomplete/);
  assert.deepEqual(readdirSync(timelineDirectory(root)).sort(), before);
  assert.equal(readFileSync(tracked, 'utf8'), 'TRACKED_MARKER');
});

test('public Codex consult survives a downstream pipe closing early', { timeout: 10000 }, async t => {
  const { root, env } = fixture(t);
  gitTimelineProject(root);
  writeFileSync(join(root, 'prompt.md'), 'FIXTURE_PROMPT');
  modifyStub(root, "  console.log('Grounded findings for fixture');", `
  const timer = setInterval(() => { if (!process.stdout.write(Buffer.alloc(65536, 65))) {
    clearInterval(timer);
    process.stdout.once('drain', () => process.stdout.write(Buffer.alloc(65536, 65)));
  } }, 5);`);
  const publicCli = spawn(join(KIT, 'bin/fkit'), ['consult', 'coder', '--prompt-file', 'prompt.md'], {
    cwd: root, env: { ...env, FKIT_CODEX_CHAIN: '[]' },
  });
  t.after(() => publicCli.kill());
  const done = once(publicCli, 'close');
  let stderr = '';
  publicCli.stderr.on('data', data => { stderr += data; });
  publicCli.stdout.once('data', () => publicCli.stdout.destroy());
  await done;
  assert.doesNotMatch(stderr, /Unhandled|EPIPE|Error: write/);
  const [owner] = journalOwners(root);
  assert.equal(journalFor(root, owner.id).events.at(-1).event, 'settled');
});

test('public consults link real nested calls with a recorded or explicitly unrecorded parent', t => {
  for (const recorded of [true, false]) {
    const { root, env } = fixture(t);
    gitTimelineProject(root, recorded);
    writeFileSync(join(root, 'fixture-prompt.md'), 'PUBLIC_PARENT_NESTED_MARKER');
    modifyStub(root, '  fs.readFileSync(0);', `  const prompt = fs.readFileSync(0, 'utf8');
  if (prompt === 'PUBLIC_PARENT_NESTED_MARKER') {
    const { spawn } = require('node:child_process');
    const { createInterface } = require('node:readline');
    if (process.env.FIXTURE_RECOVER === 'yes') fs.writeFileSync('.gitignore', '.fkit/\\n');
    const configKey = 'mcp_servers.fkit_roles.args=';
    const config = JSON.parse(args.find(arg => arg.startsWith(configKey)).slice(configKey.length));
    const child = spawn(process.execPath, config, { stdio:['pipe','pipe','inherit'] });
    createInterface({input:child.stdout}).once('line', line => {
      child.stdin.end();
      process.exitCode = JSON.parse(line).result.isError ? 9 : 6;
    });
    child.stdin.write(JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'fkit_consult',
      arguments:{role:'architect',prompt:'PUBLIC_CHILD_PROMPT_MARKER'}}}) + '\\n');
    return;
  }`);
    const result = spawnSync(join(KIT, 'bin/fkit'), ['consult', 'coder', '--prompt-file', 'fixture-prompt.md'], {
      cwd: root,
      env: { ...env, FKIT_CODEX_CHAIN: '[]', FIXTURE_RECOVER: recorded ? 'no' : 'yes' },
      encoding: 'utf8',
    });
    assert.equal(result.status, 6, result.stderr);
    const diagnostic = result.stderr.split('\n').find(line => line.startsWith('Diagnostic:'));
    const id = diagnostic.match(/run ([0-9a-f-]+)/)[1];
    assert.equal(Boolean(journalFor(root, id)), recorded);
    const [child] = journalOwners(root).filter(entry => entry.role === 'architect');
    assert.equal(child.parent.id, id);
    assert.equal(child.parent.kind, 'consult');
    assert.ok(journalFor(root, child.id).events.some(event => event.event === 'nested-finish'));
    assert.ok(!diagnostic.includes(root));
  }
});

test('an ordinary Codex launch tells shell consults that their parent is a session', t => {
  const { root, env } = fixture(t);
  gitTimelineProject(root);
  writeFileSync(join(root, 'shell.md'), 'SHELL_PROMPT_MARKER');
  modifyStub(root, '  fs.readFileSync(0);', `  const prompt = fs.readFileSync(0, 'utf8');
  if (prompt === 'ORDINARY_SESSION_MARKER') {
    const child = require('node:child_process').spawnSync(${JSON.stringify(join(KIT, 'bin/fkit'))},
      ['consult', 'architect', '--prompt-file', 'shell.md'], {stdio:'inherit'});
    process.exitCode = child.status ?? 1;
    return;
  }`);
  const result = spawnSync(join(KIT, 'bin/fkit'), ['coder', '--exec', 'ORDINARY_SESSION_MARKER'], {
    cwd: root, env: { ...env, FKIT_CODEX_CHAIN: '[]' }, encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  const [child] = journalOwners(root);
  assert.equal(child.parent.kind, 'session');
  assert.ok(!journalFor(root, child.parent.id));
});

test('termination settles in either event order despite a descendant retaining the pipes', { timeout: 12000 }, async t => {
  const { root, env } = fixture(t);
  gitTimelineProject(root);
  modifyStub(root, "if (args[0] === '--version')", `if (args[0] === 'pipe-probe') {
  const fs = require('node:fs');
  const { spawn } = require('node:child_process');
  const descendant = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 9000)'], { stdio: ['ignore', 1, 2] });
  descendant.unref();
  fs.writeFileSync('ready-' + args[1], String(descendant.pid));
  if (args[1] === 'before') setInterval(() => {}, 1000);
} else if (args[0] === '--version')`);
  async function cancel(scenario) {
    const job = {};
    const { id, result } = probe(t, env, root, 'coder', ['pipe-probe', scenario], job);
    const ready = join(root, 'ready-' + scenario);
    const until = Date.now() + 2500;
    while (!existsSync(ready) || scenario === 'after' && !journalFor(root, id)?.events.some(x => x.event === 'exit')) {
      if (Date.now() >= until) assert.fail('Worker did not reach the cancellation barrier: ' + scenario);
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    const descendant = Number(readFileSync(ready, 'utf8'));
    try {
      job.terminate('cancelled');
      const value = await result;
      assert.equal(value.reason, 'cancelled');
      assert.match(value.diagnostic, /Consult cancelled/);
      const { events } = journalFor(root, id);
      assert.equal(events.find(x => x.event === 'signal').delivered, scenario === 'before');
      assert.equal(events.find(x => x.event === 'stdout-closed').forced, true);
      assert.equal(events.at(-1).response, 'unknown');
      assert.equal(events.at(-1).reason, 'cancelled');
      if (scenario === 'before') assert.equal(events.find(x => x.event === 'exit').signal, 'SIGTERM');
      else assert.equal(events.find(x => x.event === 'exit').code, 0);
    } finally {
      try { process.kill(descendant, 'SIGTERM'); } catch {}
    }
  }
  await Promise.all(['before', 'after'].map(cancel));
});

test('journal retention is bounded and leaves symlink targets alone', t => {
  const { root } = fixture(t);
  gitTimelineProject(root);
  const sibling = join(root, 'unrelated');
  mkdirSync(sibling);
  writeFileSync(join(sibling, 'marker'), 'KEEP');
  mkdirSync(join(root, '.fkit'));
  const store = timelineDirectory(root);
  symlinkSync(sibling, store, 'dir');
  const blocked = startConsultTimeline({ root, id: randomUUID(), role: 'coder' });
  assert.equal(blocked.finish('launch-failure').degraded, true);
  assert.equal(readFileSync(join(sibling, 'marker'), 'utf8'), 'KEEP');
  unlinkSync(store);
  mkdirSync(store);
  symlinkSync(sibling, join(store, '0'), 'dir');
  const create = () => {
    const id = randomUUID();
    return { id, trace: startConsultTimeline({ root, id, role: 'coder' }) };
  };
  const live = create();
  const registration = registerTimelineInstance(root, live.trace.parent);
  assert.ok(registration);
  const child = { id: randomUUID() };
  child.trace = startConsultTimeline({ root, id: child.id, role: 'architect', parent: live.trace.parent, registration });
  child.trace.finish('success', { response: 'observed' });
  registration.seal();
  const expired = create();
  expired.trace.finish('launch-failure');
  const foreign = create();
  foreign.trace.finish('exit-failure');
  const unrelatedInClaim = join(journalFor(root, foreign.id).dir, 'unrelated.txt');
  writeFileSync(unrelatedInClaim, 'KEEP IN PLACE');
  for (const id of [live.id, child.id, expired.id, foreign.id]) {
    const path = join(journalFor(root, id).dir, 'owner.json');
    const meta = JSON.parse(readFileSync(path, 'utf8'));
    meta.created = Date.now() - 8 * 24 * 60 * 60 * 1000;
    writeFileSync(path, JSON.stringify(meta));
  }
  const trigger = create();
  assert.ok(journalFor(root, live.id));
  assert.ok(journalFor(root, child.id));
  assert.equal(journalFor(root, expired.id), null);
  assert.equal(readFileSync(unrelatedInClaim, 'utf8'), 'KEEP IN PLACE');
  assert.equal(readFileSync(join(sibling, 'marker'), 'utf8'), 'KEEP');
  for (let index = 1; index < 256; index++) {
    const slot = join(store, String(index));
    if (!existsSync(slot)) mkdirSync(slot);
  }
  const saturated = create();
  assert.equal(saturated.trace.finish('exit-failure').degraded, true);
  assert.equal(journalFor(root, saturated.id), null);
  assert.equal(readdirSync(store).length, 256);
  for (const item of [live, trigger]) item.trace.finish('success', { response: 'observed' });
});

test('retention enforces the settled cap, and the recorder skips a Git-visible slot', t => {
  const { root, env } = fixture(t);
  gitTimelineProject(root, false);
  writeFileSync(join(root, '.gitignore'), '.fkit/consult-timeline/*\n!.fkit/consult-timeline/0/\n');
  writeFileSync(join(root, 'fixture.md'), 'test fixture');
  const consult = () => spawnSync(join(KIT, 'bin/fkit'), ['consult', 'coder', '--prompt-file', 'fixture.md'], {
    cwd: root, env: { ...env, FKIT_CODEX_CHAIN: '[]', FIXTURE_GIT_PATH: process.env.PATH }, encoding: 'utf8',
  });
  assert.equal(consult().status, 0);
  const store = timelineDirectory(root);
  assert.equal(existsSync(join(store, '0')), false);
  const [sample] = journalOwners(root);
  const age = Date.now() - 60000;
  const idFor = new Map([2, 4, 5, 6].map(slot => [slot, randomUUID()]));
  for (let slot = 2; slot <= 200; slot++) {
    const id = idFor.get(slot) ?? randomUUID();
    const record = join(store, String(slot), id);
    const parentSlot = slot === 2 ? 4 : slot === 6 ? 5 : null;
    const parent = parentSlot ? { kind: 'consult', id: idFor.get(parentSlot), slot: parentSlot } : null;
    mkdirSync(record, {recursive:true});
    if (slot === 5) mkdirSync(join(record, 'gate'));
    writeFileSync(join(record, 'owner.json'), JSON.stringify({ ...sample, id, slot, parent, created: age + slot }));
    writeFileSync(join(record, 'settled.json'), '{"reason":"success"}');
  }
  const probeLog = join(root, 'git-path-probes');
  writeFileSync(join(root, 'bin/git'), `#!/bin/sh
PATH="$FIXTURE_GIT_PATH"
export PATH
if [ "$1" = check-ignore ] && [ "$2" = --stdin ]; then
  tee -a git-path-probes | git "$@"
else
  exec git "$@"
fi
`, { mode: 0o755 });
  assert.equal(journalOwners(root).length, 200);
  const result = consult();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(journalOwners(root).length, 200);
  assert.equal(existsSync(join(store, '2')), false);
  assert.equal(existsSync(join(store, '5', idFor.get(5), 'gate')), false);
  const checked = readFileSync(probeLog, 'utf8').split('\0');
  const probesFor = slot => checked.filter(path => path === `.fkit/consult-timeline/${slot}/${idFor.get(slot)}/owner.json`).length;
  assert.equal(probesFor(2), 1, 'pruned child must be checked');
  assert.equal(probesFor(4), 0, 'closed gate needs no Git probe');
  assert.equal(probesFor(5), 1, 'open gate needs a Git probe before closure');
});

test('repeated worker argument rejection after spawn leaves reclaimable empty gates', t => {
  const { root, env } = fixture(t);
  gitTimelineProject(root);
  writeFileSync(join(root, 'fixture.md'), 'test fixture');
  modifyStub(root, "  console.log('Grounded findings for fixture');", `
  if (process.env.FIXTURE_REJECT_ARG === 'yes') {
    console.error('unexpected argument PRIVATE_ARG_MARKER');
    process.exitCode = 2;
  } else console.log('Grounded findings for fixture');`);
  const call = flag => spawnSync(join(KIT, 'bin/fkit'), ['consult', 'coder', '--prompt-file', 'fixture.md'], {
    cwd: root, env: { ...env, FKIT_CODEX_CHAIN: '[]', FIXTURE_REJECT_ARG: flag }, encoding: 'utf8',
  });
  const rejected = [];
  const rejectedSlots = [];
  for (let i = 0; i < 3; i++) {
    const result = call('yes');
    assert.equal(result.status, 2);
    const id = result.stderr.match(/^Diagnostic: .*run ([0-9a-f-]+)/m)?.[1];
    assert.ok(id, result.stderr);
    rejected.push(id);
    const { dir, events } = journalFor(root, id);
    rejectedSlots.push(dirname(dir));
    assert.ok(events.some(row => row.event === 'spawned'));
    assert.equal(events.find(row => row.event === 'exit').code, 2);
    assert.deepEqual(readdirSync(join(dir, 'instances')), []);
  }
  for (const id of rejected) ageJournal(journalFor(root, id).dir);
  assert.equal(call('no').status, 0);
  assert.ok(rejected.every(id => journalFor(root, id) === null));
  const owners = journalOwners(root);
  assert.equal(owners.length, 1);
  const [reused, ...released] = rejectedSlots;
  assert.deepEqual(readdirSync(reused), [owners[0].id]);
  assert.ok(released.every(slot => !existsSync(slot)));
});

test('reclaim protects live processes and children after the recorder dies', { timeout: 15000 }, async t => {
  if (process.platform === 'darwin' && spawnSync('/usr/sbin/sysctl', ['-n', 'kern.bootsessionuuid']).status !== 0) {
    t.skip('Boot-session identity is unavailable in the sandbox');
    return;
  }
  const { root, env, cli } = fixture(t);
  gitTimelineProject(root);
  cli('setup');
  writeFileSync(join(root, 'prune-prompt.md'), 'PRUNE_PROMPT_MARKER');
  modifyStub(root, "if (args[0] === '--version')", `if (args[0] === 'hold-worker') {
  setInterval(() => {}, 1000);
} else if (args[0] === '--version')`);
  const script = `
import { createHash, randomUUID } from 'node:crypto';
import { runCodexConsult } from ${JSON.stringify(join(KIT, 'codex/consult-runner.mjs'))};
import { startConsultTimeline } from ${JSON.stringify(join(KIT, 'codex/consult-timeline.mjs'))};
const root = process.cwd();
const timeline = startConsultTimeline({ root, id: randomUUID(), role: 'coder' });
console.log(JSON.stringify(timeline.parent));
await runCodexConsult({ root, argv: ['hold-worker'], prompt: 'PARENT_PROMPT', env: process.env, timeline });
`;
  const recorder = spawn(process.execPath, ['--input-type=module', '-e', script], { cwd: root, env });
  t.after(() => recorder.kill('SIGKILL'));
  const info = createInterface({ input: recorder.stdout })[Symbol.asyncIterator]();
  const parent = JSON.parse((await info.next()).value);
  async function waitFor(check, description) {
    const stop = Date.now() + 3000;
    while (!check()) {
      if (Date.now() >= stop) assert.fail(description);
      await new Promise(resolve => setTimeout(resolve, 20));
    }
  }
  const worker = () => journalFor(root, parent.id)?.events.find(row => row.event === 'spawned')?.pid;
  await waitFor(worker, 'Recorded worker launch missing');
  const workerPid = worker();
  t.after(() => { try { process.kill(workerPid, 'SIGKILL'); } catch {} });

  function dispatcher() {
    const child = spawn(process.execPath, [join(KIT, 'codex/server.mjs'), root, 'coder', '["coder"]',
      'headless', parent.id, '{"runtime":"codex"}', JSON.stringify(parent)], { cwd: root, env });
    t.after(() => child.kill('SIGKILL'));
    const messages = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
    return { child, async request(method, params) {
      child.stdin.write(JSON.stringify({ jsonrpc:'2.0', id:1, method, params }) + '\n');
      return JSON.parse((await messages.next()).value).result;
    } };
  }
  const first = dispatcher();
  const second = dispatcher();
  assert.equal((await first.request('tools/call', { name: 'fkit_consult', arguments: { role:'architect', prompt:'CHILD_PROMPT_MARKER' } })).isError, false);
  await second.request('ping');
  const [nested] = journalOwners(root).filter(entry => entry.parent?.id === parent.id);
  const dir = journalFor(root, parent.id).dir;
  assert.equal(readdirSync(join(dir, 'gate')).length, 2);
  for (const id of [parent.id, nested.id]) {
    const file = join(journalFor(root, id).dir, 'owner.json');
    const meta = JSON.parse(readFileSync(file, 'utf8'));
    writeFileSync(file, JSON.stringify({ ...meta, created: Date.now() - 8 * 24 * 60 * 60 * 1000 }));
  }
  function prune() {
    const result = spawnSync(join(KIT, 'bin/fkit'), ['consult', 'wiki', '--prompt-file', 'prune-prompt.md'], {
      cwd: root, env: { ...env, FKIT_CODEX_CHAIN: '[]' }, encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
  }
  async function crash(child) {
    const exited = once(child, 'exit');
    child.kill('SIGKILL');
    await exited;
  }
  await crash(recorder);
  assert.equal(existsSync(join(dir, 'settled.json')), false);
  prune();
  assert.ok(journalFor(root, nested.id));
  process.kill(workerPid, 'SIGKILL');
  await waitFor(() => {
    try { process.kill(workerPid, 0); return false; } catch (error) { return error.code === 'ESRCH'; }
  }, 'Fixture worker did not exit');
  await crash(first.child);
  prune();
  assert.ok(journalFor(root, nested.id));
  assert.equal(existsSync(dir), true);
  await crash(second.child);
  prune();
  assert.equal(journalFor(root, nested.id), null);
  assert.equal(existsSync(dir), false);
});

test('a retired and reused parent slot suppresses linked writes without blocking the consult', async t => {
  const { root, env, cli } = fixture(t);
  gitTimelineProject(root);
  cli('setup');
  const priorId = randomUUID();
  const prior = startConsultTimeline({ root, id: priorId, role: 'coder' });
  prior.record('spawned', { pid: process.pid });
  prior.record('exit', { code: 2 });
  prior.finish('exit-failure', { code: 2, response: 'absent' });
  const recordDir = journalFor(root, priorId).dir;
  rmdirSync(join(recordDir, 'gate'));
  async function lateConsult() {
    const server = spawn(process.execPath, [join(KIT, 'codex/server.mjs'), root, 'coder', '["coder"]',
      'headless', priorId, '{"runtime":"codex"}', JSON.stringify(prior.parent)], { cwd: root, env });
    t.after(() => server.kill());
    const lines = createInterface({ input: server.stdout })[Symbol.asyncIterator]();
    const entries = readdirSync(timelineDirectory(root)).sort();
    server.stdin.write(JSON.stringify({jsonrpc:'2.0', id:1, method:'tools/call', params:{ name:'fkit_consult',
      arguments:{role:'architect', prompt:'RETIREMENT_PROMPT_MARKER'} }}) + '\n');
    const { result } = JSON.parse((await lines.next()).value);
    assert.equal(result.isError, false, result.content[0].text);
    assert.match(result.content[0].text, /Grounded findings for fixture/);
    assert.match(result.content[0].text, /timeline coverage incomplete/);
    assert.deepEqual(readdirSync(timelineDirectory(root)).sort(), entries);
    const stopped = once(server, 'exit');
    server.stdin.end();
    await stopped;
  }
  await lateConsult();
  assert.deepEqual(readdirSync(join(recordDir, 'instances')), []);
  const ownerPath = join(recordDir, 'owner.json');
  const owner = JSON.parse(readFileSync(ownerPath, 'utf8'));
  owner.created = Date.now() - 8 * 24 * 60 * 60 * 1000;
  writeFileSync(ownerPath, JSON.stringify(owner));
  const replacementId = randomUUID();
  const replacement = startConsultTimeline({ root, id: replacementId, role: 'coder' });
  assert.equal(replacement.parent.slot, prior.parent.slot);
  assert.equal(journalFor(root, priorId), null);
  await lateConsult();
  assert.equal(journalFor(root, priorId), null);
  assert.deepEqual(journalFor(root, replacementId).events.map(event => event.event), ['accepted']);
  replacement.finish('success', { response: 'observed' });
});

test('Codex output limit and shutdown preserve the reason and raw OS status', { timeout: 8000 }, async t => {
  const { root, env } = fixture(t);
  gitTimelineProject(root);
  modifyStub(root, "if (args[0] === '--version')", `if (args[0] === 'reason-probe') {
  if (args[1] === 'output-limit') process.stdout.write(Buffer.alloc(8100000, 88));
  if (args[1] === 'extra-signal') process.kill(process.pid, 'SIGVTALRM');
  if (args[1] === 'cancelled-truncation') {
    process.on('SIGTERM', () => process.stdout.write(Buffer.alloc(8100000, 88), () => process.exit(0)));
    fs.writeFileSync('ready-to-cancel', '');
  }
  setInterval(() => {}, 1000);
} else if (args[0] === '--version')`);
  const oversized = probe(t, env, root, 'coder', ['reason-probe', 'output-limit']);
  const job = {};
  const shutdown = probe(t, env, root, 'coder', ['reason-probe', 'shutdown'], job);
  while (!journalFor(root, shutdown.id).events.some(event => event.event === 'spawned')) {
    await new Promise(resolve => setTimeout(resolve, 20));
  }
  job.terminate('shutdown');
  job.terminate('cancelled');
  const cancellation = {};
  const cancelled = probe(t, env, root, 'coder', ['reason-probe', 'cancelled-truncation'], cancellation);
  while (!existsSync(join(root, 'ready-to-cancel'))) await new Promise(resolve => setTimeout(resolve, 20));
  cancellation.terminate('cancelled');
  for (const [expected, item] of [['output-limit', oversized], ['shutdown', shutdown]]) {
    const response = await item.result;
    const { events } = journalFor(root, item.id);
    assert.equal(response.reason, expected);
    assert.equal(events.at(-1).reason, expected);
    assert.equal(events.find(event => event.event === 'exit').signal, 'SIGTERM');
    assert.equal(events.find(event => event.event === 'exit').code, undefined);
    assert.equal(events.filter(event => event.event === 'signal').length, 1);
    assert.match(response.diagnostic, expected === 'shutdown' ? /Parent server shut down/ : /Consult output limit exceeded/);
  }
  const truncated = await cancelled.result;
  assert.equal(truncated.reason, 'cancelled');
  assert.equal(truncated.tooLarge, true);
  assert.equal(truncated.output.length, 8000000);
  if (osConstants.signals.SIGVTALRM) {
    const signalled = probe(t, env, root, 'coder', ['reason-probe', 'extra-signal']);
    assert.match((await signalled.result).diagnostic, /signal SIGVTALRM/);
    assert.equal(journalFor(root, signalled.id).events.find(event => event.event === 'exit').signal, 'SIGVTALRM');
  }
});

const languageSkill = '.agents/skills/fkit-language/SKILL.md';
const preference = '.fkit/owner-language.json';
const formChoice = { operation: 'ask', question: 'Choose a language', english: 'English (default)', russian: 'Russian', explanation: 'Explain more, then ask again' };
const ordinary = { question: 'Proceed?', options: ['Yes', formChoice.explanation], explanation: formChoice.explanation };
const ruChoice = { operation: 'ask', question: 'На каком языке общаться?', english: 'Английский (по умолчанию)', russian: 'Русский', explanation: 'Объяснить подробнее, затем спросить снова' };
const record = language => ({ schemaVersion: 1, language });
const savedLanguage = root => JSON.parse(readFileSync(join(root, preference), 'utf8'));
const serverFlags = args => JSON.parse(args.find(arg => arg.startsWith('mcp_servers.fkit_roles.args=')).slice('mcp_servers.fkit_roles.args='.length));
const calls = root => readFileSync(join(root, 'calls.jsonl'), 'utf8').trim().split('\n').map(line => JSON.parse(line));

function interactiveFixture(t) {
  const project = fixture(t);
  const { root, env } = project;
  // The launcher checks for a terminal before it can reach the offline CLI double.
  const tty = join(root, 'terminal.cjs');
  writeFileSync(tty, "Object.defineProperty(process.stdin, 'isTTY', { value: true });");
  modifyStub(root, "else if (args.includes('exec'))", `else if (args.includes('--')) {
    fs.appendFileSync('calls.jsonl', JSON.stringify(args) + '\\n');
    if (args.at(-1).includes('fresh fkit project')) {
      if (fs.existsSync(${JSON.stringify(languageSkill)})) process.exit(4);
      fs.writeFileSync('ai-agents/knowledge-base/PROJECT.md', '# Initialized project');
    }
  } else if (args.includes('exec'))`);
  project.open = (...args) => runCli(root, { ...env, NODE_OPTIONS: '--require=' + JSON.stringify(tty) },
    args, '', 10000);
  return project;
}

// Blocking through successive launches can let a sibling's timeout discard its unread output.
async function runCli(cwd, env, args, input, timeout) {
  const result = promisify(execFile)(join(KIT, 'bin/fkit'), args, { cwd, env, encoding: 'utf8', timeout });
  result.child.stdin.end(input);
  const { code = 0, stdout, stderr } = await result.catch(error => {
    if (error.killed || !Number.isInteger(error.code)) throw error;
    return error;
  });
  assert.equal(result.child.killed, false, 'Launcher timed out before output was collected');
  return { status: code, stdout, stderr };
}

async function ownerSession(t, { root, env }, {
  role = 'lead', mode = 'interactive', runtime = 'codex', chain = [role], forms = true, locale,
  args = [join(KIT, 'codex/server.mjs'), root, role, JSON.stringify(chain), mode, randomUUID(),
    JSON.stringify({ runtime }), 'null', ...(locale ? [locale] : [])],
} = {}) {
  const server = spawn(process.execPath, args, { cwd: root, env });
  t.after(() => server.kill());
  const lines = createInterface({ input: server.stdout })[Symbol.asyncIterator]();
  const next = async () => JSON.parse((await lines.next()).value);
  const send = (...messages) => server.stdin.write(messages.map(message => JSON.stringify({ jsonrpc: '2.0', ...message }).replaceAll('\u2028', '\\u2028')).join('\n') + '\n');
  let sequence = 0;
  function request(method, params) {
    const id = ++sequence;
    send({ id, method, params });
    return id;
  }
  async function result(id) {
    const response = await next();
    assert.equal(response.id, id, JSON.stringify(response));
    return response.result;
  }
  const start = (body, name = 'fkit_language') => request('tools/call', { name, arguments: body });
  async function finish(id, failure) {
    const response = await result(id);
    const text = response.content[0].text;
    if (failure) {
      assert.equal(response.isError, true, text);
      assert.match(text, failure);
      return;
    }
    assert.ok(!response.isError, text);
    return JSON.parse(text);
  }
  const language = (body, failure) => finish(start(body), failure);
  async function form() {
    const { method, id, params } = await next();
    assert.equal(method, 'elicitation/create', JSON.stringify(params));
    assert.equal(params.mode, 'form');
    return { id, message: params.message, ...params.requestedSchema.properties.answer };
  }
  const accept = (field, answer) => ({ id: field.id, result: { action: 'accept', content: { answer } } });
  const cancel = requestId => ({ method: 'notifications/cancelled', params: { requestId } });
  async function choose(choice, custom, body = formChoice) {
    const id = start(body);
    const first = await form();
    send(accept(first, custom === undefined ? choice : first.enum.at(-1)));
    if (custom !== undefined) send(accept(await form(), custom));
    return finish(id);
  }
  await result(request('initialize', { capabilities: forms ? { elicitation: { form: {} } } : { elicitation: { url: {} } } }));
  const tools = (await result(request('tools/list'))).tools.map(tool => tool.name);
  return { server, request, tools, start, send, next, form, finish, result, accept, cancel, choose, language, runId: args[5] };
}

test('owner confirmations recover only on a fresh call and isolate stale replies at both steps', { timeout: 10000 }, async t => {
  const project = fixture(t);
  const { start, form, send, finish, result, accept, cancel, next, language } = await ownerSession(t, project);
  const decision = { ...ordinary, options: ['Yes', 'No', ordinary.explanation] };
  const ask = () => start(decision, 'fkit_ask_owner');
  const ids = new Set();
  async function field(menu) {
    const item = await form();
    assert.equal(item.message, decision.question);
    assert.equal(ids.has(item.id), false);
    ids.add(item.id);
    assert.deepEqual(item.enum, menu ? [...decision.options, 'Write another answer'] : undefined);
    return item;
  }
  async function open(custom) {
    const id = ask();
    const menu = await field(true);
    if (!custom) return [id, menu];
    send(accept(menu, menu.enum.at(-1)));
    return [id, await field(false)];
  }
  for (const custom of [false, true]) {
    for (const failure of ['rpc', 'envelope', 'action', 'answer']) {
      const [id, step] = await open(custom);
      await finish(ask(), /still active/);
      await language(formChoice, /still active/);
      const reply = {
        rpc: { error: { code: -32603, message: 'private fixture' } },
        envelope: { jsonrpc: 'invalid', result: { action: 'accept', content: { answer: 'Yes' } } },
        action: { result: { action: 'private fixture' } },
        answer: accept(step, custom ? '   ' : 'private fixture'),
      }[failure];
      send({ id: step.id, ...reply });
      if (failure === 'envelope') assert.deepEqual(await next(), { jsonrpc: '2.0', ...cancel(step.id) });
      const response = await result(id);
      assert.equal(response.isError, true);
      const text = response.content[0].text;
      assert.match(text, /No answer or approval/);
      assert.match(text, /explicit request/);
      assert.doesNotMatch(text, /private fixture|Proceed\?|pending|receipt/);
    }
    const stale = [...ids].map(id => accept({ id }, 'Yes'));
    const [id, step] = await open(custom);
    const answer = custom ? '  Exact answer\n' : 'No';
    send(...stale, accept(step, answer));
    const actual = await finish(id);
    assert.equal(actual.answered, true);
    assert.equal(custom ? actual.comment : actual.answer, answer);
    if (custom) assert.equal(actual.kind, 'custom');
    await language({ operation: 'save', pending: step.id, language: 'ru' }, /No matching/);
    for (const action of ['cancel', 'decline']) {
      const [call, item] = await open(custom);
      send({ id: item.id, result: { action } });
      const stopped = await finish(call);
      assert.equal(stopped.action, action);
      assert.equal(stopped.answered, false);
      assert.doesNotMatch(stopped.instruction, /retry|reopen/i);
    }
    const [call, item] = await open(custom);
    send(cancel(call));
    assert.deepEqual(await next(), { jsonrpc: '2.0', ...cancel(item.id) });
    await finish(call, /canceled/);
  }
  const languageId = start(formChoice);
  const first = await form();
  await finish(ask(), /still active/);
  send(accept(first, first.enum.at(-1)));
  const second = await form();
  await finish(ask(), /still active/);
  send({ id: second.id, error: { code: -32603, message: 'fixture failure' } });
  const { pending } = await finish(languageId);
  assert.ok(pending);
  const [id, menu] = await open(false);
  await language(formChoice, /still active/);
  send(accept(menu, ordinary.explanation));
  const explanation = await finish(id);
  assert.equal(explanation.kind, 'explain');
  assert.equal(explanation.answered, false);
  const save = { operation: 'save', pending, language: 'ru' };
  assert.equal((await language(save)).language, 'ru');
  await language(save, /No matching/);
  const unsupported = await ownerSession(t, project, { forms: false });
  await unsupported.finish(unsupported.start(decision, 'fkit_ask_owner'), /does not advertise MCP form support/);
});

function languageContracts() {
  test('Codex setup preserves owner records, installs every registered procedure, and selects scoped roles', checkSetup);

  test('explicit Codex Coder on a fresh project skips the picker and questionnaire and opens only Coder', async t => {
    const { root, open } = interactiveFixture(t);
    const project = join(root, 'ai-agents/knowledge-base/PROJECT.md');
    const intake = join(root, '.fkit/intake.md');
    const interviews = join(root, 'interviews.log');
    assert.ok(!existsSync(project));
    assert.ok(!existsSync(intake));
    assert.ok(!existsSync(join(root, 'calls.jsonl')));
    writeFileSync(interviews, '');
    writeFileSync(join(root, 'bin/bash'), `#!/bin/sh
case "$1" in
  */.fkit/interview|.fkit/interview)
    echo interview >> "$(dirname "$0")/../interviews.log" || exit 1
    exit 0
    ;;
esac
exec /bin/bash "$@"
`, { mode: 0o755 });

    const result = await open('coder', '--runtime', 'codex');
    const output = result.stdout + result.stderr;
    assert.equal(result.status, 0, output);
    assert.doesNotMatch(output, /Choose a role|1\. lead/);
    assert.match(readFileSync(project, 'utf8'), /fkit:uninitialized/);
    assert.ok(lstatSync(join(root, '.fkit/interview')).mode & 0o111);
    assert.ok(!existsSync(intake));
    assert.equal(readFileSync(interviews, 'utf8'), '');

    const sessions = calls(root);
    assert.equal(sessions.length, 1);
    const [args] = sessions;
    const server = serverFlags(args);
    assert.equal(server[2], 'coder');
    assert.deepEqual(JSON.parse(server[3]), ['coder']);
    assert.equal(server[4], 'interactive');
    assert.match(args.find(arg => arg.startsWith('developer_instructions=')), /The fixed role is coder, running on codex\./);
  });

  test('Codex rejects retired team commands without opening a session', async t => {
    const { root, open } = interactiveFixture(t);
    const log = join(root, 'sessions.log');
    writeFileSync(workerExecutable(root), `#!/usr/bin/env node
const args = process.argv.slice(2);
if (args.length === 2 && args[0] === 'login' && args[1] === 'status') process.exit(0);
if (args.length === 1 && args[0] === '--version') console.log('codex-cli 0.175.0');
else require('node:fs').appendFileSync(${JSON.stringify(log)}, 'session');
`);

    const control = await open('coder');
    assert.equal(control.status, 0, control.stderr);
    assert.equal(readFileSync(log, 'utf8'), 'session');
    writeFileSync(join(root, 'ai-agents/knowledge-base/PROJECT.md'), '# Initialized');

    for (const argv of [['team'], ['team', 'room']]) {
      await t.test(`fkit ${argv.join(' ')}`, async () => {
        writeFileSync(log, '');
        const result = await open(...argv);
        assert.equal(readFileSync(log).length, 0);
        assert.equal(result.status, 1, result.stderr);
        assert.match(result.stderr, /^fkit-codex: Unknown role or command: team$/m);
      });
    }
  });

  test('local installation includes language storage and procedure and rejects incomplete packages', t => {
    const { root, env } = fixture(t);
    const share = join(realpathSync(root), 'share');
    const install = (source, target) => spawnSync('sh', [join(source, 'install.sh'), '--local'], {
      cwd: root, encoding: 'utf8', env: { ...env, FKIT_BIN: join(root, 'bin'), FKIT_SHARE: target },
    });
    const installed = install(KIT, share);
    assert.equal(installed.status, 0, installed.stderr);
    const observer = join(share, 'codex/board-session.mjs');
    assert.ok(existsSync(observer));
    unlinkSync(observer);
    const setup = spawnSync(join(root, 'bin/fkit'), ['setup'], { cwd: root, env, encoding: 'utf8' });
    assert.equal(setup.status, 0, setup.stderr);
    assert.match(readFileSync(join(root, languageSkill), 'utf8'), /<!-- fkit-codex-generated -->\s*$/);
    assert.ok(!existsSync(join(root, preference)));
    copyFileSync(join(KIT, 'install.sh'), join(share, 'install.sh'));
    for (const file of ['owner-language.mjs', 'skills/fkit-language/SKILL.md']) {
      unlinkSync(join(share, 'codex', file));
      const incomplete = install(share, join(root, 'second'));
      assert.notEqual(incomplete.status, 0);
      assert.match(incomplete.stderr, /runtime package is incomplete/);
      copyFileSync(join(KIT, 'codex', file), join(share, 'codex', file));
    }
  });

  test('invalid implicit launch values fail before setup or intake', async t => {
    const { root, open } = interactiveFixture(t);
    for (const args of [
      ['--root', ''], ['--prompt-file', ''], ['--root', '', '--root', '.'],
      ['--runtime', 'codex', '--runtime', 'invalid'],
      ['--root', '.', '--runtime', 'invalid', '--runtime', 'codex'],
    ]) {
      const result = await open(...args);
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /Missing value for --(?:root|prompt-file)|Runtime must be codex or claude/);
      assert.ok(!existsSync(join(root, 'ai-agents')));
      assert.ok(!existsSync(join(root, 'calls.jsonl')));
    }
    mkdirSync(join(root, 'ai-agents/knowledge-base'), { recursive: true });
    writeFileSync(join(root, 'ai-agents/knowledge-base/PROJECT.md'), '# Initialized');
    const valid = await open('--runtime', 'codex', '--runtime', 'codex');
    assert.equal(valid.status, 0, valid.stderr);
    assert.deepEqual(calls(root).map(args => serverFlags(args)[2]), ['lead']);
  });

  test('bare launch opens one interactive Lead with Claude configured', async t => {
    const { root, open, cliAsync } = interactiveFixture(t);
    writeFileSync(join(root, 'bin/claude'), `#!/usr/bin/env node
const args = process.argv.slice(2);
if (args[0] !== '--version') require('node:fs').appendFileSync('calls.jsonl', JSON.stringify(args) + '\\n');
`, { mode: 0o755 });
    mkdirSync(join(root, 'ai-agents/knowledge-base'), { recursive: true });
    writeFileSync(join(root, 'ai-agents/knowledge-base/PROJECT.md'), '# Initialized');
    await cliAsync('configure', '--runtime', 'claude', '--runtime-default');
    const bare = await open();
    assert.equal(bare.status, 0, bare.stderr);
    assert.doesNotMatch(bare.stdout + bare.stderr, /Choose a role|1\. lead/);
    const sessions = calls(root);
    assert.equal(sessions.length, 1);
    const [args] = sessions;
    assert.deepEqual(args.slice(0, 2), ['--agent', 'fkit-lead']);
    assert.ok(!args.includes('--print'));
    const config = JSON.parse(args[args.indexOf('--mcp-config') + 1]);
    assert.equal(config.mcpServers.fkit_roles.args[4], 'native-owner');
  });

  test('language skill follows interactive Lead after intake, bare and explicit launch', async t => {
    const { root, open, cli } = interactiveFixture(t);
    const skill = join(realpathSync(root), languageSkill);
    const pref = join(root, preference);
    cli('configure', '--model', 'primary');
    const settings = join(root, '.fkit/model-settings.json');
    const before = readFileSync(settings);
    writeFileSync(join(root, '.fkit/intake.md'), 'Fixture intake');
    const fresh = await open();
    assert.equal(fresh.status, 0, fresh.stderr + fresh.stdout);
    const initial = calls(root);
    assert.deepEqual(initial.map(args => serverFlags(args)[2]), ['producer', 'lead']);
    const [producer, lead] = initial;
    assert.match(producer.at(-1), /fresh fkit project.*language "en"/);
    assert.match(lead.at(-1), /Greet the owner.*language "en"/);
    assert.ok(existsSync(skill));
    assert.ok(!existsSync(pref));
    for (const [args, enabled] of [[producer, false], [lead, true]]) {
      assert.ok(args.some(arg => arg.includes(`{path=${JSON.stringify(skill)},enabled=${enabled}}`)));
      assert.equal(args.includes('mcp_servers.fkit_roles.tools.fkit_language.approval_mode="approve"'), enabled);
      assert.equal(serverFlags(args).at(-1), 'en');
    }
    unlinkSync(skill);
    writeFileSync(pref, JSON.stringify(record('ru')));
    const bare = await open();
    assert.equal(bare.status, 0, bare.stderr);
    assert.doesNotMatch(bare.stdout + bare.stderr, /Choose a role|1\. lead/);
    assert.ok(existsSync(skill));
    const added = calls(root).slice(initial.length);
    assert.equal(added.length, 1);
    const server = serverFlags(added[0]);
    assert.equal(server[2], 'lead');
    assert.equal(server[4], 'interactive');
    assert.equal(server[8], 'ru');
    assert.ok(added[0].some(arg => arg.includes(`{path=${JSON.stringify(skill)},enabled=true}`)));
    for (const role of ['lead', 'adversarial-reviewer']) {
      const result = await open(role);
      assert.equal(result.status, 0, result.stderr);
      const flags = calls(root).at(-1);
      assert.match(flags.at(-1), /Greet .*language "ru"/);
      assert.match(flags.find(arg => arg.startsWith('developer_instructions=')), /Owner language at launch: \\"ru\\"/);
      assert.equal(serverFlags(flags).at(-1), 'ru');
    }
    writeFileSync(skill, 'Owner copy');
    for (const args of [['setup'], ['lead']]) {
      const conflict = await open(...args);
      assert.notEqual(conflict.status, 0);
      assert.match(conflict.stderr, /unowned skill/);
    }
    cli('lead', '--exec', 'fixture');
    const headless = calls(root).at(-1);
    assert.ok(headless.some(arg => arg.includes(`{path=${JSON.stringify(skill)},enabled=false}`)));
    assert.ok(!headless.some(arg => arg.includes('tools.fkit_language.')));
    assert.equal((await open('coder')).status, 0);
    assert.equal(readFileSync(skill, 'utf8'), 'Owner copy');
    assert.deepEqual(readFileSync(settings), before);
    assert.deepEqual(savedLanguage(root), record('ru'));
  });

  test('only an interactive root Codex Lead can load the language procedure or call its tool', { timeout: 15000 }, async t => {
    const project = fixture(t);
    project.cli('setup');
    for (const settings of [{}, { mode: 'headless' }, { role: 'coder' }, { chain: ['producer', 'lead'] },
      { runtime: 'claude', mode: 'native-owner' }, { runtime: 'claude' }]) {
      const session = await ownerSession(t, project, settings);
      const allowed = !Object.keys(settings).length;
      assert.equal(session.tools.includes('fkit_language'), allowed);
      const skill = await session.result(session.start({ name: 'fkit-language' }, 'fkit_skill'));
      if (allowed) {
        assert.match(skill.content[0].text, /name: fkit-language/);
        assert.deepEqual(await session.language({ operation: 'read' }), { available: true, saved: false, active: 'en', language: 'en' });
        await session.language({ operation: 'replace' }, /Unknown language operation/);
        await session.language({ operation: 'read', language: 'ru' }, /Unexpected/);
      } else {
        assert.equal(skill.isError, true);
        assert.match(skill.content[0].text, /cannot load/);
        for (const operation of ['read', 'ask', 'save', 'explain', 'dismiss']) await session.language({ operation }, /interactive root Codex Lead/);
      }
    }
    assert.ok(!existsSync(join(project.root, preference)));
  });

  test('language receipts bind displayed choices, session locale and exact custom answers', { timeout: 15000 }, async t => {
    const project = interactiveFixture(t);
    const { root, open, cli } = project;
    cli('configure', '--model', 'primary');
    const settings = join(root, '.fkit/model-settings.json');
    const before = readFileSync(settings);
    const launch = await open('lead');
    assert.equal(launch.status, 0, launch.stderr);
    const args = serverFlags(calls(root)[0]);
    const lead = await ownerSession(t, project, { args });
    const other = await ownerSession(t, project);
    const { start, finish, form, send, accept, choose, language } = lead;
    async function ordinaryQuestion(session, body, title, custom) {
      const id = session.start(body, 'fkit_ask_owner');
      const field = await session.form();
      assert.equal(field.title, title);
      assert.deepEqual(field.enum, [...body.options, custom]);
      session.send(session.accept(field, body.explanation));
      const answer = await session.finish(id);
      assert.equal(answer.kind, 'explain');
      assert.equal(answer.answer, body.explanation);
      assert.equal(answer.answered, false);
    }
    await ordinaryQuestion(lead, ordinary, 'Your answer', 'Write another answer');
    await language({ operation: 'save', language: 'ru' }, /No matching/);
    await language({ operation: 'save', receipt: 'invented' }, /No matching/);
    await language({ ...formChoice, russian: formChoice.english }, /distinct/);
    await language({ ...formChoice, russian: 'Write another answer' }, /reserved/);
    await finish(start({ ...ordinary, options: [ordinary.explanation, 'Yes'] }, 'fkit_ask_owner'), /last/);
    const russian = await choose(formChoice.russian);
    assert.equal(russian.answer, 'Russian');
    const save = { operation: 'save', receipt: russian.receipt };
    await other.language(save, /No matching/);
    await language({ ...save, language: 'en' }, /Unexpected/);
    await language({ ...save, operation: 'explain' }, /custom/);
    assert.ok(!existsSync(join(root, preference)));
    assert.equal((await language(save)).language, 'ru');
    await language(save, /No matching/);
    assert.deepEqual(savedLanguage(root), record('ru'));
    assert.equal(lstatSync(join(root, preference)).mode & 0o777, 0o600);
    const localized = { question: 'Продолжить?', options: ['Да', ruChoice.explanation], explanation: ruChoice.explanation };
    await ordinaryQuestion(lead, localized, 'Ваш ответ', 'Написать свой ответ');
    await ordinaryQuestion(other, ordinary, 'Your answer', 'Write another answer');
    assert.deepEqual(await other.language({ operation: 'read' }), { available: true, language: 'ru', active: 'en', saved: true });
    const id = start(ruChoice);
    const first = await form();
    assert.deepEqual(first.enum, [ruChoice.english, ruChoice.russian, ruChoice.explanation, 'Написать свой ответ']);
    send(accept(first, first.enum.at(-1)));
    const text = await form();
    assert.equal(text.title, 'Напишите свой ответ');
    send(accept(text, '  Français  '));
    const custom = await finish(id);
    assert.equal(custom.answer, first.enum.at(-1));
    assert.equal(custom.comment, '  Français  ');
    assert.equal(custom.kind, 'custom');
    assert.equal((await language({ operation: 'save', receipt: custom.receipt })).language, 'Français');
    const fr = { operation: 'ask', question: 'Langue ?', english: 'Anglais (par défaut)', russian: 'Russe', explanation: 'Expliquer puis redemander' };
    await language(fr, /localized labels/);
    const labels = { answer: 'Votre réponse', custom: 'Autre réponse', text: 'Écrivez votre réponse' };
    const decision = { question: 'Continuer ?', options: ['Oui', fr.explanation], labels };
    await finish(start(decision, 'fkit_ask_owner'), /localized explanation/);
    await ordinaryQuestion(lead, { ...decision, explanation: fr.explanation }, labels.answer, labels.custom);
    const english = await choose(fr.english, undefined, { ...fr, labels });
    assert.equal(english.answer, fr.english);
    assert.equal((await language({ operation: 'save', receipt: english.receipt })).language, 'en');
    assert.deepEqual(savedLanguage(root), record('en'));
    await ordinaryQuestion(lead, ordinary, 'Your answer', 'Write another answer');
    assert.deepEqual(readFileSync(settings), before);
  });

  test('language explanation and dismissal consume only the matching answer or chat choice', { timeout: 10000 }, async t => {
    const project = fixture(t);
    const { choose, language } = await ownerSession(t, project);
    const standing = await choose(formChoice.explanation);
    assert.equal(standing.kind, 'explain');
    assert.equal(standing.receipt, undefined);
    assert.ok(standing.pending);
    const chat = { operation: 'save', pending: standing.pending, language: 'Russian' };
    assert.ok(!existsSync(join(project.root, preference)));
    assert.equal((await language(chat)).language, 'ru');
    await language(chat, /No matching/);

    const dismissed = await choose(null, 'Never mind', ruChoice);
    assert.equal(dismissed.comment, 'Never mind');
    const dismiss = { operation: 'dismiss', receipt: dismissed.receipt };
    assert.deepEqual(await language(dismiss), { dismissed: true });
    for (const operation of ['save', 'explain']) await language({ ...dismiss, operation }, /No matching/);
    await language({ operation: 'save', pending: dismissed.receipt, language: 'en' }, /No matching/);
    assert.deepEqual(savedLanguage(project.root), record('ru'));
    const typed = await choose(null, 'Это изменит файлы?', ruChoice);
    assert.equal(typed.answer, 'Написать свой ответ');
    assert.equal(typed.comment, 'Это изменит файлы?');
    await language(dismiss, /No matching/);
    const explanation = { operation: 'explain', receipt: typed.receipt };
    const { pending } = await language(explanation);
    assert.ok(pending);
    await language(explanation, /No matching/);
    await language({ operation: 'save', receipt: typed.receipt }, /No matching/);
    assert.equal((await language({ operation: 'read' })).active, 'ru');
    const answer = { operation: 'save', language: 'английский', pending };
    assert.equal((await language(answer)).language, 'en');
    await language(answer, /No matching/);

    const old = await choose(formChoice.explanation);
    const revoke = { operation: 'dismiss', pending: old.pending };
    assert.deepEqual(await language(revoke), { dismissed: true });
    await language({ ...chat, pending: old.pending }, /No matching/);
    const stale = await choose(formChoice.russian);
    const newer = await choose(formChoice.explanation);
    await language({ operation: 'save', receipt: stale.receipt }, /No matching/);
    await language(revoke, /No matching/);
    assert.equal((await language({ ...chat, pending: newer.pending })).language, 'ru');
  });

  test('language cancellation and supersession cannot create form or chat authority', { timeout: 10000 }, async t => {
    const project = fixture(t);
    const { start, form, send, finish, accept, cancel, next, language, choose } = await ownerSession(t, project);
    const selected = await choose(formChoice.russian);
    await language({ operation: 'save', receipt: selected.receipt });
    const pending = (await choose(ruChoice.explanation, undefined, ruChoice)).pending;
    for (const action of ['cancel', 'decline']) {
      for (const custom of [false, true]) {
        const id = start(ruChoice);
        let field = await form();
        if (custom) {
          send(accept(field, field.enum.at(-1)));
          field = await form();
        }
        send({ id: field.id, result: { action } });
        const answer = await finish(id);
        assert.equal(answer.action, action);
        assert.ok(!answer.receipt && !answer.pending);
      }
    }
    await language({ operation: 'save', language: 'en', pending }, /No matching/);
    const blank = await choose(null, '   ', ruChoice);
    assert.ok(!blank.answered && !blank.receipt && !blank.pending);
    for (const stage of ['between', 'accepted', 'text']) {
      const id = start(ruChoice);
      const first = await form();
      if (stage === 'text') {
        send(accept(first, first.enum.at(-1)));
        send(accept(await form(), 'English'), cancel(id));
      } else {
        // One transport batch puts cancellation in the gap before the async continuation.
        send(accept(first, stage === 'between' ? first.enum.at(-1) : ruChoice.english), cancel(id));
      }
      await finish(id, /cancel/);
    }
    for (const custom of [false, true]) {
      async function step() {
        const menu = await form();
        if (!custom) return menu;
        send(accept(menu, menu.enum.at(-1)));
        return form();
      }
      const older = start(ruChoice);
      const original = await step();
      const newer = start(ruChoice);
      assert.deepEqual(await next(), { jsonrpc: '2.0', ...cancel(original.id) });
      const menu = await form();
      await finish(older, /superseded/);
      if (custom) send(accept(menu, menu.enum.at(-1)));
      const latest = custom ? await form() : menu;
      await finish(start(ordinary, 'fkit_ask_owner'), /still active/);
      send(cancel(newer), accept(original, ruChoice.english), accept(latest, ruChoice.english));
      assert.deepEqual(await next(), { jsonrpc: '2.0', ...cancel(latest.id) });
      await finish(newer, /cancel/);
      await language({ operation: 'save', receipt: original.id }, /No matching/);
      await language({ operation: 'save', pending: latest.id, language: 'en' }, /No matching/);

      const malformed = start(ruChoice);
      const invalid = await step();
      send({ ...accept(invalid, ruChoice.english), jsonrpc: 'invalid' });
      assert.deepEqual(await next(), { jsonrpc: '2.0', ...cancel(invalid.id) });
      await finish(malformed, /Invalid owner response/);
      const confirmation = start(ordinary, 'fkit_ask_owner');
      const fresh = await form();
      send(accept(invalid, ruChoice.english), accept(fresh, 'Yes'));
      assert.equal((await finish(confirmation)).answer, 'Yes');
    }
    assert.equal((await language({ operation: 'read' })).active, 'ru');
    assert.deepEqual(savedLanguage(project.root), record('ru'));
  });

  test('a failed form or an unsupported client allows one fresh chat choice and preserves the form markers', { timeout: 10000 }, async t => {
    const project = fixture(t);
    const { root } = project;
    const forms = await ownerSession(t, project);
    const marker = join(root, '.fkit/state/owner-' + forms.runId);
    const id = forms.start(formChoice);
    const first = await forms.form();
    assert.ok(existsSync(marker));
    forms.send(forms.accept(first, first.enum.at(-1)));
    const second = await forms.form();
    forms.send({ id: second.id, error: { code: -32603, message: 'fixture failure' } });
    const failed = await forms.finish(id);
    assert.match(failed.instruction, /delivery failed/);
    assert.ok(failed.pending && !failed.receipt);
    assert.ok(!existsSync(join(root, preference)));
    const save = { operation: 'save', pending: failed.pending, language: 'РУССКИЙ' };
    assert.equal((await forms.language(save)).language, 'ru');
    await forms.language(save, /No matching/);

    const chat = await ownerSession(t, project, { forms: false, locale: 'ru' });
    assert.ok(!chat.tools.includes('fkit_ask_owner'));
    assert.ok(chat.tools.includes('fkit_language'));
    assert.ok(existsSync(join(root, '.fkit/state/owner-form-unavailable-' + chat.runId)));
    const unavailable = await chat.language(ruChoice);
    assert.match(unavailable.instruction, /support/);
    assert.ok(unavailable.pending && !unavailable.receipt);
    assert.ok(!existsSync(join(root, '.fkit/state/owner-' + chat.runId)));
    const choice = { operation: 'save', pending: unavailable.pending, language: '日本語' };
    assert.equal((await chat.language(choice)).language, '日本語');
    await chat.language(choice, /No matching/);
    assert.deepEqual(savedLanguage(root), record('日本語'));
    for (const language of ['K’iche’', "K'iche'"]) {
      const { pending } = await chat.language(formChoice);
      assert.equal((await chat.language({ operation: 'save', pending, language })).language, language);
      assert.deepEqual(await chat.language({ operation: 'read' }), { available: true, saved: true, language, active: language });
    }
  });

  test('invalid or unsafe preferences fall back at launch and cannot be replaced', { timeout: 20000 }, async t => {
    const project = fixture(t);
    const { root, cli } = project;
    cli('configure', '--model', 'primary');
    const file = join(root, preference);
    const outside = join(root, 'external.json');
    writeFileSync(outside, JSON.stringify(record('ru')));
    const { language } = await ownerSession(t, project, { forms: false, locale: 'ru' });
    for (const invalid of ['{', JSON.stringify({ ...record('ru'), extra: true }), JSON.stringify({ schemaVersion: 2, language: 'ru' }),
      JSON.stringify(record('en\nru')), 'unreadable', 'directory', 'symlink', 'dangling']) {
      if (invalid === 'directory') mkdirSync(file);
      else if (invalid === 'symlink') symlinkSync(outside, file);
      else if (invalid === 'dangling') symlinkSync(outside + '.missing', file);
      else if (invalid === 'unreadable') writeFileSync(file, JSON.stringify(record('ru')), { mode: 0 });
      else writeFileSync(file, invalid);
      const before = lstatSync(file);
      const status = await language({ operation: 'read' });
      assert.equal(status.available, false, invalid);
      assert.equal(status.language, 'en');
      assert.equal(status.active, 'ru');
      const { pending } = await language(ruChoice);
      const save = { operation: 'save', pending, language: 'English' };
      await language(save, /Refusing to replace/);
      await language(save, /No matching/);
      assert.equal((await language({ operation: 'read' })).active, 'ru');
      assert.equal(lstatSync(file).ino, before.ino);
      if (['{', 'symlink', 'unreadable'].includes(invalid)) {
        cli('coder', '--exec', 'fixture');
        assert.equal(serverFlags(calls(root).at(-1)).at(-1), 'en');
      }
      if (invalid === 'unreadable') chmodSync(file, 0o600);
      if (invalid === 'directory') rmdirSync(file);
      else unlinkSync(file);
    }
    assert.equal(readFileSync(outside, 'utf8'), JSON.stringify(record('ru')));
    assert.ok(!existsSync(outside + '.missing'));
    const other = fixture(t);
    symlinkSync(join(root, '.fkit'), join(other.root, '.fkit'));
    assert.throws(() => other.cli('lead', '--preview'), /Refusing symlink/);
    writeFileSync(join(root, '.fkit/model-settings.json'), '{');
    assert.throws(() => cli('lead', '--preview'), /Invalid model settings/);
  });

  test('concurrent language saves, rooted launches and new consults use complete project-local choices', { timeout: 15000 }, async t => {
    const project = fixture(t);
    const { root, cli } = project;
    const other = fixture(t);
    cli('configure', '--model', 'primary');
    const a = await ownerSession(t, project, { forms: false });
    const b = await ownerSession(t, project, { forms: false });
    const ask = async (session, language) => ({ operation: 'save', language, pending: (await session.language(formChoice)).pending });
    for (const invalid of [null, 12, ' ', '../ru', 'a'.repeat(81), 'en\n', 'en\u2028ru', 'ru\u0000', 'ru\u202e', 'ru;exit', 'en?',
      "'K'iche'", 'K’iche’’', "K'iche'\n"]) {
      await a.language(await ask(a, invalid), /Invalid language/);
    }
    assert.ok(!existsSync(join(root, preference)));
    const [one, two] = await Promise.all([ask(a, 'ru'), ask(b, 'zh-Hant')]);
    const saved = await Promise.all([a.language(one), b.language(two)]);
    assert.deepEqual(saved.map(result => result.language), ['ru', 'zh-Hant']);
    const current = savedLanguage(root);
    assert.ok(['ru', 'zh-Hant'].includes(current.language));
    assert.deepEqual(current, record(current.language));
    assert.ok(!readdirSync(join(root, '.fkit')).some(file => file.endsWith('.tmp')));
    const stale = current.language === 'ru' ? b : a;
    const consult = await stale.result(stale.start({ role: 'coder', prompt: 'Fixture only' }, 'fkit_consult'));
    assert.equal(consult.isError, false, consult.content[0].text);
    const worker = calls(root).at(-1);
    assert.equal(serverFlags(worker).at(-1), current.language);
    assert.ok(JSON.parse(worker.find(arg => arg.startsWith('developer_instructions=')).slice('developer_instructions='.length))
      .includes('Owner language at launch: ' + JSON.stringify(current.language)));
    other.cli('coder', '--root', root, '--exec', 'rooted');
    assert.equal(serverFlags(calls(root).at(-1)).at(-1), current.language);
    other.cli('coder', '--exec', 'other project');
    assert.equal(serverFlags(calls(other.root)[0]).at(-1), 'en');
    assert.ok(!existsSync(join(other.root, preference)));
  });

  test('Codex Stop recognizes unquoted footer protocols and checks separate localized questions by run', t => {
    const { root } = fixture(t);
    const state = join(root, '.fkit/state');
    mkdirSync(state, { recursive: true });
    const stop = text => {
      const result = spawnSync(process.execPath, [join(KIT, 'codex/hook.mjs'), 'lead', 'stop', root, 'fixture'], {
        input: JSON.stringify({ last_assistant_message: text }), encoding: 'utf8',
      });
      assert.equal(result.status, 0);
      assert.equal(result.stderr, '');
      return result.stdout ? JSON.parse(result.stdout).reason : '';
    };
    const marker = '<!-- fkit-next -->';
    const heading = '## Что дальше?';
    const footer = marker + '\n' + heading + '\nНичего.';
    assert.equal(stop(footer), '');
    assert.equal(stop(marker + '\n**Что дальше?**\nГотово.'), '');
    assert.equal(stop("**What's next?** Nothing pending."), '');
    assert.equal(stop("**What's next?**: Nothing pending."), '');
    assert.equal(stop("**What's next?**\\: Nothing pending."), '');
    assert.equal(stop("## *What's next?*\nNothing pending."), '');
    assert.equal(stop("## *What's next?*<!-- note -->"), '');
    assert.equal(stop("__What's next?__—Nothing pending."), '');
    for (const br of ['  \n', '\\\n']) {
      assert.equal(stop("**What's next?**" + br + 'Nothing pending.'), '');
      assert.equal(stop(marker + '\n**Что дальше?**' + br + 'Готово.'), '');
    }
    assert.equal(stop("- ## What's next?"), '');
    assert.equal(stop("1. ## What's next?"), '');
    assert.equal(stop(marker + '\n   ' + heading), '');
    assert.equal(stop('- Item\n  ' + marker + '\n     **Suite**'), '');
    assert.equal(stop("    What's next?"), '');
    assert.match(stop("    Proceed?\nWhat's next?"), /fkit_ask_owner/);
    for (const example of ["> What's next?", "~~~\nWhat's next?\n~~~", '> ' + marker + '\n' + heading,
      "**What's next?**\\text", "**What's next?**\\\\\nDone.", "**What's next?**\\",
      "**What's next?**\\\\: Nothing pending.", "## *What's next?_", "## *What's next?***",
      "<!--\nWhat's next?\n-->",
      '<!--\n' + footer,
      "> - ## What's next?", "1. ~~~\n   - ## What's next?\n   ~~~", "-\n\n  ~~~\nWhat's next?",
      "> Example\nWhat's next?", '- ```md\n  ' + marker + '\n  ' + heading + '\n  ```',
      "1. ~~~\n   What's next?\n   ~~~", "- ```md\n\tWhat's next?\n\t```",
      '~~~text\n    ~~~\n' + footer + '\n~~~', "- ```md\n      ```\n  What's next?\n  ```",
      "Notes\n2. ~~~\n   ~~~\nWhat's next?", 'Notes\n2) ```\n   ```\n' + footer,
      '    ' + footer, marker + '\n    ## Suite', marker + '\n\t**Suite**',
      '- Item\n  ' + marker + '\n      ' + heading,
      marker + '\n> ' + heading, '```md\n' + footer + '\n```', marker, 'inline ' + marker + '\n' + heading]) {
      assert.match(stop(example), /What's next/, example);
    }
    assert.equal(stop('> Example\nContinue?\n\n' + footer), '');
    assert.equal(stop('> 1. Note\ncontinued\nContinue?\n\n' + footer), '');
    assert.equal(stop('<!--\n> Continue?\n-->\n' + footer), '');
    assert.equal(stop('<!-- Draft\n--> <!-- Continue?\n-->\n' + footer), '');
    assert.equal(stop('Summary <!-- Draft\nContinue?\n-->\n\n' + footer), '');
    assert.equal(stop('Summary <!-- draft\n--> `<!--` <!-- hidden\nContinue?\n-->\n\n' + footer), '');
    assert.equal(stop('> <!-- Draft\n> --> Proceed?\n\n' + footer), '');
    assert.equal(stop('> <em>Example</em>\nContinue?\n\n' + footer), '');
    assert.equal(stop('> [ref]: ordinary prose\nContinue?\n\n' + footer), '');
    assert.equal(stop('> [ref]: /unfinished(\nContinue?\n\n' + footer), '');
    assert.equal(stop('> [page]:\n> [slug].md(\nContinue?\n\n' + footer), '');
    assert.equal(stop('> [page]:\n> [slug]: prose\nContinue?\n\n' + footer), '');
    assert.equal(stop("Notes\n1. ~~~\n   ~~~\nWhat's next?"), '');
    assert.equal(stop('Notes\n\n2. ~~~\n   ~~~\n' + footer), '');
    assert.equal(stop('1. ~~~md\n   Continue?\n   ~~~\n' + footer), '');
    assert.match(stop('> Example\n\nContinue?\n' + footer), /fkit_ask_owner/);
    assert.match(stop('- ```md\n  Example\nContinue?\n' + footer), /fkit_ask_owner/);
    assert.match(stop('- ```text```\n  Continue?\n' + footer), /fkit_ask_owner/);
    const requiresForm = message => {
      const reason = stop(message);
      assert.match(reason, /fkit_ask_owner/, message);
      assert.doesNotMatch(reason, /What's next/, message);
    };
    requiresForm("- ## What's next? Proceed?");
    requiresForm("**What's next?**: Proceed?");
    requiresForm("**What's next?**\\: Proceed?");
    requiresForm("## _What's next?_\nProceed?");
    requiresForm("## **What's next?**<!-- note -->\nProceed?");
    requiresForm("- ## What's next?<!-- note --> 继续？<!-- note -->");
    requiresForm('## Notes <!--\nProceed?\n-->\n\n' + footer);
    requiresForm("What's next?\n\n1. Note\ncontinued\n2. ~~~\n   ~~~\nProceed?");
    requiresForm(footer + '\n\n1. Note\ncontinued\n2. ```\n   ```\n继续？');
    requiresForm("<!--\n> Example\n-->\nProceed?\n\nWhat's next?");
    requiresForm("<!-- Draft\n--> Proceed?\n\nWhat's next?");
    requiresForm('<!-- Draft\n--> متابعة؟\n\n' + footer);
    requiresForm('- <!-- Draft\n  > Hidden?\n  --> 继续？ <!-- note -->\n\n' + footer);
    requiresForm('Proceed? <!-- note -->\n\n' + footer);
    requiresForm('Summary <!-- Draft?\n--> Proceed?\n\n' + footer);
    requiresForm('Summary <!-- draft\n--> <!-- unfinished\nProceed?\n\n' + footer);
    requiresForm('- 1. Notes <!-- draft\n     Proceed?\n     ~~~\n     -->\n     ~~~\n\n' + footer);
    requiresForm('Summary `<!--` Proceed?\n\n' + footer);
    requiresForm("Summary <!-- draft\n--> Use `<!--`?\nThe closer is `-->`.\n\nWhat's next?");
    requiresForm('Use `<!--\n`?\nThe closer is `-->`.\n\n' + footer);
    requiresForm('<!-- draft\n--> Use ``a ` <!--``？ <!-- note -->\n\n' + footer);
    for (const end of ["What's next?", footer]) {
      const wrapped = 'Show `the\nliteral <!--` in examples.';
      requiresForm(wrapped + '\nProceed?\nThe closer is `-->`.\n\n' + end);
      requiresForm('Show `the\n2. literal <!--` in examples.\nمتابعة؟\nThe closer is `-->`.\n\n' + end);
      requiresForm('Summary <!-- draft\n--> Use ``the\nliteral ` <!--\nend``？\nThe closer is `-->`.\n\n' + end);
      assert.equal(stop(wrapped + ' <!-- hidden\nProceed?\n-->\n\n' + end), '');
      assert.equal(stop('Show ``the\nliteral <!--`\nProceed?\n-->\n\n' + end), '');
    }
    requiresForm("> [page]:\n> [slug].md\nProceed?\n\nWhat's next?");
    requiresForm('> [page]:\n> [slug].md "Title"\n> [next]: /guide\nمتابعة؟\n\n' + footer);
    requiresForm("**What's next?**\\\r\nProceed?");
    requiresForm('Proceed?\\\nSee details.\n\n' + footer);
    requiresForm('- <!--\n  > Example\n  -->\nمتابعة؟\n\n' + footer);
    for (const example of ['> ~~~text\n> code\n', '> Title\n> ===\n', '> - ```\n>   code\n',
      '> <pre>Example</pre>\n', '> <div>\n> Example\n', '> [ref]: /guide\n',
      '> [ref]:\n>   /guide "Title"\n', '> [ref]:\n/guide\n', '> <span data-x=">">\n', '-\n  ~~~\n',
      '- parent\n  - child\n\n  ~~~text\n  code\n', '- item\n  ~~~\n     ~~~\n  ']) {
      requiresForm(example + 'Proceed?\n' + footer);
    }
    writeFileSync(join(root, preference), JSON.stringify(record('ru')));
    assert.equal(stop("What's next?\nDone."), '');
    for (const question of ['Proceed?', '继续？', 'متابعة؟']) {
      assert.match(stop(question + '\n' + footer), /fkit_ask_owner/);
      assert.equal(stop('> ' + question + '\n' + footer), '');
      assert.equal(stop('```\n' + question + '\n```\n' + footer), '');
    }
    const real = 'Продолжить?\n' + footer;
    writeFileSync(join(state, 'owner-other'), '');
    assert.match(stop(real), /fkit_ask_owner/);
    writeFileSync(join(state, 'owner-fixture'), '');
    assert.equal(stop(real), '');
    assert.match(stop(real), /fkit_ask_owner/);
    writeFileSync(join(state, 'owner-form-unavailable-fixture'), '');
    assert.equal(stop(real), '');
    writeFileSync(join(state, 'shiploop-fixture'), '');
    assert.equal(stop('No footer'), '');
  });
}

async function boardSettings(t) {
  const { root, env } = fixture(t);
  const cli = (...args) => promisify(execFile)(join(KIT, 'bin/fkit'), ['settings', ...args], {
    cwd: root, env, timeout: 20000,
  });
  const git = (...args) => {
    const r = spawnSync('git', args, { cwd: root });
    assert.equal(r.status, 0, r.stderr.toString());
  };
  const physical = realpathSync.native(root);
  const ignore = join(root, '.gitignore'), local = join(root, '.fkit'), pref = join(local, 'auto-board');
  const save = ['--auto-board', 'off'];
  const reject = (...args) => assert.rejects(cli(...args), error => Number.isInteger(error.code) && error.code > 0);
  assert.match((await cli()).stdout, /Automatic board: on \[default\]/);
  for (const args of [['--auto-board', 'yes'], [...save, ...save], [...save, '--preview'],
    [...save, '--exec', ''], [...save, '--root', ''], [...save, '--root', '.', '--root', '.']]) await reject(...args);
  mkdirSync(join(root, 'B', 'child'), { recursive: true });
  symlinkSync(join(root, 'B', 'child'), join(root, 'alias'));
  await reject('--root', physical + '/alias/..', ...save);
  assert.ok(!existsSync(ignore) && !existsSync(join(root, 'B', '.gitignore')));
  writeFileSync(ignore, 'old');
  assert.match((await cli(...save)).stdout, /off \[.fkit\/auto-board\]/);
  assert.equal(readFileSync(ignore, 'utf8'), 'old\n.fkit/\n');
  assert.deepEqual(readdirSync(local), ['auto-board']);
  assert.ok(!existsSync(join(root, 'ai-agents')));
  assert.equal(lstatSync(pref).mode & 0o777, 0o600);
  for (const bad of ['off\r\n', 'on\n\n', 'ON', '']) {
    writeFileSync(pref, bad);
    await reject();
    await reject(...save);
    assert.equal(readFileSync(pref, 'utf8'), bad);
  }
  unlinkSync(pref);
  symlinkSync(ignore, pref);
  await reject(...save);
  unlinkSync(pref);
  git('init', '-q');
  writeFileSync(ignore, '.fkit/\n!.fkit/\n!.fkit/auto-board\n');
  await reject(...save);
  assert.ok(!existsSync(pref));
  writeFileSync(ignore, 'unrelated\n');
  writeFileSync(join(local, 'Auto-Board'), 'on');
  git('add', '-f', '.fkit/Auto-Board');
  await reject(...save);
  assert.equal(readFileSync(ignore, 'utf8'), 'unrelated\n');
  assert.equal(readFileSync(join(local, 'Auto-Board'), 'utf8'), 'on');
  git('rm', '--cached', '-q', '.fkit/Auto-Board');
  unlinkSync(join(local, 'Auto-Board'));
  await cli(...save);
  git('check-ignore', '-q', '.fkit/auto-board');
  git('-C', 'B', 'init', '-q');
  await cli('--root', 'B', '--auto-board', 'on');
  git('-C', 'B', 'check-ignore', '-q', '.fkit/auto-board');
  assert.equal(readFileSync(pref, 'utf8'), 'off\n');
  writeFileSync(join(root, 'bin/git'), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
  await reject('--auto-board', 'on');
  assert.equal(readFileSync(pref, 'utf8'), 'off\n');
}

async function parallelSetup(t) {
  const { root, env, cli } = fixture(t);
  const ignore = join(root, '.gitignore');
  cli('settings', '--auto-board', 'on');
  writeFileSync(ignore, 'existing\n');
  const launches = [['setup'], ['settings', '--auto-board', 'off']].map(args => {
    const child = spawn(join(KIT, 'bin/fkit'), args, { cwd: root, env, timeout: 20000 });
    return once(child, 'close').then(([code]) => assert.equal(code, 0));
  });
  appendFileSync(ignore, 'owner\n');
  await Promise.all(launches);
  const lines = readFileSync(ignore, 'utf8').split('\n');
  for (const line of ['existing', 'owner', '.fkit/', '.agents/skills/fkit-*/']) assert.ok(lines.includes(line), line);
  assert.match(cli('settings'), /Automatic board: off/);
}

function physicalId(path) {
  const st = lstatSync(path, { bigint: true });
  return st.dev + ':' + st.ino;
}

function boardEligibility(t) {
  const { root: temp, cli } = fixture(t);
  const root = realpathSync.native(temp);
  cli('setup');
  const tree = join(root, 'ai-agents'), project = join(tree, 'knowledge-base/PROJECT.md');
  const state = join(root, '.fkit/auto-board');
  const pin = { root, dir: physicalId(root), tree: physicalId(tree) };
  const model = createHash('sha256').update(JSON.stringify(loadSettings(root))).digest('hex');
  function check(expected) {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
      import { observe } from './codex/board-session.mjs';
      try { console.log(observe(${JSON.stringify({ pin, model })})); } catch { console.log(false); }
    `], { cwd: KIT, encoding: 'utf8', timeout: 5000, env: {} });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), String(expected));
  }
  check(false);
  writeFileSync(project, '# Initialized');
  check(true);
  symlinkSync(tree, join(root, 'alias'));
  pin.path = root + '/alias/..';
  check(false);
  delete pin.path;
  for (const value of ['off\n', 'on\r\n', 'on']) {
    writeFileSync(state, value);
    check(value === 'on');
  }
  unlinkSync(state);
  symlinkSync(project, state);
  check(false);
  unlinkSync(state);
  renameSync(tree, tree + '-old');
  for (const name of ['tasks', 'sprints', 'knowledge-base']) mkdirSync(join(tree, name), { recursive: true });
  writeFileSync(project, '# Other');
  check(false);
  renameSync(tree, tree + '-other');
  renameSync(tree + '-old', tree);
  check(true);
  cli('configure', '--model', 'changed');
  check(false);
}

function boardRecords(t) {
  const root = realpathSync.native(fixture(t).root);
  const sid = randomUUID(), turn = randomUUID(), runId = randomUUID();
  const home = join(root, 'profile');
  const path = join(home, 'sessions/2026/12/17/rollout-2026-12-17T09-00-00-' + sid + '.jsonl');
  mkdirSync(dirname(path), { recursive: true });
  const started = Date.now() - 1000;
  const timestamp = new Date().toISOString();
  const row = (type, payload) => JSON.stringify({ type, timestamp, payload }) + '\n';
  const event = (type, extra = {}) => row('event_msg', { type, turn_id: turn, ...extra });
  const meta = { id: sid, source: 'cli', cwd: root, timestamp, originator: 'codex-tui', cli_version: '0.177.4' };
  const item = (type, thread_id = sid) => event('item_completed', { thread_id, item: { type } });
  const context = event('task_started') + row('response_item', { type: 'additional_tools' }) + row('world_state', {}) +
    row('turn_context', { turn_id: turn, cwd: root }) + event('thread_settings_applied', { thread_id: sid });
  const start = context + item('UserMessage') + item('AgentMessage');
  const prefix = row('session_meta', meta) + start;
  const blocked = prefix + item('HookPrompt');
  const message = { last_agent_message: 'private fixture content' };
  const success = row('token_usage_record', { turn_id: turn }) + event('task_complete', message);
  const invocation = { server: 'fkit_roles', tool: 'fkit_ask_owner' };
  const tool = { invocation, call_id: 'fixture' };
  const begin = event('mcp_tool_call_begin', tool);
  const end = (answer, changes) => event('mcp_tool_call_end', { ...tool, result: {
    Ok: { isError: false, content: [{ type: 'text', text: JSON.stringify(answer) }] },
  }, ...changes });
  const accepted = { action: 'accept', answered: true, answer: 'private fixture content' };
  writeFileSync(join(home, 'config.toml'), 'model_reasoning_effort="medium"\n' + '# ordinary profile setting\n'.repeat(40));
  writeFileSync(path, '');
  const request = { pin: { root, dir: physicalId(root) }, pid: 42, launcher: 41, runId, started,
    home, version: 'codex-cli 0.177.4', discover: true, text: true, forms: false };
  const fields = (path, type, fd, mode) => {
    const stat = lstatSync(path, { bigint: true });
    return ['f' + fd, 'a' + mode, 't' + type, 'D0x' + stat.dev.toString(16), 'i' + stat.ino, 'n' + path].join('\0') + '\0\n';
  };
  const cwd = fields(root, 'DIR', 'cwd', ' '), open = fields(path, 'REG', '7', 'w');
  // Synthetic OS records keep the real CLI and every personal journal outside this test.
  const script = `
    import { syncBuiltinESMExports } from 'node:module';
    import cp from 'node:child_process';
    import { writeFileSync } from 'node:fs';
    import assert from 'node:assert/strict';
    import { follow, observe } from './codex/board-session.mjs';
    const activations = [];
    for (const platform of ['linux', 'darwin']) {
      Object.defineProperty(process, 'platform', { value: platform, configurable: true });
      for (const version of ['codex-cli 0.177.4', 'codex-cli 0.177.5', undefined]) {
        await follow({ controller: new AbortController(), sample: true, version,
          probe: ({ text, forms }) => { activations.push({ platform, version, text, forms }); } });
      }
    }
    assert.deepEqual(activations, [{ platform:'darwin', version:'codex-cli 0.177.4', text:true, forms:false }]);
    let files, mode;
    const argsText = 'mcp_servers.fkit_roles.args=${runId}';
    cp.spawnSync = (file, args) => {
      if (file.endsWith('/lsof')) return {status:0, stdout: files};
      if (file.endsWith('/pgrep')) return {status:0, stdout: args.includes('-fl') ?
        '42 ' + argsText + (mode === 'bypass' ? ' --dangerously-bypass-hook-trust' : '') : mode === 'wrong' ? '43' : '42'};
      if (mode) return {error:{code:'EPERM'}};
      return {status:0, stdout: args.includes('command=') ? argsText : '41 Thu Dec 17 15:17:39 2026 /bin/codex'};
    };
    syncBuiltinESMExports();
    let cursor;
    for (const [input, descriptors, resume, forms, fallback] of JSON.parse(process.argv[1])) {
      mode = fallback;
      files = descriptors;
      writeFileSync(${JSON.stringify(path)}, input);
      try {
        const next = observe({...${JSON.stringify(request)}, forms, cursor:resume ? cursor : undefined});
        cursor = next.cursor;
        console.log(JSON.stringify(next));
      } catch { console.log('null'); }
    }`;
  const direct = fields(join(root, 'bin/codex'), 'REG', 'txt', ' ') + open;
  const cases = [
    [prefix + success.trimEnd(), false], [prefix + success, true, open, true],
    [prefix + success, true, direct, false, 'direct'],
    [prefix + success, false, open, false, 'direct'],
    [prefix + success, false, direct, false, 'wrong'],
    [prefix + success, false, direct, false, 'bypass'],
    [prefix, false], [blocked, false, open, true],
    [blocked + item('AgentMessage'), false, open, true],
    [blocked + item('AgentMessage') + success, true, open, true],
    [blocked + success, false],
    [blocked + event('turn_aborted') + success, false],
    [prefix + item('HookPrompt', randomUUID()) + item('AgentMessage') + success, false],
    [row('session_meta', meta) + context + item('UserMessage') + item('HookPrompt') + item('AgentMessage') + success, false],
    [prefix + row('token_usage_record', { turn_id: randomUUID() }) + success, false],
    [prefix + event('stream_error') + success, false],
    [prefix + event('task_complete', { ...message, error: {} }), false],
    [prefix + event('task_complete', { ...message, success: false }), false],
    [row('session_meta', meta) + context + item('UserMessage') + success, false],
    [prefix + item('AgentMessage', randomUUID()) + success, false],
    [prefix + item('McpToolCall') + success, false],
    [prefix + row('response_item', { type: 'custom_tool_call' }) + success, false],
    [prefix + event('hook_completed') + success, false],
    [prefix + begin + end(accepted) + success, false],
    [row('session_meta', { ...meta, originator: 'codex_cli_rs' }) + start + success, false],
    [prefix + event('turn_aborted') + success, false], [prefix + event('error') + success, false],
    [prefix + event('task_complete', { ...message, turn_id: randomUUID() }), false],
    [prefix + event('task_complete', { ...message, status: 'failed' }), false],
    [prefix + event('task_complete', { last_agent_message: '  ' }), false],
    [row('session_meta', { ...meta, source: 'subagent' }) + start + success, false],
    [row('session_meta', { ...meta, timestamp: new Date(0).toISOString() }) + start + success, false],
    [prefix + success, false, open + open], [prefix + success, false, open.replace('aw', 'ar')],
    [prefix + 'invalid\n' + success, false], [prefix + begin + end(accepted), false],
  ];
  const formCases = [
    [prefix + begin, false],
    [prefix + begin + end({ ...accepted, action: 'cancel' }), false],
    [prefix + begin + end({ ...accepted, answered: false }), false],
    [prefix + begin + end({ ...accepted, kind: 'custom', comment: '' }), false],
    [prefix + begin + end({ ...accepted, action: 'decline' }), false],
    [prefix + begin + end(accepted, { call_id: 'other' }), false],
    [prefix + begin + end(accepted, { invocation: { ...invocation, server: 'other' } }), false],
    [prefix + begin + end(accepted), true],
  ];
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', script,
    JSON.stringify([...cases, ...formCases].map(([input, , files = open, resume, mode], i) =>
      [input, 'p42\0\n' + cwd + files, resume, i >= cases.length, mode]))],
  { cwd: KIT, env: {}, encoding: 'utf8', timeout: 5000 });
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stdout + result.stderr, /private fixture content/);
  assert.deepEqual(result.stdout.trim().split('\n').map(line => !!JSON.parse(line)?.cursor?.ready),
    [...cases, ...formCases].map(c => c[1]));
}

async function boardLaunch(t) {
  if (!['darwin', 'linux'].includes(process.platform)) return;
  const { root, env, cliAsync } = interactiveFixture(t);
  const cwd = realpathSync.native(root);
  await cliAsync('setup');
  writeFileSync(join(cwd, 'ai-agents/knowledge-base/PROJECT.md'), '# Initialized');
  const trace = join(cwd, 'started.log'), tty = join(cwd, 'terminal.cjs');
  for (const name of Object.keys(env)) {
    if (/^(FKIT_CODEX_|CODEX_|CLAUDE|FKIT_AIBOARD)/.test(name)) delete env[name];
  }
  env.FKIT_NO_SELF_HOST = '1';
  env.NODE_OPTIONS = '--require=' + JSON.stringify(tty);
  // Synchronize successful stat delivery with the kit lookup so load cannot turn a positive case into a cutoff.
  appendFileSync(tty, `
    Object.defineProperty(process.stdout, 'isTTY', {value:true});
    const cp = require('node:child_process'), spawn = cp.spawn;
    const custom = require('node:util').promisify.custom;
    const lookup = cp.execFile[custom];
    let completed;
    cp.execFile[custom] = async (...args) => {
      const result = await lookup(...args);
      await completed;
      return result;
    };
    const log = value => require('node:fs').appendFileSync(${JSON.stringify(trace)}, value + '\\n');
    cp.spawn = (file, args, options) => {
      if (file === '/usr/bin/stat') {
        log('stat');
        if (process.env.STALL === 'stat') return spawn(process.execPath, ['-e', 'setTimeout(()=>process.exit(1),15000)'], options);
        const stat = spawn(file, args, options);
        completed = require('node:events').once(stat, 'close');
        return stat;
      }
      if (file === 'codex' && args.includes('--')) log('role');
      if (options?.stdio?.includes?.('ipc')) {
        log('sample');
        if (options.env.NODE_OPTIONS) log('inherited preload');
        if (process.env.STALL === 'sample') return spawn(process.execPath, ['-e', 'setTimeout(()=>process.exit(1),15000)'], options);
      }
      return spawn(file, args, options);
    };
    require('node:module').syncBuiltinESMExports();`);
  modifyStub(root, "if (args.at(-1).includes('fresh fkit project'))", `
    if (process.env.EXIT_CODE) process.exit(Number(process.env.EXIT_CODE));
    if (args.at(-1).includes('fresh fkit project'))`);
  const launch = async (args, extra = {}) => {
    writeFileSync(trace, '');
    const { status, stdout, stderr } = await runCli(cwd, { ...env, ...extra }, args, '', 12000);
    assert.equal(status, Number(extra.EXIT_CODE ?? 0), stderr);
    assert.doesNotMatch(stdout, /https?:|[Aa]utomatic board|[Bb]oard URL/);
    return readFileSync(trace, 'utf8').trim().split('\n').filter(Boolean);
  };
  assert.deepEqual(await launch(['coder'], { STALL: 'stat' }), ['stat']);
  const count = calls(root).length;
  assert.deepEqual(await launch([], { STALL: 'stat' }), ['stat']);
  assert.deepEqual(calls(root).slice(count).map(args => serverFlags(args)[2]), ['lead']);
  assert.deepEqual(await launch(['coder', '--root', '.', '--root', '.']), []);
  assert.deepEqual(await launch(['coder', '--root', '']), []);
  assert.deepEqual(await launch(['coder', '--prompt-file', '']), []);
  assert.deepEqual(await launch(['coder'], { FKIT_CODEX_CHAIN: '[]' }), []);
  assert.deepEqual(await launch(['coder'], { FKIT_AIBOARD: 'custom' }), []);
  const supervised = ['stat', 'sample', 'role'];
  assert.deepEqual(await launch(['coder', '--root', cwd], { STALL: 'sample', EXIT_CODE: '7' }), supervised);
  assert.deepEqual(await launch([]), supervised);
  const flags = calls(root).at(-1);
  assert.equal(flags[flags.indexOf('--cd') + 1], cwd);
  assert.ok(flags.some(arg => arg.startsWith('hooks.Stop=')));
  assert.equal(serverFlags(flags)[4], 'interactive');
  const approval = 'mcp_servers.fkit_roles.tools.fkit_board_link.approval_mode="approve"';
  assert.ok(!flags.includes(approval));
  modifyStub(root, 'codex-cli 0.175.0', 'codex-cli 0.177.4');
  mkdirSync(join(cwd, 'component'));
  const path = cwd + '/component/..';
  for (const args of [['lead', '--root', path], [], ['coder']]) {
    await launch(args);
    const call = calls(root).at(-1), server = serverFlags(call);
    const eligible = process.platform === 'darwin' && server[2] === 'lead';
    assert.equal(call.includes(approval), eligible);
    assert.equal(server[8], 'en');
    assert.equal(server.length, eligible ? 10 : 9);
    if (eligible) {
      const { pin } = JSON.parse(server[9]);
      assert.equal(pin.root, cwd);
      if (args.length) assert.equal(pin.path, path);
    }
  }
}

async function boardLinkTransport(t) {
  const project = fixture(t);
  project.cli('setup');
  const root = realpathSync.native(project.root);
  const file = name => join(root, name);
  writeFileSync(file('ai-agents/knowledge-base/PROJECT.md'), '# Initialized');
  const temp = createServer();
  temp.listen(0, '127.0.0.1');
  await once(temp, 'listening');
  const { port } = temp.address();
  await new Promise(resolve => temp.close(resolve));
  for (const name of [...readdirSync(join(KIT, 'codex')).filter(f => f.endsWith('.mjs')).map(f => 'codex/' + f),
    'vendor/aiboard/index.html', 'claude/skills/fkit-status/dashboard.sh']) {
    mkdirSync(dirname(file(name)), { recursive: true });
    copyFileSync(join(KIT, name), file(name));
  }
  const reader = 'bin/fkit-board.mjs';
  // MCP uses another connection, so local admission alone cannot order its lookup after the tag.
  writeFileSync(file(reader), readFileSync(join(KIT, reader), 'utf8').replace(/const DEFAULT_PORT = \d+;/, `
    const DEFAULT_PORT = ${port};
    if (process.argv[2] === '--listener') {
      const proto = process.getBuiltinModule('http').Server.prototype, emit = proto.emit;
      proto.emit = function (event, req, socket, ...args) {
        const result = emit.call(this, event, req, socket, ...args);
        if (event === 'upgrade' && req.url === '/_fkit/register') {
          process.getBuiltinModule('readline').createInterface({ input: socket }).on('line', line => {
            const frame = JSON.parse(line);
            if (frame.tag && frame.proof && !socket.destroyed)
              process.getBuiltinModule('fs').writeFileSync(${JSON.stringify(file('tagged'))}, '');
          }).on('error', () => {});
        }
        return result;
      };
    }
  `));
  writeFileSync(file('platform.cjs'), "Object.defineProperty(process, 'platform', {value:'darwin'});");
  project.env.NODE_OPTIONS = '--require=' + JSON.stringify(file('platform.cjs'));
  const runId = randomUUID();
  mkdirSync(file('raw'));
  const pin = { root, dir: physicalId(root), tree: physicalId(file('ai-agents')), path: root + '/raw/..' };
  const model = createHash('sha256').update(JSON.stringify(loadSettings(root))).digest('hex');
  const metadata = { pin, model, version: 'codex-cli 0.177.4' };
  const args = [file('codex/server.mjs'), root, 'lead', '["lead"]', 'interactive', runId,
    '{"runtime":"codex"}', JSON.stringify({ kind: 'session', id: runId }), 'en', JSON.stringify(metadata)];
  const name = 'fkit_board_link';
  const session = overrides => ownerSession(t, project, { args: Object.assign([...args], overrides) });
  const empty = { content: [] };
  const check = async (overrides, listed, body = {}) => {
    const s = await session(overrides);
    assert.equal(s.tools.includes(name), listed);
    assert.deepEqual(await s.result(s.start(body, name)), empty);
    assert.deepEqual(await s.result(s.start({}, name)), empty);
    s.server.stdin.end();
  };
  for (const overrides of [{ 2: 'coder', 3: '["coder"]' }, { 3: '["producer","lead"]' },
    { 4: 'headless' }, { 5: randomUUID() }, { 6: '{"runtime":"claude"}' }, { 9: '{}' },
    { 9: JSON.stringify({ ...metadata, version: 'codex-cli 0.177.5' }) }]) await check(overrides, false);
  await check({}, true);
  const { openBoardSession } = await import(file(reader));
  const controller = new AbortController();
  t.after(() => controller.abort());
  const { id } = await openBoardSession({ pin, runId, signal: controller.signal, live: () => true });
  await until(() => existsSync(file('tagged')), 4000);
  await check({}, true, { project: id });
  const s = await session();
  const request = s.start({}, name);
  assert.deepEqual(await s.result(s.start({}, name)), empty);
  const response = await s.result(request);
  assert.deepEqual(response.content, [{ type: 'text', text: 'http://127.0.0.1:' + port + '/p/' + id + '/' }]);
  assert.deepEqual(await s.result(s.start({}, name)), empty);
  s.server.stdin.end();
  rmdirSync(file('raw'));
  symlinkSync(file('ai-agents'), file('raw'));
  await check({}, true);
  unlinkSync(file('raw'));
  mkdirSync(file('raw'));
  writeFileSync(file('.fkit/auto-board'), 'off');
  await check({}, true);
  unlinkSync(file('.fkit/auto-board'));

  const observer = file('codex/board-session.mjs');
  const original = readFileSync(observer, 'utf8');
  for (const clock of ['wall', 'elapsed']) {
    // Expire inside the second pin check while abort delivery is still pending.
    writeFileSync(observer, original.replace('requireProof(physicalRoot(path)', `
      if (globalThis.checked) {
        const fs = process.getBuiltinModule('fs');
        const proto = process.getBuiltinModule('net').Socket.prototype, write = proto.write;
        proto.write = function (data, ...args) {
          if (String(data).includes('"recheck"')) fs.writeFileSync(root + '/late-frame', '');
          return write.call(this, data, ...args);
        };
        fs.writeFileSync(root + '/expired-${clock}', '');
        ${clock === 'wall' ? 'Date.now = () => Infinity;' : 'process.hrtime.bigint = () => 2n ** 63n;'}
      }
      globalThis.checked = true;
      requireProof(physicalRoot(path)`));
    await check({}, true);
    assert.ok(existsSync(file('expired-' + clock)));
    assert.ok(!existsSync(file('late-frame')));
  }
  writeFileSync(observer, original.replace('requireProof(physicalRoot(path)', `
    const fs = process.getBuiltinModule('fs');
    if (!fs.existsSync(root + '/suspended')) {
      fs.writeFileSync(root + '/checking', '');
      const pause = new Int32Array(new SharedArrayBuffer(4)), end = performance.now() + 4000;
      while (!fs.existsSync(root + '/suspended')) {
        if (performance.now() >= end) throw Error();
        Atomics.wait(pause, 0, 0, 10);
      }
      fs.unlinkSync(root + '/checking');
    }
    requireProof(physicalRoot(path)`));
  const late = await session();
  const pending = late.start({}, name);
  await until(() => existsSync(file('checking')), 4000);
  assert.ok(late.server.kill('SIGSTOP'));
  try {
    writeFileSync(file('suspended'), '');
    await delay(1600);
    assert.ok(!existsSync(file('checking')));
  } finally { late.server.kill('SIGCONT'); }
  assert.deepEqual(await late.result(pending), empty);
  late.server.stdin.end();
  writeFileSync(observer, original);
  writeFileSync(observer, readFileSync(observer, 'utf8').replace('requireProof(physicalRoot(path)', `
    if (process.env.NODE_OPTIONS) throw Error();
    const fs = process.getBuiltinModule('fs');
    fs.writeFileSync(root + '/waiting.tmp', process.pid + ' ' + process.ppid);
    fs.renameSync(root + '/waiting.tmp', root + '/waiting');
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10000);
    requireProof(physicalRoot(path)`));
  async function until(condition, ms) {
    const end = performance.now() + ms;
    while (!condition()) {
      assert.ok(performance.now() < end);
      await delay(10);
    }
  }
  for (const mode of ['cancel', 'kill', 'timeout']) {
    const server = await session();
    const request = server.start({}, name);
    await until(() => existsSync(file('waiting')), 4000);
    const pids = readFileSync(file('waiting'), 'utf8').split(' ').map(Number);
    assert.equal(pids.length, 2);
    assert.ok(pids.every(pid => Number.isSafeInteger(pid) && pid > 0));
    unlinkSync(file('waiting'));
    assert.deepEqual(await server.result(server.request('ping')), {});
    if (mode === 'kill') server.server.kill('SIGKILL');
    else {
      if (mode === 'cancel') server.send(server.cancel(request));
      assert.deepEqual(await server.result(request), empty);
      assert.deepEqual(await server.result(server.request('ping')), {});
      server.server.stdin.end();
    }
    await until(() => pids.every(pid => {
      try { process.kill(pid, 0); return false; } catch (err) { return err.code === 'ESRCH'; }
    }), 3000);
  }
  unlinkSync(observer);
  await check({}, true);
}
