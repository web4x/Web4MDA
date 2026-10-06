import sys, re
R = sys.argv[1] + '/Components/com/ceruleanCircle/Web4MDA'
def rep(p, a, b, n=1):
    s = open(p).read(); c = s.count(a)
    assert c == n, f'{p}: {c} != {n} :: {a[:70]}'
    open(p, 'w').write(s.replace(a, b))
def pair(cls, sub):
    return f'{R}/{sub}/{cls}/latest/src/ts/EAM/layer2/{cls}.ts', f'{R}/{sub}/{cls}/latest/model/{cls}Definition.ts'
PARAM_OLD = """              name: 'root',
              type: '',
              defaultValue: "'gen'","""
PARAM_NEW = """              name: 'home',
              type: '',
              defaultValue: "''","""
# --- M1Graph + M1Sample: generate(root='gen') -> generate(home=''), layout(root) -> homeLayout(home)
for cls in ['M1Graph', 'M1Sample']:
    ts, df = pair(cls, 'MOF/M1')
    rep(ts, "  async generate(root = 'gen'): Promise<string[]> {", "  async generate(home = ''): Promise<string[]> {")
    rep(ts, "const layout = catalog.layout(root);", "const layout = catalog.homeLayout(home);")
    rep(df, PARAM_OLD, PARAM_NEW)
    rep(df, "const layout = catalog.layout(root);", "const layout = catalog.homeLayout(home);")
# --- M1Sample: the M0 sample lives at the Package's latest/src/sample (ruling 1, 617d20d), never under test/
ts, df = pair('M1Sample', 'MOF/M1')
rep(ts, "    // the M0 sample is INSTANCES, not class units: it lives under the Package's own `latest/test` (AC5 — derived)\n    const base = layout.packageFolder('test').path;",
        "    // the M0 sample is INSTANCES, not class units: it lives at the Package's own `latest/src/sample` beside every generated target (spec 12 AC6)\n    const base = layout.packageFolder('src').path;")
rep(df, "\"// the M0 sample is INSTANCES, not class units: it lives under the Package's own `latest/test` (AC5 \\u2014 derived)\",",
        "\"// the M0 sample is INSTANCES, not class units: it lives at the Package's own `latest/src/sample` beside every generated target (spec 12 AC6)\",")
rep(df, "\"const base = layout.packageFolder('test').path;\",", "\"const base = layout.packageFolder('src').path;\",")
# --- M2OoshClass: root='gen' -> home=''; layout(root) -> homeLayout(home); start() passes '' 
ts, df = pair('M2OoshClass', 'MOF/M2')
rep(ts, "names: string[] = ['odocker', 'oo'], root = 'gen', allowMissing = false)", "names: string[] = ['odocker', 'oo'], home = '', allowMissing = false)")
rep(ts, "const layout = new M1Catalog().init().layout(root);", "const layout = new M1Catalog().init().homeLayout(home);")
rep(ts, ".generate(sourceDir, ['odocker', 'oo'], 'gen', true)", ".generate(sourceDir, ['odocker', 'oo'], '', true)")
rep(df, PARAM_OLD, PARAM_NEW)
rep(df, "const layout = new M1Catalog().init().layout(root);", "const layout = new M1Catalog().init().homeLayout(home);")
rep(df, ".generate(sourceDir, ['odocker', 'oo'], 'gen', true)", ".generate(sourceDir, ['odocker', 'oo'], '', true)")
# --- M1Catalog (placed, exempt: held TS only): every language home, derived files home, gen layout retired
cat = f'{R}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts'
rep(cat, """  async generate(root = 'gen', home = ''): Promise<string[]> {
    await M1Catalog.load();
    await M1Layout.load(this);
    const layout = this.layout(root);
    const homeLayout = this.homeLayout(home);
    const written: string[] = [];
    for (const language of this.languages().filter((l) => l.directory !== this.heldLanguage.directory)) {
      const target = this.homeDirectories.includes(language.directory) ? homeLayout : layout; // spec 12 rule 6 (a): its component, or gen/ until moved
      language.within(target);""", """  async generate(home = ''): Promise<string[]> {
    await M1Catalog.load();
    await M1Layout.load(this);
    const target = this.homeLayout(home); // spec 12 rule 6 (a): EVERY generated language lives in its component — gen/EAMD.ucp is retired (inc 6 C4)
    const written: string[] = [];
    for (const language of this.languages().filter((l) => l.directory !== this.heldLanguage.directory)) {
      language.within(target);""")
