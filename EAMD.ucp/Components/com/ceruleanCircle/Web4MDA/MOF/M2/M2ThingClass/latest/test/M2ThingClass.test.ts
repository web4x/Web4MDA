import { beforeAll, describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../../../../M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { M2ThingClass } from '../src/ts/EAM/layer2/M2ThingClass.js';
import { RadicalOopGate } from '../../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { CatalogOracle } from '../../../../../latest/test/CatalogOracle.js';

/** M2ThingClass's OWN unit test (spec/thinglish.md src/thinglish). TH1–TH5 are oopTester's gates, not this file. */
describe('M2ThingClass — the model serialized in pure Thinglish', () => {
  const catalog = new M1Catalog().init();
  const thing = (): M2ThingClass => new M2ThingClass().init().within(catalog.homeLayout(''));
  beforeAll(async () => {
    await M1Catalog.load();
    await M1Layout.load(catalog);
  });

  it('has the radical-OOP shape (spec §3); its own directory and per-kind extensions', () => {
    expect(new RadicalOopGate().init().check(M2ThingClass)).toEqual([]);
    const m2 = new M2ThingClass().init();
    expect([m2.language, m2.directory]).toEqual(['Thing', 'thinglish']);
    expect([m2.extensionOf(catalog.classNamed('Folder')), m2.extensionOf(catalog.classNamed('DefaultFolder'))]).toEqual(['interface.thing', 'class.thing']);
  });

  it('renders EVERY catalogued class as one unit: namespace, one dependency per import, then exactly one class or interface', () => {
    const m2 = thing();
    const m1s = m2.createExisting(catalog);
    expect(new CatalogOracle().init().differences(m1s.map((c) => c.name)), 'renderer output vs the catalog').toEqual([]);
    const classes = catalog.classes(); // ONCE: classes() rebuilds every Definition
    for (const [i, m1] of m1s.entries()) {
      const c = classes[i];
      if (c === undefined) throw new Error('fixture');
      const text = m1.toSource();
      expect(text, c.name).toMatch(/^namespace com\.ceruleanCircle\.Web4MDA(\.[\w.]+)?\n/);
      const preamble = text.split(/\n(?:abstract |entry )*(?:class|interface) /)[0] ?? ''; // dependencies precede the header; bodies may hold any text
      expect(preamble.split('\n').filter((l) => l.startsWith('dependency ')), c.name).toHaveLength(c.imports.length);
      expect(text.split('\n').filter((l) => /^(abstract )?(entry )?(class|interface) .* \{$/.test(l)), c.name).toEqual([expect.stringContaining(` ${c.name}`)]);
    }
  });

  it('an interface: `extends`, a collection end with its kind, `?` (lower bound 0) and `redefines`, abstract members end in `;`', () => {
    expect(thing().createExisting(catalog).find((m) => m.name === 'Folder')?.toSource()).toBe(
      [
        'namespace com.ceruleanCircle.Web4MDA',
        '',
        'dependency com.ceruleanCircle.Web4MDA.File.latest',
        '',
        'interface Folder extends File {',
        '  collection children?: File contains redefines children',
        '',
        '  abstract add(child: File): this;',
        '}',
        '',
      ].join('\n'),
    );
  });

  it('a class: entry/abstract modifiers, bound extends + implements, untyped attributes (F1), TypeScript-shaped params incl. `...` (G3), bodies verbatim (G2)', () => {
    const m1s = thing().createExisting(catalog);
    const source = (name: string): string => m1s.find((m) => m.name === name)?.toSource() ?? '';
    expect(source('DefaultFolder')).toContain('\nentry class DefaultFolder extends UcpComponent<FileModel> implements Folder {\n');
    expect(source('FileServer')).toContain('\n  private attribute boundPort = 0\n');
    expect(source('M1Layout')).toMatch(/\n {2}packageFolder\(\.\.\.segments: string\[\]\): UcpComponent \{\n/);
    expect(source('M2ThingClass')).toContain('\n  override property extension: string get {\n    return \'class.thing\';\n  }\n');
    expect(source('M2ThingClass')).toMatch(/^namespace com\.ceruleanCircle\.Web4MDA\.MOF\.M2\n/);
  });

  it('CLASS-LEVEL relationships are header clauses with the existing kind keywords (oopPO F4/F5): role-less containedBy, instanceOf', () => {
    const m1s = thing().createExisting(catalog);
    const header = (name: string): string => (m1s.find((m) => m.name === name)?.toSource() ?? '').split('\n').find((l) => /^(abstract )?(entry )?class .* \{$/.test(l)) ?? '';
    expect(header('BrowserFile')).toMatch(/ containedBy DefaultFile \{$/);
    expect(header('M2AbstractClass')).toMatch(/ instanceOf M3Class \{$/);
    const total = catalog.classes().flatMap((c) => c.relationships.filter((r) => r.kind === 'instanceOf' || (r.kind === 'containedBy' && r.name === ''))).length;
    const rendered = m1s.map((m) => m.toSource()).join('\n').split('\n').filter((l) => /^(abstract )?(entry )?class .* \{$/.test(l)).reduce((n, l) => n + (l.match(/ containedBy /g) ?? []).length + (l.match(/ instanceOf ([\w<>]+(, )?)+/)?.[0].split(',').length ?? 0), 0);
    expect(total).toBeGreaterThan(0);
    expect(rendered, 'every class-level relationship is rendered once').toBe(total);
  });

  it('dependencies are qualified by the DECLARING class: its namespace, its name, its Version folder', () => {
    const text = thing().createExisting(catalog).find((m) => m.name === 'M2ThingClass')?.toSource() ?? '';
    expect(text).toContain('\ndependency com.ceruleanCircle.Web4MDA.MOF.M2.M2ES2020Class.latest\n');
    expect(text).toContain('\ndependency com.ceruleanCircle.Web4MDA.MOF.M3.M3Class.latest\n');
    expect(text).toContain('\ndependency com.ceruleanCircle.Web4MDA.MOF.M1.M1Catalog.latest\n'); // the ONE placed unit is declared too
  });

  it('held(c) names exactly the HELD facts (G5 + F3) — and none of them is rendered', () => {
    const m2 = thing();
    const m1s = m2.createExisting(catalog);
    const withAlias = catalog.classes().find((c) => c.typeAliases.length > 0);
    if (withAlias === undefined) throw new Error('fixture: no class with a type alias');
    const held = m2.held(withAlias);
    expect(held.slice(0, 5)).toEqual(['TypedModel.uuid', 'ItemModel.displayName', 'ItemModel.icon', 'ItemModel.badge', 'ItemModel.description']);
    for (const t of withAlias.typeAliases) expect(held).toContain(`TypeAliasModel ${t.name}`);
    for (const i of withAlias.imports.filter((x) => x.isTypeOnly)) expect(held).toContain(`ImportModel.isTypeOnly ${i.name}`);
    const text = m1s.find((m) => m.name === withAlias.name)?.toSource() ?? '';
    expect(text).not.toContain(withAlias.uuid);
    expect(text.split('\n').filter((l) => /^\s*(export )?type /.test(l))).toEqual([]);
  });

  it('without a layout the qualified names come from the repository\'s own home layout — identical to rendering within it', () => {
    const flat = new M2ThingClass().init().createExisting(catalog).map((m) => m.toSource());
    expect(flat).toEqual(thing().createExisting(catalog).map((m) => m.toSource()));
  });
});
