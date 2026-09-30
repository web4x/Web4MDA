import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { Model } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Model.js';
import { NodeShell } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/NodeShell.js';
import { RelationshipModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/RelationshipModel.js';
import { TypedModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/TypedModel.js';
import { UcpUnit } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpUnit.js';
import { Source } from './Source.js';

/** One tracked reference (spec/ucp.md T5.4): FROM `source` TO the unit `target` — a RelationshipModel, kind `references` unless seeded. */
class Reference {
  constructor() {}
  init(): this {
    return this;
  }
  from(source: string, target: string, kind: RelationshipModel['kind'] = 'references'): RelationshipModel {
    return new RelationshipModel().init({
      name: 'references',
      kind: kind,
      source: source,
      target: target,
      multiplicity: '1',
      redefines: '',
    });
  }
}

/**
 * T5.4 as a probe: a unit exposes exactly the references its MODEL tracks (by value), and the exposure is read-only at
 * EVERY depth — a push into the list throws, an assignment to an entry's field throws, and the model is unchanged
 * afterwards. The only way tracking data changes is the unit's init() (the one entry path).
 */
class TrackedReferences {
  constructor() {}
  init(): this {
    return this;
  }
  violations(unit: UcpUnit): string[] {
    const name = unit.constructor.name;
    const tracked = (Reflect.get(unit, 'model') as { references?: readonly RelationshipModel[] }).references;
    if (tracked === undefined) return [`${name}: its model tracks no references`];
    const out = [];
    const before = JSON.stringify(tracked);
    if (JSON.stringify(unit.references) !== before) out.push(`${name}: references is not what its model tracks`);
    let pushed = true;
    try {
      (unit.references as RelationshipModel[]).push(new Reference().init().from('probe', unit.uuid)); // the casts are the PROBE's: they ask the runtime
    } catch {
      pushed = false;
    }
    if (pushed) out.push(`${name}: references ACCEPTS a push`);
    const entry = unit.references[0];
    if (entry !== undefined) {
      let edited = true;
      try {
        (entry as { target: string }).target = 'EDITED';
      } catch {
        edited = false;
      }
      if (edited) out.push(`${name}: an entry is WRITABLE through the view`);
    }
    if (JSON.stringify(tracked) !== before) out.push(`${name}: the model's tracked references CHANGED through the view`);
    return out;
  }
}

/** Every concrete catalogued unit class (the placed M1Catalog included), loaded at runtime — derived, never listed. */
class UnitClasses {
  constructor() {}
  init(): this {
    return this;
  }
  async all(): Promise<Array<new () => UcpUnit & { init(json?: object): UcpUnit }>> {
    const catalog = new M1Catalog().init();
    const out = [];
    for (const c of [...catalog.classes(), catalog.placedModel()].filter((m) => !m.isAbstract && !m.isInterface)) {
      const ctor = ((await import(pathToFileURL(new Source().init().of(c.name)).href)) as Record<string, unknown>)[c.name];
      if (typeof ctor === 'function' && ctor.prototype instanceof UcpUnit) out.push(ctor as new () => UcpUnit & { init(json?: object): UcpUnit });
    }
    return out;
  }
  /**
   * A unit of class `ctor` born with `references` through its ONE entry path: a FRESH model of its model class (a model
   * a unit already tracks cannot be reassigned — oopTester on 87a49ef), carrying the same data plus the references.
   */
  born(ctor: new () => UcpUnit & { init(json?: object): UcpUnit }, references: RelationshipModel[]): UcpUnit {
    const tracked = Reflect.get(new ctor().init(), 'model') as Model;
    const fresh = new (tracked.constructor as new () => Model)().init({ ...tracked.toJSON(), references: references } as never);
    return new ctor().init(fresh);
  }
}

describe('spec/ucp.md T5.4 — a unit TRACKS its references in its MODEL; Unit exposes references (properties only: no store, no ln, no sync)', () => {
  const ref = new Reference().init();

  it('ONE entry path: once a unit tracks a model, an OUTSIDE holder of that model cannot reassign its references (throws); init() may re-track it', () => {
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

  it('GREEN: a unit born with two references tracks FROZEN SNAPSHOTS of them — equal by value, not the caller\'s objects; read-only at every depth; JSON carries them', () => {
    const shell = new NodeShell().init({
      name: 'shell',
    });
    const a = ref.from('Folder:alpha', shell.uuid);
    const b = ref.from('Folder:beta', shell.uuid);
    const unit = new NodeShell().init({
      name: 'shell',
      uuid: shell.uuid,
      references: [a, b],
    });
    expect(unit.references.map((r) => [r.kind, r.source, r.target, r.uuid])).toEqual([
      ['references', 'Folder:alpha', shell.uuid, a.uuid],
      ['references', 'Folder:beta', shell.uuid, b.uuid],
    ]);
    expect(unit.references[0]).not.toBe(a); // a SNAPSHOT: the caller keeps no handle into the tracking data …
    a.target = 'CHANGED-BY-CALLER';
    expect(unit.references[0]?.target).toBe(shell.uuid); // … so editing the caller's object changes nothing tracked
    expect(Object.isFrozen(unit.references)).toBe(true);
    expect(unit.references.every((r) => Object.isFrozen(r))).toBe(true);
    expect(new TrackedReferences().init().violations(unit)).toEqual([]);
    const json = JSON.parse(JSON.stringify(Reflect.get(unit, 'model'))) as { references: Array<{ kind: string; source: string }> };
    expect(json.references.map((r) => [r.kind, r.source])).toEqual([
      ['references', 'Folder:alpha'],
      ['references', 'Folder:beta'],
    ]);
    expect(new NodeShell().references).toEqual([]); // before init(): the empty model tracks nothing
  });

  it('KIND: a unit\'s references are kind `references` ONLY — any other kind is REFUSED at the one entry path (throws, nothing tracked)', () => {
    for (const kind of ['contains', 'containedBy', 'generalization', 'realization', 'instanceOf', ''] as const) {
      expect(() => new NodeShell().init({ name: 's', references: [ref.from('S', 'T', kind)] }), kind).toThrow(/kind 'references' only — refused: '/);
    }
    expect(() => new NodeShell().init({ name: 's', references: [ref.from('S', 'T'), ref.from('S', 'T', 'contains')] })).toThrow(/refused: 'contains'$/); // one wrong entry refuses the whole set
    expect(new NodeShell().init({ name: 's', references: [ref.from('S', 'T')] }).references).toHaveLength(1); // GREEN direction
  });

  it('every concrete catalogued UNIT class (derived, runtime, the placed M1Catalog included): tracks what it is born with, read-only at every depth, and REFUSES a wrong kind', async () => {
    const classes = new UnitClasses().init();
    const probe = new TrackedReferences().init();
    const checked: string[] = [];
    const violations: string[] = [];
    for (const ctor of await classes.all()) {
      const unit = classes.born(ctor, [ref.from('probe:tracked', 'u')]);
      if (unit.references.length !== 1) violations.push(`${ctor.name}: born with 1 reference, exposes ${unit.references.length}`);
      violations.push(...probe.violations(unit));
      let refused = false;
      try {
        classes.born(ctor, [ref.from('probe:wrong', 'u', 'contains')]);
      } catch {
        refused = true;
      }
      if (!refused) violations.push(`${ctor.name}: ACCEPTS a 'contains' entry into its references`);
      checked.push(ctor.name);
    }
    expect(checked.length).toBeGreaterThan(20); // derived; guards only a vacuous pass
    expect(checked).toContain('M1Catalog');
    expect(violations).toEqual([]);
  });

  it('every concrete catalogued MODEL class tracks references: [] by default, as a data attribute in its JSON (derived)', async () => {
    const catalog = new M1Catalog().init();
    const checked: string[] = [];
    for (const c of catalog.classes().filter((m) => !m.isAbstract && !m.isInterface)) {
      const ctor = ((await import(pathToFileURL(new Source().init().of(c.name)).href)) as Record<string, unknown>)[c.name];
      if (typeof ctor !== 'function' || !(ctor.prototype instanceof TypedModel)) continue;
      const model = new (ctor as new () => TypedModel)();
      expect(model.references, c.name).toEqual([]);
      expect(Object.keys(model.toJSON()), c.name).toContain('references');
      checked.push(c.name);
    }
    expect(checked.length).toBeGreaterThan(0); // derived; guards only a vacuous pass (16 at 92dd722 — never pinned)
    expect(checked).toContain('RelationshipModel'); // the tracked item is itself a model, hence a unit that can be referenced
  });

  it('is failable: a STALE view (not the model\'s) and a THAWED view (writable entries) are REPORTED; a Model without references does not compile (seed -> RED)', () => {
    const probe = new TrackedReferences().init();
    class Stale extends NodeShell {
      override get references(): readonly Readonly<RelationshipModel>[] {
        return Object.freeze([]); // the seed: exposes nothing, whatever the model tracks
      }
    }
    class Thawed extends NodeShell {
      override get references(): readonly Readonly<RelationshipModel>[] {
        return Object.freeze(super.references.map((r) => new RelationshipModel().init({ ...r }))); // the seed: unfrozen entries
      }
    }
    const stale = new Stale().init({
      name: 's',
      references: [ref.from('x', 'u')],
    });
    expect(probe.violations(stale)).toEqual(['Stale: references is not what its model tracks']);
    const thawed = new Thawed().init({
      name: 't',
      references: [ref.from('x', 'u')],
    });
    expect(probe.violations(thawed)).toEqual(['Thawed: an entry is WRITABLE through the view']);
    // @ts-expect-error — TS2515: a Model is a Unit and must expose references (the directive is failable: TS2578 if it ever compiles)
    class NoReferences extends Model {
      get uuid(): string {
        return '';
      }
    }
    expect(NoReferences.name).toBe('NoReferences');
  });

  it('the GENERATED JavaScript executes it: layout js NodeShell + RelationshipModel refuse a wrong kind, track frozen snapshots, serialise', async () => {
    const layout = new M1Catalog().init().layout('gen');
    const load = async (name: string): Promise<Record<string, unknown>> => (await import(pathToFileURL(`${layout.classFolder(name, 'js').path}/${name}.js`).href)) as Record<string, unknown>;
    const Shell = (await load('NodeShell'))['NodeShell'] as new () => { init(json: object): { uuid: string; references: ReadonlyArray<{ target: string }> } };
    const Relationship = (await load('RelationshipModel'))['RelationshipModel'] as new () => { init(json: object): { target: string } };
    const target = '11111111-1111-4111-8111-111111111111';
    const at = (kind: string): { target: string } => new Relationship().init({ name: 'references', kind: kind, source: 'Folder:js', target: target, multiplicity: '1', redefines: '' });
    const r = at('references');
    const unit = new Shell().init({ name: 'js', uuid: target, references: [r] });
    expect(unit.uuid).toBe(target);
    expect(unit.references.map((x) => x.target)).toEqual([target]);
    expect(unit.references[0]).not.toBe(r);
    expect(() => (unit.references as object[]).push(r)).toThrow(TypeError);
    expect(() => {
      (unit.references[0] as { target: string }).target = 'EDITED';
    }).toThrow(TypeError);
    expect(unit.references[0]?.target).toBe(target);
    expect(JSON.stringify(Reflect.get(unit, 'model'))).toContain('"references":[{');
    expect(() => new Shell().init({ name: 'js', references: [at('contains')] })).toThrow(/kind 'references' only/);
  });
});
