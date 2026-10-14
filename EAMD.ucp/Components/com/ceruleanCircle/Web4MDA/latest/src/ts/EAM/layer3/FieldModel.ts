import { ItemModel } from './ItemModel.js';

/**
 * The shared shape of a class's FIELD (oopPO STATE ruling 2): what an attribute and a state both have — type, visibility,
 * initializer, modifiers. Its two kinds are SIBLINGS, never parent and child: `AttributeModel` (unit data) and
 * `StateModel` (what the object holds while it runs). `isState` answers which — a literal per kind, so a state can never
 * stand where an attribute is required (tsc rejects it); a prototype getter, so it is never part of a unit.
 */
export abstract class FieldModel extends ItemModel {
  type: string = '';
  visibility: 'public' | 'protected' | 'private' = 'public';
  initializer: string = '';
  fallbacks: string[] = [];
  isOverride: boolean = false;
  isStatic: boolean = false;
  isReadonly: boolean = false;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  abstract get isState(): boolean;
}
