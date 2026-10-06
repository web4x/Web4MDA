import re, subprocess, collections
root='/root/oopExpert-wt'
files=subprocess.run(['git','-C',root,'ls-files','EAMD.ucp/**/latest/model/*Definition.ts'],capture_output=True,text=True).stdout.split()
shapes=collections.Counter(); tails=collections.Counter(); ex={}
for f in files:
    s=open(f'{root}/{f}').read()
    name=re.search(r'export class (\w+)Definition', s).group(1)
    i=s.index('    return new ClassModel().init({\n')
    head=s[:i]
    head=re.sub(r"from '[./]*/latest/src/ts/EAM/layer3/", "from '<P>", head)
    head=head.replace(name,'<N>')
    shapes[head]+=1; ex.setdefault(head,f)
    j=s.rindex('    });\n')
    tails[s[j:]]+=1
print(len(shapes),'header shapes;', len(tails),'tail shapes')
for h,n in shapes.most_common(): print('=== x',n, ex[h].split('/')[-1]); print(h if n<3 else h[:900])
for t,n in tails.items(): print('TAIL x',n, repr(t))
