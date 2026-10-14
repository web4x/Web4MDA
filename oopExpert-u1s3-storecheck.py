#!/usr/bin/env python3
"""U1 S3 store check (preserve branch only): condition (1) of oopPO's ruling, measured.
 - every DELETED store unit is an import unit (by its stored type), counted
 - every MODIFIED store unit differs from HEAD ONLY by dropping references to deleted units
 - 0 dangling references: no surviving store file mentions a deleted unit's uuid."""
import json, os, re, subprocess, sys
from collections import Counter

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
git = lambda *a: subprocess.run(['git', '-C', ROOT, *a], capture_output=True, text=True, check=True).stdout
status = [l for l in git('status', '--porcelain').split('\n') if l]
deleted = [l[3:] for l in status if l.startswith(' D') and l.endswith('.scenario.json')]
modified = [l[3:] for l in status if l.startswith(' M') and l.endswith('.scenario.json')]

def kind(unit):
    for k in ('type', 'model', 'modelType', 'class'):
        v = unit.get(k)
        if isinstance(v, str):
            return v
    m = unit.get('model') if isinstance(unit.get('model'), dict) else {}
    return str(m.get('type', '?'))

dead = {}
kinds = Counter()
links = Counter()
for f in deleted:
    mode = git('ls-tree', 'HEAD', f).split()[0]
    if mode == '120000':  # a named VIEW link (…/scenarios/<Owner>/<Type>/<Name>.scenario.json) onto an Index unit
        target = os.path.normpath(os.path.join(os.path.dirname(f), git('show', f'HEAD:{f}').strip()))
        links[f.split('/')[-2]] += 1
        dead[os.path.basename(target).split('.')[0]] = target
        continue
    u = json.loads(git('show', f'HEAD:{f}'))
    dead[os.path.basename(f).split('.')[0]] = f
    kinds[kind(u)] += 1
print(f'deleted: {len(deleted)} = {sum(links.values())} view links by type-folder {dict(links)} + {sum(kinds.values())} index units by type {dict(kinds)}; distinct deleted unit uuids {len(dead)}')

def strip(o):
    """the JSON with every string that names a deleted uuid removed (and arrays compacted)"""
    if isinstance(o, dict):
        return {k: strip(v) for k, v in o.items()}
    if isinstance(o, list):
        return [strip(v) for v in o if not (isinstance(v, str) and any(d in v for d in dead))]
    return o

bad = []
for f in modified:
    before, after = json.loads(git('show', f'HEAD:{f}')), json.load(open(f'{ROOT}/{f}'))
    if strip(before) != strip(after):
        bad.append(f)
print(f'modified store units: {len(modified)}; differing by MORE than dropped references to deleted units: {len(bad)}')
for f in bad[:5]:
    print('  ', f)

pattern = re.compile('|'.join(map(re.escape, dead))) if dead else None
dangling = []
for d, _, names in os.walk(f'{ROOT}/EAMD.ucp/Scenario'):
    for n in names:
        if n.endswith('.json') and pattern is not None:
            text = open(os.path.join(d, n)).read()
            if pattern.search(text):
                dangling.append(os.path.join(d, n).replace(ROOT + '/', ''))
print(f'surviving store files that still name a deleted unit (dangling): {len(dangling)}')
for f in dangling[:5]:
    print('  ', f)
sys.exit(1 if bad or dangling else 0)
