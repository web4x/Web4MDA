import os, re, subprocess
R='/var/dev/Workspaces/web4x/Web4MDA'
def sh(*a): return subprocess.run(a, cwd=R, check=True, capture_output=True, text=True).stdout
def rep(p, a, b):
    s=open(f'{R}/{p}').read(); assert s.count(a)==1,(p,a[:60],s.count(a)); open(f'{R}/{p}','w').write(s.replace(a,b))
# 1. the move + the Scenario folders (one minimal tracked marker each)
os.makedirs(f'{R}/EAMD.ucp', exist_ok=True)
sh('git','mv','Components','EAMD.ucp/Components')
for d in ['Scenario/Index','Scenario/type']:
    os.makedirs(f'{R}/EAMD.ucp/{d}', exist_ok=True); open(f'{R}/EAMD.ucp/{d}/.gitkeep','w').close(); sh('git','add',f'EAMD.ucp/{d}/.gitkeep')
# 2. text rewrite over every tracked TEXT file
C='EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
r_root=re.compile(r'(?<![A-Za-z0-9_./$}-])Components/')          # root-relative path
r_var=re.compile(r'\}/Components\b')                              # ${root}/Components, ${process.cwd()}/Components
r_bare=re.compile(r"(?<!name: )(['\"])Components\1")              # a root DIRECTORY argument (a folder NAME is left alone)
counts={'root':0,'var':0,'bare':0}; files=0
for p in sh('git','ls-files','-z').split('\0'):
    if p=='' or p.endswith('.gitkeep'): continue
    b=open(f'{R}/{p}','rb').read()
    if b'\0' in b: continue
    s=b.decode('utf8'); t=s
    t,n=r_root.subn('EAMD.ucp/Components/',t); counts['root']+=n
    t,n=r_var.subn('}/EAMD.ucp/Components',t); counts['var']+=n
    if not p.startswith('spec/'):
        t,n=r_bare.subn(lambda m: f'{m.group(1)}EAMD.ucp/Components{m.group(1)}',t); counts['bare']+=n
    if t!=s: open(f'{R}/{p}','w').write(t); files+=1
print('rewritten', counts, 'in', files, 'files')
# 3. by hand: M1Layout's layout root (held TS + Definition body)
L=f'{C}/MOF/M1/M1Layout/latest'
for p,(a1,b1,a2,b2) in {f'{L}/src/ts/EAM/layer2/M1Layout.ts':("      name: base === '' ? 'EAMD.ucp/Components' : base,","      name: base === '' ? 'EAMD.ucp' : base,","    return this.populate(catalog, base === '' ? this.root : this.plain(this.root, 'EAMD.ucp/Components'));","    return this.populate(catalog, this.plain(base === '' ? this.root : this.plain(this.root, 'EAMD.ucp'), 'Components'));"),
                        f'{L}/model/M1LayoutDefinition.ts':("\"  name: base === '' ? 'EAMD.ucp/Components' : base,\",","\"  name: base === '' ? 'EAMD.ucp' : base,\",","\"return this.populate(catalog, base === '' ? this.root : this.plain(this.root, 'EAMD.ucp/Components'));\",","\"return this.populate(catalog, this.plain(base === '' ? this.root : this.plain(this.root, 'EAMD.ucp'), 'Components'));\",")}.items():
    rep(p,a1,b1); rep(p,a2,b2)
# 4. relative climbs out of Components to repo-root files: one level deeper now
for p,a in [(f'{C}/latest/test/Node22.test.ts',"'../../../../../../scripts/node22.mjs'"),(f'{C}/latest/test/TestBudget.test.ts',"'../../../../../../vitest.config.js'"),(f'{C}/latest/test/fixtures/budget/vitest.budget.config.ts',"'../../../../../../../../vitest.config.js'")]:
    rep(p,a,"'../"+a[1:])
print('done')
