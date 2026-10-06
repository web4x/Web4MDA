const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
await M1Catalog.load(); const c = new M1Catalog().init(); await M1Layout.load(c);
const placed = (L: any, k: any): string => {
  const owner = L.ownerOf(k);
  if (owner === L.packageName) return L.packageName;
  const o = c.storedModel(owner);
  if (owner === k.name || !L.isPackage(owner) || L.boundModel(owner) === k.name) return o.namespace;
  return `${o.namespace}.${owner}`;
};
const base = new Set(['M3Element', 'NameUuid']);
const isModel = (L: any, k: any) => !L.isComponent(k.name);
const bindersOf = (m: string) => c.classes().filter((k: any) => Object.values(k.typeArguments ?? {}).some((a: any) => a.includes(m)) || (k.typeParameters ?? []).some((p: string) => new RegExp(`=\\s*${m}$`).test(p))).map((k: any) => k.name);
const changed: string[] = [];
for (const X of ['RepositoryId','ObjectKey','TaggedProfile','InternetProfile','TaggedComponent','SecureTransport','UnknownTaggedComponent']) {
  const target = 'Ior';
  c.storedModel(X).namespace = `${c.classNamed(target).namespace}.${target}`;
  changed.push(X);
  // BINDING-ONLY carry: models bound by X whose placement now differs
  let L: any = c.homeLayout('');
  const bound = c.classes().filter((k: any) => isModel(L, k) && bindersOf(k.name).includes(X));
  for (const m of bound) { const p = placed(L, m); if (p !== m.namespace) { m.namespace = p; changed.push(`${m.name}(carried by ${X})`); } }
  L = c.homeLayout('');
  const bad = c.classes().filter((k: any) => !base.has(k.name) && placed(L, k) !== k.namespace).map((k: any) => `${k.name}(stored ${k.namespace}, placed ${placed(L, k)})`);
  console.log(`after ${X}: guard2 mismatches (excl. 2 base) = ${bad.length} ${bad.join(' ')}`);
}
console.log('namespace changes:', changed.length, changed.join(', '));
