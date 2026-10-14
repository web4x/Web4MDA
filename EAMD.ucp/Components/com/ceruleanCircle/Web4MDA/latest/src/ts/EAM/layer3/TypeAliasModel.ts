import { ItemModel } from './ItemModel.js';

/**
 * The model of one type alias a class OWNS in its file: `export type <name><typeParameters> = <definition>;` — a
 * compile-time name for a derived type (e.g. `Json<M>`, the plain-JSON form of a model). Erased at build: the
 * TypeScript family renders it before the class, the JavaScript family renders nothing (spec/model-json.md).
 */
export class TypeAliasModel extends ItemModel {
  typeParameters: string[] = [];
  definition: string = '';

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
