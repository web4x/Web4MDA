import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import type { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/**
 * oopPO F2 (ruling A): the store-output folders the store WRITES — one per component that owns at least one PART — DERIVED,
 * never listed: the components from `owners()` (each class's owner key), the parts from ClassModel's `partEnds()` members,
 * the folder from `storeOutputTail()` (M1Layout.storeOutputFolder, the ONE owner of the name). Paths are relative to the
 * PACKAGE folder (the owner key minus its package segment). An oracle compares the folders it SKIPPED to these, exactly.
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
    this.paths = [...keys]
      .filter((k) => k !== '')
      .map((k) => [...k.split('.').slice(catalog.packageQualifiedName().split('.').length), this.tailPath].join('/')) // rule 7a: drop ALL the package qualified name's segments, never one by assumption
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
