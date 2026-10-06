import re, subprocess, collections
root='/root/oopExpert-wt'
files=subprocess.run(['git','-C',root,'ls-files','EAMD.ucp/**/latest/model/*Definition.ts'],capture_output=True,text=True).stdout.split()
inst=collections.Counter(); keys=collections.defaultdict(collections.Counter); vals=collections.defaultdict(collections.Counter)
for f in files:
    L=open(f'{root}/{f}').read().split('\n')
    stack=[]
    for l in L:
        m=re.match(r'^(\s*)(?:\w+: )?new (\w+)\(\)\.init\(\{$', l) or re.match(r'^(\s*)return new (\w+)\(\)\.init\(\{$', l)
        if m:
            stack.append((len(m.group(1)), m.group(2))); inst[m.group(2)]+=1; continue
        if stack and re.match(r'^\s*\}\),?;?$', l) and len(l)-len(l.lstrip())==stack[-1][0]:
            stack.pop(); continue
        if stack:
            k=re.match(r'^(\s*)(\w+)(: (.*))?,?$', l)
            if k and len(k.group(1))==stack[-1][0]+2:
                t=stack[-1][1]; keys[t][k.group(2)]+=1
                v=(k.group(4) or '').rstrip(',')
                if len(v)<14: vals[(t,k.group(2))][v]+=1
print(len(files),'files')
for t in sorted(inst):
    print(f'{t} x{inst[t]}: '+', '.join(f'{k}={n}' for k,n in keys[t].items()))
print('--- short value distributions where key not always present or value constant-ish')
for (t,k),c in sorted(vals.items()):
    if len(c)<=3 and keys[t][k]<inst[t]: print(t,k,dict(c))
