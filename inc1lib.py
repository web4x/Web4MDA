import re
CAT = '/root/oopExpert-wt/src/MOF/M1/M1Catalog.ts'
def uid(): return open('/proc/sys/kernel/random/uuid').read().strip()
class Cat:
    def __init__(self): self.s = open(CAT).read()
    def save(self): open(CAT, 'w').write(self.s)
    def span(self, method):
        i = self.s.index(f'  {method}(): ClassModel {{'); j = self.s.index('\n  }\n', i) + len('\n  }\n'); return i, j
    def entry(self, method):
        i, j = self.span(method); return self.s[i:j]
    def put(self, method, text):
        i, j = self.span(method); self.s = self.s[:i] + text + self.s[j:]
def blocks(e, kind):
    """every `new <kind>().init({ ... }),` block at any indent: (start, end, text)"""
    out = []
    for m in re.finditer(r'\n( *)new ' + kind + r'\(\)\.init\(\{\n', e):
        ind = m.group(1); end = e.index('\n' + ind + '}),', m.end()) + len('\n' + ind + '}),')
        out.append((m.start(), end, e[m.start():end]))
    return out
def find(e, kind, name):
    hits = [b for b in blocks(e, kind) if re.search(r"\n\s*name: '" + re.escape(name) + "',", b[2])]
    assert len(hits) == 1, (kind, name, len(hits)); return hits[0]
def remove(e, kind, name):
    a, b, _ = find(e, kind, name); return e[:a] + e[b:]
def edit(e, kind, name, old, new):
    a, b, t = find(e, kind, name); assert t.count(old) == 1, (name, old); return e[:a] + t.replace(old, new) + e[b:]
def one(e, old, new):
    assert e.count(old) == 1, old[:80]; return e.replace(old, new)
def append_to(e, field, block):
    """append a block at the end of the `field: [` list (6-space indent list)"""
    i = e.index(f'\n      {field}: [\n'); j = e.index('\n      ],', i); return e[:j] + block + e[j:]
def rel(name, kind, source, target, mult, redefines=''):
    return f"""
        new RelationshipModel().init({{
          uuid: '{uid()}',
          name: '{name}',
          kind: '{kind}',
          source: '{source}',
          target: '{target}',
          multiplicity: '{mult}',
          redefines: '{redefines}',
        }}),"""
import json
def q(s): return json.dumps(s) if "'" in s else "'" + s.replace('\\', '\\\\') + "'"
def imp(name, declaredBy=None, isInterface=False):
    return f"""
        new ImportModel().init({{
          uuid: '{uid()}',
          name: '{name}',
          declaredBy: '{declaredBy or name}',{chr(10) + "          isInterface: true," if isInterface else ""}
        }}),"""
def meth(name, returnType, body, getter=True, override=False, visibility='public', params=()):
    ps = ''
    if params:
        ps = "\n          parameters: [" + ''.join(f"""
            new ParameterModel().init({{
              uuid: '{uid()}',
              name: '{n}',
              type: '{t}',
              defaultValue: '',
            }}),""" for n, t in params) + "\n          ],"
    b = ''.join(f"\n            {q(l)}," for l in body)
    return f"""
        new MethodModel().init({{
          uuid: '{uid()}',
          name: '{name}',{ps}
          returnType: '{returnType}',
          body: [{b}
          ],
          visibility: '{visibility}',{chr(10) + "          isGetter: true," if getter else ""}{chr(10) + "          isOverride: true," if override else ""}
        }}),"""
def after(e, kind, name, block):
    a, b, _ = find(e, kind, name); return e[:b] + block + e[b:]
def before(e, kind, name, block):
    a, b, _ = find(e, kind, name); return e[:a] + block + e[a:]
