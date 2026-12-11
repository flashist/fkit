import { createHash, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { appendFileSync, closeSync, constants, fstatSync, lstatSync, mkdirSync, openSync, readFileSync, readlinkSync, readSync, readdirSync, renameSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { constants as osConstants } from 'node:os';
import { contained, ROLES } from './settings.mjs';

const DIRECTORY = '.fkit/consult-timeline';
const SLOT_COUNT = 256;
const KEEP = 200;
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const EVENT_LIMIT = 48 * 1024;
const INSTANCES = 16;
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const SIGNALS = new Set(Object.keys(osConstants.signals));
const REASONS = new Set(['deadline', 'cancelled', 'shutdown', 'output-limit', 'preparation-failure', 'launch-failure', 'exit-failure', 'success']);
const EVENTS = new Set(['accepted', 'spawned', 'nested-start', 'nested-finish', 'deadline', 'deadline-snapshot', 'signal', 'exit', 'stdout-closed', 'stderr-closed', 'answer', 'settled']);
const now = () => Number(process.hrtime.bigint() / 1000000n);
const precise = value => typeof value === 'string' && /^\d{1,24}$/.test(value);
const uint = value => Number.isSafeInteger(value) && value >= 0;
const uuid = value => typeof value === 'string' && UUID.test(value);
const isSlot = value => uint(value) && value < SLOT_COUNT;
const pathFor = (store, { slot, id }) => join(store, String(slot), id);
const slots = Array.from({ length: SLOT_COUNT }, (_, i) => i);
const indices = Array.from({ length: INSTANCES }, (_, i) => i);
const mode = 0o600;
const owner = pid => ({ pid, namespace: processNamespace() });
let cachedNamespace;

function processNamespace() {
  if (cachedNamespace !== undefined) return cachedNamespace;
  try {
    const source = process.platform === 'linux'
      ? readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim() + '/' + readlinkSync('/proc/self/ns/pid')
      : process.platform === 'darwin'
        ? spawnSync('/usr/sbin/sysctl', ['-n', 'kern.bootsessionuuid'], { encoding: 'utf8', timeout: 1000 }).stdout?.trim()
        : null;
    cachedNamespace = source ? createHash('sha256').update(source).digest('hex') : null;
  } catch { cachedNamespace = null; }
  return cachedNamespace;
}

function gone(identity) {
  const namespace = processNamespace();
  if (!namespace || identity?.namespace !== namespace || !uint(identity.pid) || identity.pid === 0) return false;
  try { process.kill(identity.pid, 0); } catch (error) { return error.code === 'ESRCH'; }
  return false;
}

function checkedFile(root, path) {
  contained(root, path);
  const stat = lstatSync(path);
  if (!stat.isFile() || stat.nlink !== 1) throw Error('Unexpected timeline file');
  return stat;
}

function readSmall(root, path, limit) {
  let fd;
  try {
    checkedFile(root, path);
    fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    const stat = fstatSync(fd);
    if (!stat.isFile() || stat.nlink !== 1 || stat.size > limit) return null;
    const bytes = Buffer.alloc(stat.size);
    const count = readSync(fd, bytes, 0, bytes.length, 0);
    return count === bytes.length ? bytes.toString('utf8') : null;
  } catch {}
  finally { if (fd !== undefined) closeSync(fd); }
  return null;
}

function readObject(root, path) {
  try { return JSON.parse(readSmall(root, path, 1024)); } catch { return null; }
}

function writeObject(root, path, data) {
  contained(root, path);
  if (!pathIgnored(root, path)) throw Error('Timeline path is not ignored');
  requireWritableStore(root);
  writeFileSync(path, JSON.stringify(data), { flag: 'wx', mode });
}

function git(root, args, input) {
  return spawnSync('git', args, { cwd: root, input, encoding: 'utf8', timeout: 1000, maxBuffer: 65536 });
}

function pathIgnored(root, path) {
  return git(root, ['check-ignore', '-q', '--', relative(root, path)]).status === 0;
}

function writableStore(root) {
  const ignored = git(root, ['check-ignore', '-q', '--', DIRECTORY + '/']);
  if (ignored.status !== 0) return false;
  const tracked = git(root, ['ls-files', '-z', '--', DIRECTORY + '/']);
  return tracked.status === 0 && tracked.stdout === '';
}

function requireWritableStore(root) {
  if (!writableStore(root)) throw Error('Timeline store is visible to Git');
}

function storage(root) {
  const store = contained(root, join(root, DIRECTORY));
  if (!writableStore(root)) return null;
  mkdirSync(store, { recursive: true, mode: 0o700 });
  return store;
}

function ignoredPaths(root, slot, id) {
  const base = `${DIRECTORY}/${slot}/${id}`;
  const files = ['owner.json', 'worker.json', 'settled.json', 'retired.json', id + '.jsonl'];
  for (const index of indices) {
    for (const name of ['owner.json', 'seal.json']) files.push(`instances/${index}/${name}`);
  }
  const paths = files.map(file => `${base}/${file}`);
  const checked = git(root, ['check-ignore', '--stdin', '-z'], paths.join('\0') + '\0');
  return checked.status === 0 && checked.stdout?.split('\0').filter(Boolean).length === paths.length;
}

export function timelineParent(input, id) {
  if (!uuid(id) || input?.id !== id) return null;
  if (input.kind === 'session') return { kind: 'session', id };
  if (input.kind !== 'consult') return null;
  if (isSlot(input.slot)) return { kind: 'consult', id, slot: input.slot };
  if (input.unrecorded === true) return { kind: 'consult', id, unrecorded: true };
  return null;
}

export function shellTimelineParent(env) {
  try {
    return timelineParent(JSON.parse(env.FKIT_CODEX_TIMELINE_PARENT ?? 'null'), env.FKIT_CODEX_RUN_ID);
  } catch { return null; }
}

function entries(root, store) {
  const found = [];
  for (const slot of slots) {
    const dir = join(store, String(slot));
    try {
      contained(root, dir);
      const names = readdirSync(dir, { withFileTypes: true });
      for (const item of names) {
        const id = item.name;
        if (!item.isDirectory() || !uuid(id)) continue;
        const path = join(dir, item.name);
        const retired = readObject(root, join(path, 'retired.json'));
        const meta = retired ?? readObject(root, join(path, 'owner.json'));
        if (meta?.id === id && meta.slot === slot) found.push({ ...meta, path, retired: Boolean(retired) });
      }
    } catch {}
  }
  return found;
}

function withoutMissing(action) {
  try { return action(); } catch (error) { if (error.code !== 'ENOENT') throw error; }
}

function leaseNames(root, entry) {
  return withoutMissing(() => readdirSync(contained(root, join(entry.path, 'gate')))) ?? [];
}

function canRetire(root, entry) {
  const terminal = readObject(root, join(entry.path, 'settled.json'));
  const worker = readObject(root, join(entry.path, 'worker.json'));
  if (!REASONS.has(terminal?.reason) && (!gone(entry.owner) || !gone(worker))) return false;
  try {
    return leaseNames(root, entry).every(index => indices.some(i => String(i) === index) &&
      gone(worker) && gone(readObject(root, join(entry.path, 'instances', index, 'owner.json'))));
  } catch { return false; }
}

function closeGate(root, entry) {
  const gate = contained(root, join(entry.path, 'gate'));
  const worker = readObject(root, join(entry.path, 'worker.json'));
  for (const index of leaseNames(root, entry)) {
    if (!indices.some(i => String(i) === index) || !gone(worker)) continue;
    const identity = readObject(root, join(entry.path, 'instances', index, 'owner.json'));
    if (gone(identity)) withoutMissing(() => rmdirSync(contained(root, join(gate, index))));
  }
  withoutMissing(() => rmdirSync(gate));
}

function claimLayout(root, path, id) {
  const dirs = [];
  const files = [];
  const recordFiles = new Set(['owner.json', 'worker.json', 'settled.json', 'retired.json', id + '.jsonl']);
  function list(dir, allowed) {
    for (const name of withoutMissing(() => readdirSync(contained(root, dir))) ?? []) {
      if (!allowed.has(name)) throw Error('Unowned timeline entry');
      const file = join(dir, name);
      checkedFile(root, file);
      files.push(file);
    }
  }
  const names = readdirSync(contained(root, path));
  for (const name of names) {
    const item = join(path, name);
    if (name === 'instances') {
      for (const index of readdirSync(contained(root, item))) {
        if (!indices.some(i => String(i) === index)) throw Error('Unowned timeline registration');
        list(join(item, index), new Set(['owner.json', 'seal.json']));
        dirs.push(join(item, index));
      }
      dirs.push(item);
    } else if (name === 'gate') {
      contained(root, item);
    } else {
      if (!recordFiles.has(name)) throw Error('Unowned timeline file');
      checkedFile(root, item);
      files.push(item);
    }
  }
  return { dirs, files };
}

function removeRetiredClaim(root, entry) {
  const { dirs, files } = claimLayout(root, entry.path, entry.id);
  for (const path of files.filter(file => file !== join(entry.path, 'retired.json'))) {
    withoutMissing(() => unlinkSync(contained(root, path)));
  }
  for (const dir of dirs) withoutMissing(() => rmdirSync(contained(root, dir)));
  withoutMissing(() => unlinkSync(contained(root, join(entry.path, 'retired.json'))));
  rmdirSync(contained(root, entry.path));
}

function cleanup(root, store, records) {
  requireWritableStore(root);
  const valid = records.filter(entry => !entry.retired);
  const parents = new Set(valid.filter(entry => entry.parent?.kind === 'consult').map(entry => entry.parent.id));
  const inactive = [];
  for (const entry of valid) {
    if (!canRetire(root, entry)) continue;
    // A descendant stays protected until no dispatcher can enter the parent's gate.
    if (parents.has(entry.id)) {
      let gate;
      try { gate = withoutMissing(() => lstatSync(contained(root, join(entry.path, 'gate')))); }
      catch { continue; }
      if (gate) {
        if (!gate.isDirectory() || !ignoredPaths(root, entry.slot, entry.id)) continue;
        requireWritableStore(root);
        try { closeGate(root, entry); } catch { continue; }
      }
    }
    inactive.push(entry);
  }
  const active = new Set(valid.filter(entry => !inactive.includes(entry)).map(entry => entry.id));
  const byId = new Map(valid.map(entry => [entry.id, entry]));
  const protectedIds = new Set();
  for (const entry of valid) {
    let parent = entry.parent;
    const visited = new Set();
    while (parent?.kind === 'consult' && !visited.has(parent.id)) {
      visited.add(parent.id);
      if (!byId.has(parent.id) || active.has(parent.id)) { protectedIds.add(entry.id); break; }
      parent = byId.get(parent.id).parent;
    }
  }
  const keep = new Set(inactive.slice().sort((a, b) => b.created - a.created).slice(0, KEEP).map(x => x.id));
  const depth = entry => {
    const parents = new Set();
    while (entry?.parent?.kind === 'consult' && !parents.has(entry.parent.id)) {
      parents.add(entry.parent.id);
      entry = byId.get(entry.parent.id);
    }
    return parents.size;
  };
  for (const entry of inactive.sort((a, b) => depth(b) - depth(a))) {
    if (protectedIds.has(entry.id) || (keep.has(entry.id) && Date.now() - entry.created <= MAX_AGE)) continue;
    if (!ignoredPaths(root, entry.slot, entry.id)) continue;
    requireWritableStore(root);
    try {
      claimLayout(root, entry.path, entry.id);
      closeGate(root, entry);
      if (entries(root, store).some(child => child.parent?.kind === 'consult' && child.parent.id === entry.id)) continue;
    } catch { continue; }
    requireWritableStore(root);
    try {
      renameSync(contained(root, join(entry.path, 'owner.json')), contained(root, join(entry.path, 'retired.json')));
      removeRetiredClaim(root, entry);
      rmdirSync(join(store, String(entry.slot)));
    } catch {}
  }
  for (const entry of records.filter(x => x.retired)) {
    if (!ignoredPaths(root, entry.slot, entry.id)) continue;
    requireWritableStore(root);
    try {
      removeRetiredClaim(root, entry);
      rmdirSync(join(store, String(entry.slot)));
    } catch {}
  }
}

function claims(root, store, id, role, parent, instance) {
  for (const slot of slots) {
    const dir = join(store, String(slot));
    try {
      contained(root, store);
      mkdirSync(dir, { mode: 0o700 });
    }
    catch (error) { if (error.code === 'EEXIST') continue; throw error; }
    const path = pathFor(store, { slot, id });
    const meta = { id, slot, role, parent, instance, owner: owner(process.pid), created: Date.now() };
    try {
      if (!ignoredPaths(root, slot, id)) { rmdirSync(dir); continue; }
      requireWritableStore(root);
      mkdirSync(path, { mode: 0o700 });
      mkdirSync(join(path, 'gate'), { mode: 0o700 });
      mkdirSync(join(path, 'instances'), { mode: 0o700 });
      writeObject(root, join(path, 'owner.json'), meta);
      return { ...meta, path };
    } catch (error) {
      try {
        withoutMissing(() => rmdirSync(contained(root, join(path, 'gate'))));
        withoutMissing(() => removeRetiredClaim(root, { path, id }));
        rmdirSync(dir);
      } catch {}
      throw error;
    }
  }
  return null;
}

export function registerTimelineInstance(root, parent) {
  if (!isSlot(parent?.slot)) return null;
  try {
    const store = storage(root);
    if (!store) return null;
    if (!ignoredPaths(root, parent.slot, parent.id)) return null;
    const path = contained(root, pathFor(store, parent));
    if (readObject(root, join(path, 'owner.json'))?.id !== parent.id) return null;
    for (const index of indices) {
      const dir = join(path, 'instances', String(index));
      try { mkdirSync(contained(root, dir), { mode: 0o700 }); }
      catch (error) { if (error.code === 'EEXIST') continue; throw error; }
      const lease = join(path, 'gate', String(index));
      const id = randomUUID();
      // mkdir and retirement's rmdir contend on the same gate.
      let leased = false;
      try {
        mkdirSync(contained(root, lease), { mode: 0o700 });
        leased = true;
        writeObject(root, join(dir, 'owner.json'), { ...owner(process.pid), id });
      } catch (error) {
        if (leased) withoutMissing(() => rmdirSync(contained(root, lease)));
        withoutMissing(() => rmdirSync(contained(root, dir)));
        throw error;
      }
      let started = 0, settled = 0, incomplete = false;
      return {
        id,
        start() { started++; },
        finish(ok) { settled++; incomplete ||= !ok; },
        seal() {
          try {
            writeObject(root, join(dir, 'seal.json'), { id, started, settled, incomplete, tick: now() });
            rmdirSync(contained(root, lease));
          } catch {}
        },
      };
    }
  } catch {}
  return null;
}

function validEvent(raw) {
  if (!EVENTS.has(raw?.event) || !uint(raw.seq) || !uint(raw.tick)) return null;
  return raw;
}

function compareTime(left, right) {
  if (left.tick !== right.tick) return Math.sign(left.tick - right.tick);
  if (!precise(left.orderNs) || !precise(right.orderNs)) return null;
  const a = BigInt(left.orderNs), b = BigInt(right.orderNs);
  return a === b ? 0 : a < b ? -1 : 1;
}

function readEvents(root, entry) {
  const input = readSmall(root, join(entry.path, entry.id + '.jsonl'), EVENT_LIMIT);
  if (input === null) return [];
  return input.split('\n').filter(Boolean).flatMap(line => {
    try { const item = validEvent(JSON.parse(line)); return item ? [item] : []; } catch { return []; }
  });
}

function ownWork(events, id, role, cutoff) {
  const index = events.findIndex(event => event.event === 'deadline');
  const observed = index === -1 ? events.filter(event => event.tick < cutoff) : events.slice(0, index);
  const last = observed.findLast(event => ['accepted', 'spawned', 'answer'].includes(event.event));
  return last ? { event: last.event, id, role, tick: last.tick, orderNs: last.orderNs, seq: last.seq, ageMs: cutoff - last.tick } : null;
}

function cutoffWork(root, store, claim, cutoff, evidence, fallback) {
  const namespace = processNamespace();
  let last = fallback;
  const direct = new Map();
  const unplaced = [];
  const all = entries(root, store).filter(entry => !entry.retired);
  const byId = new Map(all.map(entry => [entry.id, entry]));
  const registrations = indices.flatMap(index => {
    const identity = readObject(root, join(claim.path, 'instances', String(index), 'owner.json'));
    return uuid(identity?.id) && uint(identity.pid) ? [identity] : [];
  });
  const lateInstances = new Set((evidence?.after ?? []).flatMap(pid => {
    const matches = registrations.filter(identity => identity.pid === pid);
    return matches.length === 1 ? [matches[0].id] : [];
  }));
  const registered = registrations.filter(identity => !lateInstances.has(identity.id));
  const dispatcherSeals = indices.flatMap(index => {
    const dir = join(claim.path, 'instances', String(index));
    const seal = readObject(root, join(dir, 'seal.json'));
    return uuid(seal?.id) && !lateInstances.has(seal.id) ? [seal] : [];
  });
  let complete = Boolean(evidence?.mcp && evidence.shell && !evidence.boundary && registered.length === evidence.instances.length &&
    evidence.instances.every(pid => registered.some(identity => identity.pid === pid &&
      dispatcherSeals.some(seal => seal.id === identity.id && !seal.incomplete && seal.started === seal.settled))));
  const directCount = new Map();
  for (const entry of all) {
    const visited = new Set([entry.id]);
    let directChild = entry;
    while (directChild?.parent?.kind === 'consult' && directChild.parent.id !== claim.id && !visited.has(directChild.parent.id)) {
      visited.add(directChild.parent.id);
      directChild = byId.get(directChild.parent.id);
    }
    const parent = directChild?.parent;
    if (parent?.kind !== 'consult' || parent.id !== claim.id || !ROLES.includes(entry.role)) continue;
    if (lateInstances.has(directChild.instance)) continue;
    const childEvents = readEvents(root, entry);
    const accepted = childEvents.find(x => x.event === 'nested-start');
    const settled = childEvents.find(x => x.event === 'nested-finish');
    const sameClock = namespace && entry.owner?.namespace === namespace;
    if (!sameClock && (!evidence || entry.owner?.namespace && entry.owner.namespace !== namespace)) {
      complete = false;
      if (accepted) unplaced.push({ id: entry.id, role: entry.role, completed: Boolean(settled) });
      continue;
    }
    if (entry.parent?.id === claim.id) {
      const startedAt = accepted ? compareTime(accepted, cutoff) : null;
      const settledAt = settled ? compareTime(settled, cutoff) : null;
      const unregisteredAfterCutoff = entry.instance === null && startedAt > 0;
      if (!accepted || (!settled && !unregisteredAfterCutoff) ||
        childEvents.some((event, index) => event.seq !== index + 1)) complete = false;
      directCount.set(entry.instance, (directCount.get(entry.instance) ?? 0) + 1);
      if (accepted && (startedAt === null || startedAt === 0 ||
        startedAt < 0 && settled && (settledAt === null || settledAt === 0))) {
        complete = false;
        unplaced.push({ id: entry.id, role: entry.role, completed: Boolean(settled) });
      } else if (startedAt < 0) {
        direct.set(entry.id, { id: entry.id, role: entry.role, completed: settledAt < 0 });
      }
    }
    for (const event of childEvents.filter(item => ['nested-start', 'spawned', 'answer', 'nested-finish'].includes(item.event))) {
      const relation = last ? compareTime(event, last) : 1;
      if (compareTime(event, cutoff) < 0 && (relation > 0 || relation === 0 && entry.id === last?.id && event.seq > last.seq)) {
        last = { event: event.event, id: entry.id, role: entry.role, tick: event.tick,
          orderNs: precise(event.orderNs) ? event.orderNs : undefined, seq: event.seq, ageMs: cutoff.tick - event.tick };
      }
    }
  }
  if (dispatcherSeals.some(seal => seal.started !== (directCount.get(seal.id) ?? 0))) complete = false;
  const completed = [...direct.values()].filter(x => x.completed).map(({ id, role }) => ({ id, role }));
  const outstanding = [...direct.values()].filter(x => !x.completed).map(({ id, role }) => ({ id, role }));
  return { completed, outstanding, unplaced, complete, last };
}

export function startConsultTimeline({ root, id, role, parent = null, registration = null }) {
  if (!uuid(id) || !ROLES.includes(role)) throw Error('Invalid consult identity');
  const acceptedNs = process.hrtime.bigint();
  const acceptedTick = Number(acceptedNs / 1000000n);
  const events = [];
  let store, claim, journal, worker, written = 0, degraded = false, ended = false, workerStored = false;
  try {
    store = storage(root);
    if (store && (!isSlot(parent?.slot) || registration)) {
      cleanup(root, store, entries(root, store));
      claim = claims(root, store, id, role, parent, registration?.id ?? null);
      if (claim) journal = join(claim.path, id + '.jsonl');
    }
  } catch {}
  degraded = !claim;
  registration?.start();
  function persistWorker() {
    if (!claim || !worker || workerStored) return;
    try {
      writeObject(root, join(claim.path, 'worker.json'), worker);
      workerStored = true;
    } catch { degraded = true; }
  }
  function record(event, { tick, orderNs, pid, code, signal, delivered, forced, response, reason, deadlineMs, snapshot } = {}) {
    const sample = process.hrtime.bigint();
    const sampleTick = Number(sample / 1000000n);
    tick ??= sampleTick;
    orderNs ??= tick === sampleTick ? String(sample) : undefined;
    const row = { event, run: id, role, seq: events.length + 1, utc: new Date().toISOString(), tick, elapsedMs: Math.max(0, tick - acceptedTick) };
    if (precise(orderNs)) row.orderNs = orderNs;
    if (uint(pid) && event === 'spawned') {
      row.pid = pid;
      worker = owner(pid);
    }
    if (Number.isSafeInteger(code)) row.code = code;
    if (SIGNALS.has(signal)) row.signal = signal;
    if (typeof delivered === 'boolean') row.delivered = delivered;
    if (typeof forced === 'boolean') row.forced = forced;
    if (['observed', 'absent', 'unknown'].includes(response)) row.response = response;
    if (REASONS.has(reason)) row.reason = reason;
    if (uint(deadlineMs)) row.deadlineMs = deadlineMs;
    if (snapshot) row.snapshot = snapshot;
    events.push(row);
    if (!journal || degraded) return;
    const line = JSON.stringify(row) + '\n';
    const size = Buffer.byteLength(line);
    if (written + size > EVENT_LIMIT) { degraded = true; return; }
    try {
      contained(root, journal);
      if (!pathIgnored(root, journal)) { degraded = true; return; }
      if (written) checkedFile(root, journal);
      requireWritableStore(root);
      const flags = constants.O_WRONLY | constants.O_APPEND | constants.O_NOFOLLOW | (written ? 0 : constants.O_CREAT | constants.O_EXCL);
      appendFileSync(journal, line, { flag: flags, mode });
      written += size;
    } catch { degraded = true; }
    if (row.pid) persistWorker();
  }
  const acceptance = { tick: acceptedTick, orderNs: String(acceptedNs) };
  record('accepted', acceptance);
  if (parent?.kind === 'consult') record('nested-start', acceptance);
  return {
    id,
    parent: claim ? { kind: 'consult', id, slot: claim.slot } : { kind: 'consult', id, unrecorded: true },
    record,
    finish(reason, status = {}, expiry, evidence) {
      if (ended) return;
      ended = true;
      let snapshot = null;
      if (expiry) {
        const last = ownWork(events, id, role, expiry.tick);
        const detail = claim ? cutoffWork(root, store, claim, expiry, evidence, last) : {
          completed: [], outstanding: [], unplaced: [], complete: false, last,
        };
        snapshot = { ...detail, deadlineMs: expiry.deadlineMs, response: expiry.response };
        record('deadline-snapshot', { snapshot, reason });
      }
      if (parent?.kind === 'consult') record('nested-finish', { ...status, reason });
      record('settled', { ...status, reason });
      if (claim) {
        // A partial journal can still supply truthful evidence for retention.
        try {
          if (degraded && !ignoredPaths(root, claim.slot, id)) throw Error('Timeline paths are visible to Git');
          persistWorker();
          writeObject(root, join(claim.path, 'settled.json'), { reason });
          cleanup(root, store, entries(root, store));
        } catch { degraded = true; }
      }
      registration?.finish(!degraded);
      return {
        id, reason, degraded, snapshot,
        code: Number.isSafeInteger(status.code) ? status.code : undefined,
        signal: SIGNALS.has(status.signal) ? status.signal : undefined,
        response: ['observed', 'absent', 'unknown'].includes(status.response) ? status.response : 'unknown',
      };
    },
  };
}
