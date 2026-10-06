import json, os, shutil, uuid
R='/root/oopExpert-s2'; W=f'{R}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
U=lambda: str(uuid.uuid4()); s=lambda x: json.dumps(x, ensure_ascii=False)
NEXT='implemented in the following spec iteration (spec/scenario.md)'
def imp(n, typeOnly=False):
    t="          isTypeOnly: true,\n" if typeOnly else ''
    return f"        new ImportModel().init({{\n          uuid: '{U()}',\n          name: '{n}',\n          declaredBy: '{n}',\n{t}        }}),\n"
def gen(t): return f"        new RelationshipModel().init({{\n          uuid: '{U()}',\n          name: 'extends {t}',\n          kind: 'generalization',\n          source: '',\n          target: '{t}',\n          multiplicity: '1',\n          redefines: '',\n        }}),\n"
def param(n, t, d=''): return f"            new ParameterModel().init({{\n              uuid: '{U()}',\n              name: '{n}',\n              type: {s(t)},\n              defaultValue: {s(d)},\n            }}),\n"
def method(n, params, ret, body, **flags):
    p=''.join(param(*x) for x in params); b=''.join(f'            {s(l)},\n' for l in body)
    f=''.join(f"          {k}: true,\n" for k,v in flags.items() if v)
    return f"        new MethodModel().init({{\n          uuid: '{U()}',\n          name: '{n}',\n          parameters: [\n{p}          ],\n          returnType: {s(ret)},\n          body: [\n{b}          ],\n{f}          visibility: 'public',\n        }}),\n"
def attr(n, init, t=''): return f"        new AttributeModel().init({{\n          uuid: '{U()}',\n          name: '{n}',\n          type: {s(t)},\n          visibility: 'public',\n          initializer: {s(init)},\n        }}),\n"
def stub(owner, m): return [f'// {NEXT}', f"return new SpecIteration().init().fail('{owner}.{m}');"]
def definition(folder, up, name, header, imports, attrs, methods, rels, ns=''):
    used=sorted(set(['ClassModel','ImportModel','RelationshipModel']+(['AttributeModel'] if attrs else [])+(['MethodModel','ParameterModel'] if methods else [])))
    head=''.join(f"import {{ {u} }} from '{up}{u}.js';\n" for u in used)
    sec=lambda k, items: f"      {k}: [\n{''.join(items)}      ],\n" if items else ''
    text=f"""{head}
/**
 * The model source of `{name}` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5). Spec 13 S3.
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
{header}{sec('imports', [imp(*i) if isinstance(i, tuple) else imp(i) for i in imports])}{sec('attributes', attrs)}{sec('methods', methods)}{sec('relationships', rels)}    }});
  }}
}}
"""
    os.makedirs(f'{W}/{folder}/model', exist_ok=True); open(f'{W}/{folder}/model/{name}Definition.ts','w').write(text); print('def', folder, name)
CU='../../../latest/src/ts/EAM/layer3/'   # component model/ -> Package layer3
PK='../src/ts/EAM/layer3/'               # Package model/ -> Package layer3
hdr=lambda base, model: f"      isEntry: true,\n      typeArguments: {{ {base}: ['{model}'] }},\n"

# 1. SpecIteration becomes a PACKAGE class over UcpUnit (cycle-free: UcpComponent/DefaultFile can import it)
old=f'{W}/SpecIteration'
os.makedirs(f'{W}/latest/test', exist_ok=True)
shutil.move(f'{old}/latest/test/SpecIteration.test.ts', f'{W}/latest/test/SpecIteration.test.ts'); shutil.rmtree(old)
t=open(f'{W}/latest/test/SpecIteration.test.ts').read().replace("'../../../RadicalOopGate/","'../../RadicalOopGate/"); open(f'{W}/latest/test/SpecIteration.test.ts','w').write(t)
definition('latest', PK, 'SpecIteration', hdr('UcpUnit','SpecIterationModel'), ['SpecIterationModel','UcpUnit'], [],
  [method('fail', [('member','string')], 'never', [f"const error = new Error(`${{member}}: {NEXT}`);", "error.name = 'SpecIteration';", 'throw error;'])], [gen('UcpUnit')])
definition('latest', PK, 'SpecIterationModel', '', ['ItemModel'], [], [], [gen('ItemModel')])

# 2. Ior
definition('Ior/latest', CU, 'Ior', hdr('UcpComponent','IorModel'), ['IorModel','SpecIteration','UcpComponent'], [], [
  method('toString', [], 'string', [
    'const m = this.model;',
    "if (m.scheme === 'instance') return `ior:instance://${m.host ?? ''}:${m.port ?? 0}/${m.uuid ?? ''}`;",
    "return `ior:component://${m.host ?? ''}:${m.port ?? 0}/${[m.namespace ?? '', m.name ?? '', m.version ?? ''].filter((part) => part !== '').join('.')}`;",
  ]),
  method('parse', [('text','string')], 'Ior', stub('Ior','parse'), isStatic=True),
], [gen('UcpComponent')])
definition('Ior/latest', CU, 'IorModel', '', ['ItemModel'], [attr('scheme',"''"), attr('host',"''"), attr('port','0'), attr('namespace',"''"), attr('version',"''")], [], [gen('ItemModel')])

