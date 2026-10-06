import { ClassModel } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/RelationshipModel.js';
import { TypeAliasModel } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/TypeAliasModel.js';
for (const c of [ClassModel, AttributeModel, ImportModel, MethodModel, ParameterModel, RelationshipModel, TypeAliasModel]) {
  const m = new c().init({} as never);
  console.log(c.name, JSON.stringify(Object.entries(m).map(([k, v]) => k + '=' + JSON.stringify(v))));
}
