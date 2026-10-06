import os
os.chdir('/tmp/claude-0/-var-dev-Workspaces-AI-Claude/c8d88460-0846-457e-b25d-a236053e25b7/scratchpad/i5')
W = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
files = [f'{W}/MOF/M2/M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.ts', f'{W}/MOF/M2/M2ES2020Class/latest/model/M2ES2020ClassDefinition.ts',
         f'{W}/latest/src/ts/EAM/layer3/Model.ts', f'{W}/latest/model/ModelDefinition.ts', f'{W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts',
         f'{W}/latest/test/ReferencePolymorphism.test.ts', 'spec/oosh-mda.md'] + \
        [f'{W}/{c}/latest/src/ts/EAM/layer3/{m}.ts' for c, m in [('Ior/InternetProfile', 'InternetProfileModel'), ('Ior/ObjectKey', 'ObjectKeyModel'), ('Ior/RepositoryId', 'RepositoryIdModel'), ('Ior', 'IorModel'), ('Ior', 'TaggedProfileModel'), ('Link', 'LinkModel'), ('ScenarioIndex', 'ScenarioIndexModel'), ('ScenarioUnit', 'ScenarioUnitModel')]]
tot = 0
for p in files:
    s = open(p).read(); o = s
    s = s.replace('get references()', 'get referenceEnds()').replace("getOwnPropertyDescriptor(k, 'references')", "getOwnPropertyDescriptor(k, 'referenceEnds')")
    if s != o:
        open(p, 'w').write(s); tot += 1
print('files renamed:', tot)


def sub(p, old, new):
    s = open(p).read()
    assert s.count(old) == 1, (p, old[:60], s.count(old))
    open(p, 'w').write(s.replace(old, new))


S = f'{W}/MOF/M2/M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.ts'
D = f'{W}/MOF/M2/M2ES2020Class/latest/model/M2ES2020ClassDefinition.ts'
refuse = "if (this.catalog === undefined && !classModel.isInterface && named.length > 0) throw new Error(`${this.directory}: ${classModel.name} has reference ends (${named.join(', ')}) and was not given the catalog - its static get referenceEnds() is resolved by the catalog at generation time; refused, never silently omitted (spec/model-json.md AC12)`);"
namedl = "const named = this.ends(classModel).filter((r) => r.kind === 'contains').map((r) => r.name);"
sub(S, "    const derived = Object.values(this.endsOf(classModel.name))", f"    {namedl}\n    {refuse}\n    const derived = Object.values(this.endsOf(classModel.name))")
sub(D, "            'const derived = Object.values(this.endsOf(classModel.name))", f'            "{namedl}",\n            "{refuse}",\n            \'const derived = Object.values(this.endsOf(classModel.name))')
print('refusal added')
left = [p for p in files if 'get references()' in open(p).read()]
print('leftover old name:', left)
