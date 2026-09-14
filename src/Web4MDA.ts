import { pathToFileURL } from 'node:url';

/**
 * Web4MDA — Web4 Model-Driven Architecture.
 * Radical OOP: every domain concept is a class owning its data AND its behaviour.
 * No free functions, no rogue module-level code — the class starts itself.
 */
export class Web4MDA {
  readonly name = 'Web4MDA';
  readonly version = '0.1.0';

  /** Every class has an empty, parameterless constructor (spec/radical-oop.md §3). */
  constructor() {}

  describe(): string {
    return `${this.name} v${this.version}`;
  }

  /**
   * Constructor-of-the-process (OOSH `script.start()` pattern):
   * runs only when this module is the entry point, does nothing on import.
   */
  static start(argv: readonly string[] = process.argv, entry: string = import.meta.url): boolean {
    const main = argv[1];
    if (main === undefined || pathToFileURL(main).href !== entry) return false;
    console.log(new Web4MDA().describe());
    return true;
  }
}

Web4MDA.start();
