export class PlantUmlServerError extends Error {
  private model = {};
  private initialized = false;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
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
