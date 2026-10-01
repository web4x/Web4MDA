import { ThinglishGrammarModel } from '../layer3/ThinglishGrammarModel.js';
import { UcpComponent } from '../../../../../../latest/src/js/EAM/layer2/UcpComponent.js';

export class ThinglishGrammar extends UcpComponent {
  constructor() {
    super();
  }

  static get typeArguments() {
    return { UcpComponent: [ThinglishGrammarModel] };
  }

  get ebnf() {
    return this.model.ebnf ?? '';
  }
}

ThinglishGrammar.start();
