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

  it('is failable: the import gate sees an M2 import when one is present', () => {
    for (const f of readdirSync('src/MOF/M2').filter((n) => n.endsWith('.ts'))) {
      expect(new Imports().init(`src/MOF/M2/${f}`).referencing('/M3/M3Class.js'), f).toHaveLength(1);
    }
  });

  it('instantiates any §3-shaped class generically: new ctor().init()', () => {
    const m3 = new M3Class().init();
    const m2 = m3.instantiate(M2AbstractClass);
    expect(m2).toBeInstanceOf(M2AbstractClass);
    expect(m2.isInitialized).toBe(true);
    expect(m3.instantiate(M3Class)).toBeInstanceOf(M3Class);
  });

  it('every M2 class instantiates itself through M3 (M2 uses M3, never the reverse)', () => {
    const abstract = M2AbstractClass.create();
    expect(abstract).toBeInstanceOf(M2AbstractClass);
    expect(abstract.isInitialized).toBe(true);
    expect(abstract.name).toBe('M2AbstractClass');
    expect(M2TypescriptClass.create().language).toBe('TypeScript');
    expect(M2ES2020Class.create().language).toBe('ES2020');
    expect(M2ES2020Class.create()).not.toBeInstanceOf(M2TypescriptClass);
    expect(M2PlantUmlClass.create().language).toBe('PlantUML');
    expect(M2MermaidClass.create().language).toBe('Mermaid');
  });
});
