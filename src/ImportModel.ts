import { ItemModel } from './ItemModel.js';

/**
 * The model of one import of a class: which name, from which sibling module, and whether that name is an
 * interface — a language that files interfaces apart (Thinglish: `X.interface.js`) needs to know.
 * `name` is the imported symbol; `from` is the module specifier as TypeScript writes it (`./X.js`); `isTypeOnly`
 * marks `import type` — a TypeScript-only import that the JavaScript family drops (nothing survives the build).
 */
export class ImportModel extends ItemModel {
  from = '';
  isInterface = false;
  isTypeOnly = false;

  constructor() {
    super();
  }
}
