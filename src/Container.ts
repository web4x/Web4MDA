import { Tree } from './Tree.js';

/**
 * Container<T> — a tree node that holds `children` of ONE kind T, a collection 0..n (Tron: "container extends
 * tree extends interface"): a Container IS-A Tree (it has a parent) that has typed children. A template exists
 * neither in JavaScript nor at TypeScript runtime, so Thinglish makes it visible by convention: the template
 * declares `static get typeParameters()`, a class that binds it declares `static get typeArguments()`
 * (spec/thinglish.md, convention 5). A component is a Container<Unit>; a package a Container<UcpComponent>.
 */
export abstract class Container<T> extends Tree {
  constructor() {
    super();
  }

  static get typeParameters(): string[] {
    return ['T'];
  }

  abstract get children(): T[];
}
