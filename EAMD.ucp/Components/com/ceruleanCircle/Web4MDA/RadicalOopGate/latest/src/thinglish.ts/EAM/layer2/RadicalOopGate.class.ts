import { RadicalOopGateModel } from '../layer3/RadicalOopGateModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export class RadicalOopGate extends UcpComponent<RadicalOopGateModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.RadicalOopGate';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [RadicalOopGateModel] };
  }

  check(ctor: new () => { init(): unknown; isInitialized: boolean }): string[] {
    const violations = [];
    if (ctor.length !== 0) violations.push(`${ctor.name}: constructor takes ${ctor.length} parameter(s), must take 0`);
    const instance = new ctor();
    const model = Reflect.get(instance, 'model');
    if (JSON.stringify(model) !== '{}') violations.push(`${ctor.name}: model before init() is ${JSON.stringify(model)}, must be {}`);
    if (instance.isInitialized) violations.push(`${ctor.name}: isInitialized is true before init()`);
    if (instance.init() !== instance) violations.push(`${ctor.name}: init() does not return this`);
    if (!instance.isInitialized) violations.push(`${ctor.name}: isInitialized is false after init()`);
    return violations;
  }
}

RadicalOopGate.start();
