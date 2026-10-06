import sys
R = sys.argv[1] + '/Components/com/ceruleanCircle/Web4MDA'
def rep(p, a, b, n=1):
    s = open(p).read(); c = s.count(a)
    assert c == n, f'{p}: {c} != {n} :: {a[:80]}'
    open(p, 'w').write(s.replace(a, b))
A = f'{R}/latest/test/MofLayoutAC5.test.ts'
rep(A, """    const want = expected.components.map((c) => c.folder).sort();
    const names = new Set(expected.all.map((m) => m.name));
    const found = this.dirs(pkg).filter((d) => names.has(d.split('/').pop() ?? '')).sort();""",
"""    const want = expected.components.map((c) => c.folder).sort();
    // FOUND is DERIVED from the tree, never filtered to the model's names (a known-name filter is blind to an unknown extra):
    // every folder at MOF/<Mx>/<X> claims to be a component, and so does every component-SHAPED folder (it has a `latest`
    // child) at any other depth under MOF/ or anywhere below a Version (`…/latest/…`)
    const found = this.dirs(pkg)
      .filter((d) => {
        const s = d.split('/');
        const shaped = existsSync(`${pkg}/${d}/latest`);
        if (s[0] === 'MOF') return s.length === 3 || (!s.includes('latest') && shaped);
        return s.includes('latest') && s[s.length - 1] !== 'latest' && shaped;
      })
      .sort();""")
rep(A, """      'abstract given a component folder': [""", """      'UNKNOWN-named extra component (no model has this name)': [(p) => mkdirSync(`${p}/MOF/M2/Zzz/latest/src`, { recursive: true }), /^C: extra MOF\\/M2\\/Zzz$/],
      'UNKNOWN-named stray folder at a component position (not component-shaped)': [(p) => mkdirSync(`${p}/MOF/M1/notes`, { recursive: true }), /^C: extra MOF\\/M1\\/notes$/],
      'abstract given a component folder': [""")
P = f'{R}/latest/test/Pipeline.test.ts'
rep(P, "/** The committed GENERATED surface, read from git: all of gen/ + the home-language files in Components/. */",
       "/** The committed GENERATED surface, read from git: the generated files in Components/ (a path under the retired gen/ stays listed, so one reappearing is SEEN). */")
rep(P, "(l) => l.startsWith('gen/') || GENERATOR.isGenerated(l)).sort(); // gen/ + the HOME languages written into Components/ (spec 12 rule 6 a)",
       "(l) => l.startsWith('gen/') || GENERATOR.isGenerated(l)).sort(); // every language written into Components/ (spec 12 rule 6 a); a gen/ path is kept so a regression to it is SEEN as uncommitted output")
rep(P, " * AC2b (a), checked on EVERY run and DETERMINISTICALLY (oopPO ruling): the inode of each gen/ file in a scratch tree,",
       " * AC2b (a), checked on EVERY run and DETERMINISTICALLY (oopPO ruling): the inode of each generated file in a scratch tree,")
rep(P, "describe('ROOT GATE — committed gen/ == what the REAL pipeline produces (bare `npm start`, child process; spec/mof.md §6 as amended by bootstrap.md)', () => {",
       "describe('ROOT GATE — the committed generated files (every language, in its component) == what the REAL pipeline produces (bare `npm start`, child process; spec/mof.md §6 as amended by bootstrap.md)', () => {")
rep(P, "  it('the real pipeline runs green, PRINTS every committed gen/ file (every artifact is produced), and reproduces the committed gen/ byte for byte — in a SCRATCH copy, never the repo root (AC2b b)', async () => {",
       "  it('the real pipeline runs green, PRINTS every committed generated file (every artifact is produced), and reproduces them byte for byte — in a SCRATCH copy, never the repo root (AC2b b)', async () => {")
rep(P, "'the working gen/ must BE the committed gen/ for the comparison below to mean \"committed\"'",
       "'the working generated files must BE the committed ones for the comparison below to mean \"committed\"'")
rep(P, "'AC2b (a): gen/ files rewritten IN PLACE (same inode) — a writer bypasses writeAtomic'",
       "'AC2b (a): generated files rewritten IN PLACE (same inode) — a writer bypasses writeAtomic'")
rep(P, "'committed under gen/ but produced by no script (orphan or lost step)'",
       "'committed as generated but produced by no script (orphan or lost step)'")
rep(P, "  it('is failable: a stale committed gen file — the real pipeline rewrites it, so gen/ is not what was committed → RED', () => {",
       "  it('is failable: a stale committed generated file — the real pipeline rewrites it, so the tree is not what was committed → RED', () => {")
rep(f'{R}/MOF/M2/M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.ts',
    "  /** The directory the language generates into (`gen/<directory>/`); the extension unless a dialect says otherwise. */",
    "  /** The directory the language generates into (`<Owner>/latest/src/<directory>/`, in its component); the extension unless a dialect says otherwise. */")
rep(f'{R}/latest/src/ts/EAM/layer2/NodeShell.ts',
    "   * there, and `gen/` belongs to the package. Answers the root AND the marker it was found by, so a gate can assert",
    "   * there, and the component tree (`Components/`) belongs to the package. Answers the root AND the marker it was found by, so a gate can assert")
rep(f'{R}/latest/src/ts/EAM/layer3/ImportModel.ts',
    " * same model imports correctly from a flat `src/` and from `gen/EAMD.ucp`. `isTypeOnly` marks `import type` — a",
    " * same model imports correctly from a flat `src/` and from its component tree. `isTypeOnly` marks `import type` — a")
print('honesty chunk applied')
