"""spec 14 I2 — surgical edits of the ScenarioUnit / ScenarioIndex model sources (uuids of untouched entries kept)."""
import re, sys, uuid

ROOT = sys.argv[1]
W = f'{ROOT}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
SU, SUM = f'{W}/ScenarioUnit/latest/model/ScenarioUnitDefinition.ts', f'{W}/ScenarioUnit/latest/model/ScenarioUnitModelDefinition.ts'
SI, SIM = f'{W}/ScenarioIndex/latest/model/ScenarioIndexDefinition.ts', f'{W}/ScenarioIndex/latest/model/ScenarioIndexModelDefinition.ts'


def q(s):
    import json
    return json.dumps(s, ensure_ascii=False)


def entry(text, kind, name):
    """(start, end) of the `new <kind>().init({ … name: '<name>' … }),` entry at 8-space indent."""
    m = re.search(r"        new %s\(\)\.init\(\{\n          uuid: '[0-9a-f-]{36}',\n          name: '%s',\n.*?\n        \}\),\n" % (kind, re.escape(name)), text, re.S)
    assert m, (kind, name)
    return m.start(), m.end()


def drop(text, kind, name):
    a, b = entry(text, kind, name)
    return text[:a] + text[b:]


def method_set(text, name, returns=None, body=None, param_type=None):
    a, b = entry(text, 'MethodModel', name)
    e = text[a:b]
    if returns is not None: e = re.sub(r'returnType: .*,\n', f'returnType: {q(returns)},\n', e, 1)
    if body is not None: e = re.sub(r'body: \[\n.*?\n          \],\n', 'body: [\n' + ''.join(f'            {q(l)},\n' for l in body) + '          ],\n', e, 1, re.S)
    if param_type is not None: e = re.sub(r'(new ParameterModel\(\)\.init\(\{\n.*?type: ).*?(,\n)', lambda m: m.group(1) + q(param_type) + m.group(2), e, 1, re.S)
    return text[:a] + e + text[b:]


def add_imports(text, names):
    for n in names:
        if f"name: '{n}',\n          declaredBy: '{n}'," in text: continue
        new = f"""        new ImportModel().init({{
          uuid: '{uuid.uuid4()}',
          name: '{n}',
          declaredBy: '{n}',
        }}),
"""
        i = text.index('      imports: [\n') + len('      imports: [\n')
        text = text[:i] + new + text[i:]
    return text


def add_before(text, section_end_marker, block):
    i = text.index(section_end_marker)
    return text[:i] + block + text[i:]


def end(name, source, target, mu):
    return f"""        new RelationshipModel().init({{
          uuid: '{uuid.uuid4()}',
          name: '{name}',
          kind: 'contains',
          source: '{source}',
          target: '{target}',
          multiplicity: '{mu}',
          redefines: '',
        }}),
"""


def ensure_import_line(text, cls, rel):
    line = f"import {{ {cls} }} from '{rel}/{cls}.js';\n"
    return text if line in text else line + text


# ---------------------------------------------------------------- ScenarioUnitModel: ends, never IOR strings
t = open(SUM).read()
t = drop(t, 'AttributeModel', 'ior')
t = drop(t, 'AttributeModel', 'ownerIor')
a, b = entry(t, 'AttributeModel', 'model')
e = t[a:b]
e = re.sub(r'type: .*,\n', f'type: {q("{ uuid?: string; name?: string; [key: string]: unknown }")},\n', e, 1)
e = re.sub(r'initializer: .*,\n', f'initializer: {q("{}")},\n', e, 1)
t = t[:a] + e + t[b:]
t = add_imports(t, ['Ior', 'Link'])
t = add_before(t, '      ],\n    });', end('ior', 'ScenarioUnitModel', 'Ior', '1') + end('ownerIor', 'ScenarioUnitModel', 'Ior', '1') + end('links', 'ScenarioUnitModel', 'Link', '0..n') + end('copies', 'ScenarioUnitModel', 'Ior', '0..n'))
open(SUM, 'w').write(t)

# ---------------------------------------------------------------- ScenarioUnit: typed getters, typePath from parts, JSON unchanged, from()
t = open(SU).read()
t = add_imports(t, ['Ior', 'Link'])
t = method_set(t, 'ior', 'Ior | undefined', ['return this.model.ior;'])
t = method_set(t, 'ownerIor', 'Ior | undefined', ['return this.model.ownerIor;'])
t = method_set(t, 'links', 'Link[]', ['return this.model.links ?? [];'])
t = method_set(t, 'copies', 'Ior[]', ['return this.model.copies ?? [];'])
t = method_set(t, 'typePath', None, [
    'const speakable = this.model.model?.name || this.uuid;',
    "const key = this.ior?.typeId?.toString() ?? this.ior?.objectKey?.toString() ?? ''; // from the TYPED parts, never a split of the string",
    'return `EAMD.ucp/Scenario/type/${key}/${speakable}.scenario.json`;'])
t = method_set(t, 'toJSON', '{ ior: string; model: object; ownerIor: string }', [
    "return { ior: this.ior?.toString() ?? '', model: { ...this.model.model, links: this.links.map((l) => l.toString()), copies: this.copies.map((c) => c.toString()) }, ownerIor: this.ownerIor?.toString() ?? '' };"])
t = method_set(t, 'resolve', param_type='Ior')
frm = f"""        new MethodModel().init({{
          uuid: '{uuid.uuid4()}',
          name: 'from',
          parameters: [
            new ParameterModel().init({{
              uuid: '{uuid.uuid4()}',
              name: 'json',
              type: {q("{ ior: string; model: { links?: string[]; copies?: string[]; [key: string]: unknown }; ownerIor: string }")},
              defaultValue: "",
            }}),
          ],
          returnType: "ScenarioUnit",
          body: [
""" + ''.join(f'            {q(l)},\n' for l in [
    '// reading back: every IOR-valued member through Ior.parse / Link.parse — the JSON stays the string form (spec 14 rule 3)',
    'const { links = [], copies = [], ...rest } = json.model;',
    'return new ScenarioUnit().init({',
    "  name: '',",
    "  ior: json.ior === '' ? undefined : Ior.parse(json.ior),",
    "  ownerIor: json.ownerIor === '' ? undefined : Ior.parse(json.ownerIor),",
    '  links: links.map((l) => Link.parse(l)),',
    '  copies: copies.map((c) => Ior.parse(c)),',
    '  model: rest,',
    '});']) + """          ],
          isStatic: true,
          visibility: 'public',
        }),
"""
t = add_before(t, '      ],\n      relationships: [', frm)
open(SU, 'w').write(t)

# ---------------------------------------------------------------- ScenarioIndexModel: host/port -> an InternetProfile end
t = open(SIM).read()
t = drop(t, 'AttributeModel', 'host')
t = drop(t, 'AttributeModel', 'port')
t = add_imports(t, ['InternetProfile'])
t = add_before(t, '      ],\n    });', end('profile', 'ScenarioIndexModel', 'InternetProfile', '1'))
open(SIM, 'w').write(t)

# ---------------------------------------------------------------- ScenarioIndex: ask it for its profile
t = open(SI).read()
t = add_imports(t, ['InternetProfile'])
prof = f"""        new MethodModel().init({{
          uuid: '{uuid.uuid4()}',
          name: 'profile',
          parameters: [
          ],
          returnType: "InternetProfile | undefined",
          body: [
            "return this.model.profile;",
          ],
          isGetter: true,
          visibility: 'public',
        }}),
"""
t = t.replace('      methods: [\n', '      methods: [\n' + prof, 1)
open(SI, 'w').write(t)
print('ok')
