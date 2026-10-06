#!/usr/bin/env python3
"""mof-migrate — ONE-TIME migration of src/MOF/M1 (minus M1Catalog) + src/MOF/M2 into M1Catalog entries
(spec 11 inc 3 chunk 2+3, Tron ruling d2cf919 / design (a) 4e9ae61). Never committed as a producer: the reproduce
gate judges its output (every catalogued src/MOF file == its generated TS modulo imports).

usage: mof-migrate.py <repo-root> [--dry]      (--dry: print a per-file summary, write nothing)

What it does, mechanically, per file: parse imports (declaredBy = the imported file's class, M1Catalog included),
the class header (abstract / extends / implements / type params), typeArguments (from the static getter), attributes
(single- or multi-line initializers), methods (multi-line signatures, modifiers, bodies verbatim minus 4 spaces),
and the trailing `X.start();` (isEntry). Emits PRETTIFIED `new ClassModel().init({...})` entries in declaration-key
order, mints uuids once (re-read from the catalog on re-runs), and inserts entry methods + `classes()` lines after
the last M3 entry. What it does NOT do (pipeline code, done by hand in the migration commit): place M1Catalog's
ts/thinglish.ts (copy) + js/thinglish.js (compile) at its fixed layout location; lift the gate exemptions;
conform src files to the canonical generated member order (typeArguments getter after the constructor, X.start()).

MEASURED 2026-09-29 (throwaway worktree of d2cf919/4e9ae61, render each new entry with M2TypescriptClass, compare to
src modulo comments/blank lines/imports): 19 entries (M1: 4, M2: 15 — src/MOF/M2 holds 15 files, not 16),
12/19 EXACT. The other 7 need exactly:
  1. src conform (hand, as chunk 1): move the `static override get typeArguments()` getter to right after the
     constructor in M1Graph, M1Sample, M2AbstractAttribute, M2AbstractRelationship, M2ES2020Class.
  2. TS renderer delta: omit `: ` when a parameter's type is '' (untyped defaulted params — M1Layout.layOut
     `rootDirectory = 'gen'`, M2OoshClass.generate `root = 'gen', allowMissing = false`).
  3. metamodel delta: ParameterModel.isRest + renderers (M1Layout.packageFolder `...segments: string[]`); the tool
     already emits `isRest: true` — never a '...' smuggled into the name.
Plus pipeline (design (a)): place M1Catalog ts/thinglish.ts (copy) + js/thinglish.js (compile) at its fixed layout
location; catalog gate exempts exactly src/MOF/M1/M1Catalog.ts; decide isEntry/X.start() for the M2 files.
"""
import json, os, re, subprocess, sys

ROOT = sys.argv[1]
DRY = '--dry' in sys.argv
CAT = f'{ROOT}/src/MOF/M1/M1Catalog.ts'
INTERFACES = {'Unit', 'Container', 'Displayable', 'Component', 'View', 'Tree', 'File', 'Folder'}
DELTAS = set()  # metamodel/renderer deltas the migration needs (reported, never silently hacked)
SYNTH = {'typeArguments', 'typeParameters', 'implements'}  # static getters the generator renders from fields

def files():
    out = [f'M1/{n}' for n in ['M1Class', 'M1Graph', 'M1Layout', 'M1Sample']]
    out += sorted(f"M2/{f[:-3]}" for f in os.listdir(f'{ROOT}/src/MOF/M2') if f.endswith('.ts'))
    return out

cat = open(CAT).read()
uuids = {m.group(2): m.group(1) for m in re.finditer(r"return new ClassModel\(\)\.init\(\{\n\s*uuid: '([0-9a-f-]{36})',\n\s*name: '(\w+)'", cat)}
def mint(): return open('/proc/sys/kernel/random/uuid').read().strip()
def q(s): return json.dumps(s) if "'" in s else "'" + s.replace('\\', '\\\\') + "'"

