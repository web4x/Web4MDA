"""Step B: derive a Definition's ClassModel literal from a held src file, reusing mof-migrate's parse()/emit() (never committed)."""
import sys, re
src = open('/root/oopExpert-patches/mof-migrate.py').read()
lines = src.split('\n')
start = next(i for i, l in enumerate(lines) if l.startswith('INTERFACES = '))
end = next(i for i, l in enumerate(lines) if l.startswith('parsed = '))
ns = {'__name__': 'td'}
exec('import json, os, re, sys\n', ns)
ns.update(ROOT=sys.argv[1], DRY=False, CAT='/root/oopExpert-patches/td/empty-cat.ts')
exec('\n'.join(lines[start:end]), ns)
d = ns['parse'](sys.argv[2])
method, text = ns['emit'](d)
print(text)
print('DELTAS', sorted(ns['DELTAS']), file=sys.stderr)
