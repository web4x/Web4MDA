import { ThinglishParserModel } from '../layer3/ThinglishParserModel.class.js';
import { ClassModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import { M2ES2020Class } from '../../../../../../MOF/M2/M2ES2020Class/latest/src/thinglish.ts/EAM/layer2/M2ES2020Class.class.js';
import { SpecIteration } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/SpecIteration.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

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
