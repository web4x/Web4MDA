import json, uuid
W='/root/oopExpert-s2/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ThinglishGrammar/latest/model'
U=lambda: str(uuid.uuid4())
def rep(p, a, b):
    t=open(p).read(); assert t.count(a)==1, (p, a[:60]); open(p,'w').write(t.replace(a,b))
# model: held becomes EMPTY; `instances` maps the keyword to the M1 component whose INSTANCES it names
p=f'{W}/ThinglishGrammarModelDefinition.ts'; t=open(p).read()
import re
m=re.search(r"          name: 'held',\n          type: \"Record<string, string>\",\n          visibility: 'public',\n          initializer: (\".*?\"),\n", t)
assert m; t=t.replace(m.group(1), json.dumps('{}'))
k="          name: 'held',"; i=t.index(k); j=t.index("        }),\n", i)+len("        }),\n")
t=t[:j]+f"""        new AttributeModel().init({{
          uuid: '{U()}',
          name: 'instances',
          type: 'Record<string, string>',
          visibility: 'public',
          initializer: "{{ namespace: 'Namespace' }}",
        }}),
"""+t[j:]
open(p,'w').write(t)
# component: instances getter + namespaceOf(value) = an instance of the existing Namespace component
p=f'{W}/ThinglishGrammarDefinition.ts'; t=open(p).read()
k="      imports: [\n"; assert t.count(k)==1
t=t.replace(k, k+f"        new ImportModel().init({{\n          uuid: '{U()}',\n          name: 'Namespace',\n          declaredBy: 'Namespace',\n        }}),\n")
k="          name: 'versionOf',"; i=t.index(k); j=t.index("        }),\n", i)+len("        }),\n")
t=t[:j]+f"""        new MethodModel().init({{
          uuid: '{U()}',
          name: 'instances',
          parameters: [
          ],
          returnType: 'Record<string, string>',
          body: [
            'return this.model.instances ?? {{}};',
          ],
          isGetter: true,
          visibility: 'public',
        }}),
        new MethodModel().init({{
          uuid: '{U()}',
          name: 'namespaceOf',
          parameters: [
            new ParameterModel().init({{
              uuid: '{U()}',
              name: 'value',
              type: 'string',
              defaultValue: '',
            }}),
          ],
          returnType: 'Namespace',
          body: [
            'return Namespace.declare(value, this);',
          ],
          visibility: 'public',
        }}),
"""+t[j:]
open(p,'w').write(t); print('ns defs ok')
