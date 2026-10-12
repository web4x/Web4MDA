import { NodeShell } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/NodeShell.class.js';
import { NodeJSFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/NodeJSFolder.class.js';
import { NpmDependency } from '../../../../../../NpmDependency/latest/src/thinglish.ts/EAM/layer2/NpmDependency.class.js';
import { NpmPackageModel } from '../layer3/NpmPackageModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export class NpmPackage extends UcpComponent<NpmPackageModel> {
  private dependencyUnits: NpmDependency[] = [];
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.NpmPackage';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [NpmPackageModel] };
  }

  get dependencies(): NpmDependency[] {
    return this.dependencyUnits;
  }

  depend(dependency: NpmDependency): this {
    this.dependencyUnits.push(dependency);
    return this;
  }

  get seed(): string[] {
    return ['name', 'type', 'engines.node', 'scripts.start'];
  }

  missingSeed(json: Record<string, unknown>): string[] {
    const flat = Object.fromEntries(Object.entries(json).flatMap((e) => (typeof e[1] === 'object' && e[1] !== null ? Object.entries(e[1]).map((i) => [`${e[0]}.${i[0]}`, i[1]]) : [[e[0], e[1]]])));
    return this.seed.filter((path) => typeof flat[path] !== 'string' || flat[path] === '');
  }

  toPackageJson(): Record<string, unknown> {
    const m = this.model;
    const dev = Object.fromEntries(this.dependencies.filter((d) => d.isDev).sort((a, b) => a.name.localeCompare(b.name)).map((d) => [d.name, d.range]));
    const prod = Object.fromEntries(this.dependencies.filter((d) => !d.isDev).sort((a, b) => a.name.localeCompare(b.name)).map((d) => [d.name, d.range]));
    const name = this.name;
    return {
      name,
      version: m.version ?? '',
      description: m.description ?? '',
      ['private']: m.isPrivate !== false,
      license: m.license ?? '',
      type: m.moduleType ?? 'module',
      main: m.main ?? '',
      types: m.types ?? '',
      engines: { node: m.engineNode ?? '' },
      scripts: { start: m.startCommand ?? '', test: m.testCommand ?? '' },
      ...(Object.keys(prod).length > 0 ? { dependencies: prod } : {}),
      ...(Object.keys(dev).length > 0 ? { devDependencies: dev } : {}),
    };
  }

  render(): string {
    return `${JSON.stringify(this.toPackageJson(), undefined, 2)}\n`;
  }

  async write(root?: string): Promise<string> {
    const json = this.toPackageJson();
    const missing = this.missingSeed(json);
    if (missing.length > 0) throw new Error(`NpmPackage.write: REFUSED — the render is missing seed field(s) ${missing.join(', ')}; package.json left unchanged`);
    const directory = new NodeJSFolder().init({
      name: root ?? (await new NodeShell().init().root()),
    });
    const manifest = directory.file('package.json');
    await manifest.writeAtomic(this.render()); // temp beside it + rename: a reader never sees a half-written manifest
    return manifest.path;
  }

  static of(): NpmPackage {
    const pkg = new NpmPackage().init({
      uuid: 'b0e0b0f2-6a14-4de5-9c6f-3a1d5c0b7e41',
      name: 'web4mda',
      description: 'Web4 Model-Driven Architecture',
      version: '0.1.0',
      license: 'UNLICENSED',
      main: 'dist/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.js',
      types: 'dist/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.d.ts',
      engineNode: '>=22.12.0',
      startCommand: "node scripts/node22.mjs 'node scripts/bootstrap.mjs'",
      testCommand: "node scripts/node22.mjs 'node scripts/bootstrap.mjs test'",
      isPrivate: true,
      moduleType: 'module',
    });
    for (const dependency of [
      NpmPackage.dependency('4a3c1f90-2b57-4e8a-9d31-6c0f2b8e5a17', '@types/node', '^26.5.1'),
      NpmPackage.dependency('0eaa0f07-a0b9-4804-abaf-6a19eced8537', 'esbuild', '^0.28.2'),
      NpmPackage.dependency('7d2e8b41-9c05-4f63-8a27-1e5b3d9c6f02', 'tsx', '^4.23.13'),
      NpmPackage.dependency('e1f5a63c-4d82-4b09-95ae-2c7b8f0d31a6', 'typescript', '^7.0.2'),
      NpmPackage.dependency('3c9b7e05-8f21-4a6d-b4e3-7d0a1c5f9b28', 'vitest', '^5.0.0'),
    ])
      pkg.depend(dependency);
    return pkg;
  }

  static dependency(uuid: string, name: string, range: string): NpmDependency {
    return new NpmDependency().init({
      uuid: uuid,
      name: name,
      range: range,
      isDev: true,
    });
  }

  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    return super.start(argv, entry);
  }
}

NpmPackage.start();
