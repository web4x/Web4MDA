import subprocess, uuid
def files(pat): return subprocess.run(['git', 'ls-files', pat], capture_output=True, text=True, cwd='/root/oopExpert-wt').stdout.split()
def edit(p, pairs):
    p = '/root/oopExpert-wt/' + p; s = open(p).read()
    for a, b in pairs:
        assert s.count(a) == 1, (p.split('/')[-1], a[:70]); s = s.replace(a, b)
    open(p, 'w').write(s); print('edited', p.split('/')[-1])
U = "'contains' | 'containedBy' | 'references' | 'generalization' | 'realization' | 'instanceOf' | ''"
N = "'contains' | 'containedBy' | 'references' | 'generalization' | 'realization' | 'instanceOf' | 'dependency' | ''"
# RelationshipModel: the M3 kind 'dependency' + the NAME of a bidirectional relationship's opposite end (a type fact, not the end)
edit(files('*/src/ts/EAM/layer3/RelationshipModel.ts')[0], [
    (f"  kind: {U} = '';", f"  kind: {N} = '';"),
    (" * `redefines` names an inherited end this one narrows (UML redefinition — none in use since containment became an added capability).\n */",
     " * `redefines` names an inherited end this one narrows (UML redefinition — none in use since containment became an added capability).\n * `dependency` is a BIDIRECTIONAL relationship: its opposite end (the `dependants`) is DERIVED by M3Relationship.opposite(name),\n * never stored (plan d729ecd I2).\n */"),
])
edit(files('*/latest/model/RelationshipModelDefinition.ts')[0], [
    (f'          type: "{U}",', f'          type: "{N}",'),
])
# M3Relationship: the opposite END, derived
edit(files('*/M3Relationship/latest/src/ts/EAM/layer2/M3Relationship.ts')[0], [
    ("""  get target(): string {
    return this.model.target ?? '';
  }
""", """  get target(): string {
    return this.model.target ?? '';
  }

  /** The OPPOSITE end of a bidirectional relationship, named `name`, DERIVED (never stored): source and target swapped. */
  opposite(name: string): RelationshipModel {
    return new RelationshipModel().init({
      name: name,
      kind: this.kind,
      source: this.target,
      target: this.source,
      multiplicity: '0..n',
      redefines: '',
    });
  }
"""),
])
edit(files('*M3RelationshipDefinition.ts')[0], [
    ("""          name: 'target',
          returnType: 'string',
          body: [
            'return this.model.target ?? \\'\\';',
          ],
          visibility: 'public',
          isGetter: true,
        }),
""", f"""          name: 'target',
          returnType: 'string',
          body: [
            'return this.model.target ?? \\'\\';',
          ],
          visibility: 'public',
          isGetter: true,
        }}),
        new MethodModel().init({{
          uuid: '{uuid.uuid4()}',
          name: 'opposite',
          parameters: [
            new ParameterModel().init({{
              uuid: '{uuid.uuid4()}',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }}),
          ],
          returnType: 'RelationshipModel',
          body: [
            'return new RelationshipModel().init({{',
            '  name: name,',
            '  kind: this.kind,',
            '  source: this.target,',
            '  target: this.source,',
            '  multiplicity: \\'0..n\\',',
            '  redefines: \\'\\',',
            '}});',
          ],
          visibility: 'public',
        }}),
"""),
])
