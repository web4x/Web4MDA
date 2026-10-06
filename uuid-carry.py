"""Carry member uuids from the OLD definition into a freshly derived entry: key = (model kind, owning method for params, name)."""
import re, sys
old, new = open(sys.argv[1]).read(), open(sys.argv[2]).read()
pat = re.compile(r"new (\w+)\(\)\.init\(\{\n(\s*)uuid: '([0-9a-f-]{36})',\n\s*name: (['\"])(.*?)\4")
def keyed(text):
    out, method = [], ''
    for m in pat.finditer(text):
        kind, name = m.group(1), m.group(5)
        if kind == 'MethodModel': method = name
        out.append(((kind, method if kind == 'ParameterModel' else '', name), m.start(3), m.end(3), m.group(3)))
    return out
known = {}
for k, _, _, u in keyed(old): known.setdefault(k, u)
res, last, kept, fresh = [], 0, 0, []
for k, a, b, u in keyed(new):
    res.append(new[last:a]); v = known.get(k)
    if v is None: fresh.append(k); v = u
    else: kept += 1
    res.append(v); last = b
res.append(new[last:])
open(sys.argv[2], 'w').write(''.join(res))
print(f'kept {kept}, fresh {len(fresh)}: {fresh}')
