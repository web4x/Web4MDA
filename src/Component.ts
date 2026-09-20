import { Model } from './Model.js';
import { Tree } from './Tree.js';

/**
 * Component — the contract of a thing that has a model (radical-oop §3) and is a TREE NODE (spec/ucp.md): it is born
 * empty, receives its model — as a plain JSON or a ready model — through `init()`, which returns the component itself, says whether that has happened,
 * and has a `parent` (the Tree it lives in, 0..1). It does NOT contain: containment is an added capability —
 * `Container<T>` — that only containers declare (a Package contains components, a Folder contains files; a File does not).
 * A Thinglish interface: an abstract class extending Tree. UcpComponent implements it.
 */
export abstract class Component extends Tree {
  constructor() {
    super();
  }

  abstract init(json?: Model | object): this;

  abstract get isInitialized(): boolean;
}
