// I4b F2: the placed exempt unit (M1Catalog, d2cf919) owns no units — a user that IS it counts as the Package; unknown user = error.
const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
const { AttributeModel } = await import(`${W}/latest/src/ts/EAM/layer3/AttributeModel.js`);
await M1Catalog.load();
const cat = new M1Catalog().init();
await M1Layout.load(cat);
const m = cat.storedModel('M1Layout');
const ai = m.attributes.findIndex((a: { name: string }) => a.name === 'users');
m.attributes.splice(ai + 1, 0, new AttributeModel().init({ name: 'placed', type: 'string', visibility: 'private', initializer: "''" }));
const pop = m.methods.find((k: { name: string }) => k.name === 'populate');
const pi = pop.body.findIndex((l: string) => l.startsWith('this.users = catalog.dependencyUsers();'));
pop.body.splice(pi + 1, 0, 'this.placed = catalog.placedModel().name; // the ONE placed MOF unit (d2cf919): known BEFORE any owner is derived');
const enc = m.methods.find((k: { name: string }) => k.name === 'enclosing');
const ci = enc.body.findIndex((l: string) => l.startsWith('const chains = (this.users.get(c.name) ?? []).map('));
if (ci < 0) throw new Error('chains line');
enc.body.splice(ci, 1, 'const chains = (this.users.get(c.name) ?? []).map((u) => this.userEnclosures(u));');
const ei = m.methods.indexOf(enc);
const { MethodModel } = await import(`${W}/latest/src/ts/EAM/layer3/MethodModel.js`);
const { ParameterModel } = await import(`${W}/latest/src/ts/EAM/layer3/ParameterModel.js`);
m.methods.splice(ei + 1, 0, new MethodModel().init({ name: 'userEnclosures', parameters: [new ParameterModel().init({ name: 'user', type: 'string', defaultValue: '' })], returnType: 'string[]', visibility: 'private', body: [
  'if (user === this.placed) return [this.packageName]; // the exempt placed unit owns no units: its users\' shared classes stay in the Package (d2cf919)',
  'const model = this.models.get(user);',
  "if (model === undefined) throw new Error(`M1Layout: '${user}' uses a class but is not a laid-out class — no owner is guessed for it`);",
  'return this.enclosures(this.ownerOf(model));',
] }));
console.log(await cat.persist(m));
