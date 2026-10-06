import sys; sys.path.insert(0, '/root/oopExpert-patches')
from inc1lib import *
c = Cat()
def abstract_meth(name, rt, visibility='protected'):
    return f"""
        new MethodModel().init({{
          uuid: '{uid()}',
          name: '{name}',
          returnType: '{rt}',
          visibility: '{visibility}',
          isAbstract: true,
        }}),"""
# UcpUnit: abstract defaultModel(); build() from it
e = c.entry('ucpUnitClass')
e = before(e, 'MethodModel', 'build', abstract_meth('defaultModel', 'M'))
a, b, t = find(e, 'MethodModel', 'build')
i = t.index('          body: [\n'); j = t.index('          ],\n', i)
t = t[:i] + "          body: [\n            'return this.defaultModel().init(json ?? this.defaults()) as M;',\n" + t[j:]
e = e[:a] + t + e[b:]
c.put('ucpUnitClass', e)
# UcpComponent: defaultModel() from its binding
e = c.entry('ucpComponentClass')
e = before(e, 'MethodModel', 'children', meth('defaultModel', 'M', [
    'const modelClass = Mof.of(this.constructor).modelClass;',
    'if (modelClass === undefined) throw new Error(`${this.constructor.name}: no model class declared (typeArguments { UcpComponent: [XModel] })`);',
    'return new modelClass() as M;'], getter=False, visibility='protected'))
c.put('ucpComponentClass', e)
# NodeShell: a unit WITH a model
e = c.entry('nodeShellClass')
e = one(e, "      isEntry: true,\n", "      isEntry: true,\n      typeArguments: { UcpUnit: ['NodeShellModel'] },\n")
e = before(e, 'ImportModel', 'UcpUnit', imp('NodeShellModel'))
e = before(e, 'MethodModel', 'isNode', meth('defaultModel', 'NodeShellModel', ['return new NodeShellModel();'], getter=False, visibility='protected'))
c.put('nodeShellClass', e)
# NodeShellModel: new entry, cloned from PackageModel's shape
pm = c.entry('packageModelClass')
nm = pm.replace('packageModelClass', 'nodeShellModelClass').replace("name: 'PackageModel'", "name: 'NodeShellModel'")
import re
nm = re.sub(r"uuid: '[0-9a-f-]{36}'", lambda m: f"uuid: '{uid()}'", nm)
i, j = c.span('packageModelClass')
c.s = c.s[:j] + '\n  /** `src/NodeShellModel.ts` */\n' + nm + c.s[j:]
c.s = one(c.s, "      this.nodeShellClass(),\n", "      this.nodeShellModelClass(),\n      this.nodeShellClass(),\n")
# Package / NpmPackage: refuse what the narrowed children would hide
for method, child, msg in [('packageClass', 'UcpComponent', 'a Package holds UcpComponents only'), ('npmPackageClass', 'NpmDependency', 'an NpmPackage holds NpmDependencies only')]:
    e = c.entry(method)
    m = meth('add', 'this', [f'if (!(child instanceof {child})) throw new Error(`${{this.name}}: {msg} — ${{String(child)}} is not one`);', 'return super.add(child);'], getter=False, override=True, params=[('child', child)])
    e = before(e, 'MethodModel', 'children', m)
    c.put(method, e)
c.save(); print('inc1-d applied')
