#!/bin/bash
# shells -> render held TS from Definitions -> docs.  usage: s2-held.sh <folderprefix ('' or 'MOF/M2/')> <depth>
set -e
cd /root/oopExpert-s2
python3 - "$1" "$2" <<'PY'
import os, sys
pre, depth = sys.argv[1], int(sys.argv[2])
W='/root/oopExpert-s2/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
for name in ['ThinglishGrammar','ThinglishParser']:
    up='../'*depth; folder=pre+name
    for layer, text in [('layer2', f"import {{ {name}Model }} from '../layer3/{name}Model.js';\nimport {{ UcpComponent }} from '{up}latest/src/ts/EAM/layer2/UcpComponent.js';\n\nexport class {name} extends UcpComponent<{name}Model> {{\n  constructor() {{\n    super();\n  }}\n\n  static override get typeArguments(): Record<string, Array<abstract new () => object>> {{\n    return {{ UcpComponent: [{name}Model] }};\n  }}\n}}\n\n{name}.start();\n"),
                        ('layer3', f"import {{ ItemModel }} from '{up}latest/src/ts/EAM/layer3/ItemModel.js';\n\nexport class {name}Model extends ItemModel {{\n  constructor() {{\n    super();\n  }}\n}}\n")]:
        d=f'{W}/{folder}/latest/src/ts/EAM/{layer}'; os.makedirs(d, exist_ok=True)
        open(f"{d}/{name}{'Model' if layer=='layer3' else ''}.ts",'w').write(text)
PY
cat > s2render.tmp.ts <<'TS'
import { writeFileSync } from 'node:fs';
const W = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`./${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`./${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
const { M2TypescriptClass } = await import(`./${W}/MOF/M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js`);
await M1Catalog.load();
const catalog = new M1Catalog().init();
await M1Layout.load(catalog);
const layout = catalog.homeLayout('');
const ts = new M2TypescriptClass().init();
ts.within(layout);
for (const name of process.argv.slice(2)) {
  const model = catalog.classes().find((c: { name: string }) => c.name === name);
  writeFileSync(`${layout.classFolder(name, 'ts').path}/${name}.ts`, ts.create(model).toSource());
}
TS
PATH=/opt/node22/bin:$PATH npx tsx s2render.tmp.ts SpecIteration ThinglishGrammar ThinglishGrammarModel ThinglishParser ThinglishParserModel 2>&1 | grep -v -E 'NO_COLOR|trace-warnings' || true
rm -f s2render.tmp.ts
python3 - "$1" <<'PY'
import sys
pre=sys.argv[1]
src=open('/root/oopExpert-patches/s2-docs-tests.py').read(); src=src[:src.index("NEXT='implemented")]
ns={}; exec(src.replace("for (folder, layer, name), doc in docs.items():", "for (folder, layer, name), doc in []:"), ns)
W='/root/oopExpert-s2/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
for (folder, layer, name), doc in ns['docs'].items():
    folder = folder.replace('MOF/M2/', pre) if folder.startswith('MOF/M2/') else folder
    p=f'{W}/{folder}/latest/src/ts/EAM/{layer}/{name}.ts'; s=open(p).read()
    if s.startswith('/**') or '\n/**\n * ' in s.split('export class')[0] or s.split('export class')[0].rstrip().endswith('*/'): continue
    k=f'export class {name} '; assert s.count(k)==1; s=s.replace(k, doc+k); open(p,'w').write(s)
print('held ok')
PY
