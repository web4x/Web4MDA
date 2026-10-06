import sys, os, re, subprocess
W = sys.argv[1]; R = W + '/Components/com/ceruleanCircle/Web4MDA'
def rep(p, a, b, n=1):
    s = open(p).read(); c = s.count(a)
    assert c == n, f'{p}: {c} != {n} :: {a[:80]}'
    open(p, 'w').write(s.replace(a, b))
G = f'{R}/latest/test/Generated.ts'
open(G, 'w').write('''import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import type { M1Layout } from '../../MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';

/**
 * Generated — where a generated file IS, answered by the component layout (spec 12 rule 6 (a): every generated
 * language lives in its component, `[<home>/]Components/…/<Owner>/latest/src/<language>`), never by a pinned path
 * string. Every test that reads generated output asks this class, so a layout change moves the tests with it.
 */
export class Generated {
  private home: M1Layout | undefined = undefined;
  private base = '';

  constructor() {}

  /** `home` = the base of the component tree the generator wrote to — '' = the repository's own (a test passes its scratch base). */
  init(home = ''): this {
    this.base = home;
    this.home = new M1Catalog().init().homeLayout(home);
    return this;
  }

  /** A catalogued class's file in one language directory: `<its Folder in its component>/<file>`. */
  classFile(name: string, directory: string, file: string): string {
    return `${this.tree.classFolder(name, directory).path}/${file}`;
  }

  /** A package-level file (the package diagrams, the M0 sample): `<Package latest>/<segments…>/<file>`. */
  packageFile(file: string, ...segments: string[]): string {
    return `${this.tree.packageFolder(...segments).path}/${file}`;
  }

  /** A generated OOSH script: the Package's unit Folder for `oosh` (a plain parsed class → its derived layer). */
  oosh(name: string): string {
    return `${this.ooshFolder()}/${name}`;
  }

  ooshFolder(): string {
    return this.tree.packageUnitFolder(new ClassModel(), 'oosh').path;
  }

  /** The same path relative to the home base (what a printed/committed file list shows). */
  relative(path: string): string {
    return this.base !== '' && path.startsWith(`${this.base}/`) ? path.slice(this.base.length + 1) : path;
  }

  private get tree(): M1Layout {
    if (this.home === undefined) throw new Error('Generated: call init() first');
    return this.home;
  }
}
''')
tests = subprocess.run(['grep', '-rl', "new Generated().init('gen')", f'{W}/Components'], capture_output=True, text=True).stdout.split()
n = 0
for t in tests:
    s = open(t).read(); n += s.count("new Generated().init('gen')"); open(t, 'w').write(s.replace("new Generated().init('gen')", 'new Generated().init()'))
print('Generated rewritten; init(gen) calls replaced:', n, 'in', len(tests), 'files')
T = f'{R}/latest/test'
# the M0 sample's address: latest/src/sample (ruling 1)
rep(f'{T}/Node22.test.ts', "gen.packageFile('readme.md', 'test', 'sample')", "gen.packageFile('readme.md', 'src', 'sample')")
rep(f'{R}/MOF/M1/M1Sample/latest/test/M1SampleObjectDiagram.test.ts', "gen.packageFile('readme.md', 'test', 'sample')", "gen.packageFile('readme.md', 'src', 'sample')")
# address math over the repository layout: the component tree (the gen layout is retired)
rep(f'{T}/MofLayout.test.ts', "catalog.layout('gen')", "catalog.homeLayout()")
rep(f'{T}/MofLayout.test.ts', "shadow.layout('gen')", "shadow.homeLayout()")
rep(f'{T}/ModelStyle.test.ts', "ts.within(catalog.layout('gen'));", "ts.within(catalog.homeLayout());")
rep(f'{R}/MOF/M2/M2MermaidClass/latest/test/M2MermaidClass.test.ts', "catalog.layout('/nonexistent')", "catalog.homeLayout('/nonexistent')")
C = f'{R}/MOF/M1/M1Catalog/latest/test/M1Catalog.test.ts'
rep(C, "return `${catalog.layout('gen').classFolder(name, 'ts').path.replace(/^gen\\/EAMD\\.ucp\\/Components\\//, '')}/${name}.ts`;",
       "return `${catalog.homeLayout().classFolder(name, 'ts').path.replace(/^Components\\//, '')}/${name}.ts`;")
