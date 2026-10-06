import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const R = '/tmp/claude-0/-var-dev-Workspaces-AI-Claude/c8d88460-0846-457e-b25d-a236053e25b7/scratchpad/i5/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${R}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts`);
const { Model } = await import(`${R}/latest/src/ts/EAM/layer3/Model.ts`);
const { Generated } = await import(`${R}/latest/test/Generated.ts`);
const { M1Layout } = await import(`${R}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.ts`);
await M1Catalog.load(); await M1Layout.load(new M1Catalog().init()); const cat = new M1Catalog().init(); const gen = new Generated().init('');
const live = async (n: string) => (await import(pathToFileURL(resolve(gen.classFile(n, 'ts', `${n}.ts`))).href))[n];
for (const c of cat.concreteClasses()) {
  const M = await live(c.name); if (typeof M !== 'function' || !(M.prototype instanceof Model)) continue;
  const keys = new Set(Object.keys(new M().toJSON()));
  for (const r of cat.classNamed(c.name).relationships) if (keys.has(r.name)) {
    const T = await live(r.target); let shape = '?'; let kind = typeof T !== 'function' ? 'NOTFOUND' : T.prototype instanceof Model ? 'Model' : 'other';
    try { const v = new T().init(); shape = Object.keys(JSON.parse(JSON.stringify(v))).join(','); kind += typeof v.toJSON === 'function' ? '+toJSON' : ''; } catch (e) { shape = 'no-build: ' + (e as Error).message.slice(0, 40); }
    console.log(`${c.name}.${r.name} -> ${r.target} ${r.multiplicity} [${kind}] json-keys={${shape.slice(0, 70)}}`);
  }
}
