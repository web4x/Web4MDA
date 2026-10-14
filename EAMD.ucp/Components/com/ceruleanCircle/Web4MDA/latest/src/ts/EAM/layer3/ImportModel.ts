import { ItemModel } from './ItemModel.js';

/**
 * The model of one import of a class: which name, declared by which CLASS, and whether that name is an
 * interface — a language that files interfaces apart (Thinglish: `X.interface.js`) needs to know.
 * `name` is the imported symbol; `declaredBy` is the NAME of the class (or OOSH script) that declares it — a
 * reference, never a path (spec/eamd-ucp.md rule 8): each language derives the specifier from the layout, so the
 * same model imports correctly from a flat `src/` and from its component tree. `isTypeOnly` marks `import type` — a
 * TypeScript-only import that the JavaScript family drops (nothing survives the build).
 */
export class ImportModel extends ItemModel {
  declaredBy: string = '';
  isInterface: boolean = false;
  isTypeOnly: boolean = false;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }
}
