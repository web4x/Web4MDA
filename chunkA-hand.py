#!/usr/bin/env python3
"""chunk A hand edits (spec 12 inc 5b): M1Catalog.load()/defined()/classNamed(), classes() throws unloaded, load wired
where each process starts (LayoutSetup, M1Catalog/M1Graph/M1Sample generate, M2OoshClass.start) — src AND the catalog
entry body strings of the catalogued M1/M2 files, so the reproduce gate stays exact. Tests: named entry methods ->
classNamed('X')."""
import os, re, subprocess, sys

ROOT = sys.argv[1]
PKG = f'{ROOT}/Components/com/ceruleanCircle/Web4MDA'
CAT = f'{PKG}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts'

def edit(path, a, b, n=1):
    s = open(path).read()
    assert s.count(a) == n, (path, a[:80], s.count(a))
    open(path, 'w').write(s.replace(a, b))

# entry method -> class name, read BEFORE mof-define runs (the caller runs this first)
cat = open(CAT).read()
names = {}
for m in re.finditer(r"^  (\w+Class)\(\): ClassModel \{\n    return new ClassModel\(\)\.init\(\{\n      uuid: '[^']*',\n      name: '(\w+)',", cat, re.M):
    names[m.group(1)] = m.group(2)
assert len(names) == 74, len(names)

# 1. M1Catalog: load / loaded / defined / classNamed; classes() guards; generate loads
edit(CAT, """  async generate(root = 'gen'): Promise<string[]> {
    await M1Layout.load(this);""", """  async generate(root = 'gen'): Promise<string[]> {
    await M1Catalog.load();
    await M1Layout.load(this);""")
edit(CAT, """  /** All existing M1 classes, in dependency order — each a PRETTIFIED typed JSON (spec/model-json.md AC5/AC6): the proto scenario units. */
  classes(): ClassModel[] {
    return [""", """  /** The model sources `load()` found — one `XDefinition` per class, by class name (spec 12 rule 5); undefined until loaded. */
  private static definitions: Map<string, { readonly model: ClassModel }> | undefined = undefined;

  /**
   * Loads every component's model sources ONCE per process (spec 12 rule 5, oopPO mechanism ruling): walks the Package's
   * component tree through NodeJSFolder (rule 2) and imports each `<Component>/latest/model/<X>Definition.ts` (Tron Q1).
   * Idempotent; wired where each process starts. `classes()` stays synchronous over the loaded set and THROWS before it.
   */
  static async load(): Promise<void> {
    if (M1Catalog.definitions !== undefined) return;
    const pkg = new URL('../../../../../../../../', import.meta.url); // this file's own place: <Package>/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2
    const found = new Map<string, { readonly model: ClassModel }>();
    for (const path of await M1Catalog.modelFiles(new NodeJSFolder().init({ name: decodeURIComponent(pkg.pathname).replace(/\\/$/, '') }))) {
      const name = (path.split('/').pop() ?? '').replace(/\\.ts$/, '');
      const specifier = new URL(`file://${path}`).href; // computed: a model source is resolved by the runtime, never bundled
      const ctor = ((await import(/* @vite-ignore */ specifier)) as Record<string, (new () => { readonly model: ClassModel }) | undefined>)[name];
      if (ctor === undefined) throw new Error(`M1Catalog.load: ${path} does not export a class '${name}'`);
      const definition = new ctor();
      if (found.has(definition.model.name)) throw new Error(`M1Catalog.load: two model sources define '${definition.model.name}'`);
      found.set(definition.model.name, definition);
    }
    M1Catalog.definitions = found;
  }

  /** Every `latest/model/*Definition.ts` below a folder (a component's `src/` and `test/` are never descended). */
  private static async modelFiles(folder: DefaultFolder): Promise<string[]> {
    const files: string[] = [];
    for (const entry of await folder.list()) {
      if (entry instanceof DefaultFolder) {
        if (entry.name !== 'src' && entry.name !== 'test') files.push(...(await M1Catalog.modelFiles(entry)));
      } else if (folder.name === 'model' && entry.name.endsWith('Definition.ts')) files.push(entry.path);
    }
    return files;
  }

  /** The loaded model sources — THROWS when `load()` has not run in this process (rule 5). */
  private static get loaded(): Map<string, { readonly model: ClassModel }> {
    if (M1Catalog.definitions === undefined) throw new Error('M1Catalog: not loaded — await M1Catalog.load() once per process before classes() (spec 12 rule 5)');
    return M1Catalog.definitions;
  }

  /** The model of class `name` from its loaded `XDefinition` — a FRESH ClassModel per call, like every catalog answer. */
  private defined(name: string): ClassModel {
    const definition = M1Catalog.loaded.get(name);
    if (definition === undefined) throw new Error(`M1Catalog: no model source '${name}Definition' was loaded`);
    return definition.model;
  }

  /** The catalogued class named `name` (a fresh ClassModel) — THROWS for an unknown name. */
  classNamed(name: string): ClassModel {
    const found = this.classes().find((c) => c.name === name);
    if (found === undefined) throw new Error(`M1Catalog: no catalogued class '${name}'`);
    return found;
  }

  /** All existing M1 classes, in dependency order — each a PRETTIFIED typed JSON (spec/model-json.md AC5/AC6): the proto scenario units. */
  classes(): ClassModel[] {
    M1Catalog.loaded; // rule 5: THROWS before load()
    return [""")
