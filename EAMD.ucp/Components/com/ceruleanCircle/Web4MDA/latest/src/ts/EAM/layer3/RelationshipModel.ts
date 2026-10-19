import { Defaults } from '../layer2/Defaults.js';
import { ItemModel } from './ItemModel.js';

/**
 * The model of one relationship between two elements at any MOF level: from `source` to `target` with a `kind`
 * and a `multiplicity`. Containment ENDS (`contains`, `containedBy`) are named members (`parent` 0..1, `children` 0..n);
 * the class HIERARCHY is relationships too (Tron: "model the class and interface hierarchy"): `generalization`
 * (extends, at most one) and `realization` (implements) — `target` names the class-unit, the `<T>` binding lives in `ClassModel.typeArguments`.
 * M3: `M3Class contains M3Attribute`; M1: `Tree parent: Tree 0..1`, `Container children: T 0..n`. `name` is the end's name;
 * `redefines` names an inherited end this one narrows (UML redefinition — none in use since containment became an added capability).
 * `dependency` is a BIDIRECTIONAL relationship: its opposite end (the `dependants`) is DERIVED by M3Relationship.opposite(name),
 * never stored (plan d729ecd I2). A `part` (oopPO ruling 2) is composition by value, stored as a sub-scenario (spec/model-json.md
 * rule C). `position` is the end's DECLARED place among its class's own fields (0-based; -1 = after the attributes, in
 * relationship order) — field order is model information (oopPO ruling A1): the renderer merges attributes + ends by it.
 */
export class RelationshipModel extends ItemModel {
  kind: 'contains' | 'containedBy' | 'part' | 'references' | 'generalization' | 'realization' | 'instanceOf' | 'dependency' | 'derived' | 'nesting' | '' = '';
  source: string = '';
  target: string = '';
  multiplicity: '0..1' | '0..n' | '1' | '1..n' | '' = '';
  redefines: string = '';
  type: string = '';
  visibility: 'public' | 'protected' | 'private' = 'public';
  initializer: string = '';
  isTypeOnly: boolean = false;
  position: number = Defaults.position;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }
}
