"""top-emit — (re-)emit TOP-LEVEL src classes as catalog entries with the mof-refresh parser/emitter.
usage: top-emit.py <repo> <Class...>   existing entry -> uuid-preserving refresh; new entry -> inserted after `after`."""
import re
import sys

ROOT, TARGETS = sys.argv[1], sys.argv[2:]
AFTER = 'defaultFolderClass'
tool = open('/root/oopExpert-patches/mof-refresh.py').read()
ns = {'__name__': 'top_emit'}
sys.argv = ['mof-refresh.py', ROOT]  # no targets: the tool's main loop is a no-op, it rewrites the catalog unchanged
exec(compile(tool, 'mof-refresh.py', 'exec'), ns)
cat = open(ns['CAT']).read()
KIND = ns['KIND']
nested = ns['nested']
uuids = ns['uuids']
for name in TARGETS:
    d = ns['parse']('../' + name)
    d['name'], d['level'], d['ns'] = name, 'M1', ''
    method = name[0].lower() + name[1:] + 'Class'
    head = f'  {method}(): ClassModel {{'
    if head in cat:
        head_i = cat.index(head)
        start = cat.rindex('\n', 0, cat.rindex('\n', 0, head_i)) + 1
        end = cat.index('\n  }\n', head_i) + len('\n  }\n')
        old = cat[start:end]
        uid = re.search(r"uuid: '([0-9a-f-]{36})'", old[old.index(head):]).group(1)
        uuids[name] = uid
        current = ''
        for m in re.finditer(r"new (\w+)\(\)\.init\(\{\n\s*uuid: '([0-9a-f-]{36})',\n\s*name: ('(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\")", old):
            kind, u, nm = m.group(1), m.group(2), m.group(3)[1:-1]
            if kind == 'MethodModel':
                current = nm
            if kind in KIND:
                nested[(name, KIND[kind], current + '.' + nm if kind == 'ParameterModel' else nm)] = u
        doc = old[: old.index(head)]
        _, text = ns['emit'](d)
        text = doc + text[text.index(head):]
        cat = cat[:start] + text + cat[end:]
        print(f'refreshed {name}')
    else:
        _, text = ns['emit'](d)
        text = f'  /** `src/{name}.ts` */\n' + text[text.index(head):]
        a_head = cat.index(f'  {AFTER}(): ClassModel {{')
        a_end = cat.index('\n  }\n', a_head) + len('\n  }\n')
        cat = cat[:a_end] + '\n' + text + cat[a_end:]
        line = f'      this.{AFTER}(),\n'
        assert cat.count(line) == 1, 'classes() line'
        cat = cat.replace(line, line + f'      this.{method}(),\n')
        AFTER = method
        print(f'inserted {name}')
open(ns['CAT'], 'w').write(cat)
