import { Interface } from './Interface.js';

/**
 * Tree — the fundamental tree node (Tron: "container extends tree extends interface"): a node knows its
 * parent — at most one (`parent`, multiplicity 0..1). What a node CONTAINS is the Container's business:
 * `Container<T> extends Tree` adds typed `children`. A Thinglish interface.
 */
export abstract class Tree extends Interface {
  constructor() {
    super();
  }

  abstract get parent(): Tree | undefined;
}
