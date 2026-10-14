import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { StateModel } from '../src/ts/EAM/layer3/StateModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';

/**
 * The model source of `Defaults` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class DefaultsDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '45ac12ad-2428-425e-8402-b613669cc607',
      name: 'Defaults',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      methods: [
        new MethodModel().init({
          uuid: '2d45661d-4f66-4f4d-be44-e4d0ba2dccc3',
          name: 'defaulted',
          returnType: "readonly ['uuid', 'displayName', 'icon', 'badge', 'description', 'version', 'position']",
          body: [
            "return ['uuid', 'displayName', 'icon', 'badge', 'description', 'version', 'position'];",
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'b0eb9557-d47e-47f9-af20-e3d048541e76',
          name: 'displayNameOf',
          parameters: [
            new ParameterModel().init({
              uuid: '10ada0e9-7f56-4579-b21a-b52baff87db3',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const known = Defaults.displayNames.get(name);',
            'if (known !== undefined) return known;',
            "const display = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');",
            'Defaults.displayNames.set(name, display);',
            'return display;',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'b98d166b-5e3a-494e-b775-ae3af72b1132',
          name: 'icon',
          returnType: 'string',
          body: [
            "return 'symbol-misc';",
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'fbfecdf1-9cd0-46a4-98aa-bdcf733513e5',
          name: 'badge',
          returnType: 'string',
          body: [
            "return 'M1';",
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '4fe46f0b-2162-4b23-9493-490692db93c3',
          name: 'description',
          returnType: 'string',
          body: [
            "return 'a Web4MDA unit';",
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '5d77513a-baac-443c-aac9-379d1b27ae6e',
          name: 'version',
          returnType: 'string',
          body: [
            "return 'latest';",
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '949b4d5e-b610-4080-b3e9-35a853698b08',
          name: 'position',
          returnType: 'number',
          body: [
            'return -1;',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
      ],
      states: [
        new StateModel().init({
          uuid: '0db8f478-153d-4fc7-81e8-a7ff413ed928',
          name: 'displayNames',
          type: 'Map<string, string>',
          visibility: 'private',
          initializer: 'new Map()',
          isStatic: true,
          isReadonly: true,
          position: 0,
        }),
      ],
    });
  }
}
