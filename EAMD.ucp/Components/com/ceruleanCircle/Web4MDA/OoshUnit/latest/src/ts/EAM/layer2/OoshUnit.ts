import type { Init } from '../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { Model } from '../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { NodeJSFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer2/NodeJSFile.js';
import { OoshUnitModel } from '../layer3/OoshUnitModel.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * OoshUnit — the OOSH `.env` scenario unit as a CLASS (Tron: a unit IS a unit class; MimeType-class-first:
 * the format class owns its own parser AND its render/load-save). It is the sh-format twin of `Model.toJSON()` /
 * `Model.init(json)` (spec/oosh-mda.md §4a, spec/model-json.md): `render(model)` writes a model to a `.env` unit,
 * `parse(text, model)` reads a `.env` unit back into a rehydrated model. Both directions live here so R4's
 * round-trip is inside ONE class.
 *
 * The unit is PURE DATA: one `KEY='<json>'` line per attribute, the value being exactly the scenario-unit JSON
 * of that attribute (`JSON.stringify`) — the SAME JSON format as the prettified `init({…})` units, decomposed
 * per attribute into sh-sourceable assignments (one-store: a transport of the one JSON, never a parallel format).
 * The reader reads a unit INTO a model; it never becomes the store (one-store iii stays held).
 *
 * A catalogued M1 class in `src/` (spec/eamd-ucp.md AC1): like every `src/` class it carries NO static `node:`
 * import (bootstrap rule 3 — the generated JS stays browser-clean), so LOAD/SAVE go through the file units
 * (`NodeJSFile`/`NodeJSFolder`, spec/component-model.md rule 2) and are therefore async; `render`/`parse` are pure text and stay synchronous.
 */
export class OoshUnit extends UcpComponent<OoshUnitModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.OoshUnit';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [OoshUnitModel] };
  }

  /** WRITE — a model → a `.env` unit. Each `toJSON()` attribute → `KEY='<JSON.stringify(value)>'`, stable order (§4a R4). */
  render(model: Model): string {
    const json = model.toJSON();
    return Object.entries(json)
      .filter(([, value]) => value !== undefined) // an UNSET reference is OMITTED: the form JSON.stringify already writes (I6.4, model-json AC12)
      .map(([key, value]) => `${key}=${this.quote(JSON.stringify(value))}`)
      .join('\n')
      .concat('\n');
  }

  /**
   * READ — a `.env` unit → the rehydrated `model` (the sh twin of `init(json)`, §4a R2). The mapping is DERIVED
   * from the model's own declared attributes (R3), never a hand table; an executable (non-assignment) line (R1)
   * or an undeclared key (R3) is a LOUD, NAMED error, never a silent skip. Returns the same `model`, populated.
   */
  parse<M extends Model>(text: string, model: M): M {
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
    return model.init(json as Init<M>);
  }

  /** LOAD — read the unit at `path` (REQUIRED, no default — §4a AC-R5) into `model`. Missing path = a loud, named error. */
  async parseFile<M extends Model>(path: string, model: M): Promise<M> {
    if (path === '') throw new Error('OoshUnit.parseFile: no unit path given — the path is a required parameter, there is no machine default (§4a AC-R5)');
    const file = new NodeJSFile().init({
      name: path,
    });
    if (!(await file.exists())) throw new Error(`OoshUnit.parseFile: no unit at ${path}`);
    return this.parse(await file.read(), model);
  }

  /** SAVE — write `model` as a `.env` unit to `path` (REQUIRED, no default). */
  async writeFile(model: Model, path: string): Promise<string> {
    if (path === '') throw new Error('OoshUnit.writeFile: no unit path given — the path is a required parameter (§4a AC-R5)');
    const file = new NodeJSFile().init({
      name: path,
    });
    await file.writeAtomic(this.render(model));
    return file.path;
  }

  /** sh single-quote wrapping with the `'\''` escape so a value may contain a single quote (an apostrophe in a description). */
  private quote(s: string): string {
    return `'${s.replaceAll("'", "'\\''")}'`;
  }

  /** Reverse of `quote`: a single- or double-quoted value; a bare (unquoted) value is refused as not-a-unit-value. */
  private unquote(rhs: string, line: string): string {
    if (rhs.length >= 2 && rhs.startsWith("'") && rhs.endsWith("'")) return rhs.slice(1, -1).replaceAll("'\\''", "'");
    if (rhs.length >= 2 && rhs.startsWith('"') && rhs.endsWith('"')) return rhs.slice(1, -1);
    throw new Error(`OoshUnit.parse: value is not a quoted unit value: ${line}`);
  }

  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    return super.start(argv, entry);
  }
}

OoshUnit.start();
