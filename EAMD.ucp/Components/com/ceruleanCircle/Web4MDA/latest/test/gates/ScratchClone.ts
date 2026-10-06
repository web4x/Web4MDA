import { Child } from '../Child.js';
import { rmSync, symlinkSync } from 'node:fs';
import { Scratch } from '../Scratch.js';

/**
 * ScratchClone — the committed HEAD of a repository, cloned into a temp folder so a gate can run the REAL scripts
 * (npm start, the full suite) without ever writing into the tree it measures (spec/component-model.md AC2b (b)).
 * `--no-hardlinks`: a hardlinked copy would write THROUGH to the original. node_modules is linked, not copied.
 * The clone is the COMMITTED state — exactly what a sha gate measures; uncommitted work is not in it.
 */
export class ScratchClone {
  private origin = '';
  private dir = '';

  constructor() {}

  init(origin: string): this {
    this.origin = origin;
    return this;
  }

  /** Clones HEAD of the origin, links its node_modules; returns the clone's root. */
  create(label: string): string {
    this.dir = new Scratch().at(import.meta.url).fixture(`web4mda-${label}`);
    Child.execFileSync('git', ['clone', '--quiet', '--local', '--no-hardlinks', this.origin, this.dir], { stdio: 'pipe' });
    symlinkSync(`${this.origin}/node_modules`, `${this.dir}/node_modules`);
    return this.dir;
  }

  get root(): string {
    return this.dir;
  }

  /** The clone's HEAD sha — the provenance of every number a gate reports from it. */
  get sha(): string {
    return Child.execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: this.dir, encoding: 'utf8' }).trim();
  }

  drop(): void {
    if (this.dir !== '') rmSync(this.dir, { recursive: true, force: true });
    this.dir = '';
  }
}