# 3. ScenarioUnit
INNER='{ uuid?: string; name?: string; links: string[]; copies: string[]; [key: string]: unknown }'
definition('ScenarioUnit/latest', CU, 'ScenarioUnitModel', '', ['ItemModel'], [attr('ior',"''"), attr('ownerIor',"''"), attr('model','{ links: [], copies: [] }', INNER)], [], [gen('ItemModel')])
SU=lambda m: stub('ScenarioUnit', m)
definition('ScenarioUnit/latest', CU, 'ScenarioUnit', hdr('UcpComponent','ScenarioUnitModel'), ['ScenarioUnitModel','ScenarioIndex','SpecIteration','UcpComponent'], [], [
  method('ior', [], 'string', ["return this.model.ior ?? '';"], isGetter=True),
  method('ownerIor', [], 'string', ["return this.model.ownerIor ?? '';"], isGetter=True),
  method('uuid', [], 'string', ["return this.model.model?.uuid ?? '';"], isGetter=True, isOverride=True),
  method('links', [], 'string[]', ['return this.model.model?.links ?? [];'], isGetter=True),
  method('copies', [], 'string[]', ['return this.model.model?.copies ?? [];'], isGetter=True),
  method('indexPath', [], 'string', ['return `EAMD.ucp/Scenario/Index/${new ScenarioIndex().init().pathOf(this.uuid)}`;'], isGetter=True),
  method('typePath', [], 'string', ["const speakable = this.model.model?.name || this.uuid;", "return `EAMD.ucp/Scenario/type/${this.ior.split('/').slice(3).join('/')}/${speakable}.scenario.json`;"], isGetter=True),
  method('toJSON', [], INNER.replace('{ uuid?', '{ ior: string; model: { uuid?').replace(' }', ' }; ownerIor: string }',1) if False else '{ ior: string; model: object; ownerIor: string }', [
    "return { ior: this.ior, model: this.model.model ?? { links: [], copies: [] }, ownerIor: this.ownerIor };"]),
  method('save', [], 'Promise<this>', SU('save'), isAsync=True),
  method('load', [], 'Promise<this>', SU('load'), isAsync=True),
  method('link', [('path','string')], 'Promise<this>', SU('link'), isAsync=True),
  method('unlink', [('path','string')], 'Promise<this>', SU('unlink'), isAsync=True),
  method('copyTo', [('target','string')], 'Promise<this>', SU('copyTo'), isAsync=True),
  method('sync', [], 'Promise<this>', SU('sync'), isAsync=True),
  method('resolve', [('ior','string')], 'Promise<ScenarioUnit>', SU('resolve'), isAsync=True),
], [gen('UcpComponent')])

# 4. ScenarioIndex
definition('ScenarioIndex/latest', CU, 'ScenarioIndexModel', '', ['FileModel'], [attr('host',"''"), attr('port','0')], [], [gen('FileModel')])
SI=lambda m: stub('ScenarioIndex', m)
definition('ScenarioIndex/latest', CU, 'ScenarioIndex', hdr('UcpComponent','ScenarioIndexModel'), ['ScenarioIndexModel',('DefaultFile',True),'DefaultFolder',('ScenarioUnit',True),'SpecIteration'], [], [
  method('pathOf', [('uuid','string')], 'string', ["return `${[...uuid.slice(0, 5)].join('/')}/${uuid}.scenario.json`;"]),
  method('put', [('unit','ScenarioUnit')], 'Promise<this>', SI('put'), isAsync=True),
  method('get', [('uuid','string')], 'Promise<ScenarioUnit>', SI('get'), isAsync=True),
  method('has', [('uuid','string')], 'Promise<boolean>', SI('has'), isAsync=True),
  method('remove', [('uuid','string',"''")], 'Promise<this>', SI('remove'), isAsync=True, isOverride=True),
  method('list', [], 'Promise<Array<DefaultFile | DefaultFolder>>', SI('list'), isAsync=True, isOverride=True),
  method('link', [('unit','ScenarioUnit'), ('path','string')], 'Promise<this>', SI('link'), isAsync=True),
  method('unlink', [('path','string')], 'Promise<this>', SI('unlink'), isAsync=True),
  method('copy', [('unit','ScenarioUnit'), ('target','string')], 'Promise<this>', SI('copy'), isAsync=True),
  method('sync', [('unit','ScenarioUnit')], 'Promise<this>', SI('sync'), isAsync=True),
  method('unitFor', [('file','DefaultFile')], 'Promise<ScenarioUnit>', SI('unitFor'), isAsync=True),
], [gen('DefaultFolder')])
