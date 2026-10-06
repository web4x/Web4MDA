p = '/root/oopExpert-wt/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2ThingClass/latest/test/M2ThingClass.test.ts'
s = open(p).read()
def block(title_start):
    i = s.index(f"  it('{title_start}")
    j = s.index("\n  });\n", i) + len("\n  });\n")
    return i, j
def swap(title_start, new):
    global s
    i, j = block(title_start); s = s[:i] + new + s[j:]

s = s.replace(""" * M2ThingClass's OWN unit test (spec/thinglish.md, pure Thinglish rulings 1–7 + member order). TH1–TH7 are oopTester's
 * gates, not this file.""", """ * M2ThingClass's OWN unit test (spec/thinglish.md rules 1–3, 8–11; plan of record 4907913: every model an interface, owners
 * keep `<XModel>`, no inlining, no ItemView, member order attribute → relationship → collection → property → method).
 * TH1–TH7 are oopTester's gates, not this file.""")
s = s.replace("  const header = /^(abstract )?(class|interface) .* \\{$/;\n", "  const header = /^(abstract )?(class|interface) .* \\{$/;\n  const isModel = (name: string): boolean => {\n    for (let k = catalog.classes().find((c) => c.name === name), d = 0; k !== undefined && d < 64; k = catalog.classes().find((c) => c.name === k?.superclass.replace(/<.*>$/, '')), d += 1) if (k.name === 'Model') return true;\n    return false;\n  };\n")

swap("inlines exactly the models", """  it('EVERY model is its OWN interface unit — nothing inlined, no empty unit (plan 4907913; derived from the catalog)', () => {
    const m2 = thing();
    const units = m2.createExisting(catalog);
    expect(units).toHaveLength(catalog.classes().length);
    expect(units.filter((u) => u.toSource() === '').map((u) => u.name)).toEqual([]);
    const models = units.filter((u) => isModel(u.name));
    expect(models.length).toBeGreaterThan(30); // a guard against a vacuous pass only; the set is derived above
    for (const u of models) expect(u.toSource(), u.name).toMatch(new RegExp(`\\\\ninterface ${u.name}( extends [\\\\w<>, ]+)? \\\\{\\\\n`));
    for (const u of units) expect(m2.translated(u.classModel).filter((t) => t.startsWith('inlined')), u.name).toEqual([]);
    for (const n of ['ScenarioIndexModel', 'Web4MDAModel', 'SecureTransportModel', 'ItemModel', 'ModelUnit', 'Model']) expect(models.map((u) => u.name), n).toContain(n);
  });
""")
swap("every unit: namespace", """  it('every unit: namespace, dependencies, ONE header, members in order attributes → relationships → collections → properties → methods', () => {
    const rank = (l: string): number => (/^ {2}(\\w+ )*attribute /.test(l) ? 0 : /^ {2}relationship /.test(l) ? 1 : /^ {2}collection /.test(l) ? 2 : /^ {2}(\\w+ )*property /.test(l) ? 3 : /^ {2}(\\w+ )*\\w+(<[^(]*>)?\\(/.test(l) ? 4 : -1);
    let checked = 0;
    const units = thing().createExisting(catalog);
    for (const u of units) {
      const text = u.toSource();
      expect(text, u.name).toMatch(/^namespace com\\.ceruleanCircle\\.Web4MDA(\\.[\\w.]+)?\\n/);
      const lines = text.split('\\n');
      expect(lines.filter((l) => header.test(l)), u.name).toHaveLength(1);
      expect(lines.some((l) => /^(\\w+ )*entry /.test(l)), `${u.name}: no entry (ruling 1)`).toBe(false);
      const ranks = lines.filter((l) => /^ {2}\\S/.test(l) && l !== '  }').map(rank).filter((r) => r >= 0);
      expect(ranks, u.name).toEqual([...ranks].sort((a, b) => a - b));
      checked += 1;
    }
    expect(checked).toBe(units.length);
    const order = (lines: string[]): number[] => lines.map((l) => (/^ {2}relationship /.test(l) ? 1 : /^ {2}(\\w+ )*property /.test(l) ? 3 : -1)).filter((r) => r >= 0);
    expect(order(['  property p: string get;', '  relationship r: X references'])).not.toEqual([...order(['  property p: string get;', '  relationship r: X references'])].sort((a, b) => a - b)); // failable: the OLD order is SEEN
  });
""")
swap("an owner: the inlined", """  it('an owner HOLDS its model: `extends …<XModel>` rendered, never implemented (plan 4907913 rule 10)', () => {
    const units = thing().createExisting(catalog);
    const headerOf = (n: string): string => (units.find((m) => m.name === n)?.toSource() ?? '').split('\\n').find((l) => header.test(l)) ?? '';
    expect(headerOf('Web4MDA')).toBe('class Web4MDA extends UcpComponent<Web4MDAModel> {');
    expect(headerOf('DefaultFolder')).toBe('class DefaultFolder extends UcpComponent<FileModel> implements Folder {');
    expect(headerOf('SecureTransport')).toBe('class SecureTransport extends TaggedComponent<SecureTransportModel> {');
    expect(headerOf('FileServer')).toBe('class FileServer extends UcpComponent<FileServerModel> containedBy DefaultFolder {');
    expect(headerOf('M3Method')).toBe('class M3Method extends M3Element<MethodModel> {');
  });
""")
swap("LOSSLESS (oopPO D1/D2)", """  it('LOSSLESS: one dependency per declaring unit; every model a class binds stays BOUND in its header; no class implements a model', () => {
    const units = thing().createExisting(catalog);
    let bound = 0;
    for (const u of units) {
      const deps = u.toSource().split('\\n').filter((l) => l.startsWith('dependency '));
      expect(deps, `${u.name}: duplicated dependency`).toEqual([...new Set(deps)]);
      const head = u.toSource().split('\\n').find((l) => header.test(l)) ?? '';
      const implemented = (/ implements ([\\w<>, ]+?)( containedBy| instanceOf| \\{)/.exec(head)?.[1] ?? '').split(',').map((t) => t.trim().replace(/<.*>$/, '')).filter((t) => t !== '');
      if (!u.classModel.isInterface && !isModel(u.name)) expect(implemented.filter((t) => isModel(t)), `${u.name} implements a model`).toEqual([]);
      for (const [base, args] of Object.entries(u.classModel.typeArguments)) {
        for (const m of args.filter((a) => isModel(a))) {
          expect(head, `${u.name} must keep ${base}<${m}>`).toContain(`${base}<${m}>`);
          bound += 1;
        }
      }
    }
    expect(bound).toBeGreaterThan(20); // guard only; every binding above is derived from the model
  });
""")
swap("ItemModel is written as ItemView", """  it('ItemModel is ITS OWN interface (`interface ItemModel extends ModelUnit`, init a default body); no ItemView, nothing derived', async () => {
    const m2 = thing();
    const units = m2.createExisting(catalog);
    const item = units.find((u) => u.name === 'ItemModel');
    if (item === undefined) throw new Error('fixture: no ItemModel');
    expect(item.toSource()).toMatch(/\\ninterface ItemModel extends ModelUnit \\{\\n/);
    expect(item.toSource()).toMatch(/\\n {2}override init\\(json: Init<this>\\): this \\{\\n/); // rule 8: a default body
    expect(units.map((u) => u.toSource()).filter((t) => /\\bItemView\\b/.test(t))).toEqual([]);
    const dir = mkdtempSync(`${tmpdir()}/w4mda-thing-`);
    try {
      expect(await m2.derived(item, catalog.homeLayout(dir))).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
""")
s = s.replace("  it('CLASS-LEVEL relationships are header clauses (oopPO F4/F5) — an inlined model\\'s move to its owner, each target once', () => {",
              "  it('CLASS-LEVEL relationships are header clauses (oopPO F4/F5), each target once; a model (an interface) holds none (ruled 2026-10-03)', () => {")
