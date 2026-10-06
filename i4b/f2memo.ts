// I4b F2 perf: memoise owner decisions per layout (a value derived through the cycle guard is NOT final, never cached).
const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
const { AttributeModel } = await import(`${W}/latest/src/ts/EAM/layer3/AttributeModel.js`);
const { MethodModel } = await import(`${W}/latest/src/ts/EAM/layer3/MethodModel.js`);
const { ParameterModel } = await import(`${W}/latest/src/ts/EAM/layer3/ParameterModel.js`);
await M1Catalog.load();
const cat = new M1Catalog().init();
await M1Layout.load(cat);
const m = cat.storedModel('M1Layout');
const own = m.methods.find((k: { name: string }) => k.name === 'ownerOf');
const ai = m.attributes.findIndex((a: { name: string }) => a.name === 'visiting');
m.attributes.splice(ai + 1, 0,
  new AttributeModel().init({ name: 'decided', type: 'Map<string, string>', visibility: 'private', initializer: 'new Map()' }),
  new AttributeModel().init({ name: 'cuts', type: 'number', visibility: 'private', initializer: '0' }));
const decide = new MethodModel().init({ name: 'decideOwner', parameters: own.parameters.map((p: object) => new ParameterModel().init({ ...p, uuid: undefined })), returnType: 'string', visibility: 'private', body: own.body });
own.body = [
  'const known = this.decided.get(c.name);',
  'if (known !== undefined) return known;',
  'const cuts = this.cuts;',
  'const owner = this.decideOwner(c);',
  'if (this.cuts === cuts) this.decided.set(c.name, owner); // a value derived through the cycle guard is NOT final: never cached',
  'return owner;',
];
m.methods.splice(m.methods.indexOf(own) + 1, 0, decide);
const enc = m.methods.find((k: { name: string }) => k.name === 'enclosing');
const gi = enc.body.findIndex((l: string) => l.startsWith('if (this.dependency === undefined || this.visiting.has(c.name)) return this.packageName;'));
if (gi < 0) throw new Error('guard line');
enc.body.splice(gi, 1,
  'if (this.dependency === undefined) return this.packageName; // no facts yet',
  'if (this.visiting.has(c.name)) {',
  '  this.cuts += 1; // a dependency cycle: the Package, provisionally',
  '  return this.packageName;',
  '}');
console.log(await cat.persist(m));
