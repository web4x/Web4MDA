R = '/root/oopExpert-wt/'


def rep(p, a, b):
    s = open(R + p).read()
    assert s.count(a) == 1, (p, a[:70], s.count(a))
    open(R + p, 'w').write(s.replace(a, b))


rep('test/Unit.test.ts', """  /** A unit of class `ctor` born with `references` through its ONE entry path (its own model, re-initialised). */
  born(ctor: new () => UcpUnit & { init(json?: object): UcpUnit }, references: RelationshipModel[]): UcpUnit {
    const model = Reflect.get(new ctor().init(), 'model') as object;
    Object.assign(model, {
      references: references,
    });
    return new ctor().init(model);
  }""", """  /**
   * A unit of class `ctor` born with `references` through its ONE entry path: a FRESH model of its model class (a model
   * a unit already tracks cannot be reassigned — oopTester on 87a49ef), carrying the same data plus the references.
   */
  born(ctor: new () => UcpUnit & { init(json?: object): UcpUnit }, references: RelationshipModel[]): UcpUnit {
    const tracked = Reflect.get(new ctor().init(), 'model') as Model;
    const fresh = new (tracked.constructor as new () => Model)().init({ ...tracked.toJSON(), references: references } as never);
    return new ctor().init(fresh);
  }""")
rep('test/Unit.test.ts', """  it('GREEN: a unit born with two references tracks FROZEN SNAPSHOTS""", """  it('ONE entry path: once a unit tracks a model, an OUTSIDE holder of that model cannot reassign its references (throws); init() may re-track it', () => {
    const m = new NodeShell().init({ name: 'm' });
    const model = Reflect.get(m, 'model') as { references: RelationshipModel[] };
    expect(() => {
      model.references = [ref.from('S', 'T', 'contains')]; // the seed: the finding's exact shape
    }).toThrow(TypeError);
    expect(m.references).toEqual([]);
    expect(JSON.stringify(model)).toContain('"references":[]'); // still DATA: enumerable, in the JSON
    const again = new NodeShell().init(model as never); // the one path may re-track the same model
    expect(again.references).toEqual([]);
  });

  it('GREEN: a unit born with two references tracks FROZEN SNAPSHOTS""")
rep('test/UnitReferencesInc2.test.ts', """      Object.assign(model, { references: [a, b] });
      const unit = new (first.constructor as new () => UcpUnit & { init(m: object): UcpUnit })().init(model);""", """      expect(() => Object.assign(model, { references: [a, b] })).toThrow(TypeError); // … nor a reassignment by the holder (87a49ef finding) …
      const fresh = new (model.constructor as new () => { init(json: object): object; toJSON(): object })().init({ ...(model as unknown as { toJSON(): object }).toJSON(), references: [a, b] });
      const unit = new (first.constructor as new () => UcpUnit & { init(m: object): UcpUnit })().init(fresh); // … but init() with a model""")
print('ok')
