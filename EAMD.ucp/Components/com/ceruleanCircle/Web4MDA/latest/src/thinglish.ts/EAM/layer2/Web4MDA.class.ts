import { DefaultFile } from '../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/DefaultFile.class.js';
import { DefaultFolder } from '../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/DefaultFolder.class.js';
import { NodeShell } from './NodeShell.class.js';
import { NpmPackage } from '../../../../../NpmPackage/latest/src/thinglish.ts/EAM/layer2/NpmPackage.class.js';
import { PlantUmlServer } from '../../../../../PlantUmlServer/latest/src/thinglish.ts/EAM/layer2/PlantUmlServer.class.js';
import { UcpComponent } from './UcpComponent.class.js';
import { Web4MDAModel } from '../layer3/Web4MDAModel.class.js';

export class Web4MDA extends UcpComponent<Web4MDAModel> {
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

  get isNode(): boolean {
    return globalThis.process?.versions?.node !== undefined;
  }

  private shell(): NodeShell | undefined {
    return this.isNode ? new NodeShell().init() : undefined;
  }

  async install(): Promise<boolean> {
    const shell = this.shell();
    return shell === undefined ? false : await shell.install();
  }

  async generate(): Promise<string[]> {
    const shell = this.shell();
    if (shell === undefined) return [];
    for (const step of this.steps) {
      const status = await shell.run(`node --import tsx ${step}`);
      if (status !== 0) throw new Error(`Web4MDA.generate: ${step} exited ${status}`);
    }
    return this.targets; // every step exited 0: the step list IS the proof — nothing reads the output back (spec 12 AC6)
  }

  get steps(): string[] {
    return [
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts',
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/src/ts/EAM/layer2/M2OoshClass.ts',
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts',
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1ComponentView/latest/src/ts/EAM/layer2/M1ComponentView.ts',
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Sample/latest/src/ts/EAM/layer2/M1Sample.ts'
    ];
  }

  get targets(): string[] {
    return ['EAMD.ucp/Components'];
  }

  async compile(): Promise<number> {
    return this.command('tsc -p tsconfig.json');
  }

  async typecheck(): Promise<number> {
    return this.command('tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json');
  }

  async test(files: readonly string[] = []): Promise<number> {
    return this.command(['npx vitest run', ...files].join(' '));
  }

  async verify(files: readonly string[] = []): Promise<boolean> {
    const status = await this.test(files);
    const node = globalThis.process;
    if (node !== undefined) node.exitCode = status;
    return status === 0;
  }

  async clean(): Promise<number> {
    return this.command('rm -rf dist gen');
  }

  private async command(command: string): Promise<number> {
    const shell = this.shell();
    return shell === undefined ? 1 : await shell.run(command);
  }

  npmPackage(): NpmPackage {
    return NpmPackage.of();
  }

  async main(): Promise<boolean> {
    if (this.isNode) console.log(await this.npmPackage().write());
    if (!(await this.install())) return false;
    if (this.isNode && !(await this.plantUml())) return false;
    const written = await this.generate();
    console.log(this.describe());
    console.log(`${written.length} generated targets`);
    return written.length === this.targets.length;
  }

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

  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    if (!super.start(argv, entry)) return false;
    const mda = new Web4MDA().init();
    Web4MDA.running = argv[2] === 'test' ? mda.verify(argv.slice(3)) : mda.main();
    return true;
  }
}

Web4MDA.start();
