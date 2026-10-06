// WriteRecorder — oopTester's instrument for plan 2026-10-06 H4 (a), the no-escape probe. Plain COMMONJS (no tsx), so
// `NODE_OPTIONS=--require <this file>` loads it into EVERY node process of a run: npm, the bootstrap, tsx, vitest, each
// forked worker and every node child a test starts with the inherited environment — WHATEVER the node version.
// CommonJS + --require, never ESM + --import (oopPO ruling 2026-10-06): node 16 rejects `--import` in NODE_OPTIONS with
// exit 9 (an old node a test or a customer runs would crash instead of being recorded); every node from 12 on accepts
// `--require`. NODE_OPTIONS is ONE string read by every child, so the flag must be one all of them accept.
//
// It wraps node's fs WRITE surface (create, write, append, mkdir, rename, copy, link, remove, truncate, chmod, utimes,
// write streams — sync, callback and promise forms) and checks every target path against the repository root:
//   - inside the repo (after resolving symlinks of the longest existing prefix): allowed, counted;
//   - one of /dev/null, /dev/stdout, /dev/stderr, /dev/tty: allowed (no file is created);
//   - anything else (the OS temp dir, /root, ...): an ESCAPE — logged FIRST, then REFUSED (thrown / rejected), so even
//     a seeded escape leaves nothing outside the repo (H0) while the attempt is on record.
// Every loaded process appends a BOOT line WITH ITS NODE VERSION, so the run proves its own channel is alive (an
// instrument that cannot capture its own output is blind) and how many processes of each node version it recorded.
//
// KNOWN BLIND SPOTS (disclosed, never hidden): writes made by NON-node binaries (git, sh, esbuild's native binary), and by
// node children started with an environment that drops NODE_OPTIONS. Only node's fs surface is observed.
//
// Inactive unless both WEB4MDA_WRITE_LOG (the log file, inside the repo) and WEB4MDA_WRITE_ROOT (the repo root) are set.
// Optional WEB4MDA_WRITE_FENCE: a folder INSIDE the repo that counts as outside — the failability seed's target, so the
// seed proves the whole chain (propagation, hook, log, refusal, verdict) without ever aiming a write outside the repo.
'use strict';
const fs = require('node:fs');
const { syncBuiltinESMExports } = require('node:module');
const path = require('node:path');
const { fileURLToPath } = require('node:url');

class WriteRecorder {
  constructor() {
    this.log = '';
    this.root = '';
    this.fence = '';
    this.inside = 0;
    this.fd = -1;
    this.busy = false; // re-entrancy: node's own fs functions call the public fs (writeFileSync -> fs.openSync)
    this.realpath = fs.realpathSync.bind(fs);
    this.exists = fs.existsSync.bind(fs);
  }

  /** Appends one line to the log through a descriptor opened BEFORE patching — logging never passes the wrappers. */
  append(line) {
    fs.writeSync(this.fd, line);
  }

  /** Installs the recorder once per process when the run asked for it; a no-op otherwise. */
  static install(env = process.env) {
    const log = env['WEB4MDA_WRITE_LOG'];
    const root = env['WEB4MDA_WRITE_ROOT'];
    if (log === undefined || log === '' || root === undefined || root === '' || globalThis.__web4mdaWriteRecorder === true) return;
    globalThis.__web4mdaWriteRecorder = true;
    new WriteRecorder().init(log, root, env['WEB4MDA_WRITE_FENCE'] ?? '').patch();
  }

  init(log, root, fence = '') {
    this.log = log;
    this.root = this.realpath(root);
    this.fence = fence === '' ? '' : this.resolve(fence);
    this.fd = fs.openSync(log, 'a'); // O_APPEND: lines of concurrent processes never interleave mid-line
    this.append(`BOOT\t${process.pid}\t${process.argv.slice(1, 3).join(' ').slice(0, 200)}\t${process.version}\n`);
    process.on('exit', () => this.append(`INSIDE\t${process.pid}\t${this.inside}\n`));
    return this;
  }

  /** The absolute, symlink-resolved form of a path argument; '' for a file descriptor (recorded where it was opened). */
  resolve(target) {
    if (typeof target === 'number') return '';
    const raw = target instanceof URL ? fileURLToPath(target) : Buffer.isBuffer(target) ? target.toString() : String(target);
    let probe = path.resolve(raw);
    const rest = [];
    while (!this.exists(probe) && path.dirname(probe) !== probe) {
      rest.unshift(path.basename(probe));
      probe = path.dirname(probe);
    }
    try {
      return path.join(this.realpath(probe), ...rest);
    } catch {
      return path.resolve(raw);
    }
  }

