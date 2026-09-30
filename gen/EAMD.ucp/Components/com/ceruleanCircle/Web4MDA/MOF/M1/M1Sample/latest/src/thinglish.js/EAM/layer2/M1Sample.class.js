import { ClassModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { File } from '../../../../../../../../DefaultFile/latest/src/thinglish.js/EAM/layer3/File.interface.js';
import { Folder } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/Folder.interface.js';
import { PlantUmlServer } from '../../../../../../../../PlantUmlServer/latest/src/thinglish.js/EAM/layer2/PlantUmlServer.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/RelationshipModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';
import { UcpUnit } from '../../../../../../../../latest/src/thinglish.js/EAM/layer2/UcpUnit.class.js';
import { Web4MDA } from '../../../../../../../../latest/src/thinglish.js/EAM/layer2/Web4MDA.class.js';
import { M1Catalog } from '../../../../../../M1Catalog/latest/src/thinglish.js/EAM/layer2/M1Catalog.class.js';
import { M2PlantUmlClass } from '../../../../../../../M2/M2PlantUmlClass/latest/src/thinglish.js/EAM/layer2/M2PlantUmlClass.class.js';
import { M1Layout } from '../../../../../../M1Layout/latest/src/thinglish.js/EAM/layer2/M1Layout.class.js';

export class M1Sample extends UcpComponent {
  root = undefined;
  constructor() {
    super();
  }

  static get typeArguments() {
    return { UcpComponent: [ClassModel] };
  }

  fromModel() {
    this.root = new Web4MDA().init().sample();
    return this;
  }

  get units() {
    return this.root === undefined ? [] : this.collect(this.root, []);
  }

  collect(u, out) {
    out.push(u);
    for (const end of this.containments(u)) for (const child of this.held(u, end.name)) this.collect(child, out);
    return out;
  }

  get links() {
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
            }),
          );
        }
      }
    }
    return out;
  }

  toSource() {
    return new M2PlantUmlClass().init().objectSource(this.name, this.units, this.links);
  }

  markdownOf(file) {
    const name = file.path.split('/').pop() ?? file.path;
    return `# ${name}\n\nA sample file created by Web4MDA at M0.\n\n- uuid: ${file.uuid}\n- path: ${file.path}\n- class: ${file.constructor.name}\n`;
  }

  async generate(root = 'gen') {
    const fs = await import('node:fs'); // dynamic: MOF stays browser-pure (spec/mof-self.md increment 2)
    const catalog = new M1Catalog().init();
    await M1Layout.load(catalog);
    const layout = catalog.layout(root);
    const written = [];
    const pumlDir = layout.packageFolder('src', 'puml').path;
    fs.mkdirSync(pumlDir, { recursive: true });
    const puml = `${pumlDir}/${this.name}.puml`;
    fs.writeFileSync(puml, this.toSource());
    written.push(puml);
    // the M0 sample is INSTANCES, not class units: it lives under the Package's own `latest/test` (AC5 — derived)
    const base = layout.packageFolder('test').path;
    for (const u of this.units) {
      if (!(u instanceof UcpComponent)) continue;
      if (this.declaresFile(u)) {
        fs.writeFileSync(`${base}/${u.path}`, this.markdownOf(u));
        written.push(`${base}/${u.path}`);
      } else if (this.declaresFolder(u)) fs.mkdirSync(`${base}/${u.path}`, { recursive: true });
    }
    const server = new PlantUmlServer().init();
    if (!(await server.isReachable())) {
      console.log(`M1Sample: no PlantUML server at ${server.url} — ${this.name}.svg SKIPPED (visible skip)`);
      return written;
    }
    const svgDir = layout.packageFolder('src', 'svg').path;
    fs.mkdirSync(svgDir, { recursive: true });
    const svg = `${svgDir}/${this.name}.svg`;
    fs.writeFileSync(svg, await server.svg(this.toSource()));
    written.push(svg);
    return written;
  }

  static start(argv = globalThis.process?.argv ?? [], entry = import.meta.url) {
    if (!super.start(argv, entry)) return false;
    void new M1Sample()
      .init()
      .fromModel()
      .generate()
      .then((paths) => paths.forEach((p) => console.log(p)));
    return true;
  }

  defaults() {
    return {
      name: 'Web4MDA-sample',
      level: '',
      language: '',
      namespace: '',
    };
  }

  implemented(u) {
    const declared = Reflect.get(u.constructor, 'implements');
    return Array.isArray(declared) ? declared : [];
  }

  declaresFile(u) {
    return this.implemented(u).includes(File);
  }

  declaresFolder(u) {
    return this.implemented(u).includes(Folder);
  }

  containments(u) {
    const models = new M1Catalog().init().classes();
    return this.ends(models, u.constructor.name, []);
  }

  ends(models, name, found) {
    const c = models.find((m) => m.name === name);
    if (name === '' || c === undefined) return found;
    found.push(...c.relationships.filter((r) => r.kind === 'contains' && !found.some((e) => e.name === r.name)));
    return this.ends(models, c.superclass.replace(/<.*>$/, ''), found);
  }

  held(u, end) {
    const value = Reflect.get(u, end);
    return Array.isArray(value) ? value.filter((v) => v instanceof UcpUnit) : [];
  }
}

M1Sample.start();
