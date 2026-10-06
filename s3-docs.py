W='/root/oopExpert-s2/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
docs={
 'latest/src/ts/EAM/layer2/SpecIteration.ts':("SpecIteration","/**\n * SpecIteration — the ONE named stub error of spec 13 (S2, S3): every member whose body is \"implemented in the following\n * spec iteration\" fails through `fail('X.y')`. A Package class over UcpUnit (not a component), so UcpComponent and the\n * file units can use it without an import cycle (S3).\n */\n"),
 'latest/src/ts/EAM/layer3/SpecIterationModel.ts':("SpecIterationModel","/** The model of a SpecIteration (every unit has a model, radical-oop §3). */\n"),
 'ThinglishParser/latest/src/ts/EAM/layer2/ThinglishParser.ts':("ThinglishParser","/**\n * ThinglishParser — Thinglish text → M2 PIM (`ClassModel`) → a target language (spec/thinglish.md, spec 13).\n * S2 holds the method STUBS only; each fails through SpecIteration (the bodies are the following spec iteration).\n */\n"),
 'Ior/latest/src/ts/EAM/layer2/Ior.ts':("Ior","/**\n * Ior — an Interoperable Object Reference as a CLASS, never a bare string (spec/scenario.md §3): `toString()` derives\n * `ior:component://<host>:<port>/<ns>.<Name>.<version>` or `ior:instance://<host>:<port>/<uuid>`; `parse` is a stub (S3).\n */\n"),
 'Ior/latest/src/ts/EAM/layer3/IorModel.ts':("IorModel","/** The model of an Ior: scheme (component | instance), host, port, namespace, version (+ name, uuid from ItemModel). */\n"),
 'ScenarioUnit/latest/src/ts/EAM/layer2/ScenarioUnit.ts':("ScenarioUnit","/**\n * ScenarioUnit — one `scenario.json` (spec/scenario.md §2): exactly `ior`, `model`, `ownerIor`; identity = `model.uuid`.\n * Implemented: the getters and the derived `indexPath` / `typePath` / `toJSON()`; storage and linking are stubs (S3).\n */\n"),
 'ScenarioUnit/latest/src/ts/EAM/layer3/ScenarioUnitModel.ts':("ScenarioUnitModel","/** The model of a ScenarioUnit: `ior`, `ownerIor`, and the component's `model` with first-class `links` and `copies`. */\n"),
 'ScenarioIndex/latest/src/ts/EAM/layer2/ScenarioIndex.ts':("ScenarioIndex","/**\n * ScenarioIndex — the folder `EAMD.ucp/Scenario/Index` (spec/scenario.md §4): `pathOf(uuid)` = five single-hex-char\n * directories + `<uuid>.scenario.json` (SC2). Storage, retrieval, linking and copying are stubs (S3).\n */\n"),
 'ScenarioIndex/latest/src/ts/EAM/layer3/ScenarioIndexModel.ts':("ScenarioIndexModel","/** The model of a ScenarioIndex: the FileModel of its folder plus the `host` and `port` its instance IORs carry. */\n"),
}
for rel,(name,doc) in docs.items():
    p=f'{W}/{rel}'; s=open(p).read(); k=f'export class {name} '
    if s.split(k)[0].rstrip().endswith('*/'): continue
    assert s.count(k)==1, rel; open(p,'w').write(s.replace(k, doc+k))
print('docs ok')
