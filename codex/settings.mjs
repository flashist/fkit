import { spawnSync } from 'node:child_process';
import {
  closeSync, constants, existsSync, fstatSync, lstatSync, mkdirSync, openSync, readFileSync, readSync,
  renameSync, rmSync, statSync, unlinkSync, writeFileSync, writeSync,
} from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { randomUUID } from 'node:crypto';

export const ROLES = ['lead', 'producer', 'coder', 'architect', 'reviewer', 'adversarial-reviewer', 'wiki'];
export const RUNTIMES = ['codex', 'claude'];
export const EFFORTS = ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max', 'ultra'];

export function contained(root, path, observation) {
  const base = resolve(root), target = resolve(path), rel = relative(base, target);
  if (rel.startsWith(`..${sep}`) || rel === '..' || rel.startsWith(sep)) throw Error(`Path escapes project: ${path}`);
  let at = base;
  for (const part of ['.', ...rel.split(sep).filter(Boolean)]) {
    if (part !== '.') at = join(at, part);
    try {
      const st = lstatSync(at, observation ? { bigint: true } : undefined);
      if (observation && at === base) observation.dir = identity(st);
      if (st.isSymbolicLink()) throw Error(`Refusing symlink: ${at}`);
      if (at !== target && !st.isDirectory()) throw Error(`Expected directory: ${at}`);
    } catch (e) { if (e.code !== 'ENOENT') throw e; }
  }
  return target;
}

export function atomicWrite(root, path, text, mode) {
  contained(root, path);
  if (existsSync(path) && !lstatSync(path).isFile()) throw Error(`Expected regular file: ${path}`);
  mkdirSync(dirname(path), { recursive: true });
  const temp = join(dirname(path), `.fkit-${randomUUID()}.tmp`);
  const permissions = mode ?? (existsSync(path) ? lstatSync(path).mode & 0o777 : 0o600);
  try {
    writeFileSync(temp, text, { flag: 'wx', mode: permissions });
    renameSync(temp, path);
  } finally {
    rmSync(temp, { force: true });
  }
}

function choice(value, label, partial = false) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error(`${label} must be an object`);
  for (const key of Object.keys(value)) if (!['runtime', 'model', 'reasoningEffort'].includes(key)) throw Error(`Unknown ${label} field: ${key}`);
  if (value.runtime !== undefined && !RUNTIMES.includes(value.runtime)) throw Error(`${label}: runtime must be codex or claude`);
  if (!partial && !RUNTIMES.includes(value.runtime)) throw Error('default.runtime must be codex or claude');
  if (value.model !== undefined && value.model !== null && (typeof value.model !== 'string' || !value.model.trim() || /[\r\n\0]/.test(value.model))) throw Error(`${label}.model must be a nonempty ID or null`);
  if (value.reasoningEffort != null && !EFFORTS.includes(value.reasoningEffort)) throw Error(`Invalid ${label}.reasoningEffort`);
}

export function validateSettings(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.schemaVersion !== 1) throw Error('Expected model settings schemaVersion 1');
  for (const key of Object.keys(value)) if (!['schemaVersion', 'default', 'roles'].includes(key)) throw Error(`Unknown settings field: ${key}`);
  choice(value.default, 'default');
  if (value.default.runtime === 'claude' && value.default.reasoningEffort !== undefined) throw Error('default.reasoningEffort is currently supported only for Codex');
  if (!value.roles || typeof value.roles !== 'object' || Array.isArray(value.roles)) throw Error('roles must be an object');
  for (const [role, override] of Object.entries(value.roles)) {
    if (!ROLES.includes(role)) throw Error(`Unknown role: ${role}`);
    choice(override, `roles.${role}`, true);
  }
  for (const role of ROLES) {
    const resolved = effectiveSettings(value, role);
    if (resolved.runtime === 'claude' && resolved.reasoningEffort !== undefined) throw Error(`${role}: reasoningEffort is currently supported only for Codex`);
  }
  return value;
}

export function settingsPath(root, observation) { return contained(root, join(root, '.fkit/model-settings.json'), observation); }
export function hasSettings(root) {
  const path = settingsPath(root);
  if (!existsSync(path)) return false;
  if (!lstatSync(path).isFile()) throw Error(`Expected regular file: ${path}`);
  return true;
}
export function loadSettings(root, observation) {
  const path = settingsPath(root, observation);
  if (!hasSettings(root)) return { schemaVersion: 1, default: { runtime: 'codex', model: null }, roles: {} };
  try { return validateSettings(JSON.parse(readFileSync(path, 'utf8'))); }
  catch (error) { throw Error(`Invalid model settings at ${path}: ${error.message}. Correct this file, then rerun configure.`); }
}
export function saveSettings(root, value) { atomicWrite(root, settingsPath(root), `${JSON.stringify(validateSettings(value), null, 2)}\n`); }
export function effectiveSettings(value, role) {
  if (!ROLES.includes(role)) throw Error(`Unknown role: ${role}`);
  const override = value.roles[role];
  const base = override?.runtime && override.runtime !== value.default.runtime ? { runtime: override.runtime, model: null } : value.default;
  return { model: null, ...base, ...override };
}

