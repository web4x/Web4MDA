const W = '/tmp/claude-0/-var-dev-Workspaces-AI-Claude/c8d88460-0846-457e-b25d-a236053e25b7/scratchpad/i5/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
await import(`${W}/latest/test/LayoutSetup.ts`);
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts`);
const cat = new M1Catalog().init();
const ends = cat.referenceEnds();
for (const c of cat.classes()) {
  const named = c.relationships.filter((r: { kind: string; name: string }) => r.kind === 'contains' && r.name !== '').map((r: { name: string }) => r.name);
  if (named.length > 0 && !ends.has(c.name)) console.log(`NON-REF ${c.name} [${c.isInterface ? 'iface' : c.isAbstract ? 'abstract' : 'concrete'}]: ${named.join(',')}`);
}
console.log('reference-end models:', [...ends.keys()].join(','));
