const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
await M1Catalog.load(); const c = new M1Catalog().init(); await M1Layout.load(c);
c.storedModel('ObjectKey').namespace = 'Web4MDA.Ior';
const L: any = c.homeLayout('');
const k = c.classNamed('ObjectKeyModel');
console.log('owner', L.ownerOf(k), 'isPackage(owner)', L.isPackage(L.ownerOf(k)), 'boundModel(ObjectKey)', L.boundModel('ObjectKey'), 'ns(ObjectKey)', c.classNamed('ObjectKey').namespace, 'ns(model)', k.namespace, 'isComponent(model)', L.isComponent('ObjectKeyModel'));
console.log('folder', L.definitionFolder('ObjectKeyModel').path.replace(/.*Web4MDA\//, ''));
