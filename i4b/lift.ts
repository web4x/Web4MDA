// ONE-TIME model-first lift (oopPO ruling (a)): sha1/rotl/hashUuid leave M2OoshClass's MODEL verbatim and become NameUuid's.
const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
const { ClassModel } = await import(`${W}/latest/src/ts/EAM/layer3/ClassModel.js`);
const { ImportModel } = await import(`${W}/latest/src/ts/EAM/layer3/ImportModel.js`);
const { DefinitionSource } = await import(`${W}/latest/src/ts/EAM/layer2/DefinitionSource.js`);
const { M2TypescriptClass } = await import(`${W}/MOF/M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js`);
const fs = await import('node:fs');
await M1Catalog.load();
const cat = new M1Catalog().init();
await M1Layout.load(cat);
const oosh = cat.storedModel('M2OoshClass');
const take = (n: string) => { const i = oosh.methods.findIndex((m: { name: string }) => m.name === n); if (i < 0) throw new Error(n); return oosh.methods.splice(i, 1)[0]; };
const hash = take('hashUuid'), sha1 = take('sha1'), rotl = take('rotl');
hash.name = 'of';
hash.visibility = 'public';
let calls = 0;
for (const m of oosh.methods) m.body = m.body.map((l: string) => (l.includes('this.hashUuid(') ? (calls++, l.replace('this.hashUuid(', 'new NameUuid().of(')) : l));
oosh.imports.push(new ImportModel().init({ name: 'NameUuid', declaredBy: 'NameUuid' }));
const nu = new ClassModel().init({ name: 'NameUuid', level: 'M1', language: '', namespace: '', methods: [hash, sha1, rotl] });
const ucp = cat.storedModel('UcpComponent');
const move = ucp.methods.find((m: { name: string }) => m.name === 'move');
const at = move.body.findIndex((l: string) => l.includes("name: '', // class-level"));
if (at < 0) throw new Error('move fact line');
move.body.splice(at, 0, "      uuid: new NameUuid().of(`${model.uuid}:packagedIn`), // ONE placement fact per component: a move changes its target, never its identity (oopPO ruling (a))");
ucp.imports.push(new ImportModel().init({ name: 'NameUuid', declaredBy: 'NameUuid' }));
console.log('oosh delegating calls:', calls);
for (const m of [oosh, ucp]) console.log(await cat.persist(m)); // the SAME mutated objects (storedModel builds a fresh model per call)
// the NEW class: its Definition beside DefinitionSource's (same owner: the Package), same prefix
const home = cat.foundAt('DefinitionSource').split('/').slice(0, -1).join('/');
const prefix = cat.homeLayout('').definitionPrefix('DefinitionSource');
fs.writeFileSync(`${home}/NameUuidDefinition.ts`, new DefinitionSource().definition(nu, prefix));
const srcDir = `${home}/../src/ts/EAM/layer2`;
fs.writeFileSync(`${srcDir}/NameUuid.ts`, new M2TypescriptClass().init().create(nu).toSource());
console.log(`${home}/NameUuidDefinition.ts`, `${srcDir}/NameUuid.ts`);
