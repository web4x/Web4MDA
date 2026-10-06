"""Paired edits: one AUTHORED change written into a catalogued class's held TS and its Definition (the model) alike.
Never reads code to produce model: every line is authored here; the reproduce gate judges equality."""
import subprocess
W = '/root/oopExpert-wt'
def find(pat):
    out = subprocess.run(['git', 'ls-files', pat], capture_output=True, text=True, cwd=W).stdout.split()
    assert len(out) == 1, (pat, out); return f'{W}/{out[0]}'
def q(line):
    s = line.replace('\\', '\\\\')
    if "'" not in s: return f"'{s}'"   # single-quoted lines keep non-ASCII raw (measured in the Definitions)
    assert '"' not in s, line
    return '"' + ''.join(c if ord(c) < 128 else '\\u%04x' % ord(c) for c in s) + '"'   # double-quoted lines escape it
class Pair:
    def __init__(self, cls):
        self.ts = find(f'*/src/ts/EAM/*/{cls}.ts'); self.df = find(f'*/model/{cls}Definition.ts')
        self.t = open(self.ts).read(); self.d = open(self.df).read()
    def _rep(self, attr, a, b):
        s = getattr(self, attr); assert s.count(a) == 1, (attr, a[:90], s.count(a)); setattr(self, attr, s.replace(a, b))
    def line(self, old, new, depth=1):
        """replace one body line (method-relative indent, `depth` = nesting below the method body) by new lines"""
        new = new if isinstance(new, list) else [new]
        ti = '    ' + '  ' * (depth - 1); di = '            ' + '  ' * 0
        self._rep('t', f'\n{ti}{old}\n', '\n' + ''.join(f'{ti}{n}\n' for n in new))
        rel = '  ' * (depth - 1)
        self._rep('d', f'\n{di}{q(rel + old)},\n', '\n' + ''.join(f'{di}{q(rel + n)},\n' for n in new))
    def ts_rep(self, a, b): self._rep('t', a, b)
    def df_rep(self, a, b): self._rep('d', a, b)
    def save(self):
        open(self.ts, 'w').write(self.t); open(self.df, 'w').write(self.d); print('paired', self.ts.split('/')[-1])
