import { M1Catalog } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
await M1Catalog.load();
const catalog = new M1Catalog().init();
await M1Layout.load(catalog);
const layout = catalog.homeLayout('');
const out = [...catalog.classes(), catalog.placedModel()].map((c) => `${c.name} ${layout.ownerOf(c)} ${layout.layerOf(c)}`);
console.log(`CLASSES ${out.length}`);
for (const l of out.sort()) console.log(l);
