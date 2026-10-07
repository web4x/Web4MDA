import { transformSync } from 'esbuild';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { RadicalOopGate } from '../../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { M2ES2020Class } from '../src/ts/EAM/layer2/M2ES2020Class.js';
import { M2TypescriptClass } from '../../../M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { CatalogOracle } from '../../../../../latest/test/CatalogOracle.js';

describe('M2ES2020Class', () => {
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
