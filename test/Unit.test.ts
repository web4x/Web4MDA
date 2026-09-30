import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../src/MOF/M1/M1Catalog.js';
import { Model } from '../src/Model.js';
import { NodeShell } from '../src/NodeShell.js';
import { RelationshipModel } from '../src/RelationshipModel.js';
import { TypedModel } from '../src/TypedModel.js';
import { UcpUnit } from '../src/UcpUnit.js';

/** One tracked reference (spec/ucp.md T5.4): FROM `source` TO the unit `target` — a RelationshipModel of kind `references`. */
class Reference {
  constructor() {}
  init(): this {
    return this;
  }
  from(source: string, target: string): RelationshipModel {
    return new RelationshipModel().init({
      name: 'references',
      kind: 'references',
      source: source,
      target: target,
      multiplicity: '1',
      redefines: '',
    });
  }
}

/**
 * T5.4 as a probe: a unit exposes EXACTLY the references its MODEL tracks (the same objects, in order) — read from the
 * model, never a copy it keeps, never a constant — and the exposure is READ-ONLY: a push through it throws and leaves
 * the tracked list untouched (the same one-path rule as children, ucp.md T6).
 */
class TrackedReferences {
  constructor() {}
  init(): this {
    return this;
  }
  violations(unit: UcpUnit): string[] {
    const name = unit.constructor.name;
    const tracked = (Reflect.get(unit, 'model') as { references?: RelationshipModel[] }).references;
    if (tracked === undefined) return [`${name}: its model tracks no references`];
    const out = [];
    const exposed = unit.references;
    if (exposed.length !== tracked.length || exposed.some((r, i) => r !== tracked[i])) out.push(`${name}: references is not what its model tracks`);
    const before = tracked.length;
    let threw = false;
    try {
      (unit.references as RelationshipModel[]).push(new Reference().init().from('probe', unit.uuid)); // the cast is the PROBE's
    } catch {
      threw = true;
    }
    if (!threw) out.push(`${name}: references ACCEPTS a push`);
    if (tracked.length !== before) out.push(`${name}: a push through references CHANGED what its model tracks (${before} -> ${tracked.length})`);
    return out;
  }
}

