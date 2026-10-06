p='/tmp/oopTester-c3c4/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ThinglishGrammar/latest/test/ThinglishGrammar.test.ts'
s=open(p).read()
def sub(old,new):
    global s
    assert s.count(old)==1,(old[:80],s.count(old)); s=s.replace(old,new)
sub("      const instance = k in table.instances && typeof Reflect.get(grammar, ofMethod(table.instances[k] ?? '')) === 'function';",
    "      const instance = k in declaredInstances(grammar);")
sub("  it('SC8 clause 2: held == EXACTLY the spec table\\'s OPEN rows",
    "  it('SC8 clause 2: the grammar\\'s declared instances == EXACTLY the spec table\\'s rows ruled INSTANCE of a component (keyword → component name)', () => {\n    expect(declaredInstances(grammar), 'SC8 clause 2: ThinglishGrammar.instances differs from the INSTANCE rows of spec/thinglish.md').toEqual(table.instances);\n  });\n\n  it('SC8 clause 2: held == EXACTLY the spec table\\'s OPEN rows")
sub("      expect(made, `SC8 clause 2: ${ofMethod(component)}('${sample}') is not an instance of ${component}`).toBeInstanceOf(cls as abstract new () => object);",
    "      expect(made, `SC8 clause 2: ${ofMethod(component)}('${sample}') is not an instance of ${component}`).toBeInstanceOf(cls as abstract new () => object);\n      // EXACT class: Version extends Namespace, so instanceof alone would accept a Version for a Namespace (measured fail-open).\n      expect(Object.getPrototypeOf(made), `SC8 clause 2: ${ofMethod(component)}('${sample}') is a ${(made as object).constructor.name}, not exactly a ${component}`).toBe((cls as abstract new () => object).prototype);")
sub("/** The component classes the gate can check",
    "/** The grammar's declared keyword → component map (`ThinglishGrammar.instances`); absent = none declared. */\nfunction declaredInstances(grammar: object): Record<string, string> {\n  return (Reflect.get(grammar, 'instances') as Record<string, string> | undefined) ?? {};\n}\n\n/** The component classes the gate can check")
open(p,'w').write(s); print('gate v2 edited')
