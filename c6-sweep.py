import sys
R = sys.argv[1] + '/Components/com/ceruleanCircle/Web4MDA'; W = sys.argv[1]
def rep(p, a, b, n=1):
    p = p if p.startswith('/') else f'{R}/{p}'
    s = open(p).read(); c = s.count(a)
    assert c == n, f'{p}: {c} != {n} :: {a[:80]}'
    open(p, 'w').write(s.replace(a, b))
CAT = 'MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts'
rep(CAT, "so a generated copy in gen/ would only", "so a generated copy would only")
rep(CAT, "   * mirror them (spec 12 AC6, rule 6: gen/EAMD.ucp is retired for whatever the component fol", "   * mirror them (spec 12 AC6, rule 6: nothing mirrors whatever the component fol")
rep(CAT, "EVERY generated language lives in its component — gen/EAMD.ucp is retired (inc 6 C4)", "EVERY generated language lives in its component (inc 6 C3+C4)")
rep(CAT, "beside the TypeScript, never to gen/. inc 6 C2 moved", "beside the TypeScript. inc 6 C2 moved")
rep(CAT, "and the M0 sample — and C4 deleted gen/EAMD.ucp.", "and the M0 sample — and C4 retired the separate generated tree.")
rep('MOF/M1/M1Catalog/latest/test/M1Catalog.test.ts', "'no TypeScript in gen/: the components hold it (spec 12 AC6, rule 6)'", "'no TypeScript is generated: the components hold it (spec 12 AC6, rule 6)'")
rep('MOF/M1/M1Catalog/latest/test/M1Catalog.test.ts', "rendered in memory, never read back from gen/ (spec 12 AC6)", "rendered in memory, never read back from generated output (spec 12 AC6)")
rep('MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts', "the focused interface graph into gen/. No-op on import.", "the focused interface graph into the Package's latest/src/puml|svg. No-op on import.")
L = 'MOF/M1/M1Layout/latest/test/M1Layout.test.ts'
rep(L, "(Components/…/latest/src/<language>) — gen/ is retired (inc 6 C4)", "(Components/…/latest/src/<language>) (inc 6 C3+C4)")
rep(L, "(their own src/ts): never generated into gen/ (spec 12 AC6)", "(their own src/ts): never generated (spec 12 AC6)")
rep(L, "the held language is the components' own src, not a gen/ file", "the held language is the components' own src, never a generated file")
rep(L, "read where it lives, never from gen/)", "read where it lives, never from generated output)")
OD = 'MOF/M2/M2OoshClass/latest/model/M2OoshClassDefinition.ts'; OT = 'MOF/M2/M2OoshClass/latest/src/ts/EAM/layer2/M2OoshClass.ts'
for p in (OD, OT):
    rep(p, "deterministic so gen/oosh does not churn", "deterministic so the generated oosh does not churn")
    rep(p, "so gen/oosh is not generated on thi", "so the OOSH target is not generated on thi")
