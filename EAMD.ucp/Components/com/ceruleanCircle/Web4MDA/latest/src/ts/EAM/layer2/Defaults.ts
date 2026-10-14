/**
 * Defaults — the ONE central place for meaningful attribute defaults (Tron, 2026-09-20: "centralize meaningful
 * defaults for the attributes instead of empty fields"). A model's initializer references these; `Model.init`
 * fills a defaulted attribute the JSON omits. Meaningful = derived (`displayName` from `name`) or sensible
 * (an icon, a badge, a description that say what a unit is). Change a default here and every model relying on it changes.
 */
export class Defaults {
  private static readonly displayNames: Map<string, string> = new Map();

  constructor() {}

  static get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  /** The attributes a central default applies to — a JSON may omit them (they are optional in `Init<M>`). */
  static get defaulted(): readonly ['uuid', 'displayName', 'icon', 'badge', 'description', 'version', 'position'] {
    return ['uuid', 'displayName', 'icon', 'badge', 'description', 'version', 'position'];
  }

  /** `Web4MDAModel` → `Web4 MDA Model`: the class name, words separated. */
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

  /** A class's version — the `Version.latest` folder (spec/ior.md rule 10): what an own IOR names and resolve matches. */
  static get version(): string {
    return 'latest';
  }

  /** A relationship end's declared field position when none is declared: after the attributes, in relationship order (oopPO ruling A1). */
  static get position(): number {
    return -1;
  }
}
