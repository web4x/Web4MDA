import { execFileSync, execSync, spawn, spawnSync } from 'node:child_process';
import type { Readable } from 'node:stream';
import type { ChildProcess, ChildProcessByStdio, ExecFileSyncOptions, ExecFileSyncOptionsWithStringEncoding, ExecSyncOptions, ExecSyncOptionsWithStringEncoding, SpawnOptions, SpawnSyncOptions, SpawnSyncOptionsWithStringEncoding, SpawnSyncReturns, SpawnOptionsWithStdioTuple, StdioNull, StdioPipe } from 'node:child_process';

export type { ChildProcess };

/**
 * Child — the ONE way a test starts a child process (spec 12 inc 5b chunk A2, oopPO ruling: fix by construction).
 * Every child runs with TSX_DISABLE_CACHE=1. A test child mostly runs source from a TEMP COPY, and tsx keys its disk
 * cache by path: a temp copy's entries are never reusable, only pollution of the machine-wide /tmp/tsx-0 (389,608
 * entries measured 2026-09-30). tsx's background expireDiskCache sweep of that directory stalled a child's first
 * awaited I/O — M1GraphNoSourceRead render children 1.1 s -> 2.6 s each. The cache is never deleted here (machine-wide,
 * other teams use it); our children simply do not write it. Child is the only test file that references
 * node:child_process — gated in Child.test.ts, so a new spawn cannot bypass it.
 */
export class Child {
  constructor() {}

  /** The environment every test child runs in: the caller's (or this process's) plus TSX_DISABLE_CACHE=1. */
  static env(base: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
    return {
      ...base,
      TSX_DISABLE_CACHE: '1',
    };
  }

  static spawnSync(command: string, args: readonly string[], options: SpawnSyncOptionsWithStringEncoding): SpawnSyncReturns<string>;
  static spawnSync(command: string, args: readonly string[], options?: SpawnSyncOptions): SpawnSyncReturns<string | Buffer>;
  static spawnSync(command: string, args: readonly string[], options: SpawnSyncOptions = {}): SpawnSyncReturns<string | Buffer> {
    return spawnSync(command, args, {
      ...options,
      env: Child.env(options.env),
    });
  }

  static execFileSync(file: string, args: readonly string[], options: ExecFileSyncOptionsWithStringEncoding): string;
  static execFileSync(file: string, args: readonly string[], options?: ExecFileSyncOptions): string | Buffer;
  static execFileSync(file: string, args: readonly string[], options: ExecFileSyncOptions = {}): string | Buffer {
    return execFileSync(file, args, {
      ...options,
      env: Child.env(options.env),
    });
  }

  static execSync(command: string, options: ExecSyncOptionsWithStringEncoding): string;
  static execSync(command: string, options?: ExecSyncOptions): string | Buffer;
  static execSync(command: string, options: ExecSyncOptions = {}): string | Buffer {
    return execSync(command, {
      ...options,
      env: Child.env(options.env),
    });
  }

  static spawn(command: string, args: readonly string[], options: SpawnOptionsWithStdioTuple<StdioNull, StdioPipe, StdioPipe>): ChildProcessByStdio<null, Readable, Readable>;
  static spawn(command: string, args: readonly string[], options?: SpawnOptions): ChildProcess;
  static spawn(command: string, args: readonly string[], options: SpawnOptions = {}): ChildProcess {
    return spawn(command, args, {
      ...options,
      env: Child.env(options.env),
    });
  }
}
