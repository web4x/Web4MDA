p='/tmp/oopTester-c3c4/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ThinglishGrammar/latest/test/ThinglishGrammar.test.ts'
s=open(p).read()
def sub(old,new):
    global s
    assert s.count(old)==1,(old[:70],s.count(old)); s=s.replace(old,new)
sub("import { Version } from '../../../Version/latest/src/ts/EAM/layer2/Version.js';\n",
    "import { Version } from '../../../Version/latest/src/ts/EAM/layer2/Version.js';\nimport { Namespace } from '../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';\n")
sub(" * first cell), then its ruling: OPEN (held), INSTANCES of `Version` (version values), or its first M3 element.",
    " * first cell), then its ruling: OPEN (held), INSTANCES of `Version` (version values), an INSTANCE of an existing\n * UcpComponent (a keyword whose values are instances of that M1 component — Tron 2026-10-01: `namespace` → `Namespace`),\n * or its first M3 element.")
sub("  private kind(ruling: string): 'open' | 'version' | 'element' {\n    return /\\bOPEN\\b/.test(ruling) ? 'open' : /INSTANCES of the `Version`/i.test(ruling) ? 'version' : 'element';\n  }",
    "  private kind(ruling: string): 'open' | 'version' | 'instance' | 'element' {\n    if (/\\bOPEN\\b/.test(ruling)) return 'open';\n    if (/INSTANCES of the `Version`/i.test(ruling)) return 'version';\n    return /INSTANCE of the existing `[A-Z]\\w*` UcpComponent/.test(ruling) ? 'instance' : 'element';\n  }\n  /** keyword → the M1 component whose instances it introduces (rows ruled INSTANCE of the existing `X` UcpComponent). */\n  get instances(): Record<string, string> {\n    const out: Record<string, string> = {};\n    for (const r of this.rows.filter((x) => this.kind(x.ruling) === 'instance'))\n      for (const k of r.keywords) out[k] = /INSTANCE of the existing `([A-Z]\\w*)` UcpComponent/.exec(r.ruling)?.[1] ?? '';\n    return out;\n  }")
# test 1: third state
sub("      const states = [element === undefined ? '' : 'mapped', k in grammar.held ? 'held' : ''].filter((x) => x !== '');\n      expect(states, `SC8 clause 2: keyword '${k}' must be EXACTLY one of mapped / held (unmapped keyword)`).toHaveLength(1);",
    "      const instance = k in table.instances && typeof Reflect.get(grammar, ofMethod(table.instances[k] ?? '')) === 'function';\n      const states = [element === undefined ? '' : 'mapped', k in grammar.held ? 'held' : '', instance ? 'instance' : ''].filter((x) => x !== '');\n      expect(states, `SC8 clause 2: keyword '${k}' must be EXACTLY one of mapped / held / instance-of-component (unmapped keyword)`).toHaveLength(1);")
sub("    for (const k of grammar.keywords) expect(k in table.elements || table.open.includes(k), `SC8 clause 2: keyword '${k}' has no row in the spec keyword table`).toBe(tru",
    "    for (const k of grammar.keywords) expect(k in table.elements || table.open.includes(k) || k in table.instances, `SC8 clause 2: keyword '${k}' has no row in the spec keyword table`).toBe(tru")
# helper + new test, appended inside the describe: before the final '\n});\n'
helper = """
/** The grammar answers instances of component X via `xOf(value)` — `versionOf` is the precedent (Version.named). */
function ofMethod(component: string): string {
  return `${component.charAt(0).toLowerCase()}${component.slice(1)}Of`;
}

/** The component classes the gate can check `instanceof` against — import plumbing only; WHICH keyword → WHICH component comes from the spec table. */
const COMPONENTS: Record<string, abstract new () => object> = { Version, Namespace };
"""
anchor = "\ndescribe('ThinglishGrammar — SC8 clause 2: every keyword maps to an M3 element"
assert s.count(anchor)==1
s = s.replace(anchor, helper + anchor)
newtest = """
  it('SC8 clause 2 (AMENDED, Tron: namespace → instances of the existing Namespace UcpComponent): every keyword ruled INSTANCE of a component is a keyword, maps to NO M3 element, is not held, and the grammar answers instances of exactly that component', () => {
    const ruled = Object.entries(table.instances);
    expect(ruled.length, 'SC8 clause 2: the spec table rules no keyword as INSTANCE of a component — the namespace ruling is missing').toBeGreaterThan(0);
    for (const [k, component] of ruled) {
      expect(grammar.keywords, `SC8 clause 2: '${k}' is ruled INSTANCE of ${component} but is not a derived keyword`).toContain(k);
      expect(grammar.elementOf(k), `SC8 clause 2: '${k}' is ruled 'none directly' (instances of ${component}) but maps to an M3 element`).toBeUndefined();
      expect(Object.keys(grammar.held), `SC8 clause 2: '${k}' is ruled — it must not be held`).not.toContain(k);
      const cls = COMPONENTS[component];
      expect(cls, `SC8 clause 2: the spec rules '${k}' → ${component}, which this gate cannot check — add its import to COMPONENTS`).toBeDefined();
      const of = Reflect.get(grammar, ofMethod(component)) as ((value: string) => { name: string }) | undefined;
      expect(typeof of, `SC8 clause 2: ThinglishGrammar has no ${ofMethod(component)}(value) answering instances of ${component}`).toBe('function');
      const sample = 'com.oopTester.Probe';
      const made = (of as (value: string) => { name: string }).call(grammar, sample);
      expect(made, `SC8 clause 2: ${ofMethod(component)}('${sample}') is not an instance of ${component}`).toBeInstanceOf(cls as abstract new () => object);
      expect(made.name, `SC8 clause 2: ${ofMethod(component)}('${sample}') built '${made.name}' — not the declared leaf`).toBe('Probe'); // non-vacuous
    }
  });
"""
end = s.rstrip().rfind('});')
s = s[:end] + newtest.lstrip('\n') + s[end:]
open(p,'w').write(s.rstrip()+'\n')
print('gate edited')
