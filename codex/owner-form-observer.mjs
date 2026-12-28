import { closeSync, fstatSync, lstatSync, readFileSync, writeSync } from 'node:fs';
import { Socket } from 'node:net';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { contained, physicalRoot } from './settings.mjs';

export const limit = 90000;
export const maxRows = 64;
export const maxBytes = 4096;
export const maxLine = 128;
export const now = () => Number(process.hrtime.bigint() / 1000000n);

const outcomes = new Set([
  'registered', 'dispatch', 'written', 'backpressure', 'write-failed',
  'ingress', 'matched', 'stale', 'valid-envelope', 'invalid-envelope', 'rpc-error',
  'deadline', 'timer', 'cancelled', 'removed', 'withdraw', 'withdraw-written',
  'withdraw-backpressure', 'withdraw-failed', 'resolved', 'rejected',
  'valid-action', 'invalid-action', 'valid-answer', 'invalid-answer', 'cleanup', 'complete',
]);

export function validRow(row) {
  return row && Object.keys(row).length === 4 && ['menu', 'text'].includes(row.step) &&
    Number.isSafeInteger(row.elapsed) && row.elapsed >= 0 && row.elapsed < limit &&
    Number.isSafeInteger(row.sequence) && row.sequence > 0 && row.sequence <= maxRows &&
    outcomes.has(row.outcome);
}

const explanation = 'Explain more, then ask again';
const exercise = {
  name: 'fkit_ask_owner',
  arguments: {
    question: 'Synthetic form check. No decision. Which sample is visible?',
    options: ['Blue square', 'Green circle', explanation],
    explanation,
  },
};

export function matchesExercise(request) {
  return request.jsonrpc === '2.0' && request.method === 'tools/call' &&
    (Number.isSafeInteger(request.id) || typeof request.id === 'string' && request.id.length > 0) &&
    Object.keys(request).length === 4 && isDeepStrictEqual(request.params, exercise);
}

// Private, single-use descriptor transfer across stock MCP startup is unverified.
export function diagnosticBoundary() {
  return undefined;
}

export function isolatedRoot(root, boundary) {
  if (!boundary || boundary.ready() !== true) return false;
  const physical = physicalRoot(root);
  if (physical.root !== root || boundary.isolated(physical.pin) !== true) return false;
  const path = contained(root, join(root, 'ai-agents/knowledge-base/PROJECT.md'));
  if (!lstatSync(path).isFile()) return false;
  const project = readFileSync(path, 'utf8');
  return !!project.trim() && !/fkit:uninitialized|# <Project name>/.test(project);
}

export function privatePipe(stat, links) {
  return stat.isFIFO() && stat.uid === process.getuid() && (stat.mode & 0o7777) === 0o600 && stat.nlink === links;
}

export function adoptPipe(fd) {
  if (!(fd > 2) || !privatePipe(fstatSync(fd), 0)) throw Error('Private pipe unavailable');
  // Child stdio inheritance can clear O_NONBLOCK. Let libuv reopen the handle without starting stream I/O.
  return new Socket({ fd, readable: false, writable: false, pauseOnCreate: true });
}

export function observeForm(writer) {
  if (!Number.isSafeInteger(writer?.fd) || writer.fd <= 2) return;
  const start = now();
  let sequence = 0, bytes = 0, stopped = false, timer, pulse, pipe;
  function stop() {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    clearInterval(pulse);
    try { if (pipe) pipe.destroy(); else closeSync(writer.fd); } catch {}
    try { writer.close(); } catch {}
  }
  function alive() {
    if (stopped) return false;
    try {
      if (now() - start < limit && writer.alive() === true) return true;
    } catch {}
    stop();
    return false;
  }
  function event(step, outcome) {
    if (!alive()) return;
    try {
      const row = { step, elapsed: now() - start, sequence: ++sequence, outcome };
      if (!validRow(row)) return stop();
      const line = JSON.stringify(row) + '\n';
      bytes += line.length;
      if (line.length > maxLine || bytes > maxBytes || !alive() || writeSync(writer.fd, line) !== line.length) return stop();
      if (outcome === 'complete') stop();
    } catch { stop(); }
  }
  try {
    pipe = adoptPipe(writer.fd);
    pipe.on('error', stop);
    if (writer.ready() !== true || !alive()) return stop();
    timer = setTimeout(stop, limit).unref();
    pulse = setInterval(alive, 250).unref();
    writer.onLoss(stop);
    return { event, stop, alive };
  } catch { stop(); }
}
