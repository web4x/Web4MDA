// SCRATCH (not committed): §4a reader round-trip over EVERY moved model class in the EAMD layout (layer3).
import { readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { OoshUnit } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/OoshUnit/latest/src/ts/EAM/layer2/OoshUnit.js';

const root = resolve('EAMD.ucp');
const files: string[] = [];
const walk = (d: string): void => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.includes('/src/ts/EAM/layer3/') && p.endsWith('.ts')) files.push(p);
  }
};
walk(root);

let models = 0, ok = 0, skipped = 0;
const fails: string[] = [];
for (const f of files.sort()) {
  const mod = (await import(pathToFileURL(f).href)) as Record<string, unknown>;
  for (const [name, C] of Object.entries(mod)) {
    if (typeof C !== 'function') continue;
    let a: { toJSON?: () => unknown; init?: unknown };
    try { a = new (C as new () => typeof a)(); } catch { skipped++; continue; }
    if (typeof a.toJSON !== 'function' || typeof a.init !== 'function') { skipped++; continue; }
    models++;
    const where = `${name} (${f.slice(root.length - 'EAMD.ucp'.length)})`;
    try {
      const u = new OoshUnit();
      const unit1 = u.render(a as never);
      const back = u.parse(unit1, new (C as new () => never)());
      const unit2 = u.render(back);
      const json1 = JSON.stringify((a as { toJSON(): unknown }).toJSON());
      const json2 = JSON.stringify((back as { toJSON(): unknown }).toJSON());
      if (unit1 !== unit2) fails.push(`${where}: unit→model→unit NOT byte-identical`);
      else if (json1 !== json2) fails.push(`${where}: model→unit→model NOT deep-equal`);
      else ok++;
    } catch (e) {
      fails.push(`${where}: THREW ${(e as Error).message.slice(0, 120)}`);
    }
  }
}
console.log(`layer3 files=${files.length} model-classes=${models} round-trip-OK=${ok} failed=${fails.length} non-model-exports-skipped=${skipped}`);
for (const x of fails) console.log('FAIL ' + x);
