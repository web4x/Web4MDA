// I4b F2 per oopPO ruling (eamd-ucp rule 6, cbc11da5): a shared interface / model / abstract class is a unit of the SMALLEST
// Package enclosing every class that USES it — users = the I2 dependency facts. Model-first: M1Layout's stored model.
const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
const { AttributeModel } = await import(`${W}/latest/src/ts/EAM/layer3/AttributeModel.js`);
const { ImportModel } = await import(`${W}/latest/src/ts/EAM/layer3/ImportModel.js`);
const { MethodModel } = await import(`${W}/latest/src/ts/EAM/layer3/MethodModel.js`);
const { ParameterModel } = await import(`${W}/latest/src/ts/EAM/layer3/ParameterModel.js`);
await M1Catalog.load();
const cat = new M1Catalog().init();
await M1Layout.load(cat);
const m = cat.storedModel('M1Layout');
const method = (n: string) => { const x = m.methods.find((k: { name: string }) => k.name === n); if (x === undefined) throw new Error(n); return x; };
const ai = m.attributes.findIndex((a: { name: string }) => a.name === 'layers');
m.attributes.splice(ai + 1, 0,
  new AttributeModel().init({ name: 'dependency', type: 'M2AbstractDependency | undefined', visibility: 'private', initializer: 'undefined' }),
  new AttributeModel().init({ name: 'visiting', type: 'Set<string>', visibility: 'private', initializer: 'new Set()' }));
m.imports.push(new ImportModel().init({ name: 'M2AbstractDependency', declaredBy: 'M2AbstractDependency' }));
const pop = method('populate');
const pi = pop.body.indexOf('for (const c of catalog.classes()) this.layers.set(c.name, this.layerOf(c));');
if (pi < 0) throw new Error('populate line');
pop.body.splice(pi + 1, 0, 'this.dependency = new M2AbstractDependency().init().over(catalog); // the I2 dependency facts: who USES a class (rule 6)');
const own = method('ownerOf');
if (own.body[own.body.length - 1] !== 'return this.packageName;') throw new Error('ownerOf tail');
own.body[own.body.length - 1] = 'return this.enclosing(c); // rule 6: shared -> the SMALLEST Package enclosing every user (oopPO, I4b F2)';
const oi = m.methods.indexOf(own);
const p = (name: string, type: string) => new ParameterModel().init({ name, type, defaultValue: '' });
m.methods.splice(oi + 1, 0,
  new MethodModel().init({ name: 'enclosing', parameters: [p('c', 'ClassModel')], returnType: 'string', visibility: 'private', body: [
    'if (this.dependency === undefined || this.visiting.has(c.name)) return this.packageName; // no facts yet, or a dependency cycle',
    'this.visiting.add(c.name);',
    'const chains = this.dependency.dependants(c.name).map((u) => this.enclosures(this.ownerOf(this.models.get(u) ?? c)));',
    'this.visiting.delete(c.name);',
    'const first = chains[0];',
    'if (first === undefined) return this.packageName; // used by nothing: a unit of the Package',
    'return first.find((owner) => chains.every((chain) => chain.includes(owner))) ?? this.packageName;',
  ] }),
  new MethodModel().init({ name: 'enclosures', parameters: [p('owner', 'string')], returnType: 'string[]', visibility: 'private', body: [
    'const out = [owner];',
    "for (let c = this.models.get(owner); c !== undefined && this.containerOf(c) !== ''; c = this.models.get(this.containerOf(c))) out.push(this.containerOf(c));",
    'if (out[out.length - 1] !== this.packageName) out.push(this.packageName);',
    'return out;',
  ] }));
console.log(await cat.persist(m));
