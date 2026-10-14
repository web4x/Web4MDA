// test-subject: RepositoryId — H5m-3 rev 3: subject by ASSERTIONS
import { Child } from '../../../../latest/test/Child.js';
import { readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ClassModel } from '../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import { TaggedComponent } from '../../../latest/src/ts/EAM/layer2/TaggedComponent.js';
import { TaggedProfile } from '../../../latest/src/ts/EAM/layer2/TaggedProfile.js';
import { M1Catalog } from '../../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { RepositoryId } from '../src/ts/EAM/layer2/RepositoryId.js';
import { Scratch as ScratchRoot } from '../../../../latest/test/Scratch.js'; // aliased: this file declares its own local Scratch

const MOVED = 'RepositoryId';
const DEFINITION = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Ior/RepositoryId/latest/model/RepositoryIdDefinition.ts'; // post-I5: X sits IN Ior
// ruling A (I5c): X's SOLE-user model is OWNED by X and sits in X's folder — move() carries it in the SAME mutation
const OWNED = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Ior/RepositoryId/latest/model/RepositoryIdModelDefinition.ts';

/**
 * A SCRATCH clone of the committed tree (a gate never real-saves on the served repo): move() + the real generate run there,
 * in a CHILD process, exactly as a user would — `npm start` is the generate.
 */
class Scratch {
  private root = '';
  constructor() {}
  init(): this {
    this.root = new ScratchRoot().at(import.meta.url).fixture('web4mda-move');
    Child.execFileSync('git', ['clone', '-q', '--no-hardlinks', process.cwd(), this.root]);
    symlinkSync(`${process.cwd()}/node_modules`, `${this.root}/node_modules`);
    writeFileSync(`${this.root}/.git/info/exclude`, 'node_modules\n'); // the shared install is not part of the tree under test
    return this;
  }
  get dir(): string {
    return this.root;
  }
  /** Runs `new <MOVED>().move(target, catalog)` in the scratch tree. */
  move(target: string): void {
    const driver = `${this.root}/move-driver.tmp.ts`;
    writeFileSync(
      driver,
      [
        "const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';",
        'const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);',
        'const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);',
        'await M1Catalog.load();',
        'const catalog = new M1Catalog().init();',
        'await M1Layout.load(catalog);',
        `const held = catalog.homeLayout('').classFolder('${MOVED}', 'ts').path; // WHERE it lives now — the layout says, never a remembered path`,
        `const { ${MOVED} } = await import(\`./\${held}/${MOVED}.js\`);`,
        `console.log(JSON.stringify(await new ${MOVED}().move(${JSON.stringify(target)}, catalog)));`,
      ].join('\n'),
    );
    try {
      Child.execFileSync(process.execPath, ['--import', 'tsx', driver], { cwd: this.root, stdio: 'pipe' }); // the tsx LOADER, never the CLI: the CLI opens an IPC socket whose path libuv truncates past 108 bytes (H5x)
    } finally {
      rmSync(driver);
    }
  }
  generate(): void {
    Child.execFileSync('npm', ['start'], { cwd: this.root, stdio: 'pipe' });
  }
  git(...args: string[]): string {
    return Child.execFileSync('git', ['-C', this.root, ...args], { encoding: 'utf8' });
  }
  drop(): void {
    rmSync(this.root, { recursive: true, force: true });
  }
}

describe('plan d729ecd I4 — UcpComponent.move(target): a PURE STATE CHANGE of the model JSON, realised by generate', () => {
  const scratch = new Scratch();
  beforeAll(() => {
    scratch.init();
  }, 120000);
  afterAll(() => scratch.drop());

  it('move(X -> out of Ior) changes exactly X\'s Definition AND its owned model\'s (ruling A: same mutation) — each ONE value, INSIDE its JSON literal', () => {
    scratch.move('');
    expect(scratch.git('status', '--porcelain').split('\n').filter((l) => l !== '').sort()).toEqual([` M ${DEFINITION}`, ` M ${OWNED}`].sort());
    for (const file of [DEFINITION, OWNED]) {
      const text = readFileSync(`${scratch.dir}/${file}`, 'utf8').split('\n');
      const open = text.findIndex((l) => l === '    return new ClassModel().init({') + 1;
      const close = text.findIndex((l, i) => i > open && l === '    });') + 1;
      const hunks = [...scratch.git('diff', '-U0', '--', file).matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)].map((m) => [Number(m[1]), Number(m[2] ?? '1')] as const);
      expect(hunks.length, file).toBeGreaterThan(0);
      for (const [start, count] of hunks) {
        expect(start, `${file}: hunk inside the literal`).toBeGreaterThan(open);
        expect(start + count - 1, `${file}: hunk inside the literal`).toBeLessThan(close);
      }
      const changed = scratch.git('diff', '-U0', '--', file).split('\n').filter((l) => /^[-+] /.test(l)); // I4c: the diff is ONE value
      const root = new M1Catalog().init().packageQualifiedName(); // rule 7a: the root is ASKED of the reader, never typed
      expect(changed, file).toEqual([`-      namespace: '${root}.Ior',`, `+      namespace: '${root}',`]);
    }
  }, 120000);

  it('the next generate REALISES the move; move(X -> back) + generate returns the tree BYTE-IDENTICAL (round trip)', () => {
    scratch.generate();
    const moved = scratch.git('status', '--porcelain');
    expect(moved, 'generate relocated X OUT of Ior: its new home appears').toMatch(new RegExp(`^\\?\\? EAMD\\.ucp/Components/com/ceruleanCircle/Web4MDA/${MOVED}/`, 'm'));
    expect(moved, 'and its Ior home is gone').toMatch(new RegExp(`^ D EAMD\\.ucp/Components/com/ceruleanCircle/Web4MDA/Ior/${MOVED}/`, 'm'));
    scratch.move('Ior');
    scratch.generate();
    expect(scratch.git('status', '--porcelain')).toBe('');
  }, 900000);
});