rep(C, "ts.within(catalog.layout('gen'));", "ts.within(catalog.homeLayout());")
print('test address edits applied')
rep(C, "generated = await new M1Catalog().init().generate(root, root); // home = the tmp root too: a test NEVER writes the real Components/ tree",
       "generated = await new M1Catalog().init().generate(root); // home = the tmp root: a test NEVER writes the real Components/ tree")
rep(C, """  const catalog = new M1Catalog().init();
  const layout = catalog.layout(root);
  const home = catalog.homeLayout(root); // spec 12 rule 6 (a): home languages live in their component (<root>/Components/…)
  const where = (name: string, directory: string): string => (catalog.homeDirectories.includes(directory) ? home : layout).classFolder(name, directory).path;""",
"""  const catalog = new M1Catalog().init();
  const home = catalog.homeLayout(root); // spec 12 rule 6 (a): EVERY generated language lives in its component (<root>/Components/…)
  const where = (name: string, directory: string): string => home.classFolder(name, directory).path;""")
print('M1Catalog.test generate/where edits applied')
# Generated has NO default root (GenReaders static gate): every reader names it — '' = the repository's own components
rep(G, "  init(home = ''): this {", "  init(home: string): this {")
rep(G, "  /** `home` = the base of the component tree the generator wrote to — '' = the repository's own (a test passes its scratch base). */",
       "  /** `home` = the base of the component tree the generator wrote to — '' = the repository's own (a test passes its scratch base); no default: every reader NAMES it. */")
tests = subprocess.run(['grep', '-rl', 'new Generated().init()', f'{W}/Components'], capture_output=True, text=True).stdout.split()
k = 0
for t in tests:
    s = open(t).read(); k += s.count('new Generated().init()'); open(t, 'w').write(s.replace('new Generated().init()', "new Generated().init('')"))
print('init() -> init(\'\'):', k)
rep(C, "catalog.languages()[1]?.within(layout).create(c)", "catalog.languages()[1]?.within(home).create(c)")
rep(f'{R}/MOF/M1/M1Layout/latest/test/M1Layout.test.ts', "    const layout = catalog.layout('gen');\n    const owners", "    const layout = catalog.homeLayout('');\n    const owners")
print('stray layout refs fixed')
L = f'{R}/MOF/M1/M1Layout/latest/test/M1Layout.test.ts'
rep(L, "    const base = 'gen/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'; // a component sits BESIDE the Package's Version (rule 4, Tron 2026-09-30)",
       "    const base = 'Components/com/ceruleanCircle/Web4MDA'; // the repository's component tree (spec 12 rule 6 (a)); a component sits BESIDE the Package's Version (rule 4)")
rep(L, """  // spec 12 rule 6 (a): the HOME languages are generated into the components (Components/…/latest/src/<language>), the rest into gen/
  const generated = [...new Tree().init('gen/EAMD.ucp').files, ...new Tree().init('Components').files.filter((f) => catalog.isGenerated(f))];
  /** An oracle path (gen/EAMD.ucp/…) where the file really is: a home language lives at the MIRRORED path in the repo's Components/. */
  const located = (f: string): string => (catalog.isGenerated(f) ? f.replace(/^gen\\/EAMD\\.ucp\\//, '') : f);
""", """  // spec 12 rule 6 (a): EVERY generated language lives in its component (Components/…/latest/src/<language>) — gen/ is retired (inc 6 C4)
  const generated = new Tree().init('Components').files.filter((f) => catalog.isGenerated(f));
""")
rep(L, "    const expected = [...classes.flatMap((c) => oracle.files(c.name, c.isInterface)), ...placed].filter(notHeld).map(located).sort();",
       "    const expected = [...classes.flatMap((c) => oracle.files(c.name, c.isInterface)), ...placed].filter(notHeld).sort();")
