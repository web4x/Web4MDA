import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { expect } from 'vitest';

/** A scratch copy of the repository to seed breakage into — the real scripts run there, the real tree stays untouched. */
export class Scratch {
  private dir = '';
  constructor() {}
  init(): this {
    this.dir = mkdtempSync(`${tmpdir()}/web4mda-pipeline-`);
    for (const f of ['package.json', 'tsconfig.json']) cpSync(f, `${this.dir}/${f}`);
    for (const d of ['EAMD.ucp/Components', 'scripts']) cpSync(d, `${this.dir}/${d}`, { recursive: true }); // every generated language lives in EAMD.ucp/Components/ (spec 12 inc 6 C4)
    symlinkSync(`${process.cwd()}/node_modules`, `${this.dir}/node_modules`);
    return this;
  }
  get root(): string {
    return this.dir;
  }
  edit(file: string, from: string | RegExp, to: string): void {
    const s = readFileSync(`${this.dir}/${file}`, 'utf8');
    if (typeof from === 'string') expect(s, `${file} must contain the seed target`).toContain(from);
    writeFileSync(`${this.dir}/${file}`, s.replace(from, to));
  }
  drop(): void {
    rmSync(this.dir, { recursive: true, force: true });
  }
}
