// one move per PROCESS (as a user runs it): node_modules/.bin/tsx move-driver.tmp.ts <Class> <target>
const [name, target] = process.argv.slice(2);
const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
await M1Catalog.load();
const catalog = new M1Catalog().init();
await M1Layout.load(catalog);
const latest = catalog.foundAt(name).split('/').slice(0, -2).join('/'); // where the class SITS (a pending move may be unrealised)
const layer = M1Layout.pathsOnly(catalog).layerOf(catalog.classNamed(name));
const mod = await import(`file://${latest}/src/ts/EAM/${layer}/${name}.js`);
console.log((await new mod[name]().move(target ?? '', catalog)).join('\n'));