const localFile = 'auto-board';
const ignoreFile = '.gitignore';
const ignoreRule = '.fkit/';
const skillsRule = '.agents/skills/fkit-*/';
const flags = constants.O_NOFOLLOW | constants.O_NONBLOCK;
const info = path => lstatSync(path, { bigint: true, throwIfNoEntry: false });
const identity = st => st && `${st.dev}:${st.ino}`;
const version = st => st && `${identity(st)}:${st.size}:${st.ctimeNs}:${st.mtimeNs}`;
function requireSafe(ok, message = 'Project or local state changed. Retry with a physical checkout path.') {
  if (!ok) throw Error(message);
}

function directory(path) {
  const st = info(path);
  requireSafe(st?.isDirectory(), 'Expected a physical directory without symlinks');
  return identity(st);
}

export function physicalRoot(raw) {
  requireSafe(raw);
  const path = raw.startsWith('/') ? raw : process.cwd() + '/' + raw;
  let prefix = '';
  for (const part of path.split('/')) {
    if (!part) continue;
    prefix += '/' + part;
    directory(prefix);
  }
  const root = resolve(path);
  const pin = directory(root);
  requireSafe(pin === identity(statSync(path, { bigint: true })));
  return { path, root, pin };
}

function singleFile(st) {
  requireSafe(st?.isFile() && st.nlink === 1n, 'Expected a regular file without links');
  return st;
}

export function localRead(name, limit) {
  let before = info(name);
  if (!before) return {};
  singleFile(before);
  const fd = openSync(name, flags | constants.O_RDONLY);
  try {
    // Setup and a preference save can each append while the other is checking the rule.
    let retries = name === ignoreFile ? 2 : 0;
    const stable = () => {
      const file = singleFile(fstatSync(fd, { bigint: true }));
      const current = singleFile(info(name));
      if (version(file) === version(before) && version(current) === version(before)) return true;
      requireSafe(retries > 0 && identity(file) === identity(before) && identity(current) === identity(before)
        && (version(file) === version(before) || file.size > before.size)
        && (version(current) === version(file) || current.size > file.size));
      retries--;
      before = current;
      return false;
    };
    for (;;) {
      if (!stable()) continue;
      requireSafe(before.size <= limit, 'Local file too large');
      const bytes = Buffer.alloc(Number(before.size) + 1);
      let size = 0;
      while (size < bytes.length) {
        const n = readSync(fd, bytes, size, bytes.length - size, size);
        if (!n) break;
        size += n;
      }
      requireSafe(BigInt(size) >= before.size);
      if (!stable()) continue;
      requireSafe(BigInt(size) === before.size);
      return { bytes: bytes.subarray(0, size), version: version(before), id: identity(before) };
    }
  } finally { closeSync(fd); }
}

function ignoreState(rule) {
  const { bytes, id } = localRead(ignoreFile, 8 << 20);
  return { id, included: bytes && ('\n' + bytes.toString('latin1') + '\n').includes('\n' + rule + '\n') };
}

function appendRule(rule, verify) {
  const previous = ignoreState(rule);
  if (previous.included) return previous.id;
  verify();
  const mode = flags | constants.O_APPEND | constants.O_WRONLY;
  let fd;
  try {
    fd = openSync(ignoreFile, previous.id ? mode : mode | constants.O_CREAT | constants.O_EXCL, 0o644);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    fd = openSync(ignoreFile, mode);
  }
  try {
    const id = identity(singleFile(fstatSync(fd, { bigint: true })));
    requireSafe(!previous.id || id === previous.id);
    verify();
    requireSafe(id === identity(singleFile(info(ignoreFile))));
    const line = Buffer.from('\n' + rule + '\n');
    requireSafe(writeSync(fd, line) === line.length);
    const after = ignoreState(rule);
    requireSafe(after.id === id && after.included);
    return id;
  } finally { closeSync(fd); }
}

