// Exercise the role boundary at the public CLI and MCP transports without account access.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, lstatSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmdirSync, rmSync, writeFileSync, mkdirSync, symlinkSync, unlinkSync } from 'node:fs';
import { constants as osConstants, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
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
  return { root, env, cli };
}

// Independent projects can exercise language settings during the mandatory 30-second poll.
describe('Codex role sessions', { concurrency: 2 }, () => {
  test('a slow consult can be polled and collected or explicitly cancelled', { timeout: 90000 }, pollConsult);
  describe('Project language and procedure setup', { concurrency: false }, languageContracts);
});

function checkSetup(t) {
  const { root, cli } = fixture(t);
  writeFileSync(join(root, 'AGENTS.md'), '# Owner instructions\n');
  cli('setup');
  const brief = join(root, 'ai-agents/tasks/backlog/fixture.md');
  writeFileSync(brief, 'Keep this brief');
  cli('setup');
  assert.match(readFileSync(join(root, 'AGENTS.md'), 'utf8'), /^# Owner instructions/m);
  assert.equal(readFileSync(brief, 'utf8'), 'Keep this brief');
  const map = ownership();
  const installed = readdirSync(join(root, '.agents/skills')).sort();
  assert.deepEqual(installed, [...new Set(Object.values(map).flat())].sort());
  for (const [role, skills] of Object.entries(map)) {
    const preview = JSON.parse(cli(role, '--preview'));
    assert.equal(preview.settings.runtime, 'codex');
    assert.equal(preview.settings.model, null);
    assert.deepEqual(preview.skills, skills);
    assert.equal(preview.skills.includes('fkit-language'), role === 'lead');
    assert.equal(preview.sandbox, role === 'adversarial-reviewer' ? 'read-only' : 'workspace-write');
  }
  const shared = map.lead.filter(name => name !== 'fkit-language');
  for (const args of [['lead', '--exec', 'task'], ['lead', '--prompt-file', 'task.md'], ['consult', 'lead'], ['lead', '--runtime', 'claude']]) {
    assert.deepEqual(JSON.parse(cli(...args, '--preview')).skills, shared);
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

test('review dispatcher rejects foreign skills and distinguishes same-model and independent passes', async t => {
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
  assert.match(independent.content[0].text, /Model: second\n/);
  cli('configure', '--role-model', 'adversarial-reviewer=primary');
  const shared = await call('fkit_adversarial', scope);
  assert.equal(shared.isError, true);
  assert.match(shared.content[0].text, /NOT model-diverse — INCOMPLETE.*shared model/);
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

function gitTimelineProject(root, ignored = true) {
  const init = spawnSync('git', ['init', '-q'], { cwd: root, encoding: 'utf8' });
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
import { randomUUID } from 'node:crypto';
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
  project.open = (...args) => spawnSync(join(KIT, 'bin/fkit'), args, {
    cwd: root, env: { ...env, NODE_OPTIONS: '--require=' + JSON.stringify(tty) },
    encoding: 'utf8', input: '1\n', timeout: 10000,
  });
  return project;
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
    return { id, ...params.requestedSchema.properties.answer };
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
  return { tools, start, send, form, finish, result, accept, cancel, choose, language, runId: args[5] };
}

function languageContracts() {
  test('Codex setup preserves owner records, installs every registered procedure, and selects scoped roles', checkSetup);

  test('local installation includes language storage and procedure and rejects incomplete packages', t => {
    const { root, env } = fixture(t);
    const share = join(realpathSync(root), 'share');
    const install = (source, target) => spawnSync('sh', [join(source, 'install.sh'), '--local'], {
      cwd: root, encoding: 'utf8', env: { ...env, FKIT_BIN: join(root, 'bin'), FKIT_SHARE: target },
    });
    const installed = install(KIT, share);
    assert.equal(installed.status, 0, installed.stderr);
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

  test('language skill follows interactive Lead selection after intake, menu and direct launch', t => {
    const { root, open, cli } = interactiveFixture(t);
    const skill = join(realpathSync(root), languageSkill);
    const pref = join(root, preference);
    cli('configure', '--model', 'primary');
    const settings = join(root, '.fkit/model-settings.json');
    const before = readFileSync(settings);
    writeFileSync(join(root, '.fkit/intake.md'), 'Fixture intake');
    const fresh = open();
    assert.equal(fresh.status, 0, fresh.stderr + fresh.stdout);
    const [producer, lead] = calls(root);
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
    const menu = open();
    assert.equal(menu.status, 0, menu.stderr);
    assert.ok(existsSync(skill));
    assert.equal(serverFlags(calls(root).at(-1))[2], 'lead');
    for (const role of ['lead', 'adversarial-reviewer']) {
      const result = open(role);
      assert.equal(result.status, 0, result.stderr);
      const flags = calls(root).at(-1);
      assert.match(flags.at(-1), /Greet .*language "ru"/);
      assert.match(flags.find(arg => arg.startsWith('developer_instructions=')), /Owner language at launch: \\"ru\\"/);
      assert.equal(serverFlags(flags).at(-1), 'ru');
    }
    writeFileSync(skill, 'Owner copy');
    for (const args of [['setup'], ['lead']]) {
      const conflict = open(...args);
      assert.notEqual(conflict.status, 0);
      assert.match(conflict.stderr, /unowned skill/);
    }
    cli('lead', '--exec', 'fixture');
    const headless = calls(root).at(-1);
    assert.ok(headless.some(arg => arg.includes(`{path=${JSON.stringify(skill)},enabled=false}`)));
    assert.ok(!headless.some(arg => arg.includes('tools.fkit_language.')));
    assert.equal(open('coder').status, 0);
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
    const launch = open('lead');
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
    const { start, form, send, finish, accept, cancel, language, choose } = await ownerSession(t, project);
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
    const older = start(ruChoice);
    const original = await form();
    const newer = start(ruChoice);
    const latest = await form();
    send(cancel(newer), accept(original, ruChoice.english), accept(latest, ruChoice.english));
    await finish(older, /superseded/);
    await finish(newer, /cancel/);
    await language({ operation: 'save', receipt: original.id }, /No matching/);
    await language({ operation: 'save', pending: latest.id, language: 'en' }, /No matching/);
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
