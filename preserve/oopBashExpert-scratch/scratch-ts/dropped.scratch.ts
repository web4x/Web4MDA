import { readFileSync } from 'node:fs';
import { M2OoshClass } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/src/ts/EAM/layer2/M2OoshClass.js';
for (const name of ['oo', 'odocker']) {
  const lines = readFileSync(`/root/oosh/${name}`, 'utf8').split('\n');
  const p = new M2OoshClass().init() as unknown as { parseFunction: Function; importOf: Function; stableUuid: Function };
  const uuid = p.stableUuid(name); let seen = false; let i = 0; const dropped: string[] = [];
  while (i < lines.length) {
    const line = lines[i] ?? '';
    if (/^(?:source|\.)\s+(\S+)/.test(line) && !seen) { i++; continue; }
    const h = line.match(/^([A-Za-z0-9_.]+)\(\)(.*)$/);
    if (h) { seen = true; i = p.parseFunction.call(p, name, uuid, lines, i, h[1], h[2]).next; continue; }
    if (line.trim() !== '' && !line.trim().startsWith('#')) dropped.push(`L${i + 1}: ${line.slice(0, 90)}`);
    i++;
  }
  console.log(`${name}: dropped top-level non-comment lines = ${dropped.length}`); for (const d of dropped) console.log('  ' + d);
}
