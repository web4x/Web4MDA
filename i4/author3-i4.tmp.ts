import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
const { DefinitionSource } = await import(`${W}/latest/src/ts/EAM/layer2/DefinitionSource.js`);
const { ImportModel } = await import(`${W}/latest/src/ts/EAM/layer3/ImportModel.js`);
const { MethodModel } = await import(`${W}/latest/src/ts/EAM/layer3/MethodModel.js`);
const { ParameterModel } = await import(`${W}/latest/src/ts/EAM/layer3/ParameterModel.js`);
await M1Catalog.load(); const catalog = new M1Catalog().init(); await M1Layout.load(catalog); const layout = catalog.homeLayout('');
const plan: Array<[string, string, string, string[], Array<[string, boolean, string]>]> = [
  ['M1Layout', `${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.ts`, `${W}/MOF/M1/M1Layout/latest/model/M1LayoutDefinition.ts`, ['definitionPrefix', 'definitionFolder'], []],
  ['UcpComponent', `${W}/latest/src/ts/EAM/layer2/UcpComponent.ts`, `${W}/latest/model/UcpComponentDefinition.ts`, ['move'], [['M1Catalog', true, 'ScenarioUnit'], ['RelationshipModel', false, 'M1Catalog']]],
];
const params = (text: string): any[] => { const out: any[] = []; let depth = 0, cur = ''; for (const ch of text) { if ('<{(['.includes(ch)) depth++; if ('>})]'.includes(ch)) depth--; if (ch === ',' && depth === 0) { out.push(param(cur)); cur = ''; } else cur += ch; } if (cur.trim() !== '') out.push(param(cur)); return out; };
const param = (raw: string): any => { const m = /^\s*(\.\.\.)?(\w+)(\?)?(?:: (.+?))?(?: = (.+))?\s*$/.exec(raw)!; return new ParameterModel().init({ name: m[2], type: m[4] ?? '', defaultValue: m[5] ?? '', isOptional: m[3] !== undefined, isRest: m[1] !== undefined }); };
for (const [name, held, def, methods, imports] of plan) {
  const src = readFileSync(held, 'utf8').split('\n');
  const model = new ((await import(pathToFileURL(def).href))[`${name}Definition`])().model;
  for (const n of methods) {
    const i = src.findIndex((l) => new RegExp(`^  (private |protected |static |override |async )*(get )?${n}\\(`).test(l));
    const m = new RegExp(`^  ((?:private |protected |static |override |async )*)(get )?${n}\\((.*)\\)(?:: (.+))? \\{$`).exec(src[i]!)!;
    let j = i + 1; while (src[j] !== '  }') j++;
    const mods = m[1] ?? '';
    const mm = new MethodModel().init({ name: n, parameters: params(m[3] ?? ''), returnType: m[4] ?? '', body: src.slice(i + 1, j).map((l) => l.replace(/^    /, '')), visibility: mods.includes('private') ? 'private' : 'public', isStatic: mods.includes('static'), isOverride: mods.includes('override'), isAsync: mods.includes('async'), isGetter: m[2] !== undefined });
    const k = model.methods.findIndex((x: any) => x.name === n);
    if (k >= 0) { mm.uuid = model.methods[k].uuid; model.methods[k] = mm; } else model.methods.push(mm);
  }
  for (const [n, typeOnly, after] of imports) if (!model.imports.some((x: any) => x.name === n)) model.imports.splice(model.imports.findIndex((x: any) => x.name === after) + 1, 0, new ImportModel().init({ name: n, declaredBy: n, isTypeOnly: typeOnly }));
  const at = (n: string): number => src.findIndex((l) => new RegExp(`^  (private |protected |static |override |async |abstract )*(get |set )?${n}[(<]`).test(l));
  const missing = model.methods.filter((x: any) => at(x.name) < 0).map((x: any) => x.name);
  if (missing.length > 0) throw new Error(`${name}: not in held TS: ${missing}`);
  model.methods.sort((x: any, y: any) => at(x.name) - at(y.name));
  writeFileSync(def, new DefinitionSource().definition(model, layout.definitionPrefix(name)));
  console.log(name, model.methods.length, 'methods;', model.imports.map((x: any) => x.name).join(','));
}
