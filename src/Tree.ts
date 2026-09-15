import { Container } from './Container.js';

/**
 * Tree — the fundamental tree (Tron): a node has at most one parent and any number of children, both Trees.
 * A Thinglish interface: a Container of Trees with a `parent` relationship (multiplicity 0..1); `children` (0..n) is the Container's.
 */
export abstract class Tree extends Container<Tree> {
  constructor() {
    super();
  }

  static get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { Container: [Tree] };
  }

  abstract get parent(): Tree | undefined;
}
