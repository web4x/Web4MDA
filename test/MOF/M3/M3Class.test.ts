import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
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

/**
 * The AC1 HAZARD scan (oopTester/oopPO): load every class of a source tree at RUNTIME and read its OWN members —
 * one check catches every spelling (generic `create<T>(`, `async create(`, arrow `readonly create = () =>`, …),
 * because they all become the same own property. A static `create`/`instantiate` or a prototype `instantiate` is a
 * factory. (The INSTANCE `create(classModel)` of the language classes is NOT flagged: it is Tron's open question.)
 */
class Factories {
  private dir = '';
  constructor() {}
  init(dir: string): this {
    this.dir = dir;
    return this;
  }
  files(): string[] {
    const out: string[] = [];
    const walk = (d: string): void => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        if (e.isDirectory()) walk(`${d}/${e.name}`);
        else if (e.name.endsWith('.ts') && !e.name.endsWith('.test.ts')) out.push(`${d}/${e.name}`);
      }
    };
    walk(this.dir);
    return out;
  }
  async classes(): Promise<Array<{ file: string; ctor: Function }>> {
    const out: Array<{ file: string; ctor: Function }> = [];
    for (const file of this.files()) {
      const module = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
      for (const value of Object.values(module)) if (typeof value === 'function' && value.prototype !== undefined) out.push({ file, ctor: value as Function });
    }
    return out;
  }
  async violations(): Promise<string[]> {
    const out: string[] = [];
    for (const { file, ctor } of await this.classes()) {
      for (const n of Object.getOwnPropertyNames(ctor)) if (n === 'create' || n === 'instantiate') out.push(`${file}: static ${ctor.name}.${n}`);
      for (const n of Object.getOwnPropertyNames(ctor.prototype)) if (n === 'instantiate') out.push(`${file}: ${ctor.name}.prototype.${n}`);
    }
    return out;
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

  it('spec/mof-self.md AC1 — no factories, by the HAZARD: every src class loaded at runtime has NO own static create/instantiate and no prototype instantiate', async () => {
    const scan = new Factories().init('src');
    expect((await scan.classes()).length).toBeGreaterThan(40); // every src class was loaded, not an empty list
    expect(await scan.violations()).toEqual([]);
  });

  it('AC1 is failable by the HAZARD: REAL TypeScript source files with each factory spelling are SEEN (seed -> RED)', async () => {
    const dir = mkdtempSync(`${tmpdir()}/web4mda-ac1-`);
    try {
      writeFileSync(`${dir}/Generic.ts`, 'export class Generic {\n  constructor() {}\n  static create<T>(): T | undefined {\n    return undefined;\n  }\n}\n');
      writeFileSync(`${dir}/Async.ts`, 'export class Async {\n  constructor() {}\n  static async create(): Promise<Async> {\n    return new Async();\n  }\n}\n');
      writeFileSync(`${dir}/Arrow.ts`, 'export class Arrow {\n  static readonly create = (): Arrow => new Arrow();\n  constructor() {}\n}\n');
      writeFileSync(`${dir}/Instantiate.ts`, 'export class Instantiate {\n  constructor() {}\n  instantiate<X>(c: new () => X): X {\n    return new c();\n  }\n  use(): Instantiate {\n    return this.instantiate<Instantiate>(Instantiate);\n  }\n}\n');
      const seen = (await new Factories().init(dir).violations()).map((v) => v.replace(`${dir}/`, ''));
      expect(seen.sort()).toEqual(['Arrow.ts: static Arrow.create', 'Async.ts: static Async.create', 'Generic.ts: static Generic.create', 'Instantiate.ts: Instantiate.prototype.instantiate']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('AC1 secondary — the file scan also catches the four spellings (generic, async, arrow property, generic call)', () => {
    const factory = /\bstatic\s+(?:override\s+)?(?:async\s+)?(?:readonly\s+)?create\s*(?:<[^>]*>)?\s*[(=]|\.instantiate\s*(?:<[^>]*>)?\s*\(/;
    const files = new Factories().init('src').files();
    expect(files.length).toBeGreaterThan(40);
    expect(files.filter((f) => factory.test(readFileSync(f, 'utf8')))).toEqual([]);
    for (const seed of ['  static create<T>(): T {', '  static async create(): Promise<X> {', '  static readonly create = () => new X();', 'x.instantiate<X>(X)', '  static override create(model?: Model): M2X {']) expect(factory.test(seed), seed).toBe(true);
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
