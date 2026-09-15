import { Interface } from './Interface.js';

/**
 * Container<T> — the templated container (Tron): a thing that holds `children` of ONE kind T, a collection 0..n.
 * A template exists neither in JavaScript nor at TypeScript runtime, so Thinglish makes it visible by convention:
 * the template declares `static get typeParameters()`, a class that binds it declares `static get typeArguments()`
 * (spec/thinglish.md, convention 5). A component is a Container<Unit>; a package a Container<UcpComponent>; a tree a Container<Tree>.
 */
export abstract class Container<T> extends Interface {
  constructor() {
    super();
  }

  static get typeParameters(): string[] {
    return ['T'];
  }

  abstract get children(): T[];
}
