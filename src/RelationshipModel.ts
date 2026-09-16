import { ItemModel } from './ItemModel.js';

/**
 * The model of one relationship between two elements at any MOF level: a named END from `source` to `target`
 * with a `kind` and a `multiplicity` — `0..1` (a parent), `0..n` (a collection of children), `1`, `1..n`.
 * M3: `M3Class contains M3Attribute`; M1: `Tree parent: Tree 0..1`, `Container children: T 0..n`. `name` is the end's name;
 * `redefines` names an inherited end this one narrows (UML redefinition: `Package children: UcpComponent` redefines `children: Unit`).
 */
export class RelationshipModel extends ItemModel {
  kind: 'contains' | 'containedBy' | 'references' | 'extends' | 'implements' | '' = '';
  source = '';
  target = '';
  multiplicity: '0..1' | '0..n' | '1' | '1..n' | '' = '';
  redefines = '';

  constructor() {
    super();
  }
}
