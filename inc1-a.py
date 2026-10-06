import sys; sys.path.insert(0, '/root/oopExpert-patches')
from inc1lib import *
c = Cat()
# Tree: TreeNode — C, children end
e = c.entry('treeClass')
e = one(e, "      isInterface: true,\n", "      isInterface: true,\n      typeParameters: ['C extends Tree<any> = Tree<any>'],\n")
e = append_to(e, 'relationships', rel('children', 'contains', 'Tree', 'C', '0..n'))
c.put('treeClass', e)
# File: extends Tree, not Unit
e = c.entry('fileClass')
e = edit(e, 'ImportModel', 'Unit', "name: 'Unit',\n          declaredBy: 'Unit',", "name: 'Tree',\n          declaredBy: 'Tree',")
e = edit(e, 'RelationshipModel', 'extends Unit', "name: 'extends Unit',", "name: 'extends Tree',")
e = edit(e, 'RelationshipModel', 'extends Tree', "target: 'Unit',", "target: 'Tree',")
c.put('fileClass', e)
# Folder: a File that contains Files; add(); no Container, no breadcrumb, no parent re-declaration
e = c.entry('folderClass')
e = one(e, "      typeArguments: { Container: ['File'] },\n", "")
for n in ['Container', 'Interface', 'Tree']: e = remove(e, 'ImportModel', n)
e = remove(e, 'MethodModel', 'breadcrumb')
e = append_to(e, 'methods', f"""
        new MethodModel().init({{
          uuid: '{uid()}',
          name: 'add',
          parameters: [
            new ParameterModel().init({{
              uuid: '{uid()}',
              name: 'child',
              type: 'File',
              defaultValue: '',
            }}),
          ],
          returnType: 'this',
          visibility: 'public',
          isAbstract: true,
        }}),""")
e = remove(e, 'RelationshipModel', 'implements Container')
e = remove(e, 'RelationshipModel', 'parent')
e = edit(e, 'RelationshipModel', 'children', "redefines: '',", "redefines: 'children',")
c.put('folderClass', e)
# Container: retired — entry + classes() line
i, j = c.span('containerClass')
k = c.s.rindex('\n', 0, c.s.rindex('\n', 0, i)) + 1  # its doc line
c.s = c.s[:k] + c.s[j:].lstrip('\n')
c.s = one(c.s, "      this.containerClass(),\n", "")
c.save(); print('inc1-a applied')
