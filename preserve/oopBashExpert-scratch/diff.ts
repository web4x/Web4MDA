import { M2OoshClass } from '/var/dev/Workspaces/web4x/Web4MDA/src/MOF/M2/M2OoshClass.js';
import { readFileSync } from 'node:fs';
const lang = M2OoshClass.create();
const src = readFileSync(process.argv[2]!, 'utf8');
const m1 = lang.parse('greeter', src);
const regen = lang.create(m1).toSource();
const m2 = lang.parse('greeter', regen);
console.log('--- regenerated text:'); console.log(regen);
for (let i = 0; i < Math.max(m1.methods.length, m2.methods.length); i++) {
  const a = m1.methods[i], b = m2.methods[i];
  if (!a || !b) { console.log(`method[${i}] MISSING one side`, a?.name, b?.name); continue; }
  const fields = ['name','description','visibility','uuid'] as const;
  for (const f of fields) if ((a as any)[f] !== (b as any)[f]) console.log(`method[${i}] ${a.name}.${f}: [${(a as any)[f]}] != [${(b as any)[f]}]`);
  if (a.body.join('|') !== b.body.join('|')) console.log(`method[${i}] ${a.name}.body: [${a.body.join('|')}] != [${b.body.join('|')}]`);
  if (JSON.stringify(a.parameters) !== JSON.stringify(b.parameters)) console.log(`method[${i}] ${a.name}.params differ`);
}
console.log('imports a:', m1.imports.map(i=>i.from).join(), 'b:', m2.imports.map(i=>i.from).join());
