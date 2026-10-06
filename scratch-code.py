import re
b='/tmp/oopTester-c3c4/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ThinglishGrammar/latest/src/ts/EAM/'
m=b+'layer3/ThinglishGrammarModel.ts'; s=open(m).read()
s2=re.sub(r"  held: Record<string, string> = \{ namespace: [^\n]*\};", "  held: Record<string, string> = {};", s)
assert s2!=s; open(m,'w').write(s2)
g=b+'layer2/ThinglishGrammar.ts'; s=open(g).read()
s=s.replace("import { Version } from '../../../../../../Version/latest/src/ts/EAM/layer2/Version.js';",
 "import { Version } from '../../../../../../Version/latest/src/ts/EAM/layer2/Version.js';\nimport { Namespace } from '../../../../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';",1)
old="  versionOf(value: string): Version {\n    return Version.named(value, this);\n  }"
assert s.count(old)==1
s=s.replace(old, old+"\n\n  namespaceOf(dotted: string): Namespace {\n    return Namespace.declare(dotted, this);\n  }")
open(g,'w').write(s); print('scratch contract applied')