rep(L, "    expect(generated.filter((f) => !notHeld(f)), `no ${held} file in gen/`).toEqual([]);",
       "    expect(generated.filter((f) => !notHeld(f)), `the held ${held} is never GENERATED`).toEqual([]);")
rep(L, "|\\/latest\\/test\\/sample\\/|", "|\\/latest\\/src\\/sample\\/|")
rep(L, """  it('AC7 — replaced, not doubled: gen/ holds ONLY EAMD.ucp; no flat ts/js/thinglish/puml/svg/mmd/oosh/sample remains', () => {
    expect(readdirSync('gen')).toEqual(['EAMD.ucp']);
    expect(readdirSync('gen/EAMD.ucp').sort()).toEqual(['Components', 'Scenarios'].filter((d) => existsSync(`gen/EAMD.ucp/${d}`)));""",
"""  it('AC7 — retired, not doubled: gen/ does NOT exist (spec 12 inc 6 C4); every generated language lives in its component', () => {
    expect(existsSync('gen'), 'gen/ is retired: no generator targets it').toBe(false);
    for (const d of ['js', 'thinglish.ts', 'thinglish.js', 'puml', 'svg', 'mmd', 'oosh', 'sample']) expect(generated.some((f) => f.includes(`/latest/src/${d}/`)), d).toBe(true); // each target present at HOME — not vacuous""")
print('M1Layout.test retargeted')
ML = f'{R}/latest/test/MofLayout.test.ts'
rep(ML, " * version's dotted name is exact; `gen/` holds only `EAMD.ucp`. Every expectation is DERIVED from the catalog.",
        " * version's dotted name is exact; `gen/` is retired (spec 12 inc 6 C4). Every expectation is DERIVED from the catalog.")
rep(ML, """  it('the committed gen/ holds exactly the derived MOF components per <Mx> folder, and gen/ holds only EAMD.ucp', () => {
    expect(readdirSync('gen')).toEqual(['EAMD.ucp']);
    const pkg = 'gen/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'; // the Package: its Version `latest` and, BESIDE it, MOF/ (rule 4)""",
"""  it('the component tree holds exactly the derived MOF components per <Mx> folder, and gen/ is retired (spec 12 inc 6 C4)', () => {
    expect(existsSync('gen')).toBe(false);
    const pkg = 'Components/com/ceruleanCircle/Web4MDA'; // the Package: its Version `latest` and, BESIDE it, MOF/ (rule 4)""")
rep(ML, """    const placed = new M1Catalog().init().placedModel().name; // since spec 12 inc 6 C2 ALL its languages are home languages: no gen/ folder
    for (const level of levels) {
      const onDisk = readdirSync(`${pkg}/${level.replace('.', '/')}`).sort();
      expect(onDisk, level).toEqual(models.filter((c) => c.namespace === level && c.name !== placed).map((c) => c.name).sort());""",
"""    for (const level of levels) {
      const onDisk = readdirSync(`${pkg}/${level.replace('.', '/')}`).sort();
      expect(onDisk, level).toEqual(models.filter((c) => c.namespace === level).map((c) => c.name).sort()); // the placed M1Catalog is a real component folder too""")
print('MofLayout.test retargeted')
A = f'{R}/latest/test/MofLayoutAC5.test.ts'
rep(A, " *  B/C every component at gen/…/Web4MDA/MOF/<Mx>/<Name>/ (beside the Version), found set == expected set BOTH ways (missing or extra = RED)",
       " *  B/C every component at Components/…/Web4MDA/MOF/<Mx>/<Name>/ (beside the Version), found set == expected set BOTH ways (missing or extra = RED)")
