import { Interface } from './Interface.js';

/**
 * Tree — the fundamental tree (Tron): a node has at most one parent and any number of children, both Trees.
 * A Thinglish interface whose two members are RELATIONSHIPS, not fields: `parent` is an M2 abstract relationship
 * (multiplicity 0..1), `children` an M2 abstract collection (multiplicity 0..n) — see ClassModel.relationships.
 */
export abstract class Tree extends Interface {
  constructor() {
    super();
  }

  abstract get parent(): Tree | undefined;

  abstract get children(): Tree[];
}
