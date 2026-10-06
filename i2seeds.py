import subprocess, shutil, os, json
C = '/tmp/oopTester-c3c4/'
D = C + 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/'
SU = D + 'ScenarioUnit/latest/src/ts/EAM/layer2/ScenarioUnit.ts'
SUD = D + 'ScenarioUnit/latest/model/ScenarioUnitModelDefinition.ts'
IOR = D + 'Ior/latest/src/ts/EAM/layer2/Ior.ts'
LNK = D + 'Link/latest/src/ts/EAM/layer2/Link.ts'
LKD = D + 'Link/latest/model/LinkModelDefinition.ts'
W = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/'
TESTS = [W + 'Ior/latest/test/IorAcceptance.test.ts', W + 'Ior/latest/test/Ior.test.ts',
         W + 'ScenarioUnit/latest/test/ScenarioUnit.test.ts', W + 'latest/test/UcpComponent.test.ts']
ATTR = "        new AttributeModel().init({ uuid: '00000000-0000-4000-8000-0000000000%s', name: '%s', type: 'string', visibility: 'public', initializer: \"''\" }),\n"
seeds = [
 ('S1 IOR6 ownerIor string attribute', [(SUD, "      attributes: [\n", "      attributes: [\n" + ATTR % ('01', 'ownerIor'))]),
 ('S2 IOR6 raw strings kept in the bag', [(SU, "    const { links = [], copies = [], ...rest } = json.model;", "    const { links = [], copies = [] } = json.model;\n    const rest = json.model;")]),
 ('S3 port rule: leading zeros and 0 accepted', [(IOR, "    if (!/^[1-9][0-9]{0,4}$/.test(port) || Number(port) > 65535)", "    if (!/^[0-9]{1,5}$/.test(port) || Number(port) > 65535)")]),
 ('S4 Link local path memoized', [(LNK, "    return this.folder === undefined ? this.name : `${this.folder.path}/${this.name}`;", "    const memo = Reflect.get(this, '__p') as string | undefined;\n    if (memo !== undefined) return memo;\n    const p = this.folder === undefined ? this.name : `${this.folder.path}/${this.name}`;\n    Reflect.set(this, '__p', p);\n    return p;")]),
 ('S5 Link remote renders its path', [(LNK, "    return this.ior?.toString() ?? this.relativePath;", "    return this.relativePath;")]),
 ('S6 AC2 path attribute on LinkModel', [(LKD, "      attributes: [\n", "      attributes: [\n" + ATTR % ('02', 'path'))]),
 ('S7 from() drops the remote link (builder 1->2 arm)', [(SU, "      links: links.map((l) => Link.parse(l)),", "      links: links.filter((l) => !l.startsWith('ior:')).map((l) => Link.parse(l)),")]),
]
for tag, edits in seeds:
    files = sorted({f for f, _, _ in edits})
    for f in files: shutil.copy(f, f + '.bak')
    for f, old, new in edits:
        s = open(f).read(); assert s.count(old) == 1, (tag, old[:60], s.count(old)); open(f, 'w').write(s.replace(old, new))
    out = subprocess.run(['bash', '/tmp/oopTester-c3c4-scripts/gate.sh', 'i2seed', *TESTS], capture_output=True, text=True).stdout
    for f in files: shutil.move(f + '.bak', f)
    r = json.load(open('/tmp/oopTester-c3c4-ev/i2seed.json'))
    print('== ' + tag + ' :: ' + next((l for l in out.splitlines() if l.startswith('files=')), '?'))
    for x in r['testResults']:
        for t in x['assertionResults']:
            if t['status'] == 'failed':
                print('   RED  ' + x['name'].split('/Web4MDA/')[-1].split('/')[0] + ' :: ' + t['title'][:80])
st = subprocess.run(['git', '-C', C, 'status', '--porcelain'], capture_output=True, text=True).stdout.splitlines()
print('== residual:', [l for l in st if 'node_modules' not in l])
