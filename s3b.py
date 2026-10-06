import json, uuid
W='/root/oopExpert-s2/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
NEXT='implemented in the following spec iteration (spec/scenario.md)'
U=lambda: str(uuid.uuid4()); s=lambda x: json.dumps(x, ensure_ascii=False)
def m(name, params, ret, body, **flags):
    p=''.join(f"            new ParameterModel().init({{\n              uuid: '{U()}',\n              name: '{a}',\n              type: {s(t)},\n              defaultValue: '',\n            }}),\n" for a,t in params)
    b=''.join(f'            {s(l)},\n' for l in body); f=''.join(f"          {k}: true,\n" for k,v in flags.items() if v)
    return f"        new MethodModel().init({{\n          uuid: '{U()}',\n          name: '{name}',\n          parameters: [\n{p}          ],\n          returnType: {s(ret)},\n          body: [\n{b}          ],\n{f}          visibility: 'public',\n        }}),\n"
def imp(n, typeOnly=False):
    t="          isTypeOnly: true,\n" if typeOnly else ''
    return f"        new ImportModel().init({{\n          uuid: '{U()}',\n          name: '{n}',\n          declaredBy: '{n}',\n{t}        }}),\n"
def edit(path, fn):
    t=open(path).read(); n=fn(t); assert n!=t, path; open(path,'w').write(n)
def before_methods_end(t, block):
    k="      ],\n      relationships: ["; assert t.count(k)==1; return t.replace(k, block+k)
def add_import(t, block):
    k="      imports: [\n"; assert t.count(k)==1; return t.replace(k, k+block)
def before_class_end(t, block):
    i=t.rindex('\n}\n'); return t[:i]+'\n'+block.rstrip('\n')+t[i:]
STUB=lambda o,n: [f'// {NEXT}', f"return new SpecIteration().init().fail('{o}.{n}');"]
# DefaultFile: link/copyTo REFUSE (BrowserFile inherits the refusal), inserted after remove (before refuse)
def df_def(t):
    k="        new MethodModel().init({\n          uuid: "; i=t.index("          name: 'refuse',"); j=t.rindex(k, 0, i)
    return t[:j]+m('link',[('_target','string')],'Promise<this>',["return this.refuse('link');"],isAsync=True)+m('copyTo',[('_target','string')],'Promise<this>',["return this.refuse('copyTo');"],isAsync=True)+t[j:]
edit(f'{W}/DefaultFile/latest/model/DefaultFileDefinition.ts', df_def)
def df_ts(t):
    k="  protected refuse(operation: string): never {"; assert t.count(k)==1
    i=t.index(k); j=t.rindex('\n\n', 0, i)  # keep refuse's own doc comment attached
    block="\n\n  /** A relative `ln -s` to `target` (spec/scenario.md §4): refused here — the I/O lives in NodeJSFile (BrowserFile refuses too). */\n  async link(_target: string): Promise<this> {\n    return this.refuse('link');\n  }\n\n  /** A copy to `target` kept in sync (spec/scenario.md §4): refused here — the I/O lives in NodeJSFile (BrowserFile refuses too). */\n  async copyTo(_target: string): Promise<this> {\n    return this.refuse('copyTo');\n  }"
    return t[:j]+block+t[j:]
edit(f'{W}/DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.ts', df_ts)
# NodeJSFile: link/copyTo STUBS (it stays the only node:fs user; the bodies are the following spec iteration)
edit(f'{W}/DefaultFile/latest/model/NodeJSFileDefinition.ts', lambda t: add_import(before_methods_end(t, m('link',[('target','string')],'Promise<this>',STUB('NodeJSFile','link'),isAsync=True,isOverride=True)+m('copyTo',[('target','string')],'Promise<this>',STUB('NodeJSFile','copyTo'),isAsync=True,isOverride=True)), imp('SpecIteration')))
def nj_ts(t):
    t=t.replace("\n\nexport class NodeJSFile", "\n\nexport class NodeJSFile",1)
    first=t.index('import '); t=t[:first]+"import { SpecIteration } from '../../../../../../latest/src/ts/EAM/layer2/SpecIteration.js';\n"+t[first:]
    i=t.rindex('\n}\n')
    block=f"\n\n  /** A relative `ln -s` to `target` (spec/scenario.md §4). */\n  override async link(target: string): Promise<this> {{\n    // {NEXT}\n    return new SpecIteration().init().fail('NodeJSFile.link');\n  }}\n\n  /** A copy to `target` kept in sync (spec/scenario.md §4). */\n  override async copyTo(target: string): Promise<this> {{\n    // {NEXT}\n    return new SpecIteration().init().fail('NodeJSFile.copyTo');\n  }}"
    return t[:i]+block+t[i:]
edit(f'{W}/DefaultFile/latest/src/ts/EAM/layer2/NodeJSFile.ts', nj_ts)
# UcpComponent: scenario / initFromScenario STUBS
edit(f'{W}/latest/model/UcpComponentDefinition.ts', lambda t: add_import(before_methods_end(t, m('scenario',[],'ScenarioUnit',STUB('UcpComponent','scenario'),isGetter=True)+m('initFromScenario',[('unit','ScenarioUnit')],'this',STUB('UcpComponent','initFromScenario'))), imp('ScenarioUnit',True)+imp('SpecIteration')))
def uc_ts(t):
    first=t.index('import '); t=t[:first]+"import type { ScenarioUnit } from '../../../../../ScenarioUnit/latest/src/ts/EAM/layer2/ScenarioUnit.js';\nimport { SpecIteration } from './SpecIteration.js';\n"+t[first:]
    i=t.rindex('\n}\n')
    block=f"\n\n  /** This component AS a ScenarioUnit (spec/scenario.md §4). */\n  get scenario(): ScenarioUnit {{\n    // {NEXT}\n    return new SpecIteration().init().fail('UcpComponent.scenario');\n  }}\n\n  /** Rebuild this component FROM a ScenarioUnit (spec/scenario.md §4). */\n  initFromScenario(unit: ScenarioUnit): this {{\n    // {NEXT}\n    return new SpecIteration().init().fail('UcpComponent.initFromScenario');\n  }}"
    return t[:i]+block+t[i:]
edit(f'{W}/latest/src/ts/EAM/layer2/UcpComponent.ts', uc_ts)
print('s3b ok')
