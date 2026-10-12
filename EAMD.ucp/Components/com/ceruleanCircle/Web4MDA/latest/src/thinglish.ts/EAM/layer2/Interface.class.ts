export abstract class Interface {
  constructor() {}

  static get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get implements(): Array<typeof Interface> {
    return [];
  }

  static get typeArguments(): Record<string, Array<abstract new () => object>> {
    return {};
  }
}
