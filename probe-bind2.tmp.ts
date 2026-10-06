const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
await M1Catalog.load(); const c = new M1Catalog().init();
for (const n of ['TaggedProfile','TaggedComponent']) console.log(n, JSON.stringify(c.classNamed(n).typeParameters));
for (const m of ['TaggedProfileModel','TaggedComponentModel']) console.log(m, 'users:', c.dependants(m).join(' '));