rep(A, " *  F  gen/ holds only EAMD.ucp", " *  F  Components/ holds only the root namespace `com` (gen/ is retired, spec 12 inc 6 C4)")
rep(A, "const PKG = 'gen/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'; // the PACKAGE:", "const PKG = 'Components/com/ceruleanCircle/Web4MDA'; // the PACKAGE:")
rep(A, """  /** The components with a gen/ folder: since spec 12 inc 6 C2 the placed unit's languages are ALL home languages — none in gen/. */
  get genComponents(): ExpectedComponent[] {
    return this.components.filter((c) => c.name !== this.placed);
  }
""", "")
rep(A, """  private placed = '';
  constructor() {}""", """  constructor() {}""")
rep(A, """    this.models = [...catalog.classes().filter((c) => c.namespace.startsWith('MOF.')), catalog.placedModel()];
    this.placed = catalog.placedModel().name;""", """    this.models = [...catalog.classes().filter((c) => c.namespace.startsWith('MOF.')), catalog.placedModel()];""")
rep(A, """/** Arms A (rule-6 split), B/C and F on a gen/ tree on disk — the committed one, or a seeded copy. */
class LayoutOnDisk {
  private gen = 'gen';
  constructor() {}
  init(gen: string): this {
    this.gen = gen;
    return this;
  }
  violations(expected: ExpectedSet): string[] {
    const v: string[] = [];
    const pkg = `${this.gen}/${PKG.slice('gen/'.length)}`;
    const top = readdirSync(this.gen).sort();
    if (JSON.stringify(top) !== JSON.stringify(['EAMD.ucp'])) v.push(`F: gen/ holds ${JSON.stringify(top)}`);
    const want = expected.genComponents.map((c) => c.folder).sort();""", """/** Arms A (rule-6 split), B/C and F on a component tree on disk — the committed one, or a seeded copy. */
class LayoutOnDisk {
  private root = 'Components';
  constructor() {}
  init(root: string): this {
    this.root = root;
    return this;
  }
  violations(expected: ExpectedSet): string[] {
    const v: string[] = [];
    const pkg = `${this.root}/${PKG.slice('Components/'.length)}`;
    const top = readdirSync(this.root).sort();
    if (JSON.stringify(top) !== JSON.stringify(['com'])) v.push(`F: Components/ holds ${JSON.stringify(top)}`);
    const want = expected.components.map((c) => c.folder).sort();""")
rep(A, "    const mxWant = [...new Set(expected.genComponents.map((c) => c.mx))].sort();", "    const mxWant = [...new Set(expected.components.map((c) => c.mx))].sort();")
rep(A, "      // read in a language that still lives in gen/ (puml): ts is the components' own src (AC6) and js/thinglish.* are home languages (rule 6 a)",
       "      // read in a language that is not class-per-component (puml): a package unit's diagram lives at the Package's own latest/src/puml")
rep(A, "      pathLayout.layOut(catalog, 'gen');", "      pathLayout.layOutHome(catalog, '');")
rep(A, "String(pathLayout.classFolder(n, 'ts').path).slice('gen/EAMD.ucp/'.length)", "String(pathLayout.classFolder(n, 'ts').path)")
rep(A, "String(pathLayout.classFolder(c.name, 'ts').path).slice('gen/EAMD.ucp/'.length)", "String(pathLayout.classFolder(c.name, 'ts').path)")
rep(A, "        const lay = new M1Layout().init().layOut(catalog, genRoot);", "        const lay = new M1Layout().init().layOutHome(catalog, genRoot);")
rep(A, "opts.genRoot ?? 'gen',", "opts.genRoot ?? '',")
rep(A, "\"fs.statSync(root + '/gen/../Components/com/ceruleanCircle/Web4MDA/MOF')\"", "\"fs.statSync(root + '/Components/../Components/com/ceruleanCircle/Web4MDA/MOF')\"")
rep(A, """  it('B/C/F: the committed gen/ holds EXACTLY the expected components at MOF/<Mx>/<Name>/latest, nothing else', () => {
    expect(new LayoutOnDisk().init('gen').violations(expected)).toEqual([]);""", """  it('B/C/F: the committed component tree holds EXACTLY the expected components at MOF/<Mx>/<Name>/latest, nothing else', () => {
    expect(new LayoutOnDisk().init('Components').violations(expected)).toEqual([]);""")
