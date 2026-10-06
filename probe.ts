import { M1Catalog } from '/root/oopExpert-wt/src/MOF/M1/M1Catalog.js';
import { M2ES2020Class } from '/root/oopExpert-wt/src/MOF/M2/M2ES2020Class.js';
const cat = new M1Catalog().init();
const es = new M2ES2020Class().init();
for (const name of process.argv.slice(2)) {
  const e = cat.classes().find((c) => c.name === name);
  if (e === undefined) { console.log('no', name); continue; }
  const code = es.create(e).toSource().replace(/'[^']*'/g, "''");
  code.split('\n').forEach((l, i) => { if (/: (Model|string|boolean|this|readonly)\b(?!\.)/.test(l) || /\b(private|abstract|readonly|protected|public|override)\b/.test(l)) console.log(name, i + 1, l.slice(0, 150)); });
}
