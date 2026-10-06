import sys; sys.path.insert(0, '/root/oopExpert-patches')
from inc1lib import *
c = Cat()
# UcpUnit extends File implements Unit: parent end, leaf children, name/breadcrumb/path moved down
e = c.entry('ucpUnitClass')
e = before(e, 'ImportModel', 'Model', imp('File', isInterface=True))
e = after(e, 'ImportModel', 'Mof', imp('Tree', isInterface=True) + imp('TypedModel'))
e = remove(e, 'MethodModel', 'typeArguments')
e = after(e, 'MethodModel', 'uuid',
    meth('children', 'Tree[]', ['return [];'])
    + meth('name', 'string', ["const name = this.model instanceof TypedModel ? this.model.name : '';", "return name === '' ? this.constructor.name : name;"])
    + meth('breadcrumb', 'UcpUnit[]', ['const above = this.parent instanceof UcpUnit ? this.parent.breadcrumb : [];', 'return [...above, this];'])
    + meth('path', 'string', ["return this.breadcrumb.map((f) => f.name).join('/');"]))
e = before(e, 'RelationshipModel', 'implements Unit', rel('extends File', 'generalization', '', 'File', '1'))
e = append_to(e, 'relationships', rel('parent', 'containedBy', 'UcpUnit', 'Tree', '0..1'))
c.put('ucpUnitClass', e)
# UcpComponent: children = UcpUnits over heldUnits; add() refuses a non-UcpUnit
e = c.entry('ucpComponentClass')
e = one(e, "      typeArguments: { Container: ['File'], UcpUnit: ['M'] },\n", "      typeArguments: { UcpUnit: ['M'] },\n")
for n in ['File', 'Tree', 'TypedModel']: e = remove(e, 'ImportModel', n)
e = one(e, "\n      methods: [\n", f"""
      attributes: [
        new AttributeModel().init({{
          uuid: '{uid()}',
          name: 'heldUnits',
          type: 'UcpUnit[]',
          visibility: 'protected',
          initializer: '[]',
        }}),
      ],
      methods: [
""")
for n in ['name', 'breadcrumb', 'path', 'add']: e = remove(e, 'MethodModel', n)
e = before(e, 'MethodModel', 'display',
    meth('children', 'UcpUnit[]', ['return this.heldUnits;'], override=True)
    + meth('add', 'this', ['if (!(child instanceof UcpUnit)) throw new Error(`${this.name}: a UcpComponent holds UcpUnits only — ${String(child)} is not one`);', 'child.parent = this;', 'this.heldUnits.push(child);', 'return this;'], getter=False, params=[('child', 'UcpUnit')]))
e = remove(e, 'RelationshipModel', 'parent')
e = edit(e, 'RelationshipModel', 'children', "target: 'File',", "target: 'UcpUnit',")
e = edit(e, 'RelationshipModel', 'children', "redefines: '',", "redefines: 'children',")
c.put('ucpComponentClass', e)
# Package: no Container; children narrowed by a getter
e = c.entry('packageClass')
e = one(e, "      typeArguments: { UcpComponent: ['PackageModel'], Container: ['UcpComponent'] },\n", "      typeArguments: { UcpComponent: ['PackageModel'] },\n")
for n in ['Container', 'Interface']: e = remove(e, 'ImportModel', n)
e = remove(e, 'RelationshipModel', 'implements Container')
e = one(e, "\n      relationships: [\n", "\n      methods: [" + meth('children', 'UcpComponent[]', ['return this.heldUnits.filter((c) => c instanceof UcpComponent);'], override=True) + "\n      ],\n      relationships: [\n")
c.put('packageClass', e)
# NpmPackage: children narrowed by a getter; filled through add()
e = c.entry('npmPackageClass')
e = before(e, 'MethodModel', 'dependencies', meth('children', 'NpmDependency[]', ['return this.heldUnits.filter((c) => c instanceof NpmDependency);'], override=True))
e = one(e, "            'pkg.children.push(',\n", "            'for (const dependency of [',\n")
e = one(e, "            ');',\n            'return pkg;',\n", "            '])',\n            '  pkg.add(dependency);',\n            'return pkg;',\n")
c.put('npmPackageClass', e)
c.save(); print('inc1-b applied')
