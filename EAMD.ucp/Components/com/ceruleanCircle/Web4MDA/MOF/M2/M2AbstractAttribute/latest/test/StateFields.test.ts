import { transformSync } from 'esbuild';
import { describe, expect, it } from 'vitest';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { FieldModel } from '../../../../../latest/src/ts/EAM/layer3/FieldModel.js';
import { StateModel } from '../../../../../latest/src/ts/EAM/layer3/StateModel.js';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2ES2020Class } from '../../../M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.js';
import { M2TypescriptClass } from '../../../M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { M2AbstractAttribute } from '../src/ts/EAM/layer2/M2AbstractAttribute.js';

type Owner = { name: string; superclass: string; attributes: AttributeModel[] };

/** The ONE detection path, used by the real gate AND its seeds: a non-primitive ATTRIBUTE of a BEHAVIOUR class (not a Model). */
class StateLeak {
  private byName: Map<string, Owner> = new Map();
  constructor() {}
  init(classes: Owner[]): this {
    this.byName = new Map(classes.map((c) => [c.name, c]));
    return this;
  }
  /** Is `name` a Model — derived from the catalog's own generalizations, never a list. */
  isModel(name: string): boolean {
    for (let n = name; n !== ''; ) {
      if (n === 'Model') return true;
      const c = this.byName.get(n);
      if (c === undefined) return false;
      n = c.superclass.replace(/<.*>$/, '');
    }
    return false;
  }
  leaks(classes: Owner[]): string[] {
    return classes
      .filter((c) => !this.isModel(c.name))
      .flatMap((c) => c.attributes.filter((a) => !new M2AbstractAttribute().init(a).isPrimitive).map((a) => `${c.name}.${a.name}`));
  }
}

const cache = (): StateModel =>
  new StateModel().init({ name: 'cache', type: 'WeakMap<object, string>', visibility: 'private', initializer: 'new WeakMap()', isStatic: true, isReadonly: true, position: 0 });

describe('STATE (oopPO ruling 1): machinery is its OWN model element (ClassModel.states), never an attribute', () => {
  it('the real catalog: NO behaviour class holds a non-primitive attribute (RED by name); every state is non-primitive machinery or declared; states is a derived PART end', () => {
    const classes = new M1Catalog().init().classes();
    const leak = new StateLeak().init(classes);
    expect(leak.leaks(classes)).toEqual([]);
    const states = classes.flatMap((c) => c.states.map((s) => `${c.name}.${s.name}`));
    expect(states.length).toBeGreaterThan(0); // the migration ran — not a vacuous green over an empty list
    expect(classes.filter((c) => c.states.length > 0).every((c) => !leak.isModel(c.name))).toBe(true); // state belongs to behaviour, never to a Model
    expect(ClassModel.partEnds.states).toBe('StateModel'); // generated from the kind-part relationship, like the other part lists
  });

  it('is FAILABLE: a cache seeded into a behaviour class ATTRIBUTES is RED by name; the same cache held as STATE is not', () => {
    const real = new M1Catalog().init().classes();
    const victim = real.find((c) => c.name === 'M1Layout');
    if (victim === undefined) throw new Error('fixture: no M1Layout');
    const seeded = new ClassModel().init({ ...victim.toJSON(), attributes: [...victim.attributes, new AttributeModel().init({ name: 'cache', type: 'WeakMap<object, string>', visibility: 'private', initializer: 'new WeakMap()' })] });
    const pool = [...real.filter((c) => c.name !== 'M1Layout'), seeded];
    expect(new StateLeak().init(pool).leaks(pool)).toEqual(['M1Layout.cache']); // the seed
    const held = new ClassModel().init({ ...victim.toJSON(), states: [...victim.states, cache()] });
    const pool2 = [...real.filter((c) => c.name !== 'M1Layout'), held];
    expect(new StateLeak().init(pool2).leaks(pool2)).toEqual([]);
  });

  it('a state renders VERBATIM at its declared position — TypeScript keeps its type, ES2020 drops it and still PARSES', () => {
    const c = new ClassModel().init({
      name: 'Holder',
      level: 'M1',
      language: '',
      namespace: '',
      attributes: [new AttributeModel().init({ name: 'label', type: 'string', visibility: 'public', initializer: "''" })],
      states: [cache()],
    });
    const ts = new M2TypescriptClass().init().create(c).toSource();
    const tsFields = ts.split('\n').filter((l) => /^ {2}(?:(?:private|public|protected|static|readonly) )*\w+: [^(]*=/.test(l)); // field declarations only
    expect(tsFields[0]).toBe('  private static readonly cache: WeakMap<object, string> = new WeakMap();'); // position 0: BEFORE the attribute
    expect(tsFields[1]).toBe("  label: string = '';");
    const es = new M2ES2020Class().init().create(c).toSource();
    expect(es).toMatch(/cache = new WeakMap\(\);[\s\S]*label = '';/);
    expect(() => transformSync(es, { loader: 'js', format: 'esm' })).not.toThrow();
  });
});

describe('STATE ruling 2 (oopPO): StateModel and AttributeModel are SIBLINGS under FieldModel — a state in attributes is UNREPRESENTABLE', () => {
  it('the compiler REJECTS a state where an attribute is required, and an attribute where a state is required (the @ts-expect-error lines ARE the gate: tsc fails on an unused directive the day either rejection disappears)', () => {
    const c = new ClassModel();
    // @ts-expect-error — a StateModel is not an AttributeModel (isState: true vs false): tsc rejects the push
    c.attributes.push(new StateModel());
    // @ts-expect-error — and the reverse: an AttributeModel is not a StateModel
    c.states.push(new AttributeModel());
    const field: FieldModel[] = [new AttributeModel(), new StateModel()]; // both ARE fields: the shared base accepts each
    expect(field.map((f) => f.isState)).toEqual([false, true]);
  });

  it('they are siblings at RUNTIME too (no parent/child): neither is an instance of the other, both are FieldModels; isState never enters the unit', () => {
    const a = new AttributeModel();
    const s = new StateModel();
    expect(s).not.toBeInstanceOf(AttributeModel);
    expect(a).not.toBeInstanceOf(StateModel);
    expect(a).toBeInstanceOf(FieldModel);
    expect(s).toBeInstanceOf(FieldModel);
    expect(Object.keys(a.toJSON())).not.toContain('isState');
    expect(Object.keys(s.toJSON())).not.toContain('isState');
  });
});
