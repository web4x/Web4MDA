import { M1Catalog } from '/tmp/oopTester-c3c4/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
await M1Catalog.load();
const cat = new M1Catalog().init();
const all = cat.classes();
console.log('classes', all.length);
console.log('attrs /ior/i:', JSON.stringify(all.flatMap((c) => c.attributes.filter((a) => /ior/i.test(a.name)).map((a) => `${c.name}.${a.name}:${a.type}=${a.initializer}`))));
console.log('attrs init ior:', JSON.stringify(all.flatMap((c) => c.attributes.filter((a) => /ior:/.test(a.initializer ?? '')).map((a) => `${c.name}.${a.name}`))));
console.log('ends -> Ior/Link:', JSON.stringify(all.flatMap((c) => c.relationships.filter((r) => /^(Ior|Link)$/.test(r.target)).map((r) => `${c.name}.${r.name}->${r.target} ${r.multiplicity}`))));
for (const n of ['LinkModel', 'ScenarioIndexModel', 'ScenarioUnitModel']) {
  const c = all.find((x) => x.name === n);
  console.log(n, 'attrs=', JSON.stringify(c?.attributes.map((a) => `${a.name}:${a.type}`)), 'ends=', JSON.stringify(c?.relationships.map((r) => `${r.name}->${r.target} ${r.multiplicity}`)));
}
