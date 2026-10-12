/**
 * Interface — the Thinglish type marker (Tron): JavaScript has no interfaces and TypeScript interfaces do not
 * survive the build, so an interface is an ABSTRACT CLASS that `extends Interface` (abstract members, no bodies),
 * and a class declares what it implements through `static get implements()`, an array of Interface classes.
 * Abstract and empty of behaviour on purpose: it marks. It declares that it implements nothing, so that
 * `super.implements` and `super.typeArguments` exist on EVERY chain rooted here (conventions 3 and 5, cumulative). See spec/thinglish.md.
 */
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
