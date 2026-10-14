import { Child } from './Child.js';
import { statSync } from 'node:fs';

/**
 * The repository's TRACKED files, stamped by inode + nanosecond mtime (spec/component-model.md AC2b b). A content-identical
 * rewrite is invisible to `git status` — the unfixed suite left 0 dirty after rewriting 536 tracked files — but it changes
 * the stamp. Used as the suite's global setup: snapshot before, and the run is RED if any tracked file was touched.
 */
export class TrackedTree {
  private root = '.';
  private stamps: Map<string, string> = new Map();

  constructor() {}

  init(root: string = process.cwd()): this {
    this.root = root;
    return this;
  }

  /** Every tracked file, relative to the root (from git itself — derived, never a list). */
  get files(): string[] {
    return Child.execFileSync('git', ['ls-files', '-z'], { cwd: this.root, maxBuffer: Infinity }).toString().split('\0').filter((f) => f !== ''); // no ceiling: the list outgrew 1 MiB once (U3b) — main sat 29 KB under it
  }

  /** `inode:mtimeNs`, or `absent`. */
  stamp(file: string): string {
    try {
      const s = statSync(`${this.root}/${file}`, { bigint: true });
      return `${s.ino}:${s.mtimeNs}`;
    } catch {
      return 'absent';
    }
  }

  snapshot(): this {
    for (const f of this.files) this.stamps.set(f, this.stamp(f));
    return this;
  }

  /** The tracked files whose inode or mtime moved since the snapshot. */
  changed(): string[] {
    return [...this.stamps].filter(([f, s]) => this.stamp(f) !== s).map(([f]) => f);
  }

  /** `git status --porcelain`, read WHOLE — the SECOND net (spec/bootstrap.md AC19c): it misses identical rewrites, not changes. */
  get porcelain(): string {
    return Child.execFileSync('git', ['status', '--porcelain'], { cwd: this.root }).toString();
  }

  /** vitest globalSetup: snapshot now; the returned teardown THROWS (the run goes RED) naming every touched file. */
  static guard(): () => void {
    const tree = new TrackedTree().init().snapshot();
    const porcelain = tree.porcelain;
    return () => {
      const changed = tree.changed();
      if (changed.length > 0) throw new Error(`AC2b (b): the suite REWROTE ${changed.length} tracked file(s) (inode/mtime moved): ${changed.slice(0, 20).join(', ')}`);
      if (tree.porcelain !== porcelain) throw new Error(`AC19c: git status changed during the suite:\n--- before\n${porcelain}--- after\n${tree.porcelain}`);
    };
  }
}

export default TrackedTree.guard;