rep(A, "  it('is failable (B/C/F/A): each seeded layout defect is caught by its NAMED arm, on a copy of the committed gen/', () => {",
       "  it('is failable (B/C/F/A): each seeded layout defect is caught by its NAMED arm, on a copy of the committed component tree', () => {")
rep(A, "    const seeds: Record<string, [(pkg: string, gen: string) => void, RegExp]> = {", "    const seeds: Record<string, [(pkg: string, tree: string) => void, RegExp]> = {")
rep(A, "      'gen/ pollution': [(_p, g) => mkdirSync(`${g}/stray`), /^F: gen\\/ holds/],", "      'Components/ pollution': [(_p, t) => mkdirSync(`${t}/stray`), /^F: Components\\/ holds/],")
rep(A, """        cpSync('gen', `${dir}/gen`, { recursive: true });
        seed(`${dir}/${PKG}`, `${dir}/gen`);
        const v = new LayoutOnDisk().init(`${dir}/gen`).violations(expected);""", """        cpSync('Components', `${dir}/Components`, { recursive: true });
        seed(`${dir}/${PKG}`, `${dir}/Components`);
        const v = new LayoutOnDisk().init(`${dir}/Components`).violations(expected);""")
print('MofLayoutAC5 retargeted')
GR = f'{R}/latest/test/GenReaders.test.ts'
rep(GR, "import { cpSync, mkdtempSync, readdirSync,", "import { cpSync, mkdirSync, mkdtempSync, readdirSync,")
rep(GR, """    const produced = new Walk().files(`${root}/gen`);
    const home = new Walk().files(`${root}/Components`).filter((f) => GENERATOR.isGenerated(f)); // rebuilt: the copy held none (beforeAll)
    expect(home.length, 'the steps really rebuilt the HOME languages in the components (non-vacuous)').toBeGreaterThan(200);
    expect(produced.length + home.length, 'the steps really produced gen/ + the home languages from the components alone (non-vacuous)').toBeGreaterThan(400);
    expect(produced.filter((f) => f.includes('/src/ts/')), 'no TypeScript mirror: the components hold it (rule 6)').toEqual([]);""",
"""    const produced = new Walk().files(`${root}/gen`);
    const home = new Walk().files(`${root}/Components`).filter((f) => GENERATOR.isGenerated(f)); // rebuilt: the copy held none (beforeAll)
    expect(produced, 'gen/ is retired: no step writes anything under it (spec 12 inc 6 C4)').toEqual([]);
    expect(home.length, 'the steps really rebuilt EVERY generated language in the components from the held sources alone (non-vacuous)').toBeGreaterThan(400);""")
rep(GR, """    const gen = new Generated().init('');
    const js = gen.classFile('M3Element', 'puml', 'M3Element.puml'); // a generated file UNDER gen/ after the steps (js is a home language now: spec 12 rule 6 a)""",
"""    // gen/ is retired (spec 12 inc 6 C4): nothing lives there, so the seed PUTS the file its reads target (a write passes the trap)
    mkdirSync(`${root}/gen`, { recursive: true });
    writeFileSync(`${root}/gen/ac6-read-seed.puml`, '@startuml\\n@enduml\\n');
    const js = 'gen/ac6-read-seed.puml';""")
rep(GR, "await p.readdir('gen/EAMD.ucp');`,", "await p.readdir('gen');`,")
rep(GR, "expect(out['fs.promises.readdir']?.reads).toEqual(['fs.promises.readdir gen/EAMD.ucp']);", "expect(out['fs.promises.readdir']?.reads).toEqual(['fs.promises.readdir gen']);")
rep(GR, "fs.existsSync('gen/EAMD.ucp');`,", "fs.existsSync('gen/ac6-read-seed.puml');`,")
print('GenReaders retargeted')
P = f'{R}/latest/test/Pipeline.test.ts'
rep(P, """  /** Every GENERATED file, relative, sorted: all of gen/ + the home-language files in Components/ (spec 12 rule 6 a). */""",
       """  /** Every GENERATED file, relative, sorted: the generated languages in Components/ (spec 12 rule 6 a; gen/ is retired, inc 6 C4). */""")
