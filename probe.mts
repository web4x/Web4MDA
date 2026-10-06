// Probe the REAL catalog model of a Web4MDA clone (no source grep): type, ownership, layer, class count.
// usage: tsx probe.mts <cloneRoot>
const root = process.argv[2];
const W = `${root}/Components/com/ceruleanCircle/Web4MDA`;
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.ts`);
process.chdir(root);
await M1Catalog.load();
const catalog = new M1Catalog().init();
await M1Layout.load(catalog);
const classes = catalog.classes();
const layout = catalog.homeLayout('');
console.log(`classCount=${classes.length}`);
for (const n of ['NodeJSFile', 'NodeJSFolder', 'BrowserFile', 'BrowserFolder', 'FileServer', 'FileServerModel']) {
  const c = classes.find((k: { name: string }) => k.name === n);
  if (!c) { console.log(`${n}: ABSENT`); continue; }
  const gen = c.relationships.filter((r: { kind: string }) => r.kind === 'generalization').map((r: { target: string }) => r.target);
  const cb = c.relationships.filter((r: { kind: string; name: string }) => r.kind === 'containedBy' && r.name === '').map((r: { target: string }) => r.target);
  console.log(`${n}: super=${c.superclass} gen=[${gen}] ifaces=[${c.interfaces}] containedBy=[${cb}] owner=${layout.ownerOf(c)} layer=${layout.layerOf(c)}`);
}
for (const owner of ['DefaultFile', 'DefaultFolder']) {
  const units = classes.filter((k: { relationships: { kind: string; name: string; target: string }[] }) => k.relationships.some((r) => r.kind === 'containedBy' && r.name === '' && r.target === owner)).map((k: { name: string }) => k.name);
  console.log(`unitsOf(${owner})=[${units}]`);
}
