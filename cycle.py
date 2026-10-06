import re, os, sys
root='EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
files={}
for d,_,fs in os.walk(root):
    if '/gen' in d: continue
    for f in fs:
        if f.endswith('.ts') and not f.endswith('.test.ts') and '/src/ts/' in d+'/':
            files[f[:-3]]=os.path.join(d,f)
def deps(n, typeonly=False):
    out=[]
    for l in open(files[n]):
        m=re.match(r"import (type )?\{[^}]*\} from '[^']*/(\w+)\.js';", l)
        if m and (typeonly or not m.group(1)): out.append(m.group(2))
    return [x for x in out if x in files]
for mode in (False, True):
    seen=set(); stack=['UcpComponent']; parent={}
    while stack:
        n=stack.pop()
        if n in seen: continue
        seen.add(n)
        for d in deps(n, mode):
            if d not in seen: parent.setdefault(d,n); stack.append(d)
    hits=[x for x in seen if x.startswith('M3')]
    print('value-imports' if not mode else 'incl type-imports', 'closure', len(seen), 'M3 reached:', hits)
    for h in hits:
        p=[h]; 
        while p[-1]!='UcpComponent': p.append(parent[p[-1]])
        print('  path:', ' <- '.join(p))
