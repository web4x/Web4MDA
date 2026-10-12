import { Interface } from '../layer2/Interface.js';

/**
 * Tree — the TreeNode (Tron, 2026-09-30: "Tree is a TreeNode … parent: Tree and children: Tree[] as default types"):
 * a node knows its parent — at most one (`parent`, 0..1) — and its `children` of kind C (0..n, C = Tree by default).
 * A tree IS a container: the former `Container<T>` retired into Tree's child type parameter C. A LEAF (a File) is a
 * tree whose children are always empty. A Thinglish interface (spec/thinglish.md convention 5: `typeParameters`).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the ONE self-referential bound: `C extends Tree = Tree` is a circular default (TS2716)
export abstract class Tree<C extends Tree<any> = Tree<any>> extends Interface {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get typeParameters(): string[] {
    return ['C'];
  }

  abstract get parent(): Tree | undefined;

  abstract get children(): readonly C[];
}
