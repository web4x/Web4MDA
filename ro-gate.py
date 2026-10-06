p = '/root/oopExpert-wt/test/UcpComponent.test.ts'
s = open(p).read()


def rep(a, b):
    global s
    assert s.count(a) == 1, a[:70]
    s = s.replace(a, b)


rep("""    const missing = [folder, version].filter((held) => !container.children.includes(held));
    return missing.map((held) => `${ctor.name}: holds ${held.constructor.name} '${held.name}' but its children HIDE it`);
  }
}""", """    const missing = [folder, version].filter((held) => !container.children.includes(held));
    const out = missing.map((held) => `${ctor.name}: holds ${held.constructor.name} '${held.name}' but its children HIDE it`);
    // ONE attach path, measured on the REAL getter (oopTester on 7a7304c): a push through `children` must THROW and
    // leave the held set untouched — a live array would admit a unit PAST add()'s refusal
    const before = container.children.length;
    let threw = false;
    try {
      (container.children as UcpUnit[]).push(new NodeShell().init()); // the cast is the PROBE's: it asks the runtime, not tsc
    } catch {
      threw = true;
    }
    if (!threw) out.push(`${ctor.name}: children ACCEPTS a push — a second attach path past add()`);
    if (container.children.length !== before) out.push(`${ctor.name}: a push through children CHANGED what it holds (${before} -> ${container.children.length})`);
    return out;
  }
}""")
rep("""  it('is failable: a FILTERING children getter (the pre-2026-09-30 Package/NpmPackage shape) is REPORTED (seed -> RED)', () => {""",
    """  it('is failable: a LIVE children getter (the 7a7304c shape: `return this.heldUnits`) is REPORTED — the push lands past add() (seed -> RED)', () => {
    class Live extends UcpComponent {
      override get children(): readonly UcpUnit[] {
        return this.heldUnits; // the seed: hand out the held array itself
      }
      protected override defaultModel(): never {
        throw new Error('probe');
      }
    }
    expect(new HeldAreSeen().init().violations(Live)).toEqual(['Live: children ACCEPTS a push — a second attach path past add()', 'Live: a push through children CHANGED what it holds (2 -> 3)']);
  });

  it('is failable: a FILTERING children getter (the pre-2026-09-30 Package/NpmPackage shape) is REPORTED (seed -> RED)', () => {""")
rep("""      override get children(): UcpUnit[] {
        return super.children.filter((c) => !(c instanceof Version)); // the seed: hide the Version
      }""", """      override get children(): readonly UcpUnit[] {
        return Object.freeze(super.children.filter((c) => !(c instanceof Version))); // the seed: hide the Version (frozen: only the HIDING is seeded)
      }""")
rep("import { NpmDependency } from '../src/NpmDependency.js';\n", "import { NodeShell } from '../src/NodeShell.js';\nimport { NpmDependency } from '../src/NpmDependency.js';\n")
rep(""" * ONE attach path (ucp.md T6): the folder tree is written ONLY in UcpComponent.add — `heldUnits` mutated or a `parent`
 * assigned anywhere else is a second path that can bypass a narrowed add's refusal.""", """ * ONE attach path (ucp.md T6): the folder tree is written ONLY in UcpComponent.add — `heldUnits` mutated or a `parent`
 * assigned anywhere else is a second path that can bypass a narrowed add's refusal. This scan sees SPELLINGS in src
 * only; it was blind to the live array `children` handed to ANY caller (7a7304c) — the runtime probe (HeldAreSeen)
 * owns that hazard on every real class.""")
open(p, 'w').write(s)
print('ok')
