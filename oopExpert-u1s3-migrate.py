#!/usr/bin/env python3
"""U1 S3 one-time migration (preserve branch only, never main). Run ONLY after oopExpert-u1s3-verify.ts exits 0
(every authored import == the one derived from a stored dependency relationship). Deletes every authored
`imports: [...]` block from the Definitions and from M1Catalog.placedModel(), then the `import { ImportModel }`
line of any file that no longer uses ImportModel. Asserts each block holds only ImportModel entries; prints counts."""
import re, subprocess, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
files = subprocess.run(['git', '-C', ROOT, 'ls-files', '*Definition.ts', '*/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts'], capture_output=True, text=True, check=True).stdout.split()
files = [f for f in files if '/model/' in f or f.endswith('/M1Catalog.ts')]
blocks = imports = orphans = touched = 0
for f in files:
    path = f'{ROOT}/{f}'
    lines = open(path).read().split('\n')
    out, i, changed = [], 0, False
    while i < len(lines):
        m = re.match(r'^(\s+)imports: \[$', lines[i])
        if m is None:
            out.append(lines[i]); i += 1; continue
        indent = m.group(1)
        j = next(k for k in range(i + 1, len(lines)) if lines[k] == f'{indent}],')
        body = lines[i + 1:j]
        n = sum(1 for l in body if 'new ImportModel().init({' in l)
        allowed = re.compile(r'^\s+(new ImportModel\(\)\.init\(\{|\}\),|(uuid|name|declaredBy|isInterface|isTypeOnly): .*,)$')
        bad = [l for l in body if not allowed.match(l)]
        assert not bad, f'{f}: unexpected line in imports block: {bad[0]!r}'
        blocks += 1; imports += n; changed = True
        i = j + 1
    text = '\n'.join(out)
    imp = re.compile(r"^import \{ ImportModel \} from '[^']*';\n", re.M)
    if not changed and not imp.search(text):
        continue
    # a USE is a code token: strings ('…', "…", `…`) and // comments are model DATA / prose, never a use of the module
    code = '\n'.join(re.sub(r"\"(?:[^\"\\]|\\.)*\"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|//.*$", '', l) for l in imp.sub('', text).split('\n'))
    if not re.search(r'\bImportModel\b', code):
        text, k = imp.subn('', text)
        orphans += k
    open(path, 'w').write(text)
    touched += 1
print(f'files touched {touched}, imports blocks removed {blocks}, authored imports removed {imports}, orphaned ImportModel import lines removed {orphans}')
