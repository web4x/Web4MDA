export class Defaults {
  private static readonly displayNames: Map<string, string> = new Map();
  constructor() {}

  static get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get defaulted(): readonly ['uuid', 'displayName', 'icon', 'badge', 'description', 'version', 'position'] {
    return ['uuid', 'displayName', 'icon', 'badge', 'description', 'version', 'position'];
  }

  static displayNameOf(name: string): string {
    const known = Defaults.displayNames.get(name);
    if (known !== undefined) return known;
    const display = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
    Defaults.displayNames.set(name, display);
    return display;
  }

  static get icon(): string {
    return 'symbol-misc';
  }

  static get badge(): string {
    return 'M1';
  }

  static get description(): string {
    return 'a Web4MDA unit';
  }

  static get version(): string {
    return 'latest';
  }

  static get position(): number {
    return -1;
  }
}