if 'DefaultFolder }' not in open(CAT).read():
    edit(CAT, "import { NodeJSFolder } from '../../../../../../../../NodeJSFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';\n",
         "import { NodeJSFolder } from '../../../../../../../../NodeJSFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';\nimport { DefaultFolder } from '../../../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';\n")

# 2. process starts in catalogued M1/M2 files: src AND the matching catalog body strings
g = f'{PKG}/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts'
s = f'{PKG}/MOF/M1/M1Sample/latest/src/ts/EAM/layer2/M1Sample.ts'
o = f'{PKG}/MOF/M2/M2OoshClass/latest/src/ts/EAM/layer2/M2OoshClass.ts'
pair = "    const catalog = new M1Catalog().init();\n    await M1Layout.load(catalog);"
for f in (g, s):
    edit(f, pair, "    await M1Catalog.load();\n" + pair)
bodypair = re.compile(r"^(\s+)'const catalog = new M1Catalog\(\)\.init\(\);',\n(\s+)'await M1Layout\.load\(catalog\);',", re.M)
text = open(CAT).read()
assert len(bodypair.findall(text)) == 2, len(bodypair.findall(text))
text = bodypair.sub(lambda m: f"{m.group(1)}'await M1Catalog.load();',\n{m.group(1)}'const catalog = new M1Catalog().init();',\n{m.group(2)}'await M1Layout.load(catalog);',", text)
open(CAT, 'w').write(text)
edit(o, "    void M1Layout.load(new M1Catalog().init()).then(() => {", "    void M1Catalog.load()\n      .then(() => M1Layout.load(new M1Catalog().init()))\n      .then(() => {")
edit(CAT, "'void M1Layout.load(new M1Catalog().init()).then(() => {',", "'void M1Catalog.load()',\n            '  .then(() => M1Layout.load(new M1Catalog().init()))',\n            '  .then(() => {',")

# 3. the suite's ONE setup: load the models before the classes
lay = f'{PKG}/latest/test/LayoutSetup.ts'
edit(lay, "    await M1Layout.load(new M1Catalog().init());", "    await M1Catalog.load();\n    await M1Layout.load(new M1Catalog().init());")
edit(lay, " * LayoutSetup — the suite's ONE explicit load of the real component classes (vitest `setupFiles`), so every test\n * may lay out the EAMD.ucp tree synchronously.",
     " * LayoutSetup — the suite's ONE explicit load of the model sources (`M1Catalog.load`, spec 12 rule 5) and of the real\n * component classes (vitest `setupFiles`), so every test may ask the catalog and lay out the EAMD.ucp tree synchronously.")

# 4. tests: the named entry methods leave the catalog -> classNamed('X')
tests = subprocess.run(['git', '-C', ROOT, 'ls-files', '*/latest/test/*.ts'], capture_output=True, text=True).stdout.split()
pat = re.compile(r'\.(' + '|'.join(sorted(names, key=len, reverse=True)) + r')\(\)')
n = 0
for t in tests:
    p = f'{ROOT}/{t}'
    s0 = open(p).read()
    s1, k = pat.subn(lambda m: f".classNamed('{names[m.group(1)]}')", s0)
    if k:
        open(p, 'w').write(s1); n += k
print('hand edits applied; test call sites rewritten:', n)
