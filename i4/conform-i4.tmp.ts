import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { M1Catalog } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
const SEED = process.argv.includes('--seed');
const WRITE = process.argv.includes('--write');
const STD = " * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).";
await M1Catalog.load();
const catalog = new M1Catalog().init();
await M1Layout.load(catalog);
const layout = (catalog as unknown as { homeLayout(h: string): M1Layout }).homeLayout('');
const files = execFileSync('git', ['ls-files', 'EAMD.ucp/**/latest/model/*Definition.ts'], { encoding: 'utf8' }).trim().split('\n');
let identical = 0, rewritten = 0, proved = 0, docs = 0, notes = 0; const failed: string[] = [];
for (const f of files) {
  const old = readFileSync(f, 'utf8');
  const name = /export class (\w+)Definition/.exec(old)?.[1] ?? '';
  const Ctor = ((await import(pathToFileURL(f).href)) as Record<string, new () => { model: any }>)[`${name}Definition`]!;
  const model = new Ctor().model;
  const doc = old.split('\n').find((l, i, all) => all[i - 1]?.startsWith(' * The model source of `')) ?? '';
  if (doc !== STD) { model.description = doc.replace(/^ \* /, ''); docs++; }
  const lines = old.split('\n');
  lines.forEach((l, i) => {
    const c = /^\s*\/\/ (.*)$/.exec(l);
    if (c === null) return;
    const uuid = /uuid: '([0-9a-f-]{36})'/.exec(lines[i + 2] ?? '')?.[1];
    const r = model.relationships.find((x: { uuid: string }) => x.uuid === uuid);
    if (!/new RelationshipModel\(\)\.init\(\{$/.test(lines[i + 1] ?? '') || r === undefined) throw new Error(`${name}: comment at line ${i + 1} annotates no relationship`);
    r.description = c[1]; notes++;
  });
  let rendered = model.toDefinition(layout.definitionPrefix(name));
  if (SEED && name === 'FileModel') rendered = rendered.replace("name: 'FileModel'", "name: 'FileModelDRIFT'");
  const tmp = f.replace(/\/([^/]+)$/, '/Conform$1');
  writeFileSync(tmp, rendered.replace(`export class ${name}Definition`, `export class Conform${name}Definition`));
  const again = new ((await import(pathToFileURL(tmp).href)) as Record<string, new () => { model: object }>)[`Conform${name}Definition`]!().model;
  rmSync(tmp);
  if (JSON.stringify(again) === JSON.stringify(model)) proved++; else failed.push(name);
  if (rendered === old) identical++; else { rewritten++; if (WRITE && !SEED) writeFileSync(f, rendered); }
}
console.log(JSON.stringify({ files: files.length, identicalBefore: identical, rewritten, proved, failed, docs, notes, wrote: WRITE && !SEED && failed.length === 0 }));
