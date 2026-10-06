import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
const { DefinitionSource } = await import(`${W}/latest/src/ts/EAM/layer2/DefinitionSource.js`);
const { ClassModel } = await import(`${W}/latest/src/ts/EAM/layer3/ClassModel.js`);
const { ImportModel } = await import(`${W}/latest/src/ts/EAM/layer3/ImportModel.js`);
const { MethodModel } = await import(`${W}/latest/src/ts/EAM/layer3/MethodModel.js`);
const { ParameterModel } = await import(`${W}/latest/src/ts/EAM/layer3/ParameterModel.js`);
await M1Catalog.load();
const catalog = new M1Catalog().init();
await M1Layout.load(catalog);
const layout = catalog.homeLayout('');
const source = new DefinitionSource();
const defOf = (name: string): string => catalog.classNamed(name) && (M1Catalog as any).definitions ? '' : '';
const files = (await import('node:child_process')).execFileSync('git', ['ls-files', 'EAMD.ucp/**/latest/model/*Definition.ts'], { encoding: 'utf8' }).trim().split('\n');
const fileOf = (name: string): string => files.find((f: string) => f.endsWith(`/${name}Definition.ts`))!;
const load = async (name: string): Promise<any> => new ((await import(pathToFileURL(fileOf(name)).href))[`${name}Definition`])().model;
const write = (name: string, model: any, prefixOf = name): void => writeFileSync(fileOf(name) ?? `${W}/latest/model/${name}Definition.ts`, source.definition(model, layout.definitionPrefix(prefixOf)));
// fix 1: the renderer leaves ItemModel (AC4: [init]) and ClassModel
for (const [name, drop] of [['ItemModel', ['toLiteral', 'modelTypes', 'isWritten', 'literalOf', 'quoted']], ['ClassModel', ['toDefinition']]] as const) {
  const m = await load(name); m.methods = m.methods.filter((x: any) => !drop.includes(x.name)); write(name, m);
}
// RED 5 (b): a source/component path in a description is rewritten to the CLASS NAME, location-free (oopPO)
let rewritten = 0;
for (const f of files) {
  const name = /\/(\w+)Definition\.ts$/.exec(f)![1]!;
  const m = await load(name);
  if (!m.description.includes("the class's `src/`")) continue;
  m.description = m.description.replace("the class's `src/`", `the \`${name}\` class`); write(name, m); rewritten++;
}
// the new class, model-first from its held source
const held = readFileSync(`${W}/latest/src/ts/EAM/layer2/DefinitionSource.ts`, 'utf8').split('\n');
const param = (raw: string): any => { const p = /^\s*(\w+)(?:: (.+?))?(?: = (.+))?\s*$/.exec(raw)!; return new ParameterModel().init({ name: p[1], type: p[2] ?? '', defaultValue: p[3] ?? '' }); };
const methods = [];
for (let i = 0; i < held.length; i++) {
  const m = /^  (private )?(\w+)\((.*)\): (.+) \{$/.exec(held[i]!);
  if (m === null) continue;
  let j = i + 1; while (held[j] !== '  }') j++;
  methods.push(new MethodModel().init({ name: m[2], parameters: m[3] === '' ? [] : m[3]!.split(', ').map(param), returnType: m[4], body: held.slice(i + 1, j).map((l) => l.replace(/^    /, '')), visibility: m[1] ? 'private' : 'public' }));
}
const ds = new ClassModel().init({
  uuid: crypto.randomUUID(), name: 'DefinitionSource', level: 'M1', language: '', namespace: '',
  imports: [new ImportModel().init({ name: 'ClassModel', declaredBy: 'ClassModel', isTypeOnly: true }), new ImportModel().init({ name: 'ItemModel', declaredBy: 'ItemModel' }), new ImportModel().init({ name: 'Defaults', declaredBy: 'Defaults' })],
  methods,
});
writeFileSync(`${W}/latest/model/DefinitionSourceDefinition.ts`, source.definition(ds, layout.definitionPrefix('Defaults')));
console.log(JSON.stringify({ rewritten, methods: methods.map((m: any) => m.name) }));
