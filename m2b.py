import os, subprocess, sys
R='/var/dev/Workspaces/web4x/Web4MDA'
W=R+'/Components/com/ceruleanCircle/Web4MDA'
UNIT, OWNER, U = 'BrowserFolder', 'DefaultFolder', '14bf8c4d-5e0f-4fb9-aade-3e9fbb96363c'
LAYER = 'layer4'
def rep(p, a, b, n=1):
    s=open(p).read(); assert s.count(a)==n, (p, a[:70], s.count(a)); open(p,'w').write(s.replace(a,b))
# 1. the model fact: a ROLE-LESS containedBy (classifier ownership, no navigable member — Tron ruling, relationship unit)
rep(f'{W}/{UNIT}/latest/model/{UNIT}Definition.ts', """          redefines: '',
        }),
      ],
    });
  }
}""", f"""          redefines: '',
        }}),
        new RelationshipModel().init({{
          uuid: '{U}',
          name: '',
          kind: 'containedBy',
          source: '{UNIT}',
          target: '{OWNER}',
          multiplicity: '1',
          redefines: '',
        }}),
      ],
    }});
  }}
}}""")
if '--mechanism' in sys.argv:
    L=f'{W}/MOF/M1/M1Layout/latest'
    rep(f'{L}/src/ts/EAM/layer2/M1Layout.ts', "    if (this.isComponent(c.name)) return c.name;\n",
        "    const unit = c.relationships.find((r) => r.kind === 'containedBy' && r.name === '');\n    if (unit !== undefined) return unit.target;\n    if (this.isComponent(c.name)) return c.name;\n")
    rep(f'{L}/model/M1LayoutDefinition.ts', "            'if (this.isComponent(c.name)) return c.name;',\n",
        "            \"const unit = c.relationships.find((r) => r.kind === 'containedBy' && r.name === '');\",\n            'if (unit !== undefined) return unit.target;',\n            'if (this.isComponent(c.name)) return c.name;',\n")
    old="return name !== this.packageName && this.models.get(name)?.isAbstract !== true && this.descends(name, 'UcpComponent');"
    new="return name !== this.packageName && this.models.get(name)?.isAbstract !== true && this.descends(name, 'UcpComponent') && !(this.models.get(name)?.relationships.some((r) => r.kind === 'containedBy' && r.name === '') ?? false);"
    rep(f'{L}/src/ts/EAM/layer2/M1Layout.ts', old, new)
    rep(f'{L}/model/M1LayoutDefinition.ts', f'"{old}"', f'"{new}"')
    E=f'{W}/MOF/M2/M2ES2020Class/latest'
    old2="return c.relationships.filter((r) => r.kind === 'contains' || r.kind === 'containedBy');"
    new2="return c.relationships.filter((r) => (r.kind === 'contains' || r.kind === 'containedBy') && r.name !== '');"
    rep(f'{E}/src/ts/EAM/layer2/M2ES2020Class.ts', old2, new2)
    rep(f'{E}/model/M2ES2020ClassDefinition.ts', f'"{old2}"', f'"{new2}"')
# 2. relocate held sources (model, ts, test) — generated languages are regenerated, the old copies removed
def git(*a):
    if a[0] == 'mv': os.makedirs(os.path.dirname(f'{R}/{a[-1]}'), exist_ok=True)  # every move target's directory exists first
    subprocess.run(['git','-C',R,*a], check=True)
src=f'Components/com/ceruleanCircle/Web4MDA/{UNIT}/latest'; dst=f'Components/com/ceruleanCircle/Web4MDA/{OWNER}/latest'
git('mv', f'{src}/model/{UNIT}Definition.ts', f'{dst}/model/{UNIT}Definition.ts')
git('mv', f'{src}/src/ts/EAM/{LAYER}/{UNIT}.ts', f'{dst}/src/ts/EAM/{LAYER}/{UNIT}.ts')
import os
os.makedirs(f'{R}/{dst}/test', exist_ok=True)
if os.path.isdir(f'{R}/{src}/test'):
    for t in sorted(os.listdir(f'{R}/{src}/test')): git('mv', f'{src}/test/{t}', f'{dst}/test/{t}')
git('rm', '-r', '-q', src)
# 3. rewrite the path segment everywhere it is spelled (same depth: only the component dir name changes); spec/ is the owner's record
out=subprocess.run(['git','-C',R,'grep','-l','-F',f'{UNIT}/latest/','--',':!spec'],capture_output=True,text=True).stdout.split()
n=0
for p in out:
    s=open(f'{R}/{p}').read(); k=s.count(f'{UNIT}/latest/'); n+=k
    open(f'{R}/{p}','w').write(s.replace(f'{UNIT}/latest/', f'{OWNER}/latest/'))
print('path segments rewritten:', n, 'in', len(out), 'files')
