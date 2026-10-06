import hashlib, re, sys
T = sys.argv[1] + '/Components/com/ceruleanCircle/Web4MDA/latest/test'
p = f'{T}/TestFolder.ts'; s = open(p).read()
for add in sys.argv[2:]:
    if f"'{add}':" not in s:
        keys = re.findall(r"^      '([^']+)': '[0-9a-f]{64}',$", s, re.M)
        after = max([k for k in keys if k < add], default=None)
        anchor = re.search(rf"^      '{re.escape(after)}': '[0-9a-f]{{64}}',\n", s, re.M)
        s = s[:anchor.end()] + f"      '{add}': '{'0' * 64}',\n" + s[anchor.end():]
changed = []
def digest(name, text):
    t = re.sub(r"'[0-9a-f]{64}'", "''", text) if name == 'TestFolder.ts' else text
    return hashlib.sha256(t.encode()).hexdigest()
for name in re.findall(r"^      '([^']+)': '[0-9a-f]{64}',$", s, re.M):
    h = digest(name, s if name == 'TestFolder.ts' else open(f'{T}/{name}', 'rb').read().decode())
    old = re.search(rf"^      '{re.escape(name)}': '([0-9a-f]{{64}})',$", s, re.M).group(1)
    if old != h:
        s = s.replace(f"'{name}': '{old}'", f"'{name}': '{h}'"); changed.append(name)
open(p, 'w').write(s); print('repinned:', changed)
