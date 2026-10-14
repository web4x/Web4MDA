// U1 S3 one-time verifier (never on main): before the authored imports are deleted, prove each class's authored list
// EQUALS the list derived from its stored dependency relationships - name, declarer, isInterface, isTypeOnly, in order.
// Exit 1 on any difference; prints per-source counts so the migration's numbers are measured, not remembered.
import { M1Catalog } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2AbstractDependency } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2AbstractDependency/latest/src/ts/EAM/layer2/M2AbstractDependency.js';

await M1Catalog.load();
const catalog = new M1Catalog().init();
const derived = new M2AbstractDependency().init().over(catalog).derivedImportsOfAll();
const key = (i: { name: string; declaredBy: string; isInterface: boolean; isTypeOnly: boolean }): string => `${i.name}|${i.declaredBy}|${i.isInterface}|${i.isTypeOnly}`;
const units = [...catalog.classes().map((c) => ({ c, source: 'Definition' })), { c: catalog.placedModel(), source: 'M1Catalog' }];
const counts: Record<string, number> = { Definition: 0, M1Catalog: 0 };
let withImports = 0;
const diffs: string[] = [];
for (const { c, source } of units) {
  const authored = c.imports.map(key);
  const fromDeps = (derived.get(c.name) ?? []).map(key);
  counts[source] = (counts[source] ?? 0) + authored.length;
  if (authored.length > 0) withImports++;
  if (authored.join('\n') !== fromDeps.join('\n')) diffs.push(`${c.name}: authored ${authored.length} vs derived ${fromDeps.length}\n  A ${authored.join(', ')}\n  D ${fromDeps.join(', ')}`);
}
console.log(`units ${units.length}, with authored imports ${withImports}, authored imports: Definition ${counts.Definition} + M1Catalog ${counts.M1Catalog} = ${(counts.Definition ?? 0) + (counts.M1Catalog ?? 0)}`);
console.log(`classes whose authored != derived: ${diffs.length}`);
for (const d of diffs.slice(0, 10)) console.log(d);
process.exitCode = diffs.length === 0 ? 0 : 1;
