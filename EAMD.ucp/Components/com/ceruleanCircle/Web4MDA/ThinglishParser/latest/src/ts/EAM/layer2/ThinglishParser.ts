import { ThinglishParserModel } from '../layer3/ThinglishParserModel.js';
import { ClassModel } from '../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { M2ES2020Class } from '../../../../../../MOF/M2/M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.js';
import { SpecIteration } from '../../../../../../latest/src/ts/EAM/layer2/SpecIteration.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * ThinglishParser — Thinglish text → M2 PIM (`ClassModel`) → a target language (spec/thinglish.md, spec 13).
 * S2 holds the method STUBS only; each fails through SpecIteration (the bodies are the following spec iteration).
 */
export class ThinglishParser extends UcpComponent<ThinglishParserModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.ThinglishParser';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ThinglishParserModel] };
  }

  parse(text: string): ClassModel {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ThinglishParser.parse');
  }

  toPIM(unit: ClassModel): ClassModel {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ThinglishParser.toPIM');
  }

  compile(language: M2ES2020Class): string {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ThinglishParser.compile');
  }
}

ThinglishParser.start();
