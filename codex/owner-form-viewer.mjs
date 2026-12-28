import { spawnSync } from 'node:child_process';
import {
  closeSync, constants, fstatSync, lstatSync, mkdtempSync, openSync, readSync,
  realpathSync, rmdirSync, unlinkSync, writeSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { isatty } from 'node:tty';
import { adoptPipe, diagnosticBoundary, limit, maxBytes, maxLine, maxRows, now, privatePipe, validRow } from './owner-form-observer.mjs';

const setupLimit = 3000;
const heartbeat = 250;
const grace = 1500;
const same = (a, b) => a && b && a.dev === b.dev && a.ino === b.ino;
const close = fd => { if (fd > 2) try { closeSync(fd); } catch {} };
const requireSafe = ok => { if (!ok) throw Error('Private viewer unavailable'); };

function channel(root, deadline) {
  const base = realpathSync(tmpdir());
  const project = realpathSync(root);
  requireSafe(base !== project && !base.startsWith(project + sep) && project !== sep &&
    constants.O_NOFOLLOW && constants.O_NONBLOCK);
  const dir = mkdtempSync(join(base, 'fkit-form-'));
  const path = join(dir, 'events');
  let directory, pipe, read, write;
  try {
    directory = lstatSync(dir);
    requireSafe(directory.isDirectory() && directory.uid === process.getuid() && (directory.mode & 0o7777) === 0o700);
    const remaining = deadline - now();
    requireSafe(remaining > 0);
    const result = spawnSync('/usr/bin/mkfifo', ['-m', '600', path], {
      stdio: 'ignore', env: {}, timeout: remaining, killSignal: 'SIGKILL',
    });
    requireSafe(result.status === 0);
    pipe = lstatSync(path);
    requireSafe(privatePipe(pipe, 1) && same(directory, lstatSync(dir)));
    const flags = constants.O_NOFOLLOW | constants.O_NONBLOCK;
    read = openSync(path, constants.O_RDONLY | flags);
    write = openSync(path, constants.O_WRONLY | flags);
    requireSafe(read > 2 && write > 2 && same(directory, lstatSync(dir)) &&
      [fstatSync(read), fstatSync(write), lstatSync(path)].every(s => privatePipe(s, 1) && same(s, pipe)));
    unlinkSync(path);
    requireSafe([read, write].every(fd => privatePipe(fstatSync(fd), 0)) && same(directory, lstatSync(dir)));
    rmdirSync(dir);
    requireSafe(now() < deadline);
    return { read, write };
  } catch {
    close(read);
    close(write);
    try {
      if (same(directory, lstatSync(dir))) {
        if (pipe && privatePipe(pipe, 1) && same(pipe, lstatSync(path))) unlinkSync(path);
        rmdirSync(dir);
      }
    } catch {}
    throw Error('Private viewer unavailable');
  }
}

export function supervise(root, startViewer, startServer) {
  const deadline = now() + setupLimit;
  const ends = channel(root, deadline);
  let viewer, server, watchdog, last, stopped = false;
  function stop() {
    if (stopped) return;
    stopped = true;
    clearInterval(watchdog);
    close(ends.write);
    ends.write = undefined;
    try { if (server?.connected) server.disconnect(); } catch {}
    try { if (viewer?.connected) viewer.disconnect(); } catch {}
    if (viewer && viewer.exitCode === null && !viewer.signalCode) {
      const kill = setTimeout(() => viewer.kill('SIGKILL'), grace);
      viewer.once('exit', () => clearTimeout(kill));
    }
  }
  function expired() {
    const time = now();
    return last === undefined ? time >= deadline : time - last >= grace || time >= deadline + limit;
  }
  try {
    viewer = startViewer(ends.read);
    viewer.once('error', stop).once('exit', stop).once('disconnect', stop);
    watchdog = setInterval(() => { if (expired()) stop(); }, heartbeat);
    viewer.on('message', signal => {
      if (stopped) return;
      try {
        if (expired() || signal !== (server ? 'alive' : 'ready')) return stop();
        last = now();
        if (!server) {
          server = startServer(ends.write, deadline);
          close(ends.write);
          ends.write = undefined;
          server.once('error', stop);
          if (!server.connected || now() >= deadline || expired()) return stop();
        }
        if (server.connected && !server.send({ signal, time: last }, error => { if (error) stop(); })) stop();
      } catch { stop(); }
    });
    return stop;
  } catch {
    stop();
    throw Error('Private viewer unavailable');
  } finally { close(ends.read); }
}

export function receiveWriter(fd, deadline, start) {
  let last, lost, timer, active = false, closed = false;
  function alive() {
    const time = now();
    return !closed && process.connected && (active || time < deadline) &&
      (last === undefined || time - last < grace);
  }
  function disconnect() {
    if (closed) return;
    closed = true;
    clearInterval(timer);
    process.off('message', signal);
    process.off('disconnect', stop);
    if (process.connected) process.disconnect();
  }
  function stop() {
    if (closed) return;
    disconnect();
    if (lost) lost();
    else close(fd);
  }
  function signal(message) {
    if (!alive() || message?.signal !== (last === undefined ? 'ready' : 'alive') ||
        !Number.isSafeInteger(message.time) || message.time < deadline - setupLimit ||
        message.time > now() || now() - message.time >= grace) return stop();
    const first = last === undefined;
    last = message.time;
    if (first) {
      try {
        if (!alive()) return stop();
        start({ fd, ready: alive, alive, close: disconnect, onLoss: fn => { lost = fn; } });
        if (!lost || !alive()) return stop();
        active = true;
      } catch { stop(); }
    }
  }
  if (!Number.isSafeInteger(deadline) || deadline > now() + setupLimit || !alive()) return stop();
  timer = setInterval(() => { if (!alive()) stop(); }, heartbeat);
  process.once('disconnect', stop).on('message', signal);
}

function terminal(device) {
  requireSafe(device?.fd > 2 && isatty(device.fd) && diagnosticBoundary()?.privateDisplay(device) === true);
  const fd = device.fd;
  function draw(text) {
    const bytes = Buffer.from(text);
    requireSafe(writeSync(fd, bytes) === bytes.length);
  }
  return {
    show: row => draw(row + '\r\n'),
    clear: () => { try { draw('\x1b[2J\x1b[H'); } finally { close(fd); } },
  };
}

const afterSettlement = { cancelled: 'cancelled', cleanup: 'cleanup' };
const transitions = {
  start: { registered: 'registered' },
  registered: { dispatch: 'dispatch' },
  dispatch: { written: 'pending', backpressure: 'pending', 'write-failed': 'reject' },
  pending: { matched: 'matched', timer: 'expire', cancelled: 'cancelling' },
  matched: { 'valid-envelope': 'valid', 'invalid-envelope': 'invalid' },
  valid: { deadline: 'late', 'rpc-error': 'reject', removed: 'resolving' },
  invalid: { deadline: 'expire', removed: 'rejecting' },
  late: { 'rpc-error': 'reject', removed: 'rejecting' },
  reject: { removed: 'rejecting' },
  expire: { removed: 'withdrawing' },
  cancelling: { removed: 'cancelRemoved' },
  cancelRemoved: { withdraw: 'withdraw', rejected: 'rejected' },
  withdrawing: { withdraw: 'withdraw' },
  withdraw: { 'withdraw-written': 'rejecting', 'withdraw-backpressure': 'rejecting', 'withdraw-failed': 'rejecting' },
  rejecting: { rejected: 'rejected' },
  resolving: { resolved: 'resolved' },
  rejected: afterSettlement,
  resolved: { 'valid-action': 'valid-action', 'invalid-action': 'invalid-action', cancelled: 'cancelled' },
  cancelled: afterSettlement,
  'valid-action': { ...afterSettlement, 'valid-answer': 'valid-answer', 'invalid-answer': 'invalid-answer' },
  'invalid-action': afterSettlement,
  'valid-answer': { cleanup: 'cleanup' },
  'invalid-answer': { cleanup: 'cleanup' },
  cleanup: { complete: 'complete' },
};

export function view(fd, device) {
  const deadline = now() + limit;
  const buffer = Buffer.alloc(maxLine);
  let pipe, display, poll, pulse, stopped = false, previous, bytes = 0, pending = '';
  let step = 'menu', phase = 'start', ingress;
  function finish(clean = false) {
    if (stopped) return;
    stopped = true;
    clearInterval(poll);
    clearInterval(pulse);
    if (pipe) pipe.destroy();
    else close(fd);
    buffer.fill(0);
    pending = '';
    try {
      if (clean && previous?.outcome === 'complete' && now() < deadline) display.show('COMPLETE');
    } catch {} finally {
      previous = undefined;
      if (!display) close(device?.fd);
      try { display?.clear(); } catch {}
      if (process.connected) process.disconnect();
    }
  }
  function signal(message) {
    try {
      if (now() >= deadline || !process.connected || !process.send(message, error => { if (error) finish(); })) finish();
    } catch { finish(); }
  }
  function accept(line) {
    const row = JSON.parse(line);
    requireSafe(validRow(row) && JSON.stringify(row) === line && now() < deadline &&
      row.sequence === (previous?.sequence ?? 0) + 1 && row.sequence <= maxRows &&
      row.elapsed >= (previous?.elapsed ?? 0) && previous?.outcome !== 'complete');
    if (ingress) {
      const waiting = ingress === step && phase === 'pending';
      requireSafe(row.step === ingress && row.outcome === (waiting ? 'matched' : 'stale'));
      ingress = undefined;
    } else requireSafe(row.outcome !== 'stale' && row.outcome !== 'matched');
    if (row.outcome === 'ingress') {
      requireSafe(['pending', 'resolved', 'rejected', 'cancelled', 'valid-action', 'invalid-action'].includes(phase) &&
        (step === 'text' || row.step === step));
      ingress = row.step;
    } else if (row.outcome !== 'stale') {
      if (row.step !== step) {
        requireSafe(row.step === 'text' && phase === 'valid-answer');
        step = 'text';
        phase = 'start';
      }
      phase = transitions[phase][row.outcome];
      requireSafe(phase);
    }
    if (row.outcome !== 'complete') display.show(line);
    previous = row;
  }
  function read() {
    if (now() >= deadline || !process.connected) return finish();
    let count;
    try { count = readSync(fd, buffer); } catch (error) {
      if (error.code !== 'EAGAIN') finish();
      return;
    }
    try {
      if (!count) return finish(!pending);
      bytes += count;
      requireSafe(bytes <= maxBytes);
      for (const byte of buffer.subarray(0, count)) {
        requireSafe(pending.length < maxLine && byte < 128);
        if (byte === 10) {
          accept(pending);
          pending = '';
        } else pending += String.fromCharCode(byte);
      }
      buffer.fill(0);
    } catch { finish(); }
  }
  try {
    pipe = adoptPipe(fd);
    pipe.on('error', () => finish());
    display = terminal(device);
    display.show('INCOMPLETE unless COMPLETE appears before clearing');
    process.once('disconnect', () => finish());
    poll = setInterval(read, 10);
    pulse = setInterval(() => signal('alive'), heartbeat);
    signal('ready');
  } catch { finish(); }
}
