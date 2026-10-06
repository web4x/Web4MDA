import os, re, subprocess, uuid
R='/var/dev/Workspaces/web4x/Web4MDA'
C='Components/com/ceruleanCircle/Web4MDA'
COMP, OWNER = 'FileServer', 'DefaultFolder'
UNITS = [('FileServer', 'layer2'), ('FileServerModel', 'layer3')]  # layers UNCHANGED (plan M3)
def rep(p, a, b):
    s=open(p).read(); assert s.count(a)==1, (p, a[:60], s.count(a)); open(p,'w').write(s.replace(a,b))
def git(*a):
    if a[0]=='mv': os.makedirs(os.path.dirname(f'{R}/{a[-1]}'), exist_ok=True)
    subprocess.run(['git','-C',R,*a], check=True)
END = """          redefines: '',
        }),
      ],
    });
  }
}"""
src=f'{C}/{COMP}/latest'; dst=f'{C}/{OWNER}/latest'
for unit, layer in UNITS:
    rep(f'{R}/{src}/model/{unit}Definition.ts', END, f"""          redefines: '',
        }}),
        new RelationshipModel().init({{
          uuid: '{uuid.uuid4()}',
          name: '',
          kind: 'containedBy',
          source: '{unit}',
          target: '{OWNER}',
          multiplicity: '1',
          redefines: '',
        }}),
      ],
    }});
  }}
}}""")
    git('mv', f'{src}/model/{unit}Definition.ts', f'{dst}/model/{unit}Definition.ts')
    git('mv', f'{src}/src/ts/EAM/{layer}/{unit}.ts', f'{dst}/src/ts/EAM/{layer}/{unit}.ts')
for t in sorted(os.listdir(f'{R}/{src}/test')): git('mv', f'{src}/test/{t}', f'{dst}/test/{t}')
git('rm', '-r', '-q', src)
seg=re.compile(rf'(?<![A-Za-z0-9_]){COMP}/latest/')
out=subprocess.run(['git','-C',R,'grep','-l','-P',rf'(?<![A-Za-z0-9_]){COMP}/latest/','--',':!spec'],capture_output=True,text=True).stdout.split()
n=0
for p in out:
    s=open(f'{R}/{p}').read(); k=len(seg.findall(s)); n+=k
    open(f'{R}/{p}','w').write(seg.sub(f'{OWNER}/latest/', s))
print('path segments rewritten:', n, 'in', len(out), 'files')