rep(OT, "→ parse odocker + oo → gen/oosh/. No-op on import.", "→ parse odocker + oo → the Package's latest/src/oosh/. No-op on import.")
WM = 'latest/src/ts/EAM/layer2/Web4MDA.ts'
rep(WM, "never by probing gen/ (spec 12 AC6)", "never by probing the output (spec 12 AC6)")
rep(WM, "every generated language lives in its component; gen/ is retired. */", "every generated language lives in its component. */")
T = 'latest/test'
rep(f'{T}/BootstrapSeed.test.ts', "(package.json byte-identity outside gen/, which the ROOT GATE — git ls-files gen — cannot see).", "(package.json byte-identity outside the generated files, which the ROOT GATE cannot see).")
rep(f'{T}/BootstrapSeed.test.ts', "cpSync(d, `${dir}/${d}`, { recursive: true }); // gen/ is retired (spec 12 inc 6 C4)", "cpSync(d, `${dir}/${d}`, { recursive: true }); // the whole tree: every generated language lives in Components/ (spec 12 inc 6 C4)")
rep(f'{T}/BootstrapSeed.test.ts', "AC5 at the ROOT (outside gen/):", "AC5 at the ROOT (outside the generated files):")
rep(f'{T}/ComponentModelInc2.test.ts', "scanned above, never mirrored into gen/):", "scanned above, never mirrored):")
rep(f'{T}/ModelStyle.test.ts', "(the TypeScript they hold — no longer mirrored into gen/, spec 12 AC6)", "(the TypeScript they hold — never mirrored, spec 12 AC6)")
rep(f'{T}/MofLayout.test.ts', "version's dotted name is exact; `gen/` is retired (spec 12 inc 6 C4).", "version's dotted name is exact; everything lives in the component tree (spec 12 inc 6 C4).")
rep(f'{T}/MofLayoutAC5.test.ts', " *  F  Components/ holds only the root namespace `com` (gen/ is retired, spec 12 inc 6 C4)", " *  F  Components/ holds only the root namespace `com` (spec 12 inc 6 C4)")
rep(f'{T}/MofPlainNode.test.ts', "imports EVERY committed MOF module under gen/,", "imports EVERY committed MOF module in its component,")
rep(f'{T}/MofPlainNode.test.ts', "the generated MOF js lives in its component, not gen/", "the generated MOF js lives in its component")
rep(f'{T}/MofPlainNode.test.ts', "every src/MOF class has committed JS under gen/,", "every src/MOF class has committed JS in its component,")
rep(f'{T}/Pipeline.test.ts', "(an in-process gate was blind twice: e822a9f dropped gen/oosh,", "(an in-process gate was blind twice: e822a9f dropped the OOSH output,")
rep(f'{T}/Pipeline.test.ts', "(spec 12 rule 6 a; gen/ is retired, inc 6 C4). */", "(spec 12 rule 6 a, inc 6 C4). */")
rep(f'{T}/Scratch.ts', "the real scripts run there, the real gen/ stays untouched.", "the real scripts run there, the real tree stays untouched.")
rep(f'{T}/Scratch.ts', "cpSync(d, `${this.dir}/${d}`, { recursive: true }); // gen/ is retired (spec 12 inc 6 C4)", "cpSync(d, `${this.dir}/${d}`, { recursive: true }); // every generated language lives in Components/ (spec 12 inc 6 C4)")
rep(f'{T}/Spec.test.ts', "every cited src/gen/spec path and test exists,", "every cited src/spec path and test exists,")
rep(f'{T}/Spec.test.ts', "checks out against src/, gen/, spec/ and test/", "checks out against src/, spec/ and test/")
rep(f'{T}/TreeFileUnitInc1.test.ts', "(catalog, src/ and gen/ walks)", "(catalog, src/ and generated-file walks)")
rep(f'{T}/TreeFileUnitRulings.test.ts', "(spec 12 rule 6 (a); gen/ is retired, inc 6 C4)", "(spec 12 rule 6 (a), inc 6 C4)")
rep(f'{T}/Web4MDA.test.ts', "in a SCRATCH copy and compares gen/ byte for byte.", "in a SCRATCH copy and compares the generated files byte for byte.")
G = f'{T}/gates/GenAtomicityProbe.ts'
s = open(f'{R}/{G}').read(); k = s.count('gen/ file'); open(f'{R}/{G}', 'w').write(s.replace('gen/ file', 'generated file')); assert k == 3, k
rep(f'{W}/README.md', "(spec 12 rule 6; `gen/` is retired)", "(spec 12 rule 6)")
print('sweep rewrites applied')
for f in ['ComponentModelInc1', 'ComponentModelInc3', 'TreeFileUnitInc1', 'TreeFileUnitRulings', 'UnitReferencesInc2']:
    rep(f'{T}/{f}.test.ts', "generated JS lives in its component (<Owner>/latest/src/js), not gen/", "generated JS lives in its component (<Owner>/latest/src/js)")
print('trailing comments rewritten')
