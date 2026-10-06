import json, os, re, uuid
R = '/root/oopExpert-s2'
W = f'{R}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
spec = open(f'{R}/spec/thinglish.md').read()
EBNF = re.search(r'```ebnf\n(.*?)\n```', spec, re.S).group(1)
assert '`' not in EBNF and '${' not in EBNF
U = lambda: str(uuid.uuid4())
def s(x): return json.dumps(x, ensure_ascii=False)
def imp(n): return f"""        new ImportModel().init({{
          uuid: '{U()}',
          name: '{n}',
          declaredBy: '{n}',
        }}),
"""
def gen(t): return f"""        new RelationshipModel().init({{
          uuid: '{U()}',
          name: 'extends {t}',
          kind: 'generalization',
          source: '',
          target: '{t}',
          multiplicity: '1',
          redefines: '',
        }}),
"""
def param(n, t): return f"""            new ParameterModel().init({{
              uuid: '{U()}',
              name: '{n}',
              type: {s(t)},
              defaultValue: '',
            }}),
"""
def method(n, params, ret, body, getter=False):
    p = ''.join(param(a, b) for a, b in params)
    b = ''.join(f'            {s(l)},\n' for l in body)
    g = "          isGetter: true,\n" if getter else ''
    return f"""        new MethodModel().init({{
          uuid: '{U()}',
          name: '{n}',
          parameters: [
{p}          ],
          returnType: {s(ret)},
          body: [
{b}          ],
{g}          visibility: 'public',
        }}),
"""
def attr(n, init):
    return f"""        new AttributeModel().init({{
          uuid: '{U()}',
          name: '{n}',
          type: '',
          visibility: 'public',
          initializer: {s(init)},
        }}),
"""
def definition(folder, depth, name, ns, header, imports, attrs, methods, rels):
    up = '../' * depth
    used = ['ClassModel'] + (['AttributeModel'] if attrs else []) + ['ImportModel'] + (['MethodModel', 'ParameterModel'] if methods else []) + ['RelationshipModel']
    head = ''.join(f"import {{ {u} }} from '{up}latest/src/ts/EAM/layer3/{u}.js';\n" for u in sorted(used))
    sec = lambda k, items: f"      {k}: [\n{''.join(items)}      ],\n" if items else ''
    text = f"""{head}
/**
 * The model source of `{name}` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5). Spec 13 S2.
 */
export class {name}Definition {{
  constructor() {{}}

  get model(): ClassModel {{
    return new ClassModel().init({{
      uuid: '{U()}',
      name: '{name}',
      level: 'M1',
      language: '',
      namespace: '{ns}',
{header}{sec('imports', [imp(i) for i in imports])}{sec('attributes', attrs)}{sec('methods', methods)}{sec('relationships', rels)}    }});
  }}
}}
"""
    os.makedirs(f'{W}/{folder}/latest/model', exist_ok=True)
    open(f'{W}/{folder}/latest/model/{name}Definition.ts', 'w').write(text)
    print('wrote', folder, name)

def component(folder, depth, name, ns, imports, methods, model_attrs):
    hdr = f"      isEntry: true,\n      typeArguments: {{ UcpComponent: ['{name}Model'] }},\n"
    definition(folder, depth, name, ns, hdr, [f'{name}Model'] + imports + ['UcpComponent'], [], methods, [gen('UcpComponent')])
    definition(folder, depth, f'{name}Model', '', '', ['ItemModel'], model_attrs, [], [gen('ItemModel')])

NEXT = 'implemented in the following spec iteration (spec/scenario.md)'
component('SpecIteration', 3, 'SpecIteration', '', [], [
    method('fail', [('member', 'string')], 'never', [
        f"const error = new Error(`${{member}}: {NEXT}`);",
        "error.name = 'SpecIteration';",
        'throw error;',
    ]),
], [])
component('MOF/ThinglishGrammar', 4, 'ThinglishGrammar', 'MOF', [], [
    method('ebnf', [], 'string', ["return this.model.ebnf ?? '';"], getter=True),
], [attr('ebnf', '`' + EBNF + '`')])
stub = lambda m: [f'// {NEXT}', f"return new SpecIteration().init().fail('ThinglishParser.{m}');"]
component('MOF/ThinglishParser', 4, 'ThinglishParser', 'MOF', ['ClassModel', 'M2ES2020Class', 'SpecIteration'], [
    method('parse', [('text', 'string')], 'ClassModel', stub('parse')),
    method('toPIM', [('unit', 'ClassModel')], 'ClassModel', stub('toPIM')),
    method('compile', [('language', 'M2ES2020Class')], 'string', stub('compile')),
], [])
