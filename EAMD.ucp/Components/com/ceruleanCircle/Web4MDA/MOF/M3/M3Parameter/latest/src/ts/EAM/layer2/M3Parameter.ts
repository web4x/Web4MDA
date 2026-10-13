import { ParameterModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Element } from '../../../../../../latest/src/ts/EAM/layer2/M3Element.js';

/**
 * M3 — the class of parameters (plan 2026-10-11 FORK 1 (a), oopPO): a parameter is modelled once (ParameterModel: type, defaultValue, optional, rest);
 * its instance is the M2 parameter concept M2AbstractParameter — constructed like any class, `new M2X().init(model?)` (spec/mof-self.md AC1, rule 2).
 */
export class M3Parameter extends M3Element<ParameterModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Parameter';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { M3Element: [ParameterModel] };
  }

  protected override defaults(): Init<ParameterModel> {
    return {
      name: 'M3Parameter',
      type: '',
      defaultValue: '',
    };
  }
}

M3Parameter.start();
