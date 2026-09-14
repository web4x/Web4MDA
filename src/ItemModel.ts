import { TypedModel } from './TypedModel.js';

/**
 * ItemModel — the typed abstract model of every item a user can see (Tron, 2026-09-14):
 * enforces `uuid`, `name` (from TypedModel) and `displayName`, `icon`, `badge`, `description`.
 * Every concrete model of a visible thing extends ItemModel.
 */
export abstract class ItemModel extends TypedModel {
  displayName = '';
  icon = '';
  badge = '';
  description = '';

  constructor() {
    super();
  }
}
