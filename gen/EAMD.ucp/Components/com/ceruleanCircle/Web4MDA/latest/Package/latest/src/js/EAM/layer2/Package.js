import { Container } from '../../../../../../src/js/EAM/layer3/Container.js';
import { Interface } from '../../../../../../src/js/EAM/layer2/Interface.js';
import { PackageModel } from '../layer3/PackageModel.js';
import { UcpComponent } from '../../../../../../src/js/EAM/layer2/UcpComponent.js';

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
