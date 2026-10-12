import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';

/**
 * The model source of `Interface` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class InterfaceDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '15f9ac24-2e47-43f3-81be-b452a17a03ab',
      name: 'Interface',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      component: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      methods: [
        new MethodModel().init({
          uuid: '6ad81dff-1aef-4bc2-be6c-5e03f5961a80',
          name: 'implements',
          returnType: 'Array<typeof Interface>',
          body: [
            'return [];',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'b427d42b-b53f-4d61-9570-6357a0d6e24d',
          name: 'typeArguments',
          returnType: 'Record<string, Array<abstract new () => object>>',
          body: [
            'return {};',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
      ],
    });
  }
}
