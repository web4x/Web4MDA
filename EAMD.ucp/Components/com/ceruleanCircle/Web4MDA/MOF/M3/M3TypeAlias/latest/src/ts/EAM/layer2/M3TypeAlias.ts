import { TypeAliasModel } from '../../../../../../../../latest/src/ts/EAM/layer3/TypeAliasModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Element } from '../../../../../../latest/src/ts/EAM/layer2/M3Element.js';

/**
 * M3 — the class of type aliases (plan 2026-10-11 FORK 1 (a), oopPO): a type alias is modelled once (TypeAliasModel: typeParameters, definition);
 * its instance is the M2 type alias concept M2AbstractTypeAlias — constructed like any class, `new M2X().init(model?)` (spec/mof-self.md AC1, rule 2).
 */
export class M3TypeAlias extends M3Element<TypeAliasModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3TypeAlias';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { M3Element: [TypeAliasModel] };
  }

  protected override defaults(): Init<TypeAliasModel> {
    return {
      name: 'M3TypeAlias',
      definition: '',
    };
  }
}

M3TypeAlias.start();
