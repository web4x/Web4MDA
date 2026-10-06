import uuid
from paired import Pair
U = lambda: str(uuid.uuid4())
p = Pair('M1Layout')
# ownerOf: a NON-component with packagedIn lands in its container's OWN latest (Tron: abstract classes + models of the set inside it)
p.line('if (this.isComponent(c.name)) return c.name;', [
    "const container = this.containerOf(c);",
    "if (container !== '' && !this.isComponent(c.name)) return container;",
    'if (this.isComponent(c.name)) return c.name;'])
# parentOf: a packagedIn component hangs BESIDE its container's own version
p.line("const namespace = this.models.get(name)?.namespace ?? '';", [
    'const model = this.models.get(name);',
    "const container = model === undefined ? '' : this.containerOf(model);",
    "if (container !== '') return this.folderOf(container);",
    "const namespace = model?.namespace ?? '';"])
# versionOf -> folderOf
p.line("const component = this.parentOf(owner).children.find((f) => f instanceof UcpComponent && f.name === owner);", [])
p.line("if (!(component instanceof UcpComponent)) throw new Error(`M1Layout: component '${owner}' has no folder — layOut() did not place it`);", [])
p.line('return Version.latest(component);', 'return Version.latest(this.folderOf(owner));')
# component: container first, check-before-create
p.line('const ctor = M1Layout.components.get(name) ?? (this.standIn ? DefaultFolder : undefined);', [
    'const model = this.models.get(name);',
    "const container = model === undefined ? '' : this.containerOf(model);",
    "if (container !== '' && !this.parentOf(container).children.some((f) => f instanceof UcpComponent && f.name === container)) this.component(container);",
    'if (this.parentOf(name).children.some((f) => f instanceof UcpComponent && f.name === name)) return;',
    'const ctor = M1Layout.components.get(name) ?? (this.standIn ? DefaultFolder : undefined);'])
# new public methods after ownerOf
p.ts_rep("""    return this.packageName;
  }

  /** The Folder a class is generated into""", """    return this.packageName;
  }

  /** The component a class is PACKAGED IN (Tron: the `packagedIn` relationship unit, its ONE placement fact) — '' when none. */
  containerOf(c: ClassModel): string {
    return c.relationships.find((r) => r.kind === 'packagedIn')?.target ?? '';
  }

  /** A component that contains components IS a Package — derived, automatic and always (Tron, plan d729ecd). */
  isPackage(name: string): boolean {
    return [...this.models.values()].some((k) => this.containerOf(k) === name && this.isComponent(k.name));
  }

  /** The Folder a class is generated into""")
p.df_rep("""        new MethodModel().init({
          uuid: '400de074-27b8-4b61-8a0c-4d5b4d80fcd8',""", f"""        new MethodModel().init({{
          uuid: '{U()}',
          name: 'containerOf',
          parameters: [
            new ParameterModel().init({{
              uuid: '{U()}',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }}),
          ],
          returnType: 'string',
          body: [
            "return c.relationships.find((r) => r.kind === 'packagedIn')?.target ?? '';",
          ],
          visibility: 'public',
        }}),
        new MethodModel().init({{
          uuid: '{U()}',
          name: 'isPackage',
          parameters: [
            new ParameterModel().init({{
              uuid: '{U()}',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }}),
          ],
          returnType: 'boolean',
          body: [
            'return [...this.models.values()].some((k) => this.containerOf(k) === name && this.isComponent(k.name));',
          ],
          visibility: 'public',
        }}),
        new MethodModel().init({{
          uuid: '400de074-27b8-4b61-8a0c-4d5b4d80fcd8',""")
# folderOf after versionOf
p.ts_rep("""    return Version.latest(this.folderOf(owner));
  }
""", """    return Version.latest(this.folderOf(owner));
  }

  /** A component's own folder (beside its versions): where its sub-components hang when it is a Package. */
  private folderOf(owner: string): UcpComponent {
    const component = this.parentOf(owner).children.find((f) => f instanceof UcpComponent && f.name === owner);
    if (!(component instanceof UcpComponent)) throw new Error(`M1Layout: component '${owner}' has no folder — layOut() did not place it`);
    return component;
  }
""")
p.df_rep("""        new MethodModel().init({
          uuid: '5ac54973-a549-4f7e-a523-8605131697e5',""", f"""        new MethodModel().init({{
          uuid: '{U()}',
          name: 'folderOf',
          parameters: [
            new ParameterModel().init({{
              uuid: '{U()}',
              name: 'owner',
              type: 'string',
              defaultValue: '',
            }}),
          ],
          returnType: 'UcpComponent',
          body: [
            'const component = this.parentOf(owner).children.find((f) => f instanceof UcpComponent && f.name === owner);',
            "if (!(component instanceof UcpComponent)) throw new Error(`M1Layout: component '${{owner}}' has no folder \\u2014 layOut() did not place it`);",
            'return component;',
          ],
          visibility: 'private',
        }}),
        new MethodModel().init({{
          uuid: '5ac54973-a549-4f7e-a523-8605131697e5',""")
p.save()