  /** true = allowed. An escape is logged here, before the caller refuses it. */
  check(api, target) {
    const real = this.resolve(target);
    if (real === '') return true;
    const fenced = this.fence !== '' && (real === this.fence || real.startsWith(`${this.fence}/`));
    if (!fenced && (real === this.root || real.startsWith(`${this.root}/`))) {
      this.inside += 1;
      return true;
    }
    if (['/dev/null', '/dev/stdout', '/dev/stderr', '/dev/tty'].includes(real)) return true;
    this.append(`ESCAPE\t${process.pid}\t${api}\t${real}\n`);
    return false;
  }

  refusal(api, target) {
    const error = new Error(`WriteRecorder: ${api} outside the repository refused: ${String(target)}`);
    error.code = 'EACCES';
    return error;
  }

  /** Whether an open() flag argument writes (string flags or numeric O_* bits). */
  writes(flags) {
    if (flags === undefined || flags === null) return false;
    if (typeof flags === 'number') {
      const c = fs.constants;
      return (flags & (c.O_WRONLY | c.O_RDWR | c.O_CREAT | c.O_APPEND | c.O_TRUNC)) !== 0;
    }
    return /[wa+x]/.test(String(flags));
  }

  /** Which argument positions of an API are WRITE targets (for open: only when its flags write). */
  targets(name, args) {
    const base = name.replace(/Sync$/, '');
    if (base === 'open') return this.writes(args[1]) ? [args[0]] : [];
    if (base === 'rename') return [args[0], args[1]];
    if (['copyFile', 'cp', 'link'].includes(base)) return [args[1]];
    if (base === 'symlink') return [args[1]];
    if (base === 'mkdtemp') return [path.dirname(String(args[0]))];
    return [args[0]];
  }

  wrapSync(owner, name) {
    const original = owner[name];
    if (typeof original !== 'function') return;
    const recorder = this;
    owner[name] = function (...args) {
      if (recorder.busy) return original.apply(this, args);
      recorder.busy = true;
      try {
        for (const t of recorder.targets(name, args)) if (!recorder.check(name, t)) throw recorder.refusal(name, t);
        return original.apply(this, args);
      } finally {
        recorder.busy = false;
      }
    };
  }

  wrapCallback(owner, name) {
    const original = owner[name];
    if (typeof original !== 'function') return;
    const recorder = this;
    owner[name] = function (...args) {
      if (recorder.busy) return original.apply(this, args);
      recorder.busy = true;
      try {
        for (const t of recorder.targets(name, args)) {
          if (!recorder.check(name, t)) {
            const callback = args[args.length - 1];
            const error = recorder.refusal(name, t);
            if (typeof callback === 'function') {
              process.nextTick(() => callback(error));
              return undefined;
            }
            throw error;
          }
        }
        return original.apply(this, args);
      } finally {
        recorder.busy = false;
      }
    };
  }

  wrapPromise(owner, name) {
    const original = owner[name];
    if (typeof original !== 'function') return;
    const recorder = this;
    owner[name] = function (...args) {
      if (recorder.busy) return original.apply(this, args);
      recorder.busy = true;
      try {
        for (const t of recorder.targets(name, args)) if (!recorder.check(name, t)) return Promise.reject(recorder.refusal(name, t));
        return original.apply(this, args);
      } finally {
        recorder.busy = false;
      }
    };
  }

  patch() {
    const names = ['writeFile', 'appendFile', 'mkdir', 'mkdtemp', 'open', 'truncate', 'rm', 'unlink', 'rmdir', 'rename', 'copyFile', 'cp', 'symlink', 'link', 'chmod', 'utimes'];
    for (const n of names) {
      this.wrapSync(fs, `${n}Sync`);
      this.wrapCallback(fs, n);
      this.wrapPromise(fs.promises, n);
    }
    this.wrapSync(fs, 'createWriteStream');
    syncBuiltinESMExports(); // named ESM imports of node:fs / node:fs/promises see the wrapped functions
  }
}

module.exports = { WriteRecorder };
WriteRecorder.install();
