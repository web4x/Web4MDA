import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { transformSync } from 'esbuild';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { RadicalOopGate } from '../../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { M2ES2020Class } from '../src/ts/EAM/layer2/M2ES2020Class.js';
import { M2TypescriptClass } from '../../../M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { CatalogOracle } from '../../../../../latest/test/CatalogOracle.js';
import { Child } from '../../../../../latest/test/Child.js';
import { Scratch } from '../../../../../latest/test/Scratch.js';

describe('M2ES2020Class', () => {

  it("P5 ruling A — static get component() is the class's MOF reflection: rendered WITHOUT a handed catalog through the Mof registry; NO catalog loaded (or its sources not loaded) REFUSES BY NAME — never rendered without the line (a REAL child process per arm, nothing mocked)", () => {
    const dir = new Scratch().at(import.meta.url).fixture('p5-registry');
    const url = (rel: string): string => pathToFileURL(resolve(import.meta.dirname, rel)).href;
    const driver = `${dir}/render.mts`;
    writeFileSync(driver, [
      `const arm = process.argv[2];`,
      `const { ClassModel } = await import('${url('../../../../../latest/src/ts/EAM/layer3/ClassModel.ts')}');`,
      `const { M2TypescriptClass } = await import('${url('../../../M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.ts')}');`,
      `if (arm !== 'none') { const { M1Catalog } = await import('${url('../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts')}'); if (arm === 'loaded') await M1Catalog.load(); }`,
      `const c = new ClassModel().init({ ...new ClassModel().toJSON(), name: 'Model', level: 'M1', namespace: 'com.ceruleanCircle.Web4MDA' });`,
      `try { console.log(JSON.stringify({ source: new M2TypescriptClass().init().create(c).toSource() })); } catch (e) { console.log(JSON.stringify({ refused: String(e) })); }`,
    ].join('\n'));
    const run = (arm: string): { source?: string; refused?: string } => {
      const r = Child.spawnSync(process.execPath, ['--import', 'tsx', driver, arm], { cwd: process.cwd(), encoding: 'utf8', env: { ...process.env, NODE_NO_WARNINGS: '1' } });
      return JSON.parse(String(r.stdout).trim().split('\n').pop() ?? '{}');
    };
    const none = run('none');
    expect(none.source, 'NOTHING loaded: never rendered without the line').toBeUndefined();
    expect(none.refused, 'NOTHING loaded: refused BY NAME').toMatch(/ts: no M1Catalog is loaded/);
    const unloaded = run('unloaded');
    expect(unloaded.source, 'M1Catalog imported, sources NOT loaded: never rendered without the line').toBeUndefined();
    expect(unloaded.refused, 'sources not loaded: refused BY NAME').toMatch(/ts: the loaded M1Catalog answers no owner keys/);
    const loaded = run('loaded');
    expect(loaded.refused, 'catalog loaded: no refusal').toBeUndefined();
    expect(loaded.source, 'catalog loaded, NONE handed: the line comes from the registry').toMatch(/ {2}static (override )?get component\(\): string \{\n {4}return 'com\.ceruleanCircle\.Web4MDA';\n {2}\}/);
  }, 60000);
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M2ES2020Class)).toEqual([]);
    expect(new M2ES2020Class().init().language).toBe('ES2020');
  });

  it('creates the existing M1 classes as ES2020: no types, no visibility, no abstract', () => {
    const m1s = new M2ES2020Class().init().createExisting(new M1Catalog().init());
    expect(new CatalogOracle().init().differences(m1s.map((c) => c.name)), 'renderer output vs the catalog').toEqual([]);
    const sources = m1s.map((c) => c.toSource());
    const web4mda = m1s.find((c) => c.name === 'Web4MDA')?.toSource() ?? '';
    const ucp = m1s.find((c) => c.name === 'UcpUnit')?.toSource() ?? '';
    const model = m1s.find((c) => c.name === 'Model')?.toSource() ?? ''; // by NAME: a list index shifts when a class retires (Container, 2026-09-30)
    const iface = m1s.find((c) => c.name === 'Interface')?.toSource() ?? ''; // by NAME: classes() is derived from the tree (spec 12 rule 5), its order is not a spec
    expect(iface).toContain('export class Interface {\n  constructor() {}\n');
    expect(iface).toContain('  static get implements() {\n    return [];\n  }');
    expect(model).toContain("import { Unit } from './Unit.js';\n\nexport class Model extends Unit {\n  constructor() {\n    super();\n  }");
    expect(model).not.toContain('export type');
    expect(model).toContain('  toJSON() {\n    return Object.fromEntries(Object.entries(this).flatMap(([key, value]) => {'); // R3 s1: BY REFERENCE, the cast stripped in ES2020
    expect(model).not.toContain(' as Json');
    expect(ucp).toContain('  model = {};');
    expect(ucp).toContain('  init(json) {');
    expect(ucp).toContain('export class UcpUnit extends File {'); // UcpUnit extends File (Tron 2026-09-30)
    expect(ucp).toContain("import { Unit } from './Unit.js';");
    expect(ucp).toContain('  static get implements() {\n    return [Unit];\n  }');
    const component = m1s.find((c) => c.name === 'UcpComponent')?.toSource() ?? '';
    expect(component).toContain('  static get implements() {\n    return [Displayable, Component, Folder];\n  }');
    expect(m1s.find((c) => c.name === 'Displayable')?.toSource()).toContain('export class Displayable extends Interface {');
    expect(m1s.find((c) => c.name === 'Displayable')?.toSource()).not.toContain('displayName');
    expect(web4mda).toContain('  static get typeArguments() {\n    return { UcpComponent: [Web4MDAModel] };\n  }'); // the model class is DECLARED; the framework builds it
    expect(web4mda).toContain('  static start(argv = globalThis.process?.argv ?? [], entry = import.meta.url) {');
    expect(web4mda).toContain('\nWeb4MDA.start();\n');
    // no types / no TS keywords, judged by a JAVASCRIPT PARSER (aligned with the M1Catalog browser gate): TS syntax is a
    // syntax error in JS, the same words as DATA are legal — the spelling regex REDed on the M2 renderers' templates
    for (const [i, s] of sources.entries()) expect(() => transformSync(s, { loader: 'js', format: 'esm' }), m1s[i]?.name).not.toThrow();
  });
});

describe('M2ES2020Class · FAILABILITY (oopTester RANK-1): ES2020-no-types', () => {
  it('is failable: the no-types check catches a TypeScript type annotation, passes clean ES2020', () => {
    const c = new M1Catalog().init().classNamed('ModelUnit');
    const ts = new M2TypescriptClass().init().create(c).toSource();
    const es = new M2ES2020Class().init().create(c).toSource();
    expect(ts).toContain('uuid: string'); // TS carries the type
    expect(es).toContain('uuid ='); // ES2020 dropped it
    expect(es).not.toMatch(/: (string|Model|boolean|this)\b/); // ES2020 carries NO type -> gate green + discriminating
  });

  it('INC-1b: the catalog oracle is FAILABLE — a M2ES2020Class that drops one class is RED (output vs catalog, never output vs itself)', () => {
    class Dropping extends M2ES2020Class {
      override createExisting(catalog: M1Catalog): ReturnType<M2ES2020Class['createExisting']> {
        return super.createExisting(catalog).slice(1);
      }
    }
    const catalog = new M1Catalog().init();
    const produced = new Dropping().init().createExisting(catalog).map((c) => c.name);
    expect(new CatalogOracle().init(catalog).differences(produced)).toEqual([`missing ${catalog.classes()[0]?.name ?? ''}`]);
  });
});
