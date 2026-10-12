import { Interface } from '../layer2/Interface.js';

/**
 * View — the contract of a thing that shows a Displayable (Tron: "we need an interface Component, and View").
 * A Thinglish interface: an abstract class extending Interface. Its members arrive with the first view class;
 * until then it is a marker, like Serializable.
 */
export abstract class View extends Interface {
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
