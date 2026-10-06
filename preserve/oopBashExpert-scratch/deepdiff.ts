import { M2OoshClass } from '/var/dev/Workspaces/web4x/Web4MDA/src/MOF/M2/M2OoshClass.js';
import { readFileSync } from 'node:fs';
const lang = M2OoshClass.create();
const src = readFileSync('/var/dev/Workspaces/web4x/Web4MDA/test/fixtures/oosh/greeter', 'utf8');
const a: any = lang.parse('greeter', src);
const b: any = lang.parse('greeter', lang.create(a).toSource());
function diff(x:any,y:any,path:string){
  if (x===y) return;
  if (typeof x!=='object'||typeof y!=='object'||x===null||y===null){ console.log(`${path}: [${JSON.stringify(x)}] != [${JSON.stringify(y)}]`); return; }
  const keys=new Set([...Object.keys(x),...Object.keys(y)]);
  for(const k of keys) diff(x[k],y[k],`${path}.${k}`);
}
diff(a,b,'class');
