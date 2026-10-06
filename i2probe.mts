import { M1Catalog } from '/var/dev/Workspaces/web4x/Web4MDA/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
await M1Catalog.load();
const cs = new M1Catalog().init().classes();
const byName = new Map(cs.map((c) => [c.name, c]));
const descends = (n: string, a: string): boolean => { let k = byName.get(n); const seen = new Set<string>(); while (k && !seen.has(k.name)) { seen.add(k.name); const s = k.superclass.replace(/<.*>$/, ''); if (s === a) return true; k = byName.get(s); } return false; };
const models = cs.filter((c) => c.name === 'Model' || descends(c.name, 'Model'));
const owners = new Map<string, string[]>();
for (const c of cs) for (const [k, v] of Object.entries(c.typeArguments)) for (const t of v) if (models.some((m) => m.name === t)) owners.set(t, [...(owners.get(t) ?? []), c.name + '<' + k + '>']);
console.log('models', models.length);
const one = models.filter((m) => (owners.get(m.name) ?? []).length === 1), many = models.filter((m) => (owners.get(m.name) ?? []).length > 1), none = models.filter((m) => !owners.has(m.name));
console.log('ONE', one.length, one.map((m) => m.name + '->' + owners.get(m.name)).join(' '));
console.log('SHARED', many.length, many.map((m) => m.name + '->' + owners.get(m.name)).join(' '));
console.log('UNBOUND', none.length, none.map((m) => m.name).join(' '));
for (const m of one) { const owner = owners.get(m.name)![0].split('<')[0]; const others = cs.filter((c) => c.name !== owner && c.name !== m.name && c.imports.some((i) => i.declaredBy === m.name)); if (others.length) console.log('NON-OWNER IMPORTS of', m.name, ':', others.map((o) => o.name + (o.imports.find((i) => i.declaredBy === m.name)?.isTypeOnly ? '(type)' : '')).join(',')); }
for (const m of one) { const sub = cs.filter((c) => c.superclass.replace(/<.*>$/, '') === m.name); if (sub.length) console.log('SUBCLASSED 1:1 model', m.name, '<-', sub.map((s) => s.name).join(',')); }
for (const m of models) { const ms = m.methods.length; if (ms) console.log('model methods', m.name, m.methods.map((x) => x.name + (x.isGetter ? '(get)' : '')).join(',')); }
