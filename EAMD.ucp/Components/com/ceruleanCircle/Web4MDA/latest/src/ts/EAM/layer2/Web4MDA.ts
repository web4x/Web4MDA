import { DefaultFile } from '../../../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../../../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { NodeShell } from './NodeShell.js';
import { NpmPackage } from '../../../../../NpmPackage/latest/src/ts/EAM/layer2/NpmPackage.js';
import { PlantUmlServer } from '../../../../../PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { UcpComponent } from './UcpComponent.js';
import { Web4MDAModel } from '../layer3/Web4MDAModel.js';

/**
 * Web4MDA — Web4 Model-Driven Architecture, and the ONE entry point of this repository (spec/bootstrap.md):
 * `npm start` is the only verb a user must know — no `npm i`, no `npm run build`, no spread scripts. What used
 * to be a flock of npm scripts are METHODS here: `install()`, `generate()`, `build()`, `typecheck()`, `test()`,
 * `clean()`; every step is awaited and every return value honoured.
 * Radical OOP: every domain concept is a class owning its data AND its behaviour; the class starts itself.
 * Environment-agnostic: this module carries NO static `node:` import — Node-only capability is reached through
 * a dynamic import of `NodeShell` behind an environment guard, so the generated JS stays browser-clean.
 */
export class Web4MDA extends UcpComponent<Web4MDAModel> {
  /** The work `start()` set in motion, so a caller (or a gate) can await the whole chain. */
  static running: Promise<boolean> | undefined = undefined;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [Web4MDAModel] };
  }

  describe(): string {
    if (!this.isInitialized) return 'Web4MDA (uninitialized)';
    return `${this.name} v${this.model.version ?? ''}`;
  }

  /**
   * The sample at M0 (Tron: "let Web4MDA create a sample md file in a folder"): a DefaultFolder `sample` holding
   * one DefaultFile `readme.md` among its `children`. Units, so uuids — minted ONCE here (no store yet), never per run.
   */
  sample(): DefaultFolder {
    const folder = new DefaultFolder().init({
      uuid: '5b1c2e0a-7d3f-4c8e-9a61-2f0b7c4d8e13',
      name: 'sample',
    });
    return folder.add(
      new DefaultFile().init({
        uuid: 'c9e4f7a2-1b6d-4e0f-8c35-7a2d9b1e6f04',
        name: 'readme.md',
      }),
    );
  }

  /** Is Node-only capability available here? (`false` in a browser — nothing below is attempted.) */
  get isNode(): boolean {
    return globalThis.process?.versions?.node !== undefined;
  }

  /**
   * The Node-only side of this component — `undefined` in a browser. `NodeShell` is imported statically and is
   * browser-safe by construction: IT reaches every `node:` module through a dynamic import behind its own guard,
   * so this module's import graph stays clean (bootstrap.md rule 3).
   */
  private shell(): NodeShell | undefined {
    return this.isNode ? new NodeShell().init() : undefined;
  }

  /** Ensures this component's own npm units are present (bootstrap.md rule 5). */
  async install(): Promise<boolean> {
    const shell = this.shell();
    return shell === undefined ? false : await shell.install();
  }

  /**
   * Every generation target of this repository, in order, EVERY STEP AWAITED (bootstrap.md rule 2):
   * the catalogued classes in all languages, the OOSH target, the class graphs, the sample.
   * Answers the produced targets — proven by every step exiting 0, never by probing the output (spec 12 AC6); in a browser
   * it answers none and touches nothing.
   */
  async generate(): Promise<string[]> {
    const shell = this.shell();
    if (shell === undefined) return [];
    for (const step of this.steps) {
      const status = await shell.run(`node --import tsx ${step}`);
      if (status !== 0) throw new Error(`Web4MDA.generate: ${step} exited ${status}`);
    }
    return this.targets; // every step exited 0: the step list IS the proof — nothing reads the output back (spec 12 AC6)
  }

  /** The four generation steps, in order — the former `generate` chain, owned here instead of by package.json. */
  get steps(): string[] {
    return [
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts',
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/src/ts/EAM/layer2/M2OoshClass.ts',
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts',
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1ComponentView/latest/src/ts/EAM/layer2/M1ComponentView.ts',
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Sample/latest/src/ts/EAM/layer2/M1Sample.ts'
    ];
  }

  /** What every step together must have produced: the repository's component tree (spec 12 rule 6) — every generated language lives in its component. */
  get targets(): string[] {
    return ['EAMD.ucp/Components'];
  }

  /** `tsc -p tsconfig.json` — the former `build` script, as a method (`compile`, since `build` is the framework's model-builder). */
  async compile(): Promise<number> {
    return this.command('tsc -p tsconfig.json');
  }

  /** The former `typecheck` script, as a method. */
  async typecheck(): Promise<number> {
    return this.command('tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json');
  }

  /** The suite (or the given test files), answering the TEST RUNNER's own exit code — never a bootstrap status. */
  async test(files: readonly string[] = []): Promise<number> {
    return this.command(['npx vitest run', ...files].join(' '));
  }

  /**
   * What `npm test` does (rule 1 + AC19): the units are already provisioned by stage 0 through the SAME path as
   * `npm start`; this runs the suite and hands the runner's exit code to the process. It deliberately does NOT
   * regenerate `package.json` or any target — testing never mutates the committed tree (AC19c).
   */
  async verify(files: readonly string[] = []): Promise<boolean> {
    const status = await this.test(files);
    const node = globalThis.process;
    if (node !== undefined) node.exitCode = status;
    return status === 0;
  }

  /** The former `clean` script, as a method. */
  async clean(): Promise<number> {
    return this.command('rm -rf dist gen');
  }

  /** Runs one command through the Node 22 shim; `1` (failure) where there is no Node. */
  private async command(command: string): Promise<number> {
    const shell = this.shell();
    return shell === undefined ? 1 : await shell.run(command);
  }

  /** This component's npm package as a unit — its model is the source of truth for `package.json` (rule 5). */
  npmPackage(): NpmPackage {
    return NpmPackage.of();
  }

  /**
   * What `npm start` does, in the ORDER the contract fixes (bootstrap.md): (1) regenerate `package.json` FROM THE
   * MODEL, so that (2) `install` provisions the dependency UNITS rather than yesterday's strings, and only then
   * (3) generate every target. A later "optimization" that installed before regenerating would quietly install
   * the old file — which is why the order is a contract rule and not an implementation detail.
   */
  async main(): Promise<boolean> {
    if (this.isNode) console.log(await this.npmPackage().write());
    if (!(await this.install())) return false;
    if (this.isNode && !(await this.plantUml())) return false;
    const written = await this.generate();
    console.log(this.describe());
    console.log(`${written.length} generated targets`);
    return written.length === this.targets.length;
  }

  /**
   * The PlantUML server is a crucial dependency (Tron): ensured BEFORE generate by its ONE owner, `PlantUmlServer.ensure()`.
   * A failure is ONE named line and a failing exit code, never a stack trace.
   */
  private async plantUml(): Promise<boolean> {
    const server = new PlantUmlServer().init();
    try {
      console.log(`PlantUML server: ${await server.ensure()} at ${server.url}`);
      return true;
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error));
      const node = globalThis.process;
      if (node !== undefined) node.exitCode = 1;
      return false;
    }
  }

  /**
   * The process constructor (radical-oop §4) and this class's type-initialisation — ONE method
   * (bootstrap.md rule 6/AC8): `super.start()` does the type-init and answers the entry guard; only the entry
   * point runs the work. The chain is exposed as `Web4MDA.running` so nothing has to guess when it is done.
   * The verb after the entry path selects the act (rule 1): none → `main()` (`npm start`), `test` → `verify()`.
   */
  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    if (!super.start(argv, entry)) return false;
    const mda = new Web4MDA().init();
    Web4MDA.running = argv[2] === 'test' ? mda.verify(argv.slice(3)) : mda.main();
    return true;
  }
}

Web4MDA.start();