def split_top(s, sep=','):
    """split at top-level separators (not inside <>, (), [], {}, quotes)."""
    parts, depth, cur, quote = [], 0, '', None
    for ch in s:
        if quote:
            cur += ch
            if ch == quote: quote = None
            continue
        if ch in '\'"`': quote = ch
        elif ch in '<([{': depth += 1
        elif ch in '>)]}': depth -= 1
        if ch == sep and depth == 0: parts.append(cur.strip()); cur = ''
        else: cur += ch
    if cur.strip(): parts.append(cur.strip())
    return parts

HDR = re.compile(r'^  (?P<mods>(?:private |protected |public |static |abstract |override |async |get )*)(?P<name>\w+)(?P<tp><[^(]*>)?\((?P<params>.*)\)(?:: (?P<ret>.+?))?(?P<end> \{|;)$')
ATTR = re.compile(r'^  (?P<mods>(?:private |protected |public |static |readonly |override )*)(?P<name>\w+)(?:: (?P<type>.+?))? = (?P<init>.+);$')

def parse(rel):
    src = open(f'{ROOT}/src/MOF/{rel}.ts' if '/' in rel else f'{ROOT}/src/{rel}.ts').read()
    lines = src.split('\n')
    name = rel.split('/')[-1]
    imports = []
    for m in re.finditer(r"^import (type )?\{ ([\w, ]+) \} from '([^']+)';$", src, re.M):
        target = re.sub(r'(\.class|\.interface)?\.js$', '', m.group(3).split('/')[-1])
        if m.group(3).startswith('node:'): raise SystemExit(f'{rel}: static node: import {m.group(0)} (inc-2 forbids)')
        for n in [x.strip() for x in m.group(2).split(',')]:
            imports.append((n, target, bool(m.group(1))))
    hm = re.search(r'^export (abstract )?class (\w+)(<.+?>)?(?: extends ([^{]+?))?(?: implements ([^{]+?))? \{$', src, re.M)
    if not hm or hm.group(2) != name: raise SystemExit(f'{rel}: class header not found / name mismatch')
    typeparams = [t.strip() for t in split_top(hm.group(3)[1:-1])] if hm.group(3) else []
    typeargs = {}
    ta = re.search(r'static (?:override )?get typeArguments\(\)[^{]*\{\n\s*return \{ (.*) \};', src)
    if ta:
        for b in re.finditer(r'(\w+): \[([\w, ]*)\]', ta.group(1)):
            typeargs[b.group(1)] = [x.strip() for x in b.group(2).split(',') if x.strip()]
    attrs, methods, i = [], [], lines.index(next(l for l in lines if l.startswith('export ') and ' class ' in l)) + 1
    while i < len(lines) and lines[i] != '}':
        l = lines[i]
        if l.startswith('  /**') or l.startswith('   *') or l.startswith('  //') or l.strip() == '':
            i += 1; continue
        # join a multi-line member header / attribute until it ends in ' {' or ';'
        j, head = i, l
        while not (head.endswith(' {') or head.endswith(';')) and j + 1 < len(lines):
            j += 1
            nxt = lines[j].strip()
            head += ('' if head.endswith('(') or nxt.startswith(')') else ' ') + nxt
            head = head.replace(',)', ')')
        is_method = re.match(r'^  (?:(?:private|protected|public|static|abstract|override|async|get) )*\w+(?:<[^(]*>)?\(', head) is not None
        a = None if is_method else ATTR.match(head)
        if a:
            mods = a.group('mods')
            attrs.append(dict(name=a.group('name'), type=a.group('type') or '', vis='private' if 'private' in mods else 'protected' if 'protected' in mods else 'public',
                              init=a.group('init'), override='override' in mods, static='static' in mods, readonly='readonly' in mods))
            i = j + 1; continue
        g = HDR.match(head)
        if not g: raise SystemExit(f'{rel}:{i+1}: unparsed member: {head[:120]}')
        body = []
        if g.group('end') == ' {':
            k = j + 1
            while lines[k] != '  }': body.append(lines[k][4:] if lines[k].startswith('    ') else lines[k].strip()); k += 1
            j = k
        mods = g.group('mods')
        if g.group('name') != 'constructor' and not ('static' in mods and 'get' in mods and g.group('name') in SYNTH):
            params = []
            for p in split_top(g.group('params') or ''):
                rest = p.startswith('...')
                if rest: p = p[3:]; DELTAS.add('ParameterModel.isRest (rest parameter `...x`) + renderers')
                pm = re.match(r'^(\w+)(\?)?: (.+?)(?: = (.+))?$', p) or re.match(r'^(\w+)(\?)?()(?: = (.+))?$', p)
                if not pm: raise SystemExit(f'{rel}: unparsed parameter {p!r} in {g.group("name")}')
                params.append(dict(name=pm.group(1), type=pm.group(3) or '', default=pm.group(4) or '', optional=bool(pm.group(2)), rest=rest))
            methods.append(dict(name=g.group('name'), params=params, ret=g.group('ret') or '', body=body,
                                vis='private' if 'private' in mods else 'protected' if 'protected' in mods else 'public',
                                static='static' in mods, override='override' in mods, abstract='abstract' in mods,
                                isasync='async' in mods, getter='get' in mods,
                                typeparams=[t.strip() for t in split_top(g.group('tp')[1:-1])] if g.group('tp') else []))
        i = j + 1
    entry = bool(re.search(rf'^{name}\.start\(\);$', src, re.M))
    ext = hm.group(4).strip() if hm.group(4) else ''
    impl = split_top(hm.group(5)) if hm.group(5) else []
    return dict(name=name, level=rel[:2] if '/' in rel else 'M1', ns=('MOF.' + rel[:2]) if '/' in rel else '', top='/' not in rel, abstract=bool(hm.group(1)), typeparams=typeparams, typeargs=typeargs,
                imports=imports, attrs=attrs, methods=methods, entry=entry, ext=ext, impl=impl)

