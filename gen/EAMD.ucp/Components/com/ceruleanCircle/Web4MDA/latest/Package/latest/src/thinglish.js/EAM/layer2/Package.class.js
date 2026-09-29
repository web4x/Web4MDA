import { Container } from '../../../../../../src/thinglish.js/EAM/layer3/Container.interface.js';
import { Interface } from '../../../../../../src/thinglish.js/EAM/layer2/Interface.class.js';
import { PackageModel } from '../layer3/PackageModel.class.js';
import { UcpComponent } from '../../../../../../src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class Package extends UcpComponent {
  children = [];
  constructor() {
    super();
  }

  static get implements() {
    return [Container];
  }

  static get typeArguments() {
    return { UcpComponent: [PackageModel], Container: [UcpComponent] };
  }
}

Package.start();
