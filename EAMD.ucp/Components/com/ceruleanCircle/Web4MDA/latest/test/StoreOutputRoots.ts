import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import type { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/**
 * oopPO F2 (ruling A): the store-output folders the store WRITES — one per component that owns at least one PART — DERIVED,
 * never listed: the components from `owners()` (each class's owner key), the parts from ClassModel's `partEnds()` members,
 * the folder from `storeOutputTail()` (M1Layout.storeOutputFolder, the ONE owner of the name). Paths are relative to the
 * PACKAGE folder (the owner key minus the package's QUALIFIED name, `packageQualifiedName()` — P2b: the root is no longer one
 * segment). An oracle compares the folders it SKIPPED to these, exactly.
 */
export class StoreOutputRoots {
  private paths: string[] = [];
  private tailPath = '';
  constructor() {}
  init(catalog: M1Catalog): this {
    const members = Object.keys(catalog.partEnds().get(ClassModel.name) ?? {});
    const owners = catalog.owners();
    this.tailPath = catalog.storeOutputTail();
    const holdsParts = (c: ClassModel): boolean => members.some((m) => (Reflect.get(c, m) as readonly unknown[] | undefined)?.length);
    const keys = new Set(catalog.classes().filter(holdsParts).map((c) => owners[c.name] ?? ''));
    const root = catalog.packageQualifiedName(); // P2b: the package's QUALIFIED name roots every key — asked (AC9), never 'drop the first segment'
    const relativeOf = (k: string): string[] => {
      if (k === root) return []; // the package itself: its store output sits directly in the package folder
      if (!k.startsWith(`${root}.`)) throw new Error(`StoreOutputRoots: owner key '${k}' is not under the package root '${root}' (D1)`);
      return k.slice(root.length + 1).split('.');
    };
    this.paths = [...keys]
      .filter((k) => k !== '')
      .map((k) => [...relativeOf(k), this.tailPath].join('/'))
      .sort();
    return this;
  }
  /** The derived store-output folders, relative to the package folder, sorted. */
  get relative(): string[] {
    return this.paths;
  }
  /** version / model folder / store-output folder — what an EXACT skip matches at the end of a path. */
  get tail(): string {
    return this.tailPath;
  }
}
