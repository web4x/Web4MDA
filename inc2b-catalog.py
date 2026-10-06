import sys
sys.path.insert(0, '/root/oopExpert-patches')
import inc1lib
inc1lib.CAT = '/root/oopExpert-wt/src/MOF/M1/M1Catalog.ts'
from inc1lib import *

c = Cat()
e = c.entry('ucpUnitClass')
e = edit(e, 'ImportModel', 'RelationshipModel', "          declaredBy: 'RelationshipModel',\n          isTypeOnly: true,\n", "          declaredBy: 'RelationshipModel',\n")
e = edit(e, 'MethodModel', 'init', "            'else this.model = this.build(json);',\n", """            'else this.model = this.build(json);',
            'Object.assign(this.model, {',
            '  references: this.tracked(this.model.references ?? []),',
            '});',
""")
body = [
    "const refused = entries.filter((r) => r.kind !== 'references');",
    "if (refused.length > 0) throw new Error(`${this.constructor.name}: a unit's references are kind 'references' only — refused: ${refused.map((r) => `'${r.kind}'`).join(', ')}`);",
    'return Object.freeze(entries.map((r) => Object.freeze(new RelationshipModel().init({ ...r }))));',
]
e = after(e, 'MethodModel', 'init', meth('tracked', 'readonly Readonly<RelationshipModel>[]', body, getter=False, visibility='private', params=[('entries', 'readonly Readonly<RelationshipModel>[]')]))
e = edit(e, 'MethodModel', 'references', "returnType: 'readonly RelationshipModel[]',", "returnType: 'readonly Readonly<RelationshipModel>[]',")
e = edit(e, 'MethodModel', 'references', "'return Object.freeze([...(this.model.references ?? [])]);',", "'return this.model.references ?? [];',")
c.put('ucpUnitClass', e)
e = c.entry('unitClass')
e = edit(e, 'MethodModel', 'references', "returnType: 'readonly RelationshipModel[]',", "returnType: 'readonly Readonly<RelationshipModel>[]',")
c.put('unitClass', e)
c.save()
print('catalog ok')
