import sys; sys.path.insert(0, '/root/oopExpert-patches')
from inc1lib import *
c = Cat()
# Package: no filtering children (method + redefining end removed); named view `components`; imports Namespace
e = c.entry('packageClass')
e = remove(e, 'MethodModel', 'children')
e = remove(e, 'RelationshipModel', 'children')
e = before(e, 'ImportModel', 'PackageModel', imp('Namespace'))
e = after(e, 'MethodModel', 'add', meth('components', 'UcpComponent[]', ['return this.children.filter((c) => c instanceof UcpComponent).filter((c) => !(c instanceof Namespace));']))
c.put('packageClass', e)
# NpmPackage: dependencies = its OWN relationship (private list + depend()), children not overridden
e = c.entry('npmPackageClass')
e = remove(e, 'MethodModel', 'children')
e = edit(e, 'MethodModel', 'dependencies', "'return this.children;'", "'return this.dependencyUnits;'")
e = after(e, 'MethodModel', 'dependencies', meth('depend', 'this', ['this.dependencyUnits.push(dependency);', 'return this;'], getter=False, params=[('dependency', 'NpmDependency')]))
e = edit(e, 'MethodModel', 'of', 'pkg.add(dependency);', 'pkg.depend(dependency);')
e = one(e, "\n      methods: [\n", f"""
      attributes: [
        new AttributeModel().init({{
          uuid: '{uid()}',
          name: 'dependencyUnits',
          type: 'NpmDependency[]',
          visibility: 'private',
          initializer: '[]',
        }}),
      ],
      methods: [
""")
c.put('npmPackageClass', e)
c.save(); print('catalog edits ok')
