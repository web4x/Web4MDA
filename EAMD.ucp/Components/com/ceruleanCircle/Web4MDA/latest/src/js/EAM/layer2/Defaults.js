export class Defaults {
  static displayNames = new Map();
  constructor() {}

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get defaulted() {
    return ['uuid', 'displayName', 'icon', 'badge', 'description', 'version', 'position'];
  }

  static displayNameOf(name) {
    const known = Defaults.displayNames.get(name);
    if (known !== undefined) return known;
    const display = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
    Defaults.displayNames.set(name, display);
    return display;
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

  static get position() {
    return -1;
  }
}
