export class Defaults {
  constructor() {}

  static get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get defaulted(): readonly ['uuid', 'displayName', 'icon', 'badge', 'description', 'version'] {
    return ['uuid', 'displayName', 'icon', 'badge', 'description', 'version'];
  }

  static displayNameOf(name: string): string {
    return name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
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
}