describe('plan d729ecd I4 — move() guards and the rule-8 assertion are FAILABLE (seeded, in process, nothing written)', () => {
  /** A catalog whose answers are seeded — move() must throw BEFORE persist() is ever reached. */
  const seeded = (dependants: string[], models: Record<string, ClassModel>): M1Catalog => {
    const real = new M1Catalog().init();
    return Object.assign(Object.create(real) as M1Catalog, {
      classNamed: (name: string) => models[name] ?? real.classNamed(name),
      dependants: () => dependants,
      persist: () => {
        throw new Error('persist reached — a guard did not fire');
      },
    });
  };

  it('into ITSELF, into a NON-component, and into its own sub-component (a cycle) all THROW', async () => {
    await M1Catalog.load();
    const catalog = new M1Catalog().init();
    await expect(new RepositoryId().move(MOVED, catalog)).rejects.toThrow(/never packaged in itself/);
    await expect(new RepositoryId().move('ClassModel', catalog)).rejects.toThrow(/is not a component/);
    // a NON-component SUBJECT throws too, symmetric with the target — never a silent no-op (oopPO I5c). The seeds are
    // oopTester's measured hazard: the abstract UNITS TaggedProfile / TaggedComponent, whose move() returned rc 0 and changed
    // nothing (rehome derived them straight back). Constructed reflectively: abstract in TS, constructible at runtime.
    for (const ctor of [TaggedProfile, TaggedComponent]) {
      const unit = Reflect.construct(ctor, []) as TaggedProfile;
      for (const target of ['', 'Ior']) await expect(unit.move(target, catalog), `${ctor.name} -> '${target}'`).rejects.toThrow(new RegExp(`the subject '${ctor.name}' is not a component`));
    }
    const packaged = catalog.classNamed('Ior'); // the seed: Ior is packaged IN RepositoryId (its ONE location fact), so RepositoryId -> Ior is a cycle
    packaged.namespace = `${catalog.packageQualifiedName()}.${MOVED}`;
    await expect(new RepositoryId().move('Ior', seeded([], { Ior: packaged }))).rejects.toThrow(/a cycle/);
    await expect(new RepositoryId().move('Ior', seeded([], {}))).rejects.toThrow(/persist reached/); // GREEN without the seed
  });

  it('a dependant whose dependency fact NAMES A LOCATION is RED (rule 8) — location-free facts pass the same check', async () => {
    await M1Catalog.load();
    const bad = new ClassModel().init({
      name: 'Bad',
      level: 'M1',
      language: '',
      namespace: '',
      relationships: [
        new RelationshipModel().init({
          name: 'uses RepositoryId',
          kind: 'dependency',
          source: '',
          target: 'RepositoryId/latest/src/ts/EAM/layer2/RepositoryId',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
      ], // U1 S2: the dependency fact is the STORED relationship — the guard reads it, never the authored imports
    });
    await expect(new RepositoryId().move('Ior', seeded(['Bad'], { Bad: bad }))).rejects.toThrow(/names a location .* rule 8/);
    const good = new ClassModel().init({
      name: 'Good',
      level: 'M1',
      language: '',
      namespace: '',
      relationships: [
        new RelationshipModel().init({
          name: 'uses RepositoryId',
          kind: 'dependency',
          source: '',
          target: 'RepositoryId',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
      ], // U1 S2: the dependency fact is the STORED relationship — the guard reads it, never the authored imports
    });
    await expect(new RepositoryId().move('Ior', seeded(['Good'], { Good: good }))).rejects.toThrow(/persist reached/); // passed every check
  });
});
