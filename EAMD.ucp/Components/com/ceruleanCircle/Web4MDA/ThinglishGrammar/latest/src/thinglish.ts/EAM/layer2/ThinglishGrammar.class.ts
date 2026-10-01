import { ThinglishGrammarModel } from '../layer3/ThinglishGrammarModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export class ThinglishGrammar extends UcpComponent<ThinglishGrammarModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ThinglishGrammarModel] };
  }

  get ebnf(): string {
    return this.model.ebnf ?? '';
  }
}

ThinglishGrammar.start();
