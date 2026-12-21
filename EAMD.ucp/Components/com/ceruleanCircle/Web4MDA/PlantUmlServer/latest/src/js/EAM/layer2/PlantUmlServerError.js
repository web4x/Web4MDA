export class PlantUmlServerError extends Error {
  model = {};
  initialized = false;
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.PlantUmlServer';
  }

  init(message = '') {
    this.name = 'PlantUmlServerError';
    this.message = message;
    this.initialized = true;
    return this;
  }

  get isInitialized() {
    return this.initialized;
  }
}
