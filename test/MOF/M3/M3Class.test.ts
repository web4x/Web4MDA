import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { M2AbstractClass } from '../../../src/MOF/M2/M2AbstractClass.js';
import { M2ES2020Class } from '../../../src/MOF/M2/M2ES2020Class.js';
import { M2MermaidClass } from '../../../src/MOF/M2/M2MermaidClass.js';
import { M2PlantUmlClass } from '../../../src/MOF/M2/M2PlantUmlClass.js';
import { M2TypescriptClass } from '../../../src/MOF/M2/M2TypescriptClass.js';
import { M3Class } from '../../../src/MOF/M3/M3Class.js';
import { RadicalOopGate } from '../../../src/RadicalOopGate.js';

/** The import lines of a source file — the only place a dependency can hide. */
class Imports {
  private lines: string[] = [];
  constructor() {}
  init(path: string): this {
    this.lines = readFileSync(path, 'utf8')
      .split('\n')
      .filter((l) => /^import\b/.test(l));
    return this;
  }
  referencing(fragment: string): string[] {
    return this.lines.filter((l) => l.includes(fragment));
  }
}

describe('M3Class', () => {
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M3Class)).toEqual([]);
    expect(new M3Class().init().name).toBe('M3Class');
  });

  it('M3 MUST NOT depend on M2 (Tron): no file in src/MOF/M3 imports from M2', () => {
    for (const f of readdirSync('src/MOF/M3')) {
      expect(new Imports().init(`src/MOF/M3/${f}`).referencing('/M2/'), f).toEqual([]);
    }
  });

  it('is failable: the import gate SEES an /M2/ import where one genuinely exists (M1 imports M2)', () => {
    expect(new Imports().init('src/MOF/M1/M1Catalog.ts').referencing('/M2/').length).toBeGreaterThan(0);
  });

  it('spec/mof-self.md AC1 — no factories: no `static create(` and no `.instantiate(` anywhere in src/ (derived scan over every file)', () => {
    const factory = /\bstatic\s+(?:override\s+)?create\s*\(|\.instantiate\s*\(/;
    const files: string[] = [];
    const walk = (d: string): void => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        if (e.isDirectory()) walk(`${d}/${e.name}`);
        else if (e.name.endsWith('.ts')) files.push(`${d}/${e.name}`);
      }
    };
    walk('src');
    expect(files.length).toBeGreaterThan(40); // derived from disk, not a hand list
    expect(files.filter((f) => factory.test(readFileSync(f, 'utf8')))).toEqual([]);
    // failable: each factory shape that existed is SEEN (seed -> RED)
    expect(factory.test('  static create(): M2X {')).toBe(true);
    expect(factory.test('  static override create(model?: Model): M2X {')).toBe(true);
    expect(factory.test('new M3Class().init().instantiate(M2X)')).toBe(true);
  });

  it('every M2 class is constructed like any class — new M2X().init() — with no factory in between (AC1)', () => {
    const abstract = new M2AbstractClass().init();
    expect(abstract).toBeInstanceOf(M2AbstractClass);
    expect(abstract.isInitialized).toBe(true);
    expect(abstract.name).toBe('M2AbstractClass');
    expect(new M2TypescriptClass().init().language).toBe('TypeScript');
    expect(new M2ES2020Class().init().language).toBe('ES2020');
    expect(new M2ES2020Class().init()).not.toBeInstanceOf(M2TypescriptClass);
    expect(new M2PlantUmlClass().init().language).toBe('PlantUML');
    expect(new M2MermaidClass().init().language).toBe('Mermaid');
  });
});
