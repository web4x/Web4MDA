const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
await M1Catalog.load(); const c = new M1Catalog().init(); await M1Layout.load(c);
const L = c.homeLayout('') as any;
const placed = (k: any): string => {
  const owner = L.ownerOf(k);
  if (owner === L.packageName) return L.packageName;
  const o = c.storedModel(owner);
  if (owner === k.name || !L.isPackage(owner) || L.boundModel(owner) === k.name) return o.namespace;
  return `${o.namespace}.${owner}`;
};
const bad = c.classes().filter((k: any) => placed(k) !== k.namespace).map((k: any) => `${k.name}: stored ${k.namespace} placed ${placed(k)} owner ${L.ownerOf(k)}`);
console.log(bad.length, bad.join(" | "));
