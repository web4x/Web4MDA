import { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { NodeJSFile } from '../../../../../../../../DefaultFile/latest/src/ts/EAM/layer2/NodeJSFile.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';
import { File } from '../../../../../../../../DefaultFile/latest/src/ts/EAM/layer3/File.js';
import { Folder } from '../../../../../../../../latest/src/ts/EAM/layer3/Folder.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { PlantUmlServer } from '../../../../../../../../PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { RelationshipModel } from '../../../../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { UcpUnit } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpUnit.js';
import { Web4MDA } from '../../../../../../../../latest/src/ts/EAM/layer2/Web4MDA.js';
import { M1Catalog } from '../../../../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2PlantUmlClass } from '../../../../../../../M2/M2PlantUmlClass/latest/src/ts/EAM/layer2/M2PlantUmlClass.js';
import { M1Layout } from '../../../../../../M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';

/**
 * M1Sample — the M0 sample of this repository: the DefaultFolder + readme.md DefaultFile (a child, like any subfolder would be) that `Web4MDA.sample()` creates, walked
 * along the MODEL's containment ends (`M1Catalog` relationships of kind `contains`) into units + links, rendered
 * by the PlantUML language as an OBJECT diagram (`Web4MDA-sample.puml` + svg in the Package's `latest/src/puml|svg`)
 * and realized on disk under the Package's `latest/test/sample/` (EAMD.ucp layout). Model-driven: which fields are containment comes from the catalog, never from a guess.
 */
export class M1Sample extends UcpComponent<ClassModel> {
  private root: UcpComponent | undefined = undefined;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1.M1Sample';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ClassModel] };
  }

  /** Lets Web4MDA create the sample; nothing here invents objects. */
  fromModel(): this {
    this.root = new Web4MDA().init().sample();
    return this;
  }

  /** Every unit reachable from the sample root along the model's containment ends, root first. */
  get units(): UcpUnit[] {
    return this.root === undefined ? [] : this.collect(this.root, []);
  }

  /** Depth-first, root first: a unit, then every unit held along its containment ends. */
  private collect(u: UcpUnit, out: UcpUnit[]): UcpUnit[] {
    out.push(u);
    for (const end of this.containments(u)) for (const child of this.held(u, end.name)) this.collect(child, out);
    return out;
  }

  /** The M0 instances of the containment relationships: source uuid → target uuid, named by the end. */
  get links(): RelationshipModel[] {
    const out = [];
    for (const u of this.units) {
      for (const end of this.containments(u)) {
        for (const child of this.held(u, end.name)) {
          out.push(
            new RelationshipModel().init({
              name: end.name,
              kind: 'contains',
              source: u.uuid,
              target: child.uuid,
              multiplicity: end.multiplicity,
              redefines: '',
              type: '',
              visibility: 'public',
              initializer: '',
            }),
          );
        }
      }
    }
    return out;
  }

  toSource(): string {
    return new M2PlantUmlClass().init().objectSource(this.name, this.units, this.links);
  }

  /** The sample as markdown: what the file says about itself — its unit. */
  markdownOf(file: UcpComponent): string {
    const name = file.path.split('/').pop() ?? file.path;
    return `# ${name}\n\nA sample file created by Web4MDA at M0.\n\n- uuid: ${file.uuid}\n- path: ${file.path}\n- class: ${file.constructor.name}\n`;
  }

  /** Writes the object diagram (+ svg when a server is reachable) and realizes the sample folder + file on disk. */
  async generate(home = ''): Promise<string[]> {
    await M1Catalog.load();
    const catalog = new M1Catalog().init();
    await M1Layout.load(catalog);
    const layout = catalog.homeLayout(home);
    const written = [];
    const pumlDir = new NodeJSFolder().init({
      name: layout.packageFolder('src', 'puml').path,
    });
    await pumlDir.create();
    const puml = pumlDir.file(`${this.name}.puml`);
    await puml.writeAtomic(this.toSource());
    written.push(puml.path);
    // the M0 sample is INSTANCES, not class units: it lives at the Package's own `latest/src/sample` beside every generated target (spec 12 AC6)
    const base = layout.packageFolder('src').path;
    for (const u of this.units) {
      if (!(u instanceof UcpComponent)) continue;
      if (this.declaresFile(u)) {
        const file = new NodeJSFile().init({
          name: `${base}/${u.path}`,
        });
        await file.writeAtomic(this.markdownOf(u));
        written.push(file.path);
      } else if (this.declaresFolder(u)) {
        await new NodeJSFolder().init({
          name: `${base}/${u.path}`,
        }).create();
      }
    }
    const server = new PlantUmlServer().init();
    if (!(await server.isReachable())) {
      console.log(`M1Sample: no PlantUML server at ${server.url} — ${this.name}.svg SKIPPED (visible skip)`);
      return written;
    }
    const svgDir = new NodeJSFolder().init({
      name: layout.packageFolder('src', 'svg').path,
    });
    await svgDir.create();
    const svg = svgDir.file(`${this.name}.svg`);
    await svg.writeAtomic(await server.svg(this.toSource()));
    written.push(svg.path);
    return written;
  }

  /** Constructor-of-the-process: `npm run generate:sample`. No-op on import. */
  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    if (!super.start(argv, entry)) return false;
    void new M1Sample()
      .init()
      .fromModel()
      .generate()
      .then((paths) => paths.forEach((p) => console.log(p)));
    return true;
  }

  protected override defaults(): Init<ClassModel> {
    return {
      name: 'Web4MDA-sample',
      level: '',
      language: '',
      namespace: '',
    };
  }

  /** Thinglish: what a unit's class DECLARES it implements (cumulative, convention 3). */
  private implemented(u: UcpUnit): unknown[] {
    const declared = Reflect.get(u.constructor, 'implements');
    return Array.isArray(declared) ? declared : [];
  }

  /** A unit written to disk as a file: its class declares File itself (every component is a Folder; only files say File). */
  private declaresFile(u: UcpUnit): boolean {
    return this.implemented(u).includes(File);
  }

  private declaresFolder(u: UcpUnit): boolean {
    return this.implemented(u).includes(Folder);
  }

  /** The containment ends the MODEL declares for a unit's class (and its superclasses). */
  private containments(u: UcpUnit): RelationshipModel[] {
    const models = new M1Catalog().init().classes();
    return this.ends(models, u.constructor.name, []);
  }

  /** The containment ends of class `name` and its superclass chain, first declaration of a name wins. */
  private ends(models: ClassModel[], name: string, found: RelationshipModel[]): RelationshipModel[] {
    const c = models.find((m) => m.name === name);
    if (name === '' || c === undefined) return found;
    found.push(...c.relationships.filter((r) => r.kind === 'contains' && !found.some((e) => e.name === r.name)));
    return this.ends(models, c.superclass.replace(/<.*>$/, ''), found);
  }

  private held(u: UcpUnit, end: string): UcpUnit[] {
    const value = Reflect.get(u, end);
    return Array.isArray(value) ? value.filter((v) => v instanceof UcpUnit) : [];
  }
}

M1Sample.start();
