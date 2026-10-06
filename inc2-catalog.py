import sys; sys.path.insert(0, '/root/oopExpert-patches')
import inc1lib
inc1lib.CAT = '/root/oopExpert-wt/src/MOF/M1/M1Catalog.ts'
from inc1lib import *
def timp(name):
    return f"""
        new ImportModel().init({{
          uuid: '{uid()}',
          name: '{name}',
          declaredBy: '{name}',
          isTypeOnly: true,
        }}),"""
c = Cat()
e = c.entry('unitClass')
e = after(e, 'ImportModel', 'Interface', timp('RelationshipModel'))
e = after(e, 'MethodModel', 'uuid', f"""
        new MethodModel().init({{
          uuid: '{uid()}',
          name: 'references',
          returnType: 'readonly RelationshipModel[]',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }}),""")
c.put('unitClass', e)
e = c.entry('typedModelClass')
e = after(e, 'ImportModel', 'Model', timp('RelationshipModel'))
e = after(e, 'AttributeModel', 'uuid', f"""
        new AttributeModel().init({{
          uuid: '{uid()}',
          name: 'references',
          type: 'RelationshipModel[]',
          visibility: 'public',
          initializer: '[]',
        }}),""")
c.put('typedModelClass', e)
e = c.entry('ucpUnitClass')
e = after(e, 'ImportModel', 'Mof', timp('RelationshipModel'))
e = after(e, 'MethodModel', 'uuid', meth('references', 'readonly RelationshipModel[]', ['return Object.freeze([...(this.model.references ?? [])]);']))
c.put('ucpUnitClass', e)
c.save(); print('catalog ok')