rep(cat, "        written.push(...(await language.derived(m1, layout)));", "        written.push(...(await language.derived(m1, target)));")
rep(cat, """   * `<Owner>/latest/src/<language>/…` beside the TypeScript, never to gen/. inc 6 C2 moves the code languages; C3 moves
   * the rest (diagrams, oosh, sample) and this set becomes every language — C4 then deletes gen/EAMD.ucp.
   */
  get homeDirectories(): string[] {
    return ['js', 'thinglish.ts', 'thinglish.js'];
  }""", """   * `<Owner>/latest/src/<language>/…` beside the TypeScript, never to gen/. inc 6 C2 moved the code languages, C3 the
   * rest — the diagrams (puml, their derived svg, mmd), the OOSH target and the M0 sample — and C4 deleted gen/EAMD.ucp.
   */
  get homeDirectories(): string[] {
    return ['js', 'thinglish.ts', 'thinglish.js', 'puml', 'svg', 'mmd', 'oosh', 'sample'];
  }""")
rep(cat, """  /** The EAMD.ucp layout of every catalogued class under `root` (spec/eamd-ucp.md): the only address a writer has. */
  layout(root = 'gen'): M1Layout {
    return new M1Layout().init().layOut(this, root);
  }

""", "")
rep(cat, "  /** Constructor-of-the-process: `npm run generate` → writes gen/. No-op on import. */", "  /** Constructor-of-the-process: the generate step → writes every generated language into its component. No-op on import. */")
print('c3 production edits applied')
# --- M1Layout: load()'s probe uses the home tree; layOut (the gen/EAMD.ucp root) retires — no producer targets gen/
ts, df = pair('M1Layout', 'MOF/M1')
rep(ts, "    probe.layOut(catalog);", "    probe.layOutHome(catalog);")
rep(df, "            'probe.layOut(catalog);',", "            'probe.layOutHome(catalog);',")
rep(ts, """  /**
   * Lays out the tree for every catalogued class. `rootDirectory` is where `EAMD.ucp` lives (rule 7: the caller
   * passes the repository's `gen`, found not assumed; a test passes a scratch directory). Each component folder IS
   * the component — a real instance of its class carrying its own name (D1: every UcpComponent has a model, so every
   * one can). The classes must be loaded first (`await M1Layout.load(catalog)`); a missing one is a named error.
   */
  layOut(catalog: M1Catalog, rootDirectory = 'gen'): this {
    this.root = new DefaultFolder().init({
      name: rootDirectory,
    });
    const eamd = this.plain(this.root, 'EAMD.ucp');
    const components = this.plain(eamd, 'Components');
    this.plain(eamd, 'Scenarios');
    return this.populate(catalog, components);
  }

""", "")
rep(ts, "   * scratch directory. The same tree as layOut(), rooted at the components instead of gen/EAMD.ucp.\n",
        "   * scratch directory. Each component folder IS the component — a real instance of its class carrying its own name\n   * (D1). The classes must be loaded first (`await M1Layout.load(catalog)`); a missing one is a named error.\n")
s = open(df).read()
a = s.index("        new MethodModel().init({\n          uuid: '7eea98f0-c600-4837-817c-ea285283b77a',")
b = s.index("        new MethodModel().init({", a + 10)
assert "name: 'layOut'," in s[a:b] and "name: 'layOutHome'" not in s[a:b]
open(df, 'w').write(s[:a] + s[b:])
# --- Web4MDA: generate() has no gen root; what the steps produce is the component tree
ts, df = pair('Web4MDA', '..')
ts = f'{R}/latest/src/ts/EAM/layer2/Web4MDA.ts'; df = f'{R}/latest/model/Web4MDADefinition.ts'
rep(ts, "  async generate(root: string = 'gen'): Promise<string[]> {", "  async generate(): Promise<string[]> {")
rep(ts, "    return this.targets.map((target) => `${root}/${target}`); // every step exited 0: the step list IS the proof — nothing reads gen/ (spec 12 AC6)",
        "    return this.targets; // every step exited 0: the step list IS the proof — nothing reads the output back (spec 12 AC6)")
rep(ts, "    return ['EAMD.ucp'];", "    return ['Components'];")
rep(df, """          parameters: [
            new ParameterModel().init({
              uuid: 'bfa228d5-8ba8-4e10-b8ab-0737fa52fb5f',
              name: 'root',
              type: 'string',
              defaultValue: "'gen'",
            }),
          ],""", "          parameters: [],")
rep(df, "            'return this.targets.map((target) => `${root}/${target}`); // every step exited 0: the step list IS the proof — nothing reads gen/ (spec 12 AC6)',",
        "            'return this.targets; // every step exited 0: the step list IS the proof — nothing reads the output back (spec 12 AC6)',")
rep(df, "            \"return ['EAMD.ucp'];\",", "            \"return ['Components'];\",")
print('c3 layout + Web4MDA edits applied')
rep(f'{R}/latest/src/ts/EAM/layer2/Web4MDA.ts', "  /** What every step together must have produced: the EAMD.ucp layout root (spec/eamd-ucp.md) — the flat per-language directories are gone. */",
    "  /** What every step together must have produced: the repository's component tree (spec 12 rule 6) — every generated language lives in its component; gen/ is retired. */")
print('doc ok')
