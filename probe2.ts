import { transformSync } from 'esbuild';
import { M1Catalog } from '/root/oopExpert-wt/src/MOF/M1/M1Catalog.js';
import { M2ES2020Class } from '/root/oopExpert-wt/src/MOF/M2/M2ES2020Class.js';
const cat = new M1Catalog().init();
const es = new M2ES2020Class().init();
let bad = 0;
for (const e of cat.classes()) {
  const code = es.create(e).toSource();
  try { transformSync(code, { loader: 'js', format: 'esm' }); } catch (err) {
    bad++;
    for (const m of (err as { errors: { text: string; location?: { line: number; lineText: string } }[] }).errors) console.log(e.name, m.location?.line, m.text, '|', m.location?.lineText.trim().slice(0, 110));
  }
}
console.log('unparsable:', bad, 'of', cat.classes().length);
