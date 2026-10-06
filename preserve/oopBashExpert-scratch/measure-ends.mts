// I6.5 read-only measurement: every reference end of a concrete *Model class, its target's kind and concrete subclasses.
const W = '/tmp/claude-0/-var-dev-Workspaces-AI-Claude/c8d88460-0846-457e-b25d-a236053e25b7/scratchpad/i5/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
await import(`${W}/latest/test/LayoutSetup.ts`);
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts`);
const cat = new M1Catalog().init();
const all = cat.classes() as Array<{ name: string; superclass: string; isAbstract: boolean; isInterface: boolean; typeArguments: Record<string, string[]>; relationships: Array<{ name: string; target: string; multiplicity: string; kind: string }> }>;
const bare = (t: string): string => t.replace(/<.*>$/, '');
const byName = new Map(all.map((c) => [c.name, c]));
const isSub = (c: { superclass: string }, target: string): boolean => {
  let s = bare(c.superclass);
  while (s !== '') {
    if (s === target) return true;
    s = bare(byName.get(s)?.superclass ?? '');
  }
  return false;
};
const isModelClass = (c: { name: string }): boolean => isSub(c as never, 'Model');
let n = 0;
for (const c of all.filter((c) => !c.isAbstract && !c.isInterface && isModelClass(c))) {
  for (const r of c.relationships.filter((r) => r.name !== '')) {
    const t = byName.get(bare(r.target));
    const subs = all.filter((k) => !k.isAbstract && !k.isInterface && isSub(k, bare(r.target))).map((k) => k.name);
    n += 1;
    console.log(`${c.name}.${r.name} [${r.kind} ${r.multiplicity}] -> ${r.target} abstract=${t?.isAbstract} concreteSubs=${subs.length}(${subs.join(',')}) model=${JSON.stringify(t?.typeArguments ?? {})}`);
  }
}
console.log(`TOTAL ends: ${n}`);
