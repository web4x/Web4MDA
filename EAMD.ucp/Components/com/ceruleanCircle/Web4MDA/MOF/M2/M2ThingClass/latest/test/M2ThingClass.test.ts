import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { beforeAll, describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../../../../M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { M2ThingClass } from '../src/ts/EAM/layer2/M2ThingClass.js';
import { RadicalOopGate } from '../../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';

/**
 * M2ThingClass's OWN unit test (spec/thinglish.md, pure Thinglish rulings 1–7 + member order). TH1–TH7 are oopTester's
 * gates, not this file.
 */
describe('M2ThingClass — the model serialized in pure Thinglish', () => {
  const catalog = new M1Catalog().init();
  const thing = (): M2ThingClass => new M2ThingClass().init().within(catalog.homeLayout(''));
  const header = /^(abstract )?(class|interface) .* \{$/;
  beforeAll(async () => {
    await M1Catalog.load();
    await M1Layout.load(catalog);
  });

  it('has the radical-OOP shape (spec §3); its own directory; an interface-like model is an `.interface.thing`', () => {
    expect(new RadicalOopGate().init().check(M2ThingClass)).toEqual([]);
    const m2 = thing();
    m2.createExisting(catalog);
    expect([m2.language, m2.directory]).toEqual(['Thing', 'thinglish']);
    expect([m2.extensionOf(catalog.classNamed('Folder')), m2.extensionOf(catalog.classNamed('ClassModel')), m2.extensionOf(catalog.classNamed('DefaultFolder'))]).toEqual(['interface.thing', 'interface.thing', 'class.thing']);
  });

  it('inlines exactly the models with ONE non-model owner, no other referrer and no subclass (derived) — 20 inlined, 13 model interfaces', () => {
    const m2 = thing();
    const units = m2.createExisting(catalog);
    const inlined = units.filter((u) => u.toSource() === '' && m2.translated(u.classModel).some((t) => t.startsWith('inlined into ')));
    expect(inlined).toHaveLength(20);
    expect(units.filter((u) => u.toSource() === '' && !inlined.includes(u)).map((u) => u.name)).toEqual(['ItemModel']); // written by derived() as ItemView
    expect(units.filter((u) => /^interface .* \{$/m.test(u.toSource()) && !u.classModel.isInterface)).toHaveLength(12); // + ItemView = 13 (header shape: a body may hold any text)
    for (const n of ['ScenarioIndexModel', 'Web4MDAModel', 'SecureTransportModel']) expect(inlined.map((u) => u.name), n).toContain(n);
    for (const n of ['MethodModel', 'TaggedComponentModel', 'ClassModel', 'TypeAliasModel']) expect(inlined.map((u) => u.name), n).not.toContain(n);
  });

  it('every unit: namespace, dependencies, ONE header, members in order attributes → properties → relationships → collections → methods', () => {
    const rank = (l: string): number => (/^ {2}(\w+ )*attribute /.test(l) ? 0 : /^ {2}(\w+ )*property /.test(l) ? 1 : /^ {2}relationship /.test(l) ? 2 : /^ {2}collection /.test(l) ? 3 : /^ {2}(\w+ )*\w+(<[^(]*>)?\(/.test(l) ? 4 : -1);
    let checked = 0;
    for (const u of thing().createExisting(catalog)) {
      const text = u.toSource();
      if (text === '') continue;
      expect(text, u.name).toMatch(/^namespace com\.ceruleanCircle\.Web4MDA(\.[\w.]+)?\n/);
      const lines = text.split('\n');
      expect(lines.filter((l) => header.test(l)), u.name).toHaveLength(1);
      expect(lines.some((l) => /^(\w+ )*entry /.test(l)), `${u.name}: no entry (ruling 1)`).toBe(false);
      const ranks = lines.filter((l) => /^ {2}\S/.test(l) && l !== '  }').map(rank).filter((r) => r >= 0);
      expect(ranks, u.name).toEqual([...ranks].sort((a, b) => a - b));
      checked += 1;
    }
    expect(checked).toBe(81); // + ItemView by derived() = 82
  });

  it('an interface: no `Interface` marker (ruling 2), members end in `;`, collection end with `?`, kind and `redefines`', () => {
    expect(thing().createExisting(catalog).find((m) => m.name === 'Folder')?.toSource()).toBe(
      ['namespace com.ceruleanCircle.Web4MDA', '', 'dependency com.ceruleanCircle.Web4MDA.File.latest', '', 'interface Folder extends File {', '  collection children?: File contains redefines children', '  add(child: File): this;', '}', ''].join('\n'),
    );
  });

  it('an owner: the inlined model members FIRST, no `<XModel>` binding, shared / referenced models implemented (rulings 4, 5)', () => {
    const units = thing().createExisting(catalog);
    const source = (n: string): string => units.find((m) => m.name === n)?.toSource() ?? '';
    expect(source('Web4MDA')).toContain('\nclass Web4MDA extends UcpComponent implements ItemView {\n  override attribute displayName = ');
    expect(source('DefaultFolder')).toContain('\nclass DefaultFolder extends UcpComponent implements Folder, FileModel {\n');
    expect(source('SecureTransport')).toMatch(/\nclass SecureTransport extends TaggedComponent implements TaggedComponentModel \{\n/);
    expect(source('FileServer')).toMatch(/ containedBy DefaultFolder \{\n {2}(\w+ )*attribute /);
    expect(source('M3Method')).toMatch(/\nclass M3Method extends M3Element implements MethodModel( instanceOf M3Class)? \{/);
  });

  it('LOSSLESS (oopPO D1/D2): one dependency per declaring unit; every owner IMPLEMENTS its inlined model\'s base', () => {
    const m2 = thing();
    const units = m2.createExisting(catalog);
    let owners = 0;
    for (const u of units) {
      const deps = u.toSource().split('\n').filter((l) => l.startsWith('dependency '));
      expect(deps, `${u.name}: duplicated dependency`).toEqual([...new Set(deps)]);
      const model = units.find((k) => m2.translated(k.classModel).includes(`inlined into ${u.name}`));
      if (model === undefined) continue;
      const base = model.classModel.superclass.replace(/<.*>$/, '');
      const shown = base === 'ItemModel' ? 'ItemView' : base;
      expect(u.toSource().split('\n').find((l) => header.test(l)), `${u.name} must implement ${shown}`).toMatch(new RegExp(` implements ([\\w<>]+, )*${shown}\\b`));
      owners += 1;
    }
    expect(owners).toBe(20);
  });

  it('ItemModel is written as ItemView.interface.thing — `interface ItemView extends View, Displayable` (ruling 6, file = type)', async () => {
    const m2 = thing();
    const item = m2.createExisting(catalog).find((u) => u.name === 'ItemModel');
    if (item === undefined) throw new Error('fixture: no ItemModel');
    const dir = mkdtempSync(`${tmpdir()}/w4mda-thing-`);
    try {
      const written = await m2.derived(item, catalog.homeLayout(dir));
      expect(written.map((p) => p.split('/').pop())).toEqual(['ItemView.interface.thing']);
      expect(readFileSync(written[0] ?? '', 'utf8')).toMatch(/\ninterface ItemView extends View, Displayable \{\n/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('CLASS-LEVEL relationships are header clauses (oopPO F4/F5) — an inlined model\'s move to its owner, each target once', () => {
    const m1s = thing().createExisting(catalog);
    const headerOf = (name: string): string => (m1s.find((m) => m.name === name)?.toSource() ?? '').split('\n').find((l) => header.test(l)) ?? '';
    expect(headerOf('BrowserFile')).toMatch(/ containedBy DefaultFile \{$/);
    expect(headerOf('M2AbstractClass')).toMatch(/ instanceOf M3Class \{$/);
    expect((headerOf('FileServer').match(/ containedBy /g) ?? []).length).toBe(1);
  });

  it('held(c) names the HELD facts, translated(c) the TRANSLATION facts — none of them rendered', () => {
    const m2 = thing();
    const units = m2.createExisting(catalog);
    const withAlias = catalog.classes().find((c) => c.typeAliases.length > 0);
    if (withAlias === undefined) throw new Error('fixture: no class with a type alias');
    expect(m2.held(withAlias)[0]).toBe('TypedModel.uuid');
    expect(m2.held(withAlias).filter((h) => h.startsWith('ItemModel.')), 'presentation is RENDERED on ItemView (ruling 6), never held').toEqual([]);
    for (const t of withAlias.typeAliases) expect(m2.held(withAlias)).toContain(`TypeAliasModel ${t.name}`);
    expect(m2.translated(catalog.classNamed('DefaultFolder'))).toEqual(expect.arrayContaining(['isEntry', 'binding UcpComponent<FileModel>']));
    const marked = catalog.classes().find((c) => c.isInterface && c.superclass === 'Interface');
    if (marked === undefined) throw new Error('fixture: no interface extending the Interface marker');
    expect(m2.translated(marked)).toContain('marker Interface');
    expect(units.find((u) => u.name === marked.name)?.toSource()).not.toMatch(/extends Interface\b/);
    const text = units.find((u) => u.name === withAlias.name)?.toSource() ?? '';
    expect(text).not.toContain(withAlias.uuid);
    expect(text.split('\n').filter((l) => /^\s*(export )?type /.test(l))).toEqual([]);
  });

  it('dependencies are qualified by the DECLARING class — and an inlined model is never a dependency', () => {
    const units = thing().createExisting(catalog);
    const text = units.find((m) => m.name === 'M2ThingClass')?.toSource() ?? '';
    expect(text).toContain('\ndependency com.ceruleanCircle.Web4MDA.MOF.M2.M2ES2020Class.latest\n');
    expect(text).toContain('\ndependency com.ceruleanCircle.Web4MDA.MOF.M1.M1Catalog.latest\n');
    const inlined = units.filter((u) => u.toSource() === '' && u.name !== 'ItemModel').map((u) => u.name);
    for (const u of units) for (const n of inlined) expect(u.toSource(), `${u.name} -> ${n}`).not.toMatch(new RegExp(`^dependency .*\\.${n}\\.\\w+$`, 'm'));
  });

  it('without a layout the qualified names come from the repository\'s own home layout — identical to rendering within it', () => {
    expect(new M2ThingClass().init().createExisting(catalog).map((m) => m.toSource())).toEqual(thing().createExisting(catalog).map((m) => m.toSource()));
  });
});
