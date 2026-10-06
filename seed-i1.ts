import { mkdirSync, writeFileSync } from 'node:fs';
import { M1Catalog } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { DefaultFolder } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { M2TypescriptClass } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
const names = ['TaggedProfileModel', 'TaggedComponentModel', 'RepositoryIdModel', 'ObjectKeyModel', 'InternetProfileModel', 'IorModel', 'TaggedProfile', 'TaggedComponent', 'RepositoryId', 'ObjectKey', 'InternetProfile', 'Ior'];
await M1Catalog.load();
const catalog = new M1Catalog().init();
const registry = (M1Layout as unknown as { components: Map<string, unknown> }).components;
for (const n of ['RepositoryId', 'ObjectKey', 'InternetProfile']) if (!registry.has(n)) registry.set(n, DefaultFolder); // stand-in ctor only to place a not-yet-existing folder
await M1Layout.load(catalog);
const layout = (catalog as unknown as { homeLayout(h: string): M1Layout }).homeLayout('');
const ts = new M2TypescriptClass().init();
ts.within(layout);
for (const n of names) {
  const c = catalog.classes().find((k) => k.name === n);
  if (c === undefined) throw new Error(`seed: ${n} not catalogued`);
  const folder = layout.classFolder(n, ts.directory).path;
  mkdirSync(folder, { recursive: true });
  writeFileSync(`${folder}/${n}.ts`, ts.create(c).toSource());
}
console.log('seeded', names.length);
