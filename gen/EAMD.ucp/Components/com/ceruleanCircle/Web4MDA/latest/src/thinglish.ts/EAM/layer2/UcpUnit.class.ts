import { Model } from '../layer3/Model.class.js';
import type { Init } from '../layer3/Model.class.js';
import { Interface } from './Interface.class.js';
import { Mof } from './Mof.class.js';
import { Unit } from '../layer3/Unit.interface.js';

export abstract class UcpUnit<M extends Model = Model> implements Unit {
  protected model: Partial<M> = {};
  private initialized = false;
  constructor() {}

  static get implements(): Array<typeof Interface> {
    return [Unit];
  }

  static get typeParameters(): string[] {
    return ['M'];
  }

  static get typeArguments(): Record<string, Array<abstract new () => object>> {
    return {};
  }

  static get mof(): Mof {
    return Mof.of(this);
  }

  static start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = ''): boolean {
    Mof.of(this);
    Mof.register(this);
    const main = argv[1];
    return main !== undefined && entry !== '' && new URL(main, 'file:///').href === entry;
  }

  init(json?: Init<M> | M): this {
    if (json instanceof Model) this.model = json;
    else this.model = this.build(json);
    this.initialized = true;
    return this;
  }

  get isInitialized(): boolean {
    return this.initialized;
  }

  get uuid(): string {
    return this.model.uuid ?? '';
  }

  get unit(): Partial<M> {
    return this.model;
  }

  protected defaults(): Init<M> {
    return {} as Init<M>;
  }

  private build(json: Init<M> | undefined): Partial<M> {
    const modelClass = Mof.of(this.constructor).modelClass;
    if (modelClass === undefined) {
      if (json === undefined) return {};
      throw new Error(`${this.constructor.name}: no model class declared (typeArguments { UcpComponent: [XModel] }) — init(json) cannot guess`);
    }
    return new modelClass().init((json ?? this.defaults()) as Init<Model>) as M;
  }
}
