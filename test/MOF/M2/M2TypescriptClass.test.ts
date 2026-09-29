import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../src/RadicalOopGate.js';
import { M1Catalog } from '../../../src/MOF/M1/M1Catalog.js';
import { M2TypescriptClass } from '../../../src/MOF/M2/M2TypescriptClass.js';
import { M2ES2020Class } from '../../../src/MOF/M2/M2ES2020Class.js';
import { M2PlantUmlClass } from '../../../src/MOF/M2/M2PlantUmlClass.js';

/** Source with comment lines and blank lines removed — what the generator is gated against. */
class NormalizedSource {
  private text = '';
  constructor() {}
  init(text: string): this {
    this.text = text
      .split('\n')
      .filter((l) => l.trim() !== '' && !/^\s*(\/\*\*|\*|\*\/|\/\/)/.test(l))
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
    expect(m1s.map((c) => c.name)).toEqual(['Interface', 'Unit', 'Tree', 'Container', 'Model', 'TypedModel', 'ItemModel', 'Displayable', 'Component', 'View', 'Defaults', 'Mof', 'UcpUnit', 'File', 'Folder', 'UcpComponent', 'AttributeModel', 'ParameterModel', 'ImportModel', 'MethodModel', 'RelationshipModel', 'TypeAliasModel', 'ClassModel', 'FileModel', 'DefaultFile', 'DefaultFolder', 'PackageModel', 'Package', 'NpmDependencyModel', 'NpmDependency', 'NpmPackageModel', 'NpmPackage', 'PlantUmlServerModel', 'PlantUmlServer', 'RadicalOopGate', 'NodeShell', 'OoshUnit', 'Web4MDAModel', 'Web4MDA']);
    expect(m1s.every((c) => c.isInitialized && c.classModel.level === 'M1' && c.classModel.language === 'TypeScript')).toBe(true);
  });

  it('renders each created M1 class to the source that exists on disk (modulo comments/blank lines)', () => {
    for (const m1 of new M2TypescriptClass().init().createExisting(new M1Catalog().init())) {
      const onDisk = new NormalizedSource().init(readFileSync(`src/${m1.name}.ts`, 'utf8')).toString();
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
    expect(generated).not.toBe(readFileSync('src/Web4MDAModel.ts', 'utf8'));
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
    expect(readFileSync('src/OoshUnit.ts', 'utf8')).toContain('  parse<M extends Model>(text: string, model: M): M {');
  });
});
