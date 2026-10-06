import json, uuid
W='/root/oopExpert-s2/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ThinglishGrammar/latest/model'
U=lambda: str(uuid.uuid4()); s=lambda x: json.dumps(x, ensure_ascii=False)
def imp(n): return f"        new ImportModel().init({{\n          uuid: '{U()}',\n          name: '{n}',\n          declaredBy: '{n}',\n        }}),\n"
def m(name, params, ret, body, **flags):
    p=''.join(f"            new ParameterModel().init({{\n              uuid: '{U()}',\n              name: '{a}',\n              type: {s(t)},\n              defaultValue: '',\n            }}),\n" for a,t in params)
    b=''.join(f'            {s(l)},\n' for l in body); f=''.join(f"          {k}: true,\n" for k,v in flags.items() if v)
    return f"        new MethodModel().init({{\n          uuid: '{U()}',\n          name: '{name}',\n          parameters: [\n{p}          ],\n          returnType: {s(ret)},\n          body: [\n{b}          ],\n{f}          visibility: 'public',\n        }}),\n"
def attr(n, init, t): return f"        new AttributeModel().init({{\n          uuid: '{U()}',\n          name: '{n}',\n          type: {s(t)},\n          visibility: 'public',\n          initializer: {s(init)},\n        }}),\n"
ELEMENTS = "{ dependency: 'M3Relationship', class: 'M3Class', extends: 'M3Relationship', implements: 'M3Relationship', interface: 'M3Class', attribute: 'M3Attribute', property: 'M3Method', get: 'M3Method', set: 'M3Method', relationship: 'M3Relationship', collection: 'M3Relationship' }"
HELD = "{ namespace: 'OPEN (Tron, 2026-10-01): M3Relationship (containedBy its package) or a new M3Package — not mapped until he rules' }"
# model: elements + held
p=f'{W}/ThinglishGrammarModelDefinition.ts'; t=open(p).read()
k="      ],\n      relationships: ["; assert t.count(k)==1
t=t.replace(k, attr('elements', ELEMENTS, 'Record<string, string>')+attr('held', HELD, 'Record<string, string>')+k)
open(p,'w').write(t)
# component: derived keywords / versionValues, resolution to M3 classes and Version instances
p=f'{W}/ThinglishGrammarDefinition.ts'; t=open(p).read()
k="      imports: [\n"; assert t.count(k)==1
t=t.replace(k, k+''.join(imp(n) for n in ['M3Attribute','M3Class','M3Method','M3Relationship','Version']))
k="      ],\n      relationships: ["; assert t.count(k)==1
t=t.replace(k, ''.join([
  m('keywords', [], 'string[]', [
    'const values = this.versionValues;',
    "return [...new Set([...this.ebnf.matchAll(/\"([A-Za-z]+)\"/g)].map((t) => t[1] ?? ''))].filter((k) => !values.includes(k));",
  ], isGetter=True),
  m('versionValues', [], 'string[]', [
    "const production = /^version\\s*=([^;]*);/m.exec(this.ebnf)?.[1] ?? '';",
    "return [...production.matchAll(/\"([A-Za-z]+)\"/g)].map((t) => t[1] ?? '');",
  ], isGetter=True),
  m('elements', [], 'Record<string, string>', ['return this.model.elements ?? {};'], isGetter=True),
  m('held', [], 'Record<string, string>', ['return this.model.held ?? {};'], isGetter=True),
  m('elementOf', [('keyword','string')], 'object | undefined', [
    'const m3 = { M3Attribute, M3Class, M3Method, M3Relationship };',
    "return Reflect.get(m3, this.elements[keyword] ?? '');",
  ]),
  m('versionOf', [('value','string')], 'Version', ['return Version.named(value, this);']),
])+k)
open(p,'w').write(t); print('s2b defs ok')
