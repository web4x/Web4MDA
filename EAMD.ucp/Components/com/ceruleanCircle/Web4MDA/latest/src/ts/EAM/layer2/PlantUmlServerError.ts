/**
 * PlantUmlServerError — the ONE named failure of `PlantUmlServer.ensure()` (spec/bootstrap.md AC24; oopPO Q1: a named thing IS
 * a class). Its message carries the MEASURED cause and the remedy; callers and gates recognise it by `instanceof`, never by a
 * message prefix. It is born empty and receives its message through `init()` (radical-oop §3).
 */
export class PlantUmlServerError extends Error {
  private model = {};
  private initialized = false;

  constructor() {
    super();
  }

  static get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component(): string {
    return 'com.ceruleanCircle.Web4MDA.PlantUmlServer';
  }

  init(message: string = ''): this {
    this.name = 'PlantUmlServerError';
    this.message = message;
    this.initialized = true;
    return this;
  }

  get isInitialized(): boolean {
    return this.initialized;
  }
}
