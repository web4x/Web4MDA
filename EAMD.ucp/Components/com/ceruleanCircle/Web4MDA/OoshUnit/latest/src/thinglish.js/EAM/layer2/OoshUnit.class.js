import { Model } from '../../../../../../latest/src/thinglish.js/EAM/layer3/Model.class.js';
import { NodeJSFile } from '../../../../../../DefaultFile/latest/src/thinglish.js/EAM/layer2/NodeJSFile.class.js';
import { OoshUnitModel } from '../layer3/OoshUnitModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class OoshUnit extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.OoshUnit';
  }

  static get typeArguments() {
    return { UcpComponent: [OoshUnitModel] };
  }

  render(model) {
    const json = model.toJSON();
    return Object.entries(json)
      .filter(([, value]) => value !== undefined) // an UNSET reference is OMITTED: the form JSON.stringify already writes (I6.4, model-json AC12)
      .map(([key, value]) => `${key}=${this.quote(JSON.stringify(value))}`)
      .join('\n')
      .concat('\n');
  }

  parse(text, model) {
    const declared = new Set(Object.keys(model.toJSON())); // from the LIVE instance prototype (R3: generated-from-model, never parsed-from-source)
    for (let k = model.constructor; k !== null; k = Object.getPrototypeOf(k)) { // ior.md rule 6 (R5): a SET reference end carries its tagged components BESIDE its IOR string - exactly the keys Model.init consumes, derived from the model's own referenceEnds
      const own = Object.getOwnPropertyDescriptor(k, 'referenceEnds');
      for (const end of Object.keys(own === undefined || own.get === undefined ? {} : own.get.call(k))) declared.add(Model.companionKeyOf(end));
    }
    const json = Object.create(null);
    for (const raw of text.split('\n')) {
      const line = raw.trim();
      if (line === '' || line.startsWith('#')) continue; // comments + blanks are allowed (§4a AC-R1)
      const assignment = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (assignment === null) throw new Error(`OoshUnit.parse: not a unit — executable (non-assignment) line refused: ${line}`);
      const key = assignment[1] ?? '';
      if (!declared.has(key)) throw new Error(`OoshUnit.parse: undeclared key '${key}' for ${model.constructor.name} — refuse rather than guess (§4a AC-R3)`);
      json[key] = JSON.parse(this.unquote(assignment[2] ?? '', line));
    }
    return model.init(json);
  }

  async parseFile(path, model) {
    if (path === '') throw new Error('OoshUnit.parseFile: no unit path given — the path is a required parameter, there is no machine default (§4a AC-R5)');
    const file = new NodeJSFile().init({
      name: path,
    });
    if (!(await file.exists())) throw new Error(`OoshUnit.parseFile: no unit at ${path}`);
    return this.parse(await file.read(), model);
  }

  async writeFile(model, path) {
    if (path === '') throw new Error('OoshUnit.writeFile: no unit path given — the path is a required parameter (§4a AC-R5)');
    const file = new NodeJSFile().init({
      name: path,
    });
    await file.writeAtomic(this.render(model));
    return file.path;
  }

  quote(s) {
    return `'${s.replaceAll("'", "'\\''")}'`;
  }

  unquote(rhs, line) {
    if (rhs.length >= 2 && rhs.startsWith("'") && rhs.endsWith("'")) return rhs.slice(1, -1).replaceAll("'\\''", "'");
    if (rhs.length >= 2 && rhs.startsWith('"') && rhs.endsWith('"')) return rhs.slice(1, -1);
    throw new Error(`OoshUnit.parse: value is not a quoted unit value: ${line}`);
  }

  static start(argv = globalThis.process?.argv ?? [], entry = import.meta.url) {
    return super.start(argv, entry);
  }
}

OoshUnit.start();
