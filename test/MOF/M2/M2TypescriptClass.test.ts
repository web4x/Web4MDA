import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { M1Catalog } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2TypescriptClass } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { M2ES2020Class } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.js';
import { M2PlantUmlClass } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2PlantUmlClass/latest/src/ts/EAM/layer2/M2PlantUmlClass.js';
import { CatalogOracle } from '../../CatalogOracle.js';
import { Source } from '../../Source.js';

/** Source with comment lines and blank lines removed — what the generator is gated against. */
class NormalizedSource {
  private text = '';
  constructor() {}
  init(text: string): this {
    this.text = text
      .split('\n')
      .filter((l) => l.trim() !== '' && !/^\s*(\/\*\*|\*|\*\/|\/\/)/.test(l))
      .map((l) => l.replace(/^(import (?:type )?\{[^}]*\} from )'[^']*\/([A-Za-z0-9]+)(?:\.class|\.interface)?\.js';$/, "$1'$2';")) // AC7: modulo import specifiers (src/MOF is nested)
      .join('\n');
    return this;
  }
  toString(): string {
    return this.text;
  }
}

describe('M2TypescriptClass', () => {
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M2TypescriptClass)).toEqual([]);
  });

  it('creates the existing M1 classes of this repository', () => {
    const m1s = new M2TypescriptClass().init().createExisting(new M1Catalog().init());
    expect(new CatalogOracle().init().differences(m1s.map((c) => c.name)), 'renderer output vs the catalog').toEqual([]);
    expect(m1s.every((c) => c.isInitialized && c.classModel.level === 'M1' && c.classModel.language === 'TypeScript')).toBe(true);
  });

  it('renders each created M1 class to the source that exists on disk (modulo comments/blank lines)', () => {
    for (const m1 of new M2TypescriptClass().init().createExisting(new M1Catalog().init())) {
      const onDisk = new NormalizedSource().init(readFileSync(new Source().init().of(m1.classModel.name), 'utf8')).toString();
      const generated = new NormalizedSource().init(m1.toSource()).toString();
      expect(generated, m1.name).toBe(onDisk);
    }
  });

  it('is failable: a changed attribute no longer matches disk', () => {
    const c = new M1Catalog().init().web4MDAModelClass();
    const version = c.attributes.find((a) => a.name === 'version');
    if (version === undefined) throw new Error('fixture');
    version.initializer = "'9.9.9'";
    const generated = new M2TypescriptClass().init().create(c).toSource();
    expect(generated).not.toBe(readFileSync(new Source().init().of('Web4MDAModel'), 'utf8'));
    expect(generated).toContain("version = '9.9.9';");
  });

  it('MethodModel.typeParameters (eamd-ucp AC1 / OoshUnit): TypeScript + PlantUML render <…>, the JS family drops it — and it is failable', () => {
    const c = new M1Catalog().init().ooshUnitClass();
    const parse = c.methods.find((m) => m.name === 'parse');
    if (parse === undefined) throw new Error('fixture: OoshUnit.parse');
    expect(parse.typeParameters).toEqual(['M extends Model']);
    expect(new M2TypescriptClass().init().create(c).toSource()).toContain('  parse<M extends Model>(text: string, model: M): M {');
    expect(new M2PlantUmlClass().init().create(c).toSource()).toContain('+parse<M extends Model>(text: string, model: M): M');
    const js = new M2ES2020Class().init().create(c).toSource();
    expect(js).toContain('  parse(text, model) {');
    expect(js).not.toMatch(/<M extends Model>|import type/);
    parse.typeParameters = []; // the seed: the model loses the field -> the TS rendering no longer matches src
    expect(new M2TypescriptClass().init().create(c).toSource()).not.toContain('parse<M extends Model>');
    expect(readFileSync(new Source().init().of('OoshUnit'), 'utf8')).toContain('  parse<M extends Model>(text: string, model: M): M {');
  });

  it('INC-1b: the catalog oracle is FAILABLE — a M2TypescriptClass that drops one class is RED (output vs catalog, never output vs itself)', () => {
    class Dropping extends M2TypescriptClass {
      override createExisting(catalog: M1Catalog): ReturnType<M2TypescriptClass['createExisting']> {
        return super.createExisting(catalog).slice(1);
      }
    }
    const catalog = new M1Catalog().init();
    const produced = new Dropping().init().createExisting(catalog).map((c) => c.name);
    expect(new CatalogOracle().init(catalog).differences(produced)).toEqual([`missing ${catalog.classes()[0]?.name ?? ''}`]);
  });
});
