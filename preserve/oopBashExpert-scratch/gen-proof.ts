import { M2OoshClass } from '/var/dev/Workspaces/web4x/Web4MDA/src/MOF/M2/M2OoshClass.js';
const root = process.argv[2] ?? '.';
for (const p of M2OoshClass.create().generate('/root/oosh', ['odocker', 'oo'], root)) console.log('wrote', p);
