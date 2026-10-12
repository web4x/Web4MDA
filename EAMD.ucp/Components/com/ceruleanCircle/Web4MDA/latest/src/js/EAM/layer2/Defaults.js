export class Defaults {
  constructor() {}

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get defaulted() {
    return ['uuid', 'displayName', 'icon', 'badge', 'description', 'version'];
  }

  static displayNameOf(name) {
    return name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
  }

  static get icon() {
    return 'symbol-misc';
  }

  static get badge() {
    return 'M1';
  }

  static get description() {
    return 'a Web4MDA unit';
  }

  static get version() {
    return 'latest';
  }
}
