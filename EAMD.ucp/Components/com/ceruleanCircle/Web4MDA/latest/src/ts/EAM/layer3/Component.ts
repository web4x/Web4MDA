import { Model } from './Model.js';
import { Tree } from './Tree.js';

/**
 * Component — the contract of a thing that has a model (radical-oop §3) and is a TREE NODE (spec/ucp.md): it is born
 * empty, receives its model — as a plain JSON or a ready model — through `init()`, which returns the component itself, says whether that has happened,
 * and is a tree node: a `parent` (the Tree it lives in, 0..1) and `children` (Tree, since 2026-09-30 a tree IS a container).
 * A Thinglish interface: an abstract class extending Tree. UcpComponent implements it.
 */
export abstract class Component extends Tree {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  abstract init(json?: Model | object): this;

  abstract get isInitialized(): boolean;
}