s = s.replace("    expect((headerOf('FileServer').match(/ containedBy /g) ?? []).length).toBe(1);\n",
              "    expect((headerOf('FileServer').match(/ containedBy /g) ?? []).length).toBe(1);\n    expect(headerOf('FileServerModel')).toBe('interface FileServerModel extends ItemModel {'); // its duplicate containedBy was DELETED (oopPO ruling (1)); placement now derived\n")
s = s.replace("""    expect(m2.held(withAlias).filter((h) => h.startsWith('ItemModel.')), 'presentation is RENDERED on ItemView (ruling 6), never held').toEqual([]);""",
              """    expect(m2.held(withAlias).filter((h) => h.startsWith('ItemModel.')), 'presentation is RENDERED on ItemModel, never held').toEqual([]);""")
s = s.replace("""    expect(m2.translated(catalog.classNamed('DefaultFolder'))).toEqual(expect.arrayContaining(['isEntry', 'binding UcpComponent<FileModel>']));""",
              """    expect(m2.translated(catalog.classNamed('DefaultFolder'))).toContain('isEntry');
    expect(m2.translated(catalog.classNamed('DefaultFolder')).filter((t) => t.startsWith('binding')), 'the binding is RENDERED now (rule 10), not a translation fact').toEqual([]);""")
swap("dependencies are qualified by the DECLARING class", """  it('dependencies are qualified by the DECLARING class — a model is a unit like any other, so a holder depends on it', () => {
    const units = thing().createExisting(catalog);
    const text = (n: string): string => units.find((m) => m.name === n)?.toSource() ?? '';
    expect(text('M2ThingClass')).toContain('\\ndependency com.ceruleanCircle.Web4MDA.MOF.M2.M2ES2020Class.latest\\n');
    expect(text('M2ThingClass')).toContain('\\ndependency com.ceruleanCircle.Web4MDA.MOF.M1.M1Catalog.latest\\n');
    expect(text('Web4MDA')).toContain('\\ndependency com.ceruleanCircle.Web4MDA.Web4MDAModel.latest\\n');
  });
""")
open(p, 'w').write(s)
print('ok', s.count("  it('"))
