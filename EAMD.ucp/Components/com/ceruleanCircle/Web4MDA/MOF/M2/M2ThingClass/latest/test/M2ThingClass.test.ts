import { readFileSync, rmSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../../../../M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { M2ThingClass } from '../src/ts/EAM/layer2/M2ThingClass.js';
import { RadicalOopGate } from '../../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { Scratch } from '../../../../../latest/test/Scratch.js';

/**
 * M2ThingClass's OWN unit test (spec/thinglish.md rules 1–3, 8–11; plan of record 4907913: every model an interface, owners
 * keep `<XModel>`, no inlining, no ItemView, member order attribute → relationship → collection → property → method).
 * TH1–TH7 are oopTester's gates, not this file.
 */
describe('M2ThingClass — the model serialized in pure Thinglish', () => {
  const catalog = new M1Catalog().init();
  const thing = (): M2ThingClass => new M2ThingClass().init().within(catalog.homeLayout(''));
  const header = /^(abstract )?(class|interface) .* \{$/;
  const models = new Set<string>();
  const isModel = (name: string): boolean => models.has(name);
  beforeAll(async () => {
    await M1Catalog.load();
    await M1Layout.load(catalog);
    const byName = new Map(catalog.classes().map((c) => [c.name, c]));
    for (const c of catalog.classes()) {
      for (let k = byName.get(c.name), d = 0; k !== undefined && d < 64; k = byName.get(k.superclass.replace(/<.*>$/, '')), d += 1) if (k.name === 'Model') models.add(c.name); // a Model descendant (or Model itself), derived once
    }
  });

  it('has the radical-OOP shape (spec §3); its own directory; an interface-like model is an `.interface.thing`', () => {
    expect(new RadicalOopGate().init().check(M2ThingClass)).toEqual([]);
    const m2 = thing();
    m2.createExisting(catalog);
    expect([m2.language, m2.directory]).toEqual(['Thing', 'thinglish']);
    expect([m2.extensionOf(catalog.classNamed('Folder')), m2.extensionOf(catalog.classNamed('ClassModel')), m2.extensionOf(catalog.classNamed('DefaultFolder'))]).toEqual(['interface.thing', 'interface.thing', 'class.thing']);
  });

  it('EVERY model is its OWN interface unit — nothing inlined, no empty unit (plan 4907913; derived from the catalog)', () => {
    const m2 = thing();
    const units = m2.createExisting(catalog);
    expect(units).toHaveLength(catalog.classes().length);
    expect(units.filter((u) => u.toSource() === '').map((u) => u.name)).toEqual([]);
    const models = units.filter((u) => isModel(u.name));
    expect(models.length).toBeGreaterThan(30); // a guard against a vacuous pass only; the set is derived above
    for (const u of models) expect(u.toSource(), u.name).toMatch(new RegExp(`\\ninterface ${u.name}( extends [\\w<>, ]+)? \\{\\n`));
    for (const u of units) expect(m2.translated(u.classModel).filter((t) => t.startsWith('inlined')), u.name).toEqual([]);
    for (const n of ['ScenarioIndexModel', 'Web4MDAModel', 'SecureTransportModel', 'ItemModel', 'ModelUnit', 'Model']) expect(models.map((u) => u.name), n).toContain(n);
  });

  it('every unit: namespace, dependencies, ONE header, members in order attributes → relationships → collections → properties → methods', () => {
    const rank = (l: string): number => (/^ {2}(\w+ )*attribute /.test(l) ? 0 : /^ {2}relationship /.test(l) ? 1 : /^ {2}collection /.test(l) ? 2 : /^ {2}(\w+ )*property /.test(l) ? 3 : /^ {2}(\w+ )*\w+(<[^(]*>)?\(/.test(l) ? 4 : -1);
    let checked = 0;
    const units = thing().createExisting(catalog);
    for (const u of units) {
      const text = u.toSource();
      expect(text, u.name).toMatch(u.name === 'Web4MDA' ? /^namespace com\.ceruleanCircle\n/ : /^namespace com\.ceruleanCircle\.Web4MDA(\.[\w.]+)?\n/); // rule 7a: the PACKAGE declares the namespace one level above the root it defines
      const lines = text.split('\n');
      expect(lines.filter((l) => header.test(l)), u.name).toHaveLength(1);
      expect(lines.some((l) => /^(\w+ )*entry /.test(l)), `${u.name}: no entry (ruling 1)`).toBe(false);
      const ranks = lines.filter((l) => /^ {2}\S/.test(l) && l !== '  }').map(rank).filter((r) => r >= 0);
      expect(ranks, u.name).toEqual([...ranks].sort((a, b) => a - b));
      checked += 1;
    }
    expect(checked).toBe(units.length);
    const order = (lines: string[]): number[] => lines.map((l) => (/^ {2}relationship /.test(l) ? 1 : /^ {2}(\w+ )*property /.test(l) ? 3 : -1)).filter((r) => r >= 0);
    expect(order(['  property p: string get;', '  relationship r: X references'])).not.toEqual([...order(['  property p: string get;', '  relationship r: X references'])].sort((a, b) => a - b)); // failable: the OLD order is SEEN
  });

  it('an interface: no `Interface` marker (ruling 2), members end in `;`, collection end with `?`, kind and `redefines`', () => {
    expect(thing().createExisting(catalog).find((m) => m.name === 'Folder')?.toSource()).toBe(
      ['namespace com.ceruleanCircle.Web4MDA', '', 'dependency com.ceruleanCircle.Web4MDA.File.latest', '', 'interface Folder extends File {', '  collection children?: File contains redefines children', '  add(child: File): this;', '}', ''].join('\n'),
    );
  });

  it('an owner HOLDS its model: `extends …<XModel>` rendered, never implemented (plan 4907913 rule 10)', () => {
    const units = thing().createExisting(catalog);
    const headerOf = (n: string): string => (units.find((m) => m.name === n)?.toSource() ?? '').split('\n').find((l) => header.test(l)) ?? '';
    expect(headerOf('Web4MDA')).toBe('class Web4MDA extends UcpComponent<Web4MDAModel> {');
    expect(headerOf('DefaultFolder')).toBe('class DefaultFolder extends UcpComponent<FileModel> implements Folder {');
    expect(headerOf('SecureTransport')).toBe('class SecureTransport extends TaggedComponent<SecureTransportModel> {');
    expect(headerOf('FileServer')).toBe('class FileServer extends UcpComponent<FileServerModel> nesting DefaultFolder {');
    expect(headerOf('M3Method')).toBe('class M3Method extends M3Element<MethodModel> {');
  });

  it('LOSSLESS: one dependency per declaring unit; every model a class binds stays BOUND in its header; no class implements a model', () => {
    const units = thing().createExisting(catalog);
    let bound = 0;
    for (const u of units) {
      const deps = u.toSource().split('\n').filter((l) => l.startsWith('dependency '));
      expect(deps, `${u.name}: duplicated dependency`).toEqual([...new Set(deps)]);
      const head = u.toSource().split('\n').find((l) => header.test(l)) ?? '';
      const implemented = (/ implements ([\w<>, ]+?)( containedBy| instanceOf| \{)/.exec(head)?.[1] ?? '').split(',').map((t) => t.trim().replace(/<.*>$/, '')).filter((t) => t !== '');
      if (!u.classModel.isInterface && !isModel(u.name)) expect(implemented.filter((t) => isModel(t)), `${u.name} implements a model`).toEqual([]);
      const own = [u.classModel.superclass, ...u.classModel.interfaces].map((t) => t.replace(/<.*>$/, '')); // only the class's OWN supertypes render a binding (an ancestor's binding is inherited, silent)
      for (const [base, args] of Object.entries(u.classModel.typeArguments).filter(([base]) => own.includes(base))) {
        for (const m of args.filter((a) => isModel(a))) {
          expect(head, `${u.name} must keep ${base}<${m}>`).toContain(`${base}<${m}>`);
          bound += 1;
        }
      }
    }
    expect(bound).toBeGreaterThan(20); // guard only; every binding above is derived from the model
  });

  it('ItemModel is ITS OWN interface (`interface ItemModel extends ModelUnit`, init a default body); no ItemView, nothing derived', async () => {
    const m2 = thing();
    const units = m2.createExisting(catalog);
    const item = units.find((u) => u.name === 'ItemModel');
    if (item === undefined) throw new Error('fixture: no ItemModel');
    expect(item.toSource()).toMatch(/\ninterface ItemModel extends ModelUnit \{\n/);
    expect(item.toSource()).toMatch(/\n {2}override init\(json: Init<this>\): this \{\n/); // rule 8: a default body
    expect(units.map((u) => u.toSource()).filter((t) => /\bItemView\b/.test(t))).toEqual([]);
    const dir = new Scratch().at(import.meta.url).fixture('w4mda-thing');
    try {
      expect(await m2.derived(item, catalog.homeLayout(dir))).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('CLASS-LEVEL relationships are header clauses (oopPO F4/F5), each target once — on an interface too: a nesting end (rule 12, keyword nesting: RULING 8668ce9a0 + fcaa1236c)', () => {
    const m1s = thing().createExisting(catalog);
    const headerOf = (name: string): string => (m1s.find((m) => m.name === name)?.toSource() ?? '').split('\n').find((l) => header.test(l)) ?? '';
    expect(headerOf('BrowserFile')).toMatch(/ nesting DefaultFile \{$/);
    expect(headerOf('M2AbstractClass')).toMatch(/ instanceOf M3Class \{$/);
    expect((headerOf('FileServer').match(/ nesting /g) ?? []).length).toBe(1);
    expect(headerOf('FileServerModel')).toBe('interface FileServerModel extends ItemModel nesting DefaultFolder {'); // rule 12 (oopPO 2026-10-03): the model CARRIES its nesting end (Tron's relationship-unit ruling, MA3)
  });

  it('held(c) names the HELD facts, translated(c) the TRANSLATION facts — none of them rendered', () => {
    const m2 = thing();
    const units = m2.createExisting(catalog);
    const withAlias = catalog.classes().find((c) => c.typeAliases.length > 0);
    if (withAlias === undefined) throw new Error('fixture: no class with a type alias');
    expect(m2.held(withAlias)[0]).toBe('ModelUnit.uuid');
    expect(m2.held(withAlias).filter((h) => h.startsWith('ItemModel.')), 'presentation is RENDERED on ItemModel, never held').toEqual([]);
    for (const t of withAlias.typeAliases) expect(m2.held(withAlias)).toContain(`TypeAliasModel ${t.name}`);
    expect(m2.translated(catalog.classNamed('DefaultFolder'))).toContain('isEntry');
    expect(m2.translated(catalog.classNamed('DefaultFolder')).filter((t) => t.startsWith('binding')), 'the binding is RENDERED now (rule 10), not a translation fact').toEqual([]);
    const marked = catalog.classes().find((c) => c.isInterface && c.superclass === 'Interface');
    if (marked === undefined) throw new Error('fixture: no interface extending the Interface marker');
    expect(m2.translated(marked)).toContain('marker Interface');
    expect(units.find((u) => u.name === marked.name)?.toSource()).not.toMatch(/extends Interface\b/);
    const text = units.find((u) => u.name === withAlias.name)?.toSource() ?? '';
    expect(text).not.toContain(withAlias.uuid);
    expect(text.split('\n').filter((l) => /^\s*(export )?type /.test(l))).toEqual([]);
  });

  it('dependencies are qualified by the DECLARING class — a model is a unit like any other, so a holder depends on it', () => {
    const units = thing().createExisting(catalog);
    const text = (n: string): string => units.find((m) => m.name === n)?.toSource() ?? '';
    expect(text('M2ThingClass')).toContain('\ndependency com.ceruleanCircle.Web4MDA.MOF.M2.M2ES2020Class.latest\n');
    expect(text('M2ThingClass')).toContain('\ndependency com.ceruleanCircle.Web4MDA.MOF.M1.M1Catalog.latest\n');
    expect(text('Web4MDA')).toContain('\ndependency com.ceruleanCircle.Web4MDA.Web4MDAModel.latest\n');
  });

  it('without a layout the qualified names come from the repository\'s own home layout — identical to rendering within it', () => {
    expect(new M2ThingClass().init().createExisting(catalog).map((m) => m.toSource())).toEqual(thing().createExisting(catalog).map((m) => m.toSource()));
  });
});
