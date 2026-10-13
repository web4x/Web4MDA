import { ImportModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Element } from '../../../../../../latest/src/ts/EAM/layer2/M3Element.js';

/**
 * M3 — the class of imports (plan 2026-10-11 FORK 1 (a), oopPO): an import is modelled once (ImportModel: declaredBy, interface, type-only);
 * its instance is the M2 import concept M2AbstractImport — constructed like any class, `new M2X().init(model?)` (spec/mof-self.md AC1, rule 2).
 */
export class M3Import extends M3Element<ImportModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Import';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { M3Element: [ImportModel] };
  }

  protected override defaults(): Init<ImportModel> {
    return {
      name: 'M3Import',
      declaredBy: '',
    };
  }
}

M3Import.start();
