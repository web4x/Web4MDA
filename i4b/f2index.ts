// I4b F2 perf: the dependency relationship answers its derived opposite end for EVERY unit in one pass; the layout reads it once.
const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
const { MethodModel } = await import(`${W}/latest/src/ts/EAM/layer3/MethodModel.js`);
await M1Catalog.load();
const cat = new M1Catalog().init();
await M1Layout.load(cat);
const dep = cat.storedModel('M2AbstractDependency');
const di = dep.methods.findIndex((k: { name: string }) => k.name === 'dependants');
dep.methods.splice(di + 1, 0, new MethodModel().init({ name: 'dependantsOfAll', parameters: [], returnType: 'Map<string, string[]>', visibility: 'public', body: [
  'const units = this.units();',
  'const index = new Map();',
  'for (const c of units) {',
  '  for (const d of this.dependenciesIn(units, c.name)) {',
  '    const users = index.get(d) ?? [];',
  '    users.push(c.name);',
  '    index.set(d, users);',
  '  }',
  '}',
  'return index;',
] }));
const lay = cat.storedModel('M1Layout');
const a = lay.attributes.find((k: { name: string }) => k.name === 'dependency');
a.name = 'users';
a.type = 'Map<string, string[]> | undefined';
lay.imports = lay.imports.filter((i: { name: string }) => i.name !== 'M2AbstractDependency');
const pop = lay.methods.find((k: { name: string }) => k.name === 'populate');
const pi = pop.body.findIndex((l: string) => l.startsWith('this.dependency = new M2AbstractDependency().init().over(catalog);'));
if (pi < 0) throw new Error('populate line');
pop.body[pi] = 'this.users = catalog.dependencyUsers(); // the I2 dependency facts, opposite end for every class in one pass: who USES a class (rule 6)';
const enc = lay.methods.find((k: { name: string }) => k.name === 'enclosing');
enc.body = enc.body.map((l: string) => l
  .replace('if (this.dependency === undefined) return this.packageName; // no facts yet', 'if (this.users === undefined) return this.packageName; // no facts yet')
  .replace('const chains = this.dependency.dependants(c.name).map(', 'const chains = (this.users.get(c.name) ?? []).map('));
for (const m of [dep, lay]) console.log(await cat.persist(m));
