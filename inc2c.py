R = '/root/oopExpert-wt/'


def rep(p, a, b):
    s = open(R + p).read()
    assert s.count(a) == 1, (p, a[:70], s.count(a))
    open(R + p, 'w').write(s.replace(a, b))


rep('src/UcpUnit.ts', """    Object.assign(this.model, {
      references: this.tracked(this.model.references ?? []),
    });""", """    // TRACKING TIME (oopTester on 87a49ef): the model's references become a NON-WRITABLE own property, so an outside
    // holder of the model cannot reassign them (`m.references = …` throws); still enumerable (the JSON carries them) and
    // configurable only so init() — the ONE path — can re-track the same model. A deliberate defineProperty/Reflect
    // rewrite is a reflection bypass, OUTSIDE the threat model (oopPO ruling); copying the model is Tron's question.
    Object.defineProperty(this.model, 'references', {
      value: this.tracked(this.model.references ?? []),
      writable: false,
      enumerable: true,
      configurable: true,
    });""")
rep('src/MOF/M1/M1Catalog.ts', """            'Object.assign(this.model, {',
            '  references: this.tracked(this.model.references ?? []),',
            '});',
""", """            '// TRACKING TIME (oopTester on 87a49ef): the model\\'s references become a NON-WRITABLE own property, so an outside',
            '// holder of the model cannot reassign them (`m.references = …` throws); still enumerable (the JSON carries them) and',
            '// configurable only so init() — the ONE path — can re-track the same model. A deliberate defineProperty/Reflect',
            '// rewrite is a reflection bypass, OUTSIDE the threat model (oopPO ruling); copying the model is Tron\\'s question.',
            "Object.defineProperty(this.model, 'references', {",
            '  value: this.tracked(this.model.references ?? []),',
            '  writable: false,',
            '  enumerable: true,',
            '  configurable: true,',
            '});',
""")
p = 'test/UnitReferencesInc2.test.ts'
s = open(R + p).read()
i = s.index("  it.skip('FINDING T5.4 one-entry-path (measured on 87a49ef")
j = s.index("  });\n", i) + len("  });\n")
s = s[:i] + """  it('FINDING T5.4 one-entry-path (oopTester, measured on 87a49ef) — FIXED: once a unit tracks a model, an outside holder cannot reassign its references (non-writable at tracking time: the assignment THROWS); the unit exposes only kind references', () => {
    const wrong = new RelationshipModel().init({ name: 'references', kind: 'contains', source: 'S', target: 'T', multiplicity: '1', redefines: '' } as never);
    const m = new NodeShellModel();
    const unit = new NodeShell().init(m);
    expect(() => {
      m.references = [wrong];
    }).toThrow(TypeError);
    expect(unit.references.every((r) => r.kind === 'references')).toBe(true);
    expect(unit.references).toEqual([]);
  });
""" + s[j:]
open(R + p, 'w').write(s)
print('ok')
