b='/tmp/oopTester-c3c4/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ThinglishGrammar/latest/src/ts/EAM/'
m=b+'layer3/ThinglishGrammarModel.ts'; s=open(m).read()
old="  held: Record<string, string> = {};"; assert s.count(old)==1
open(m,'w').write(s.replace(old, old+"\n  instances: Record<string, string> = { namespace: 'Namespace' };"))
g=b+'layer2/ThinglishGrammar.ts'; s=open(g).read()
old="  get held(): Record<string, string> {\n    return this.model.held ?? {};\n  }"; assert s.count(old)==1
open(g,'w').write(s.replace(old, old+"\n\n  get instances(): Record<string, string> {\n    return this.model.instances ?? {};\n  }"))
print('scratch instances applied')
