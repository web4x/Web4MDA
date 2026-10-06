import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { M1Catalog } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { MethodModel } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ParameterModel.js';
const W = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const plan: Array<[string, string, string, string[]]> = [
  ['ItemModel', `${W}/latest/src/ts/EAM/layer3/ItemModel.ts`, `${W}/latest/model/ItemModelDefinition.ts`, ['toLiteral', 'modelTypes', 'isWritten', 'literalOf', 'quoted']],
  ['ClassModel', `${W}/latest/src/ts/EAM/layer3/ClassModel.ts`, `${W}/latest/model/ClassModelDefinition.ts`, ['toDefinition']],
  ['M1Layout', `${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.ts`, `${W}/MOF/M1/M1Layout/latest/model/M1LayoutDefinition.ts`, ['specifier', 'definitionPrefix', 'walk']],
];
await M1Catalog.load();
const catalog = new M1Catalog().init();
await M1Layout.load(catalog);
const layout = (catalog as unknown as { homeLayout(h: string): M1Layout }).homeLayout('');
const params = (text: string): ParameterModel[] => {
  const out: ParameterModel[] = []; let depth = 0, cur = '';
  for (const ch of text) { if ('<{(['.includes(ch)) depth++; if ('>})]'.includes(ch)) depth--; if (ch === ',' && depth === 0) { out.push(param(cur)); cur = ''; } else cur += ch; }
  if (cur.trim() !== '') out.push(param(cur));
  return out;
};
const param = (raw: string): ParameterModel => {
  const m = /^\s*(\.\.\.)?(\w+)(\?)?(?:: (.+?))?(?: = (.+))?\s*$/.exec(raw)!;
  return new ParameterModel().init({ name: m[2]!, type: m[4] ?? '', defaultValue: m[5] ?? '', isOptional: m[3] !== undefined, isRest: m[1] !== undefined });
};
for (const [name, held, def, methods] of plan) {
  const src = readFileSync(held, 'utf8').split('\n');
  const Ctor = ((await import(pathToFileURL(def).href)) as Record<string, new () => { model: any }>)[`${name}Definition`]!;
  const model = new Ctor().model;
  for (const n of methods) {
    const i = src.findIndex((l) => new RegExp(`^  (private |protected |static |override |async )*(get )?${n}\\(`).test(l));
    if (i < 0) throw new Error(`${name}.${n}: not in held TS`);
    const sig = src[i]!;
    const m = new RegExp(`^  ((?:private |protected |static |override |async )*)(get )?${n}\\((.*)\\)(?:: (.+))? \\{$`).exec(sig)!;
    let j = i + 1; while (src[j] !== '  }') j++;
    const body = src.slice(i + 1, j).map((l) => l.replace(/^    /, ''));
    const mods = m[1] ?? '';
    const mm = new MethodModel().init({
      name: n, parameters: params(m[3] ?? ''), returnType: m[4] ?? '', body,
      visibility: mods.includes('private') ? 'private' : mods.includes('protected') ? 'protected' : 'public',
      isStatic: mods.includes('static'), isOverride: mods.includes('override'), isAsync: mods.includes('async'), isGetter: m[2] !== undefined,
    });
    const k = model.methods.findIndex((x: { name: string }) => x.name === n);
    if (k >= 0) { mm.uuid = model.methods[k].uuid; model.methods[k] = mm; } else model.methods.push(mm);
  }
  const at = (n: string): number => src.findIndex((l) => new RegExp(`^  (private |protected |static |override |async |abstract )*(get |set )?${n}[(<]`).test(l));
  const missing = model.methods.filter((x: { name: string }) => at(x.name) < 0).map((x: { name: string }) => x.name);
  if (missing.length > 0) throw new Error(`${name}: methods not found in held TS: ${missing}`);
  model.methods.sort((x: { name: string }, y: { name: string }) => at(x.name) - at(y.name));
  writeFileSync(def, model.toDefinition(layout.definitionPrefix(name)));
  console.log(name, 'methods', model.methods.map((x: { name: string }) => x.name).join(','));
}
