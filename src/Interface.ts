/**
 * Interface — the Thinglish type marker (Tron): JavaScript has no interfaces and TypeScript interfaces do not
 * survive the build, so an interface is an ABSTRACT CLASS that `extends Interface` (abstract members, no bodies),
 * and a class declares what it implements through `static get implements()`, an array of Interface classes.
 * Abstract and empty on purpose: it marks, it does nothing. See spec/thinglish.md.
 */
export abstract class Interface {
  constructor() {}
}
