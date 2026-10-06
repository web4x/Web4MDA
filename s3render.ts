import { writeFileSync } from 'node:fs';
const W = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`./${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`./${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
const { M2TypescriptClass } = await import(`./${W}/MOF/M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js`);
await M1Catalog.load();
const catalog = new M1Catalog().init();
await M1Layout.load(catalog);
const layout = catalog.homeLayout('');
const ts = new M2TypescriptClass().init();
ts.within(layout);
for (const name of process.argv.slice(2)) {
  const model = catalog.classes().find((c: { name: string }) => c.name === name);
  if (model === undefined) { console.log('MISSING', name); continue; }
  const path = `${layout.classFolder(name, 'ts').path}/${name}.ts`;
  writeFileSync(path, ts.create(model).toSource());
  console.log('rendered', path.replace(`${W}/`, ''));
}
