#!/usr/bin/env python3
"""chunk A2: route every test spawn through latest/test/Child.ts (the ONE owner of node:child_process in tests)."""
import os, re, subprocess, sys

ROOT = sys.argv[1]
CHILD = f'{ROOT}/Components/com/ceruleanCircle/Web4MDA/latest/test/Child.ts'
files = subprocess.run(['grep', '-rl', '--include=*.ts', "child_process", f'{ROOT}/Components'], capture_output=True, text=True).stdout.split()
files = [f for f in files if '/test/' in f and f != CHILD]
IMPORT = re.compile(r"^import (type )?\{([^}]*)\} from '(?:node:)?child_process';\n", re.M)
CALL = re.compile(r"(?<![\w.'\"`$])(execFileSync|spawnSync|execSync|spawn)\(")
total = 0
for f in files:
    s = open(f).read()
    names, types = set(), set()
    for m in IMPORT.finditer(s):
        for part in (p.strip() for p in m.group(2).split(',')):
            if not part:
                continue
            if m.group(1) or part.startswith('type '):
                types.add(part.replace('type ', '').strip())
            else:
                names.add(part)
    assert names or types, f
    rel = os.path.relpath(CHILD, os.path.dirname(f)).replace('.ts', '.js')
    rel = rel if rel.startswith('.') else './' + rel
    lines = []
    if names:
        lines.append(f"import {{ Child }} from '{rel}';\n")
    if types:
        lines.append(f"import type {{ {', '.join(sorted(types))} }} from '{rel}';\n")
    first = IMPORT.search(s).start()
    s = IMPORT.sub('', s)
    s = s[:first] + ''.join(lines) + s[first:]
    s, n = CALL.subn(lambda m: f'Child.{m.group(1)}(' if m.group(1) in names else m.group(0), s)
    assert types <= {'ChildProcess'}, (f, types)
    open(f, 'w').write(s)
    total += n
    print(os.path.relpath(f, ROOT), n)
print('call sites rewritten:', total, 'files:', len(files))

# the chunk-A per-child patch becomes redundant: Child sets the flag for EVERY child
p = f'{ROOT}/Components/com/ceruleanCircle/Web4MDA/latest/test/M1GraphNoSourceRead.test.ts'
s = open(p).read()
a = """    // TSX_DISABLE_CACHE: a temp-copy child's transpile cache is keyed by its throwaway path — never reusable, only pollution
    // (measured 2026-09-30: /tmp/tsx-0 held 389,608 entries; tsx's background expireDiskCache sweep of it stalled the child's
    // first awaited I/O — M1Catalog.load — by ~1.5 s per render child; with the cache off both trees measure ~2.4 s).
"""
assert s.count(a) == 1
s = s.replace(a, '').replace(", { encoding: 'utf8', env: { ...process.env, TSX_DISABLE_CACHE: '1' } });", ", { encoding: 'utf8' }); // Child: TSX_DISABLE_CACHE=1", 1)
open(p, 'w').write(s)
print('M1GraphNoSourceRead: per-child patch removed (Child owns the flag)')
