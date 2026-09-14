import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../RadicalOopGate.js';
import { M1Catalog } from './M1Catalog.js';

describe('M1Catalog', () => {
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M1Catalog)).toEqual([]);
  });

  it('lists exactly the M1 classes that exist as files in src/ (measured on disk)', () => {
    const onDisk = readdirSync('src')
      .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && f !== 'RadicalOopGate.ts')
      .map((f) => f.replace(/\.ts$/, ''))
      .sort();
    const catalogued = new M1Catalog().init().classes().map((c) => c.name).sort();
    expect(catalogued).toEqual(onDisk);
  });

  it('splits abstract and concrete classes', () => {
    const catalog = new M1Catalog().init();
    expect(catalog.abstractClasses().map((c) => c.name)).toEqual(['Model']);
    expect(catalog.concreteClasses().map((c) => c.name)).toEqual(['Web4MDAModel', 'Web4MDA']);
  });
});