describe('spec/ucp.md T5.4 — a unit TRACKS its references in its MODEL; Unit exposes references (properties only: no store, no ln, no sync)', () => {
  const ref = new Reference().init();

  it('GREEN: a unit born with two references tracks them in its MODEL and exposes exactly those, read-only; the JSON carries them', () => {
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
    expect(unit.references).toEqual([a, b]);
    expect(unit.references[0]).toBe(a); // the SAME objects the model tracks, not copies
    expect(unit.references.every((r) => r.kind === 'references' && r.target === unit.uuid)).toBe(true);
    expect(Object.isFrozen(unit.references)).toBe(true);
    expect(new TrackedReferences().init().violations(unit)).toEqual([]);
    const json = JSON.parse(JSON.stringify(Reflect.get(unit, 'model'))) as { references: Array<{ kind: string; source: string }> };
    expect(json.references.map((r) => [r.kind, r.source])).toEqual([
      ['references', 'Folder:alpha'],
      ['references', 'Folder:beta'],
    ]);
    expect(new NodeShell().references).toEqual([]); // before init(): the empty model tracks nothing
  });

  it('every concrete catalogued UNIT class (derived, loaded at runtime, the placed M1Catalog included) exposes what its model tracks', async () => {
    const catalog = new M1Catalog().init();
    const probe = new TrackedReferences().init();
    const checked: string[] = [];
    const violations: string[] = [];
    for (const c of [...catalog.classes(), catalog.placedModel()].filter((m) => !m.isAbstract && !m.isInterface)) {
      const ctor = ((await import(pathToFileURL(`src/${c.sourceUnit}.ts`).href)) as Record<string, unknown>)[c.name];
      if (typeof ctor !== 'function' || !(ctor.prototype instanceof UcpUnit)) continue;
      const unit = (new (ctor as new () => UcpUnit)() as UcpUnit & { init(): UcpUnit }).init();
      const tracked = (Reflect.get(unit, 'model') as { references?: RelationshipModel[] }).references;
      tracked?.push(ref.from('probe:tracked', unit.uuid)); // tracking is the MODEL's: write there, read through the unit
      violations.push(...probe.violations(unit));
      checked.push(c.name);
    }
    expect(checked.length).toBeGreaterThan(20); // derived; guards only a vacuous pass
    expect(checked).toContain('M1Catalog');
    expect(violations).toEqual([]);
  });

  it('every concrete catalogued MODEL class tracks references: [] by default, as a data attribute in its JSON (derived)', async () => {
    const catalog = new M1Catalog().init();
    const checked: string[] = [];
    for (const c of catalog.classes().filter((m) => !m.isAbstract && !m.isInterface)) {
      const ctor = ((await import(pathToFileURL(`src/${c.sourceUnit}.ts`).href)) as Record<string, unknown>)[c.name];
      if (typeof ctor !== 'function' || !(ctor.prototype instanceof TypedModel)) continue;
      const model = new (ctor as new () => TypedModel)();
      expect(model.references, c.name).toEqual([]);
      expect(Object.keys(model.toJSON()), c.name).toContain('references');
      checked.push(c.name);
    }
    expect(checked.length).toBeGreaterThan(0); // derived; guards only a vacuous pass (16 at 92dd722 — never pinned)
    expect(checked).toContain('RelationshipModel'); // the tracked item is itself a model, hence a unit that can be referenced
  });

  it('is failable: a STALE references (not read from the model) and a LIVE one (the model list itself) are REPORTED; a Model without references does not compile (seed -> RED)', () => {
    const probe = new TrackedReferences().init();
    class Stale extends NodeShell {
      override get references(): readonly RelationshipModel[] {
        return Object.freeze([]); // the seed: exposes nothing, whatever the model tracks
      }
    }
    class Live extends NodeShell {
      override get references(): readonly RelationshipModel[] {
        return (Reflect.get(this, 'model') as { references: RelationshipModel[] }).references; // the seed: hand out the tracked list itself
      }
    }
    const stale = new Stale().init({
      name: 's',
    });
    (Reflect.get(stale, 'model') as { references: RelationshipModel[] }).references.push(ref.from('x', stale.uuid));
    expect(probe.violations(stale)).toEqual(['Stale: references is not what its model tracks']);
    const live = new Live().init({
      name: 'l',
    });
    expect(probe.violations(live)).toEqual(['Live: references ACCEPTS a push', 'Live: a push through references CHANGED what its model tracks (0 -> 1)']);
    // @ts-expect-error — TS2515: a Model is a Unit and must expose references (the directive is failable: TS2578 if it ever compiles)
    class NoReferences extends Model {
      get uuid(): string {
        return '';
      }
    }
    expect(NoReferences.name).toBe('NoReferences');
  });

  it('the GENERATED JavaScript executes it: layout js NodeShell + RelationshipModel track, expose read-only, and serialise references', async () => {
    const layout = new M1Catalog().init().layout('gen');
    const load = async (name: string): Promise<Record<string, unknown>> => (await import(pathToFileURL(`${layout.classFolder(name, 'js').path}/${name}.js`).href)) as Record<string, unknown>;
    const Shell = (await load('NodeShell'))['NodeShell'] as new () => { init(json: object): { uuid: string; references: readonly object[] } };
    const Relationship = (await load('RelationshipModel'))['RelationshipModel'] as new () => { init(json: object): object };
    const target = '11111111-1111-4111-8111-111111111111';
    const r = new Relationship().init({ name: 'references', kind: 'references', source: 'Folder:js', target: target, multiplicity: '1', redefines: '' });
    const unit = new Shell().init({ name: 'js', uuid: target, references: [r] });
    expect(unit.uuid).toBe(target);
    expect(unit.references).toEqual([r]);
    expect(unit.references[0]).toBe(r);
    expect(() => (unit.references as object[]).push(r)).toThrow(TypeError);
    expect(unit.references).toHaveLength(1);
    expect(JSON.stringify(Reflect.get(unit, 'model'))).toContain('"references":[{');
  });
});
