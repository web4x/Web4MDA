#!/usr/bin/env python3
"""mof-define — ONE-TIME move of catalog entries out of M1Catalog into per-class model sources (spec 12 rule 4,
Tron Q1): class X's entry becomes `<Owner>/latest/model/XDefinition.ts` (file = class, `get model(): ClassModel`
answering the SAME init literal, body lines verbatim). The entry method is deleted and its slot in classes() becomes
`this.defined('X')`. Owner = the component folder that holds X's committed src (`<Owner>/latest/src/ts/EAM/<layer>/X.ts`).

usage: mof-define.py <repo-root> (--all | Name...)   Never committed as a producer: the reproduce gate judges the result.
"""
import os, re, sys

ROOT = sys.argv[1]
PKG = f'{ROOT}/Components/com/ceruleanCircle/Web4MDA'
CAT = f'{PKG}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts'
MODELS = ['ClassModel', 'AttributeModel', 'ImportModel', 'MethodModel', 'ParameterModel', 'RelationshipModel', 'TypeAliasModel']

src = open(CAT).read()
lines = src.split('\n')

def entries():
    out = {}
    for i, l in enumerate(lines):
        m = re.match(r'^  (\w+Class)\(\): ClassModel \{$', l)
        if not m or not lines[i + 1].startswith('    return new ClassModel().init({'):
            continue
        end = next(j for j in range(i + 1, len(lines)) if lines[j] == '  }')
        start = i - 1 if lines[i - 1].strip().startswith('/**') and lines[i - 1].strip().endswith('*/') else i
        name = re.search(r"^      name: '(\w+)',$", '\n'.join(lines[i:end]), re.M).group(1)
        out[name] = (m.group(1), start, i, end)
    return out

ALL = entries()
names = sorted(ALL) if '--all' in sys.argv else [n for n in sys.argv[2:] if not n.startswith('--')]

def owner_dir(name):
    hits = []
    for d, _, fs in os.walk(PKG):
        if f'{name}.ts' in fs and re.search(r'/latest/src/ts/EAM/layer\d$', d):
            hits.append(d)
    assert len(hits) == 1, (name, hits)
    return hits[0][: hits[0].index('/latest/src/') + len('/latest')]

removed = []
for name in names:
    method, start, head, end = ALL[name]
    body = lines[head + 1 : end]
    used = [m for m in MODELS if re.search(rf'^\s*(?:return )?new {m}\(\)\.init\(', '\n'.join(body), re.M)]
    model_dir = f'{owner_dir(name)}/model'
    os.makedirs(model_dir, exist_ok=True)
    layer3 = f'{PKG}/latest/src/ts/EAM/layer3'
    imports = [f"import {{ {m} }} from '{os.path.relpath(f'{layer3}/{m}.js', model_dir)}';" for m in used]
    text = '\n'.join(imports) + f"""

/**
 * The model source of `{name}` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class {name}Definition {{
  constructor() {{}}

  get model(): ClassModel {{
""" + '\n'.join(body) + '\n  }\n}\n'
    path = f'{model_dir}/{name}Definition.ts'
    assert not os.path.exists(path), path
    open(path, 'w').write(text)
    removed.append((start, end))
    slot = f'      this.{method}(),'
    assert src.count(slot) == 1, slot
    print(os.path.relpath(path, ROOT))

for start, end in sorted(removed, reverse=True):
    stop = end + 1
    if stop < len(lines) and lines[stop] == '' and start > 0 and lines[start - 1] == '':
        stop += 1  # drop one of the two blank lines around the removed method
    del lines[start:stop]
out = '\n'.join(lines)
for name in names:
    out = out.replace(f'      this.{ALL[name][0]}(),', f"      this.defined('{name}'),", 1)
open(CAT, 'w').write(out)
print(f'moved {len(names)} entries into model/ Definitions')