rep(P, """    walk('gen');
    const inGen = out.length;
    walk('Components');
    return [...out.slice(0, inGen), ...out.slice(inGen).filter((f) => GENERATOR.isGenerated(f))].sort();""", """    walk('Components');
    return out.filter((f) => GENERATOR.isGenerated(f)).sort();""")
rep(P, "  /** A fingerprint of gen/ — content of every file. */", "  /** A fingerprint of the generated files — content of every file. */")
rep(P, """      for (const dir of ['gen', 'Components']) { // Components/: the home languages are generated there; its held sources are copied, so any drift is generated drift""",
"""      expect(Child.spawnSync('test', ['-e', `${scratch.root}/gen`]).status, 'gen/ is retired: the real pipeline creates no gen/ (spec 12 inc 6 C4)').not.toBe(0);
      for (const dir of ['Components']) { // every language is generated there; its held sources are copied, so any drift is generated drift""")
print('Pipeline retargeted')
T = f'{R}/latest/test'
rep(f'{T}/Scratch.ts', "    for (const d of ['Components', 'gen', 'scripts']) cpSync(d, `${this.dir}/${d}`, { recursive: true });",
    "    for (const d of ['Components', 'scripts']) cpSync(d, `${this.dir}/${d}`, { recursive: true }); // gen/ is retired (spec 12 inc 6 C4)")
rep(f'{T}/BootstrapSeed.test.ts', "    for (const d of ['Components', 'gen', 'scripts']) cpSync(d, `${dir}/${d}`, { recursive: true });",
    "    for (const d of ['Components', 'scripts']) cpSync(d, `${dir}/${d}`, { recursive: true }); // gen/ is retired (spec 12 inc 6 C4)")
CI2 = f'{T}/ComponentModelInc2.test.ts'
rep(CI2, "import { readdirSync, readFileSync } from 'node:fs';", "import { existsSync, readdirSync, readFileSync } from 'node:fs';")
rep(CI2, "    expect(WALK.files('gen').filter((f) => f.includes('/src/ts/')), 'no TypeScript mirror in gen/ (spec 12 AC6)').toEqual([]);",
    "    expect(existsSync('gen'), 'no TypeScript mirror anywhere outside the components: gen/ is retired (spec 12 AC6, inc 6 C4)').toBe(false);")
rep(f'{T}/TreeFileUnitRulings.test.ts', "describe('eamd-ucp.md rule 4 · 7a7304c · sub-components live BESIDE the Version (committed gen, model-derived oracle)', () => {",
    "describe('eamd-ucp.md rule 4 · 7a7304c · sub-components live BESIDE the Version (the committed component tree, model-derived oracle)', () => {")
rep(f'{T}/TreeFileUnitRulings.test.ts', "  const anchors = PLACE.dirs('gen/EAMD.ucp/Components').filter((d) => d.endsWith(`/${packageName}`));",
    "  const anchors = PLACE.dirs('Components').filter((d) => d.endsWith(`/${packageName}`));")
rep(GR, "import { cpSync, mkdirSync, mkdtempSync,", "import { cpSync, existsSync, mkdirSync, mkdtempSync,")
rep(GR, "    const produced = new Walk().files(`${root}/gen`);", "    const produced = existsSync(`${root}/gen`) ? new Walk().files(`${root}/gen`) : [];")
print('helpers + small gates retargeted')
CI3 = f'{T}/ComponentModelInc3.test.ts'
rep(CI3, "new Generated().init('')", "new Generated().init()", 2)  # its OWN local Generated class (no-arg init) — not test/Generated.ts
TR = f'{T}/TreeFileUnitRulings.test.ts'
rep(TR, """    // gen/ only: the placed M1Catalog is written in the CODE languages only (ts is its own src, js/thinglish.* are homeDirectories),
    // so since spec 12 inc 6 C2 it has NO folder under gen/ — it lives in its component (M1Catalog's placed-copy gate asserts it)
    const models = catalog.classes();""", """    // the component tree: the placed M1Catalog is a real component folder too (spec 12 rule 6 (a); gen/ is retired, inc 6 C4)
    const models = [...catalog.classes(), catalog.placedModel()];""")
