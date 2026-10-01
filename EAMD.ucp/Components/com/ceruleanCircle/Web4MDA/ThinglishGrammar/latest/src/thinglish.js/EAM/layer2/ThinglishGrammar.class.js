import { ThinglishGrammarModel } from '../layer3/ThinglishGrammarModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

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
