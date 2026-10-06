import uuid
R = '/root/oopExpert-wt/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
def rep(p, a, b):
    s = open(p).read(); assert s.count(a) == 1, (p, a[:70], s.count(a)); open(p, 'w').write(s.replace(a, b))
LAY = f'{R}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.ts'
rep(LAY, """  definitionPrefix(name: string): string {
    const owner = this.owners.get(name);
    if (owner === undefined) throw new Error(`M1Layout: '${name}' is not a catalogued class — no model folder is guessed for it`);
    return this.walk(this.plain(this.versionOf(owner), 'model').breadcrumb, this.classFolder('ClassModel', 'ts').breadcrumb, '');
  }
""", """  definitionPrefix(name: string): string {
    return this.walk(this.definitionFolder(name).breadcrumb, this.classFolder('ClassModel', 'ts').breadcrumb, '');
  }

  /** The `model/` folder holding class `name`'s model source: its owner's latest (spec 12 rule 4). */
  definitionFolder(name: string): UcpComponent {
    const owner = this.owners.get(name);
    if (owner === undefined) throw new Error(`M1Layout: '${name}' is not a catalogued class — no model folder is guessed for it`);
    return this.plain(this.versionOf(owner), 'model');
  }
""")
CAT = f'{R}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts'
rep(CAT, "import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';\n",
    "import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';\nimport { DefinitionSource } from '../../../../../../../../latest/src/ts/EAM/layer2/DefinitionSource.js';\nimport { M2AbstractDependency } from '../../../../../../../M2/M2AbstractDependency/latest/src/ts/EAM/layer2/M2AbstractDependency.js';\n")
rep(CAT, """  /** The catalogued class named `name` (a fresh ClassModel) — THROWS for an unknown name. */""", """  /**
   * The model of class `name` EXACTLY as its model source defines it — the STORED JSON state, before classes() derives
   * anything (the namespace from a container, plan d729ecd I3). A state change (move()) edits THIS, never a derived view.
   */
  storedModel(name: string): ClassModel {
    const definition = M1Catalog.loaded.get(name);
    if (definition === undefined) throw new Error(`M1Catalog: no model source defines '${name}'`);
    return definition.model;
  }

  /** The classes that depend on `name` — the DERIVED opposite end of the dependency relationship (plan d729ecd I2), never stored. */
  dependants(name: string): string[] {
    return new M2AbstractDependency().init().over(this).dependants(name);
  }

  /**
   * Persists a class's model as its model source (plan d729ecd I4): DefinitionSource renders the JSON state, the layout
   * says where the Definition lives, the File writes it. Returns the written path (absolute, from this file's own place).
   */
  async persist(model: ClassModel): Promise<string> {
    const layout = this.homeLayout('');
    const repo = decodeURIComponent(new URL('../../../../../../../../../../../../../', import.meta.url).pathname);
    const path = `${repo}${layout.definitionFolder(model.name).path}/${model.name}Definition.ts`;
    await new NodeJSFile()
      .init({
        name: path,
      })
      .write(new DefinitionSource().definition(model, layout.definitionPrefix(model.name)));
    return path;
  }

  /** The catalogued class named `name` (a fresh ClassModel) — THROWS for an unknown name. */""")
s = open(CAT).read()
i = s.index('  placedModel(): ClassModel {'); j = s.index('      ],\n', s.index('imports: [', i))
add = ''.join(f"""        new ImportModel().init({{
          uuid: '{uuid.uuid4()}',
          name: '{n}',
          declaredBy: '{n}',
        }}),
""" for n in ['DefinitionSource', 'M2AbstractDependency'])
s = s[:j] + add + s[j:]
open(CAT, 'w').write(s)
UCP = f'{R}/latest/src/ts/EAM/layer2/UcpComponent.ts'
rep(UCP, "import type { ScenarioUnit } from '../../../../../ScenarioUnit/latest/src/ts/EAM/layer2/ScenarioUnit.js';\n",
    "import type { ScenarioUnit } from '../../../../../ScenarioUnit/latest/src/ts/EAM/layer2/ScenarioUnit.js';\nimport type { M1Catalog } from '../../../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';\nimport { RelationshipModel } from '../layer3/RelationshipModel.js';\n")
rep(UCP, "  initFromScenario(unit: ScenarioUnit): this {", """  /**
   * Moves this component INTO `target` — its ONE placement fact, `packagedIn` (Tron, plan d729ecd I4); '' moves it back to
   * its namespace. A PURE STATE CHANGE of the model JSON: only this component's model source changes; every dependant's facts
   * are location-free (rule 8) and ASSERTED so; the next generate realises the move (I3, atomic). Returns the written path(s).
   */
  async move(target: string, catalog: M1Catalog): Promise<string[]> {
    const name = this.constructor.name;
    const model = catalog.storedModel(name); // the STORED state — classNamed() carries the derived namespace
    if (target === name) throw new Error(`${name}.move: a component is never packaged in itself`);
    if (target !== '') {
      const layout = catalog.homeLayout('');
      if (layout.ownerOf(catalog.classNamed(target)) !== target) throw new Error(`${name}.move: '${target}' is not a component`);
      for (let c = target; c !== ''; c = layout.containerOf(catalog.classNamed(c))) if (c === name) throw new Error(`${name}.move: '${target}' is packaged in ${name} — a cycle`);
    }
    for (const d of catalog.dependants(name)) {
      const located = catalog.classNamed(d).imports.filter((i) => /[/.]/.test(i.declaredBy));
      if (located.length > 0) throw new Error(`${name}.move: ${d} names a location in a dependency fact (${located.map((i) => i.declaredBy).join(', ')}) — rule 8`);
    }
    model.relationships = model.relationships.filter((r) => r.kind !== 'packagedIn');
    if (target !== '') {
      model.relationships.push(
        new RelationshipModel().init({
          name: '', // class-level: role-less, as the grammar expresses it (M2ThingClass.classLevel)
          kind: 'packagedIn',
          source: '',
          target: target,
          multiplicity: '1',
          redefines: '',
        }),
      );
    }
    return [await catalog.persist(model)];
  }

  initFromScenario(unit: ScenarioUnit): this {""")
print('move held edits ok')
