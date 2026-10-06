import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const R = '/tmp/claude-0/-var-dev-Workspaces-AI-Claude/c8d88460-0846-457e-b25d-a236053e25b7/scratchpad/i5/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${R}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts`);
const { M1Layout } = await import(`${R}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.ts`);
const { Generated } = await import(`${R}/latest/test/Generated.ts`);
await M1Catalog.load(); await M1Layout.load(new M1Catalog().init());
const cat = new M1Catalog().init(); const gen = new Generated().init('');
const live = async (n: string) => (await import(pathToFileURL(resolve(gen.classFile(n, 'ts', `${n}.ts`))).href))[n];
for (const target of ['TaggedProfile', 'TaggedComponent', 'DefaultFolder', 'Ior', 'Link', 'RepositoryId']) {
  const T = await live(target); const subs: string[] = [];
  for (const c of cat.concreteClasses()) { const k = await live(c.name); if (typeof k === 'function' && k !== T && k.prototype instanceof T) subs.push(c.name); }
  let held = '?'; let ta = '?';
  try { const v = new T().init(); held = JSON.stringify(v.heldUnits ?? null).slice(0, 60); } catch (e) { held = 'no-build'; }
  try { ta = JSON.stringify(Object.fromEntries(Object.entries(T.typeArguments ?? {}).map(([k, v]) => [k, (v as Function[]).map((f) => f?.name)]))); } catch { ta = 'n/a'; }
  console.log(`${target}: concrete subclasses=[${subs.join(', ')}] heldUnits(default)=${held} typeArguments=${ta}`);
}
