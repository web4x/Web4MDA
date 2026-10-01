import { ThinglishGrammarModel } from '../layer3/ThinglishGrammarModel.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * ThinglishGrammar — the grammar of record of Thinglish as the minimal PIM language (spec/thinglish.md, spec 13).
 * The EBNF is a MODEL attribute; SC8 gates it equal to the ```ebnf block of spec/thinglish.md (one source, compared).
 */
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
