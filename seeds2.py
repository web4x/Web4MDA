import subprocess, shutil
C='/tmp/oopTester-c3c4/'
G=C+'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ThinglishGrammar/latest/src/ts/EAM/layer2/ThinglishGrammar.ts'
M=C+'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ThinglishGrammar/latest/src/ts/EAM/layer3/ThinglishGrammarModel.ts'
S=C+'spec/thinglish.md'
T='EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ThinglishGrammar/latest/test/ThinglishGrammar.test.ts'
seeds=[
 ('S1 wrong-class', G, "    return Namespace.declare(dotted, this);", "    return Version.named(dotted, this) as unknown as Namespace;"),
 ('S2 no-namespaceOf', G, "  namespaceOf(dotted: string): Namespace {", "  nsOf(dotted: string): Namespace {"),
 ('S3 non-leaf', G, "    return Namespace.declare(dotted, this);", "    return Namespace.declare(dotted.split('.')[0] ?? dotted, this);"),
 ('S4 also-mapped', G, "  elementOf(keyword: string): object | undefined {", "  elementOf(keyword: string): object | undefined {\n    if (keyword === 'namespace') return new M3Relationship().init();"),
 ('S5 unknown-component', S, "a namespace is an INSTANCE of the existing `Namespace` UcpComponent", "a namespace is an INSTANCE of the existing `Package` UcpComponent"),
 ('S7 instances-drift', M, "  instances: Record<string, string> = { namespace: 'Namespace' };", "  instances: Record<string, string> = { namespace: 'Version' };"),
 ('S8 no-instances-getter', G, "  get instances(): Record<string, string> {", "  get instancesX(): Record<string, string> {"),
 ('S6 re-held', M, "  held: Record<string, string> = {};", "  held: Record<string, string> = { namespace: 'seeded' };"),
]
for tag,f,old,new in seeds:
    s=open(f).read(); assert s.count(old)==1,(tag,s.count(old))
    shutil.copy(f,f+'.bak'); open(f,'w').write(s.replace(old,new))
    out=subprocess.run(['bash','/tmp/oopTester-c3c4-scripts/gate.sh','ns-'+tag.split()[0],T],capture_output=True,text=True).stdout
    shutil.move(f+'.bak',f)
    lines=[l for l in out.splitlines() if l.startswith(('rc=','files=','  why'))]
    print('== '+tag); print('\n'.join(x[:230] for x in lines))
print('== residual (must be the 3 intended files + spec only)')
print(subprocess.run(['git','-C',C,'status','--short'],capture_output=True,text=True).stdout)
