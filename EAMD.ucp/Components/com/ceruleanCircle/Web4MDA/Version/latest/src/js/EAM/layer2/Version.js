import { Namespace } from '../../../../../../Namespace/latest/src/js/EAM/layer2/Namespace.js';
import { UcpComponent } from '../../../../../../latest/src/js/EAM/layer2/UcpComponent.js';

export class Version extends Namespace {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Version';
  }

  static latest(component) {
    return Version.named('latest', component);
  }

  static named(tag, component) {
    return Version.child(component, tag, Version);
  }

  static start(argv = globalThis.process?.argv ?? [], entry = import.meta.url) {
    return super.start(argv, entry);
  }
}

Version.start();