def lit(kind, fields, ind):
    pad = ' ' * ind
    out = [f'new {kind}().init({{']
    for k, v in fields:
        if v in ('false', '[]', '{}') or (isinstance(v, list) and not v): continue
        if isinstance(v, list): out.append(f'{pad}  {k}: ['); out += [f'{pad}    {x},' for x in v]; out.append(f'{pad}  ],')
        else: out.append(f'{pad}  {k}: {v},')
    return out + [f'{pad}}})']

def block(kind, fields, ind):
    b = lit(kind, fields, ind)
    return '\n'.join([b[0]] + b[1:])

def strs(xs): return '[' + ', '.join(q(x) for x in xs) + ']'
def tf(b): return 'true' if b else 'false'
nested = {}
def nid(entry, kind, key):
    return nested.setdefault((entry, kind, key), mint())

def emit(d):
    E = d['name']
    imp = [block('ImportModel', [('uuid', q(nid(E, 'I', n))), ('name', q(n)), ('declaredBy', q(t)), ('isInterface', tf(n in INTERFACES)), ('isTypeOnly', tf(ty))], 8) for n, t, ty in d['imports']]
    att = [block('AttributeModel', [('uuid', q(nid(E, 'A', a['name']))), ('name', q(a['name'])), ('type', q(a['type'])), ('visibility', q(a['vis'])), ('initializer', q(a['init'])),
                                    ('isOverride', tf(a['override'])), ('isStatic', tf(a['static'])), ('isReadonly', tf(a['readonly']))], 8) for a in d['attrs']]
    met = []
    for m in d['methods']:
        ps = [block('ParameterModel', [('uuid', q(nid(E, 'P', m['name'] + '.' + p['name']))), ('name', q(p['name'])), ('type', q(p['type'])), ('defaultValue', q(p['default'])), ('isOptional', tf(p['optional'])), ('isRest', tf(p['rest']))], 12) for p in m['params']]
        met.append(block('MethodModel', [('uuid', q(nid(E, 'M', m['name']))), ('name', q(m['name'])), ('parameters', ps), ('returnType', q(m['ret'])), ('body', [q(x) for x in m['body']]),
                                         ('visibility', q(m['vis'])), ('isStatic', tf(m['static'])), ('isOverride', tf(m['override'])), ('isAbstract', tf(m['abstract'])),
                                         ('isAsync', tf(m['isasync'])), ('isGetter', tf(m['getter'])), ('typeParameters', strs(m['typeparams']) if m['typeparams'] else '[]')], 8))
    rels = []
    if d['ext']:
        t = re.sub(r'<.*>$', '', d['ext'])
        rels.append(block('RelationshipModel', [('uuid', q(nid(E, 'R', 'extends ' + t))), ('name', q('extends ' + t)), ('kind', "'generalization'"), ('source', "''"), ('target', q(t)), ('multiplicity', "'1'"), ('redefines', "''")], 8))
    for x in d['impl']:
        t = re.sub(r'<.*>$', '', x)
        rels.append(block('RelationshipModel', [('uuid', q(nid(E, 'R', 'implements ' + t))), ('name', q('implements ' + t)), ('kind', "'realization'"), ('source', "''"), ('target', q(t)), ('multiplicity', "'1'"), ('redefines', "''")], 8))
    ta = '{}' if not d['typeargs'] else '{ ' + ', '.join(f'{k}: {strs(v)}' for k, v in d['typeargs'].items()) + ' }'
    body = lit('ClassModel', [('uuid', q(uuids.get(E) or mint())), ('name', q(E)), ('level', q(d['level'])), ('language', "''"), ('namespace', q(d['ns'])),
                              ('isAbstract', tf(d['abstract'])), ('isInterface', tf(d['top'] and d['name'] in INTERFACES)), ('isEntry', tf(d['entry'])), ('typeParameters', strs(d['typeparams']) if d['typeparams'] else '[]'),
                              ('typeArguments', ta), ('imports', imp), ('attributes', att), ('methods', met), ('relationships', rels)], 4)
    method = E[0].lower() + E[1:] + 'Class'
    doc = f"  /** `src/{E}.ts` */" if d['top'] else f"  /** `src/MOF/{d['level']}/{E}.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */"
    return method, '\n'.join([doc, f'  {method}(): ClassModel {{', f'    return {body[0]}'] + body[1:-1] + ['    });', '  }', ''])