function gitState(ignored) {
  const run = (...args) => spawnSync('git', args, {
    encoding: 'utf8', timeout: 2000, killSignal: 'SIGKILL', maxBuffer: 65536,
    env: { PATH: process.env.PATH, LC_ALL: 'C', GIT_OPTIONAL_LOCKS: '0', GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' },
  });
  const repo = run('rev-parse', '--is-inside-work-tree');
  if (!repo.error && repo.status === 128 && /^fatal: not a git repository/m.test(repo.stderr)) {
    for (let at = process.cwd(); ; at = dirname(at)) {
      requireSafe(!info(join(at, '.git')), 'Cannot verify Git checkout');
      if (at === dirname(at)) return false;
    }
  }
  requireSafe(!repo.error && repo.status === 0 && repo.stdout === 'true\n', 'Cannot verify Git checkout');
  const tracked = run('ls-files', '-z', '--', ':(icase,literal).fkit/auto-board');
  requireSafe(!tracked.error && tracked.status === 0 && tracked.stdout === '', 'Verify Git and untrack .fkit/auto-board including case aliases');
  if (ignored) {
    const check = run('check-ignore', '-q', '--', '.fkit/auto-board');
    requireSafe(!check.error && check.status === 0, 'Repair .gitignore so Git ignores .fkit/auto-board');
  }
  return true;
}

// A renamed ancestor must never redirect a pending write or cleanup into its replacement.
export function manageLocal({ path, pin, state, operation, value }) {
  const verify = () => {
    requireSafe(directory('.') === pin && physicalRoot(path).pin === pin);
    if (operation !== 'skills') requireSafe((info('.fkit') ? directory('.fkit') : null) === state);
  };
  verify();
  if (operation === 'verify') {
    const current = ignoreState(ignoreRule);
    requireSafe(current.id === value.ignore && current.included && gitState(true) === value.git);
    verify();
    return true;
  }
  if (operation === 'skills') return appendRule(skillsRule, verify);
  const inState = fn => {
    verify();
    process.chdir('.fkit');
    try {
      requireSafe(directory('.') === state && directory('..') === pin);
      return fn();
    } finally { process.chdir('..'); verify(); }
  };
  function read() {
    const previous = localRead(localFile, 4);
    const text = previous.bytes?.toString('latin1');
    requireSafe(text === undefined || /^(on|off)\n?$/.test(text), 'Expected on or off in .fkit/auto-board');
    return { version: previous.version, value: text?.trim() };
  }
  const previous = state ? inState(read) : {};
  verify();
  if (operation === 'read') return previous;
  requireSafe(operation === 'save' && ['on', 'off'].includes(value));
  const git = gitState(false);
  const ignore = appendRule(ignoreRule, verify);
  function verifySave() {
    verify();
    const current = ignoreState(ignoreRule);
    requireSafe(current.id === ignore && current.included && gitState(true) === git);
    verify();
  }
  verifySave();
  if (!state) {
    mkdirSync('.fkit', { mode: 0o700 });
    state = directory('.fkit');
  }
  const installed = inState(() => {
    const temp = '.auto-board-' + randomUUID();
    const fd = openSync(temp, flags | constants.O_CREAT | constants.O_EXCL | constants.O_WRONLY, 0o600);
    const id = identity(fstatSync(fd, { bigint: true }));
    let moved = false;
    try {
      const bytes = Buffer.from(value + '\n');
      requireSafe(writeSync(fd, bytes) === bytes.length);
      localSettings({ path, root: '..', pin }, 'verify', { ignore, git }, state);
      requireSafe(directory('.') === state && directory('..') === pin);
      requireSafe(read().version === previous.version && identity(singleFile(info(temp))) === id);
      requireSafe(directory('.') === state && directory('../.fkit') === state && physicalRoot(path).pin === pin);
      renameSync(temp, localFile);
      moved = true;
      requireSafe(identity(info(localFile)) === id && read().value === value);
      return version(info(localFile));
    } finally {
      closeSync(fd);
      if (!moved && directory('.') === state && identity(info(temp)) === id) unlinkSync(temp);
    }
  });
  verifySave();
  const saved = inState(read);
  requireSafe(saved.value === value && saved.version === installed);
  return saved;
}

export function localSettings(selection, operation, value, expected) {
  const { root, pin } = selection;
  if (operation === 'skills' && directory('.') === pin && ignoreState(skillsRule).included) {
    requireSafe(physicalRoot(selection.path).pin === pin);
    return;
  }
  const dir = join(root, '.fkit');
  const state = expected ?? (operation !== 'skills' && info(dir) ? directory(dir) : null);
  const result = spawnSync(process.execPath, ['--input-type=module', '-e',
    'import {manageLocal} from ' + JSON.stringify(import.meta.url) + ';' +
    'try { console.log(JSON.stringify(manageLocal(JSON.parse(process.argv[1])))) } catch(e) { console.error(e.message); process.exitCode=1 }',
    JSON.stringify({ ...selection, pin, state, operation, value })], {
    cwd: root, env: { PATH: process.env.PATH }, encoding: 'utf8', timeout: 15000, killSignal: 'SIGKILL',
  });
  requireSafe(!result.error && result.status === 0, result.stderr?.trim() || 'Local settings unavailable');
  return JSON.parse(result.stdout);
}
