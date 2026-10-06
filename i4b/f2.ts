// I4b F2, model-first: a model follows its OWNING component — derived through generic bindings; declared where no fact exists.
const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
const { RelationshipModel } = await import(`${W}/latest/src/ts/EAM/layer3/RelationshipModel.js`);
await M1Catalog.load();
const cat = new M1Catalog().init();
await M1Layout.load(cat);
const layout = cat.storedModel('M1Layout');
const method = (n: string) => { const m = layout.methods.find((x: { name: string }) => x.name === n); if (m === undefined) throw new Error(n); return m; };
method('boundModel').body = [
  'let binding = new Map(); // a type parameter -> the argument bound to it BELOW, carried up the superclass chain (F2, I4b)',
  'for (let c = this.models.get(name); c !== undefined; c = this.models.get(this.bare(c.superclass))) {',
  "  const bound = c.typeArguments['UcpComponent']?.[0];",
  '  if (bound !== undefined) return binding.get(bound) ?? bound;',
  '  const sup = this.models.get(this.bare(c.superclass));',
  "  if (sup === undefined) return '';",
  '  const args = c.typeArguments[sup.name] ?? [];',
  '  const next = new Map();',
  '  sup.typeParameters.forEach((p, i) => {',
  '    const arg = args[i];',
  "    if (arg !== undefined) next.set(p.split(' ')[0], binding.get(arg) ?? arg);",
  '  });',
  '  binding = next;',
  '}',
  "return '';",
];
const owner = method('ownerOf');
const at = owner.body.indexOf('if (unit !== undefined) return unit.target;');
if (at < 0) throw new Error('ownerOf unit line');
owner.body.splice(at, 1,
  'if (unit !== undefined) {',
  '  const holder = this.models.get(unit.target);',
  "  if (holder === undefined) throw new Error(`M1Layout: ${c.name} is containedBy '${unit.target}', which is not a catalogued class`);",
  "  return this.ownerOf(holder); // a unit lives where its holder lives: the holder itself when it is a component, else the holder's owner (F2, I4b)",
  '}');
const declared = [];
for (const [unit, holder] of [['TaggedProfileModel', 'TaggedProfile'], ['TaggedComponentModel', 'TaggedComponent']]) {
  const m = cat.storedModel(unit);
  if (m.relationships.some((r: { kind: string; name: string }) => r.kind === 'containedBy' && r.name === '')) throw new Error(`${unit} already has an owning fact`);
  m.relationships.push(new RelationshipModel().init({ name: '', kind: 'containedBy', source: unit, target: holder, multiplicity: '1', redefines: '' }));
  declared.push(m);
}
for (const m of [layout, ...declared]) console.log(await cat.persist(m));
