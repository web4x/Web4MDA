import sys
for f in sys.argv[1:]:
    L = open(f).read().split('\n')
    g = next(i for i, l in enumerate(L) if l.startswith('  static override get typeArguments'))
    s = g
    while s > 0 and L[s-1].strip().startswith(('/**', '*', '*/')) and L[s-1].startswith('  '): s -= 1
    e = next(i for i in range(g, len(L)) if L[i] == '  }')
    block = L[s:e+1]
    rest = L[:s] + L[e+1:]
    if rest[s-1].strip() == '' and rest[s].strip() == '': del rest[s]  # collapse double blank
    c = next(i for i, l in enumerate(rest) if l.startswith('  constructor()'))
    ce = c if rest[c].rstrip().endswith('{}') else next(i for i in range(c, len(rest)) if rest[i] == '  }')
    rest[ce+1:ce+1] = [''] + block
    open(f, 'w').write('\n'.join(rest))
    print(f, 'moved', len(block), 'lines to after ctor line', ce+1)
