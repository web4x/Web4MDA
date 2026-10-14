import { transformSync } from 'esbuild';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { FieldModel } from '../../../../../latest/src/ts/EAM/layer3/FieldModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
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

/**
 * RC3 — ONE field-classification rule by TYPE STRUCTURE, never by name (oopPO ruling b3c63bd2, refined 3c927525).
 * In a COMPONENT (not a Model): ONLY a field typed by the class's OWN model type parameter (`Partial<M>` or `M`,
 * `M extends <a Model>`) is a PART, multiplicity 1; primitive-valued → attribute; anything else → state (a foreign
 * `ClassModel[]`, `Map`/`Set`/`Record`). Model classes keep rule C. The ONE detection path for the gate AND its seeds.
 */
class FieldKind {
  private ancestry: StateLeak = new StateLeak();
  constructor() {}
  init(classes: Owner[]): this {
    this.ancestry = new StateLeak().init(classes);
    return this;
  }
  /** The class's own MODEL type parameters: `M extends X…` whose bound X is Model-descended (derived from the catalog). */
  ownModelParameters(c: ClassModel): string[] {
    return c.typeParameters.flatMap((p) => {
      const m = /^(\w+)\s+extends\s+(\w+)/.exec(p);
      return m !== null && this.ancestry.isModel(m[2] ?? '') ? [m[1] ?? ''] : [];
    });
  }
  kindOf(c: ClassModel, type: string): 'part' | 'attribute' | 'state' {
    if (this.ownModelParameters(c).includes(type.trim().replace(/^Partial<(.+)>$/, '$1'))) return 'part';
    return new M2AbstractAttribute().init(new AttributeModel().init({ name: 'x', type, visibility: 'public', initializer: '' })).isPrimitive ? 'attribute' : 'state';
  }
  /** Every component field, as MODELLED (attribute / state / part end) vs as the rule derives it — RED by name. */
  mismatches(classes: ClassModel[]): string[] {
    return classes
      .filter((c) => !this.ancestry.isModel(c.name))
      .flatMap((c) => [
        ...c.attributes.map((a) => ({ name: a.name, type: a.type, is: 'attribute' })),
        ...c.states.map((s) => ({ name: s.name, type: s.type, is: 'state' })),
        ...c.relationships.filter((r) => r.kind === 'part').map((r) => ({ name: r.name, type: r.type !== '' ? r.type : r.target, is: 'part' })),
      ].flatMap((f) => (f.is === 'attribute' && f.type === '' ? [] : this.kindOf(c, f.type) === f.is ? [] : [`${c.name}.${f.name}: is ${f.is}, rule says ${this.kindOf(c, f.type)}`])));
  }
  /** The components' own-model PARTS, derived (never a list). */
  parts(classes: ClassModel[]): string[] {
    return classes
      .filter((c) => !this.ancestry.isModel(c.name))
      .flatMap((c) => c.relationships.filter((r) => r.kind === 'part' && this.kindOf(c, r.type !== '' ? r.type : r.target) === 'part').map((r) => `${c.name}.${r.name}`));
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

describe('RC3 (oopPO b3c63bd2, refined 3c927525): ONE field-classification rule by TYPE STRUCTURE — a component\'s OWN model is a PART', () => {
  const ucp = (): ClassModel => {
    const c = new M1Catalog().init().classes().find((k) => k.name === 'UcpUnit');
    if (c === undefined) throw new Error('UcpUnit not catalogued');
    return c;
  };
  const without = (c: ClassModel, name: string): ClassModel => new ClassModel().init({ ...c.toJSON(), relationships: c.relationships.filter((r) => r.name !== name) });

  it('the real catalog: every component field is modelled as the rule derives it (RED by name); the own-model parts are DERIVED; foreign models stay state', () => {
    const classes = new M1Catalog().init().classes();
    const kind = new FieldKind().init(classes);
    expect(kind.mismatches(classes)).toEqual([]);
    expect(kind.parts(classes)).toContain('UcpUnit.model'); // derived from the type, not a list — and not vacuous
    const end = ucp().relationships.find((r) => r.name === 'model');
    expect([end?.kind, end?.multiplicity, end?.type, end?.visibility, end?.initializer, end?.uuid]).toEqual(['part', '1', 'Partial<M>', 'protected', '{}', '56e58cee-d0ec-4cfa-a5ec-592819e31cea']);
    expect(ucp().states.map((s) => s.name)).not.toContain('model');
    const foreign = classes.filter((c) => !new StateLeak().init(classes).isModel(c.name)).flatMap((c) => c.states.filter((s) => /\bClassModel\b/.test(s.type)).map((s) => `${c.name}.${s.name}`));
    expect(foreign.length).toBeGreaterThan(0); // a foreign ClassModel[] (snapshot/nodes) is STATE — present, not vacuous
  });

  it('is FAILABLE both ways: the own model held as STATE is RED by name; a foreign ClassModel[] held as a PART is RED by name', () => {
    const classes = new M1Catalog().init().classes();
    const c = ucp();
    const asState = new ClassModel().init({ ...without(c, 'model').toJSON(), states: [...c.states, new StateModel().init({ name: 'model', type: 'Partial<M>', visibility: 'protected', initializer: '{}', position: 0 })] });
    const pool = classes.map((k) => (k.name === 'UcpUnit' ? asState : k));
    expect(new FieldKind().init(pool).mismatches(pool)).toEqual(['UcpUnit.model: is state, rule says part']);
    const foreignPart = new ClassModel().init({ ...c.toJSON(), relationships: [...c.relationships, new RelationshipModel().init({ name: 'nodes', kind: 'part', source: 'UcpUnit', target: 'ClassModel', multiplicity: '0..n', redefines: '', type: 'ClassModel[]', visibility: 'private', initializer: '[]' })] });
    const pool2 = classes.map((k) => (k.name === 'UcpUnit' ? foreignPart : k));
    expect(new FieldKind().init(pool2).mismatches(pool2)).toEqual(['UcpUnit.nodes: is part, rule says state']);
  });

  it('by TYPE, never by NAME: a renamed own-model field is still a part; bound `extends object`, a Map, a foreign ClassModel[] are state', () => {
    const classes = new M1Catalog().init().classes();
    const c = ucp();
    const renamed = new ClassModel().init({ ...c.toJSON(), relationships: c.relationships.map((r) => (r.name === 'model' ? new RelationshipModel().init({ ...r.toJSON(), name: 'data' }) : r)) });
    const pool = classes.map((k) => (k.name === 'UcpUnit' ? renamed : k));
    expect(new FieldKind().init(pool).mismatches(pool)).toEqual([]);
    expect(new FieldKind().init(pool).parts(pool)).toContain('UcpUnit.data');
    const kind = new FieldKind().init(classes);
    const objectBound = new ClassModel().init({ ...c.toJSON(), typeParameters: ['M extends object = object'] });
    expect(kind.kindOf(objectBound, 'Partial<M>')).toBe('state');
    expect(kind.kindOf(c, 'Partial<M>')).toBe('part');
    expect(kind.kindOf(c, 'M')).toBe('part');
    expect(kind.kindOf(c, 'Map<string, M>')).toBe('state');
    expect(kind.kindOf(c, 'ClassModel[]')).toBe('state');
    expect(kind.kindOf(c, 'string')).toBe('attribute');
  });

  it('renders: the model line is BYTE-IDENTICAL to the source; a 1-end WITHOUT a declared type keeps `| null`; a declared type with a null initializer keeps it too', () => {
    const line = '  protected model: Partial<M> = {};';
    expect(new M2TypescriptClass().init().create(ucp()).toSource().split('\n')).toContain(line);
    expect(readFileSync('EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpUnit.ts', 'utf8').split('\n')).toContain(line);
    const end = (type: string, initializer: string): ClassModel =>
      new ClassModel().init({ ...ucp().toJSON(), name: 'Node', typeParameters: [], attributes: [], states: [], methods: [], relationships: [new RelationshipModel().init({ name: 'parent', kind: 'part', source: 'Node', target: 'Tree', multiplicity: '1', redefines: '', type, visibility: 'public', initializer, position: 0 })] });
    expect(new M2TypescriptClass().init().create(end('', '')).toSource()).toContain('  parent: Tree | null = null;');
    expect(new M2TypescriptClass().init().create(end('Partial<Tree>', '')).toSource()).toContain('  parent: Partial<Tree> | null = null;');
    expect(new M2TypescriptClass().init().create(end('Partial<Tree>', '{}')).toSource()).toContain('  parent: Partial<Tree> = {};');
  });
});
