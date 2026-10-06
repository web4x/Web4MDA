W='/root/oopExpert-wt/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/'
def edit(p, pairs):
    s=open(W+p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, a[:70], s.count(a)); s=s.replace(a,b)
    open(W+p,'w').write(s)
D='MOF/M1/M1Layout/latest/model/M1LayoutDefinition.ts'
S='MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.ts'
edit(D, [
 ("""        new AttributeModel().init({
          uuid: 'a4301984-a570-4147-add3-f5afd0a3f27c',
          name: 'standIn',
          type: '',
          visibility: 'private',
          initializer: 'false',
        }),
""", ""),
 ("            'M1Layout.components.set(placed.name, catalog.placedClass);',\n", ""),
 ("            'probe.standIn = true; // a PATH-ONLY layout: component folders are stood in by DefaultFolder — no class is imported',\n", ""),
 ("""            'const ctor = M1Layout.components.get(name) ?? (this.standIn ? DefaultFolder : undefined);',
            "if (ctor === undefined) throw new Error(`M1Layout: component '${name}' is not loaded — await M1Layout.load(catalog) before layOut()`);",
            'const folder = new ctor().init({',
            '  name: name,',
            '});',
            'this.parentOf(name).add(folder);',
            'Version.latest(folder);',""",
 """            'Version.latest(Namespace.declare(name, this.parentOf(name))); // FROM THE MODEL (ruling b): never instantiates a class to find a folder',"""),
])
edit(S, [
 ("  private standIn = false;\n", ""),
 ("    M1Layout.components.set(placed.name, catalog.placedClass);\n", ""),
 ("    probe.standIn = true; // a PATH-ONLY layout: component folders are stood in by DefaultFolder — no class is imported\n", ""),
 ("""    const ctor = M1Layout.components.get(name) ?? (this.standIn ? DefaultFolder : undefined);
    if (ctor === undefined) throw new Error(`M1Layout: component '${name}' is not loaded — await M1Layout.load(catalog) before layOut()`);
    const folder = new ctor().init({
      name: name,
    });
    this.parentOf(name).add(folder);
    Version.latest(folder);""",
 """    Version.latest(Namespace.declare(name, this.parentOf(name))); // FROM THE MODEL (ruling b): never instantiates a class to find a folder"""),
])
edit('latest/test/MofLayoutAC5.test.ts', [("      pathLayout.standIn = true;\n", "")])
C='MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts'
s=open(W+C).read(); i=s.index('  get placedClass(): new () => UcpComponent {')
j=s.index('  }\n', i)+4
k=s.rfind('/**', 0, i); k=s.rfind('\n', 0, k)+1
print('placedClass block:', repr(s[k:j][:120]))
s=s[:k]+s[j:].lstrip('\n') if s[j:j+1]=='\n' else s[:k]+s[j:]
open(W+C,'w').write(s)
print('ok')
