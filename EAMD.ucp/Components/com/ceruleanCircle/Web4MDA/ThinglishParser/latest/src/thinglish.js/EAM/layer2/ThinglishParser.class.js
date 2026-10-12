import { ThinglishParserModel } from '../layer3/ThinglishParserModel.class.js';
import { ClassModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { M2ES2020Class } from '../../../../../../MOF/M2/M2ES2020Class/latest/src/thinglish.js/EAM/layer2/M2ES2020Class.class.js';
import { SpecIteration } from '../../../../../../latest/src/thinglish.js/EAM/layer2/SpecIteration.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class ThinglishParser extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.ThinglishParser';
  }

  static get typeArguments() {
    return { UcpComponent: [ThinglishParserModel] };
  }

  parse(text) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ThinglishParser.parse');
  }

  toPIM(unit) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ThinglishParser.toPIM');
  }

  compile(language) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ThinglishParser.compile');
  }
}

ThinglishParser.start();