# ---- mof-refresh: re-emit ONE catalogued MOF entry from its src file, REUSING every existing uuid by (kind, name) ----
TARGETS = [a for a in sys.argv[2:] if not a.startswith('--')]
KIND = {'ImportModel': 'I', 'AttributeModel': 'A', 'MethodModel': 'M', 'ParameterModel': 'P', 'RelationshipModel': 'R'}
for name in TARGETS:
    f = next((x for x in files() if x.endswith('/' + name)), name)  # a top-level src class: its bare name
    d = parse(f)
    E = d['name']
    method = E[0].lower() + E[1:] + 'Class'
    head_i = cat.index(f'  {method}(): ClassModel {{')
    start = cat.rindex('\n', 0, cat.rindex('\n', 0, head_i)) + 1  # the doc line above the head
    end = cat.index('\n  }\n', head_i) + len('\n  }\n')
    old = cat[start:end]
    current = ''
    for m in re.finditer(r"new (\w+)\(\)\.init\(\{\n\s*uuid: '([0-9a-f-]{36})',\n\s*name: ('(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\")", old):
        kind, uid, nm = m.group(1), m.group(2), json.loads(m.group(3)) if m.group(3).startswith('"') else m.group(3)[1:-1].replace("\\'", "'")
        if kind == 'MethodModel': current = nm
        if kind in KIND:
            key = current + '.' + nm if kind == 'ParameterModel' else nm
            nested[(E, KIND[kind], key)] = uid
    _, text = emit(d)
    # MODEL facts with no src spelling (instanceOf, spec/mof-self.md rule 2) are CARRIED OVER, never dropped by a refresh
    kept = re.findall(r"\n(?:        // instanceOf:[^\n]*\n)?        new RelationshipModel\(\)\.init\(\{\n(?:          [^\n]*\n)*?          kind: 'instanceOf',\n(?:          [^\n]*\n)*?        \}\),", old)
    if kept:
        rel = text.index('      relationships: [\n')
        close = text.index('\n      ],\n', rel)
        text = text[:close] + ''.join(kept) + text[close:]
    reused = sum(1 for k in nested if k[0] == E)
    cat = cat[:start] + text + cat[end:]
    print(f'refreshed {E}: reused {reused} uuids')
open(CAT, 'w').write(cat)
