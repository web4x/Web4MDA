import subprocess, shutil, os, json
C = '/tmp/oopTester-c3c4/'
D = C + 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/'
IOR = D + 'Ior/latest/src/ts/EAM/layer2/Ior.ts'
IPF = D + 'InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.ts'
DEF = D + 'Ior/latest/model/IorModelDefinition.ts'
TESTS = ['EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Ior/latest/test/Ior.test.ts',
         'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Ior/latest/test/IorAcceptance.test.ts']
seeds = [
 ('IOR1 string-namespace-attr', [(DEF, "      attributes: [\n      ],",
   "      attributes: [\n        new AttributeModel().init({ uuid: '00000000-0000-4000-8000-000000000001', name: 'namespace', type: 'string', visibility: 'public', initializer: \"''\" }),\n      ],")]),
 ('IOR2 object-direction (profile tag 0->1 in parse)', [(IOR, "      tag: 0,", "      tag: 1,")]),
 ('SC4/IOR3 port dropped from both forms (S3 seed)', [(IPF, "    return `${this.model.host ?? ''}:${this.model.port ?? 0}`;", "    return `${this.model.host ?? ''}`;")]),
 ('IOR4 namespace built as a Version', [(IOR, "new Namespace().init({", "new Version().init({")]),
 ('IOR5 error not named', [(IOR, "    error.name = 'IorParseError';", "    error.name = 'Error';")]),
 ('IOR5 parse writes to disk', [(IOR, "    const error = new Error(", "    writeFileSync('IorParseError.log', text);\n    const error = new Error("),
                                (IOR, "import { Namespace }", "import { writeFileSync } from 'node:fs';\nimport { Namespace }")]),
]
for tag, edits in seeds:
    files = sorted({f for f, _, _ in edits})
    for f in files: shutil.copy(f, f + '.bak')
    for f, old, new in edits:
        s = open(f).read(); assert s.count(old) == 1, (tag, old[:50], s.count(old)); open(f, 'w').write(s.replace(old, new))
    out = subprocess.run(['bash', '/tmp/oopTester-c3c4-scripts/gate.sh', 'i1seed', *TESTS], capture_output=True, text=True).stdout
    for f in files: shutil.move(f + '.bak', f)
    if os.path.exists(C + 'IorParseError.log'): os.remove(C + 'IorParseError.log')
    r = json.load(open('/tmp/oopTester-c3c4-ev/i1seed.json'))
    red = [t['title'][:70] for x in r['testResults'] for t in x['assertionResults'] if t['status'] == 'failed']
    print('== ' + tag + ' :: ' + next((l for l in out.splitlines() if l.startswith('files=')), '?'))
    for t in red: print('   RED  ' + t)
st = subprocess.run(['git', '-C', C, 'status', '--porcelain'], capture_output=True, text=True).stdout.splitlines()
print('== residual (expect only my gate file + node_modules):', [l for l in st])