print('Inc3 local Generated restored; BOTH WAYS includes the placed unit')
def lines(p, nums, pairs):
    L = open(p).read().split('\n')
    for n in nums:
        before = L[n-1]
        for a, b in pairs: L[n-1] = L[n-1].replace(a, b)
        assert L[n-1] != before, f'{p}:{n} unchanged'
    open(p, 'w').write('\n'.join(L))
MOVE = [('gen/EAMD.ucp/Components/', 'Components/'), ('latest/test/sample/', 'latest/src/sample/')]
lines(f'{W}/spec/mof.md', [54, 59, 62], MOVE)
lines(f'{W}/spec/ucp.md', [65], MOVE)
lines(f'{W}/README.md', [20, 22], [('→ `gen/EAMD.ucp` (the layout below)', '→ `Components/com/ceruleanCircle/Web4MDA` (every target in its component, the layout below)')])
lines(f'{W}/README.md', [23], [('generation writes gen/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/…', 'generation writes Components/com/ceruleanCircle/Web4MDA/latest/…'), ('`Version` → `gen/EAMD.ucp`;', '`Version` → `Components/com/ceruleanCircle/Web4MDA`;')])
print('doc citations repointed')
lines(f'{W}/README.md', [19], [('→ `gen/EAMD.ucp` (the layout below)', '→ `Components/com/ceruleanCircle/Web4MDA` (every target in its component, the layout below)')])
lines(f'{W}/README.md', [5], [('into every target under `gen/`.', 'into every target, each in its component beside the TypeScript.')])
lines(f'{W}/README.md', [38], [('and writes the targets under `gen/EAMD.ucp` (the layout of [eamd-ucp.md](spec/eamd-ucp.md) — the flat per-language directories are gone), which **is committed**',
                               'and writes every target INTO ITS COMPONENT, `Components/…/<Owner>/latest/src/<language>/` beside the TypeScript (spec 12 rule 6; `gen/` is retired), which **is committed**')])
print('README prose repointed')
rep(f'{T}/Source.ts', "      if (e.isDirectory()) return this.walk(path);\n      if (this.generator.isGenerated(path)) return []; // generated home-language output (thinglish.ts…) is never a source",
    "      if (e.isDirectory()) return this.generator.isGenerated(`${path}/`) ? [] : this.walk(path); // a GENERATED folder (src/<language>/) holds no source: pruned, never descended (every language is home since spec 12 inc 6 C3)\n      if (this.generator.isGenerated(path)) return []; // generated home-language output (thinglish.ts…) is never a source")
import hashlib
TF = f'{T}/TestFolder.ts'
for name, old in [('Generated.ts', '7e83f1ce24ee68cb211847842292304c505db479922456fd4583ee81ccd354e4'), ('Scratch.ts', 'b5bb7fc1b9124af51a6b16e50e9fa85dd91957398ffb450186352c3f8c79c01c'), ('Source.ts', 'e3dec5c827fae8372f35b78157619166ab9cbd47c20079bff1be37eb6c1abaf2')]:
    new = hashlib.sha256(open(f'{T}/{name}', 'rb').read()).hexdigest()
    rep(TF, f"      '{name}': '{old}',", f"      '{name}': '{new}',")
print('TestFolder pins re-derived')
rep(P, "      expect(printed.some((p) => GENERATOR.isGenerated(p))).toBe(false); // step 1 wrote NONE of the home languages (ts is held, never printed since C1)",
       "      expect(printed.filter((p) => /\\/src\\/(?!oosh\\/)[^/]+\\/EAM\\/layer\\d\\//.test(p))).toEqual([]); // step 1 wrote NONE of the class units (every language is home since C3: the graph/OOSH/sample steps print home paths too, so the discriminator is the class-unit folder only step 1 writes)")
print('dropped-start arm retargeted')
