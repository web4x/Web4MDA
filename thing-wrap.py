t = open('/root/oopExpert-patches/thing-entry.txt').read().split('\n')
s = next(i for i, l in enumerate(t) if l.startswith('    return new ClassModel().init({'))
e = max(i for i, l in enumerate(t) if l == '    });')
lit = '\n'.join(t[s:e + 1])
used = [m for m in ['AttributeModel', 'ClassModel', 'ImportModel', 'MethodModel', 'ParameterModel', 'RelationshipModel'] if f'new {m}()' in lit]
imps = '\n'.join(f"import {{ {m} }} from '../../../../../latest/src/ts/EAM/layer3/{m}.js';" for m in used)
out = f"""{imps}

/**
 * The model source of `M2ThingClass` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2ThingClassDefinition {{
  constructor() {{}}

  get model(): ClassModel {{
{lit}
  }}
}}
"""
INST = """        // instanceOf: an M2 language class is an instance of M3Class (spec rule 2, INC 4b) — a MODEL fact, no source form
        new RelationshipModel().init({
          uuid: '6f2b8c1e-5d3a-4e9b-a7c4-2f1d8e6b9a03',
          name: 'instanceOf M3Class',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
        }),
"""
k = out.rindex("      ],\n    });")
out = out[:k] + INST + out[k:]
open('/root/oopExpert-wt/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2ThingClass/latest/model/M2ThingClassDefinition.ts', 'w').write(out)
print('definition written')
