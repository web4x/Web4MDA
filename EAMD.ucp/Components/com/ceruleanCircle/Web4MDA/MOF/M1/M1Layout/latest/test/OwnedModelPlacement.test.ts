// test-subject: M1Layout — the class this file tests (H5m: placement is derived from the unit; the name does not say it)
import { Child } from '../../../../../latest/test/Child.js';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../src/ts/EAM/layer2/M1Layout.js';

/**
 * oopTester I5 gate — ruling A + rule 4 (b): a model whose SOLE user is a component is OWNED by it and sits IN that component's
 * folder (`<…>/<Owner>/latest/model/`), wherever the owner lives — at the Package root or inside a sub-package (the I5 regression:
 * RepositoryIdModel / ObjectKeyModel / InternetProfileModel / SecureTransportModel left in `Ior/latest` while their owners sit in
 * `Ior/<Owner>/latest`). The ORACLE reads only the committed TEXT — `git ls-files` + each Definition's stored dependency facts (ImportModel text until U1 S3) — never
 * the layout code it judges (an oracle must not embody the mechanism). Whole tree, every model: scan the hazard, not the actors.
 */
class OwnedModels {
  private files: string[] = [];
  constructor() {}
  init(): this {
    this.files = Child.execFileSync('git', ['ls-files', 'EAMD.ucp'], { encoding: 'utf8', maxBuffer: Infinity }).split('\n').filter((f) => f !== ''); // no ceiling: the EAMD.ucp list grows past 1 MiB
    return this;
  }
  /** class name -> its Definition path */
  private get definitions(): Map<string, string> {
    const defs = new Map<string, string>();
    for (const f of this.files) {
      const m = /\/model\/([A-Za-z0-9]+)Definition\.ts$/.exec(f);
      if (m?.[1] !== undefined) defs.set(m[1], f);
    }
    return defs;
  }
  /** component name -> its own `<…>/<Component>/latest` folder (a component's Definition sits in its OWN folder) */
  private get components(): Map<string, string> {
    const dirs = new Map<string, string>();
    for (const f of this.files) {
      const m = /^(.*\/([A-Za-z0-9]+)\/latest)\/model\/\2Definition\.ts$/.exec(f);
      if (m?.[1] !== undefined && m[2] !== undefined) dirs.set(m[2], m[1]);
    }
    return dirs;
  }
  /** every model with exactly ONE user that is a component: { model, owner, ownerDir, modelPath } */
  get owned(): { model: string; owner: string; ownerDir: string; modelPath: string }[] {
    const defs = this.definitions;
    const comps = this.components;
    const texts = new Map([...defs].map(([c, f]) => [c, readFileSync(f, 'utf8')]));
    const result: { model: string; owner: string; ownerDir: string; modelPath: string }[] = [];
    for (const [model, modelPath] of defs) {
      if (!model.endsWith('Model')) continue;
      // U1 S3 ruling (oopPO 2026-10-14, cond 2): a model's USERS were read from the authored ImportModel text (gone); the same fact,
      // committed, is the class's STORED dependency unit - still the Definition TEXT, still never the producer's code
      const users = [...texts].filter(([c, t]) => c !== model && new RegExp(`new RelationshipModel\\(\\)\\.init\\(\\{[^}]*kind: 'dependency',[^}]*target: '${model}'`, 's').test(t)).map(([c]) => c);
      const owner = users.length === 1 ? users[0] : undefined;
      const ownerDir = owner === undefined ? undefined : comps.get(owner);
      if (owner !== undefined && ownerDir !== undefined) result.push({ model, owner, ownerDir, modelPath });
    }
    return result;
  }
}

describe('OWNED MODEL PLACEMENT (ruling A + rule 4 b): a sole-user model sits in its owner component folder', () => {
  it('non-vacuous: owned models exist, including the IOR ones', () => {
    const owned = new OwnedModels().init().owned.map((o) => o.model);
    expect(owned.length, 'owned models found').toBeGreaterThan(10);
    expect(owned, 'the IOR owned models are in scope').toEqual(expect.arrayContaining(['RepositoryIdModel', 'ObjectKeyModel', 'InternetProfileModel', 'SecureTransportModel']));
  });

  it('EVERY owned model sits in its owner folder — named when it does not', () => {
    const away = new OwnedModels()
      .init()
      .owned.filter((o) => !o.modelPath.startsWith(`${o.ownerDir}/model/`))
      .map((o) => `${o.model} (owner ${o.owner} at ${o.ownerDir.replace(/^.*\/Web4MDA\//, '')}, model at ${o.modelPath.replace(/^.*\/Web4MDA\//, '').replace(/\/model\/.*$/, '')})`);
    expect(away).toEqual([]);
  });
});

/**
 * oopTester I5c scrutiny 1 (oopPO): on 76661a2 ownership at the ROOT was right BY ACCIDENT — the root container is EMPTY, so the
 * old rule (container first) fell through to the owner. Seed: a root owner's model placed in a NON-EMPTY container. The owner must
 * still hold it (measured: 76661a2 answers the container 'Ior' for both seeds; 01eb157 answers the owners).
 */
class Replaced {
  private namespaces: Record<string, string> = {};
  constructor() {}
  init(namespaces: Record<string, string>): this {
    this.namespaces = namespaces;
    return this;
  }
  layout(): { catalog: M1Catalog; layout: M1Layout } {
    const ns = this.namespaces;
    const catalog = new (class extends M1Catalog {
      override classes(): ClassModel[] {
        const fresh = super.classes();
        for (const k of fresh) k.namespace = ns[k.name] ?? k.namespace;
        return fresh;
      }
    })().init();
    return { catalog, layout: M1Layout.pathsOnly(catalog) };
  }
}

describe('OWNED MODEL PLACEMENT · scrutiny 1 (oopTester): ownership is NOT an accident of an empty root container', () => {
  beforeAll(async () => {
    await M1Catalog.load();
  });

  it('a ROOT owner\'s model placed in a NON-EMPTY container still follows its owner — never the container', () => {
    const ior = `${new M1Catalog().init().packageQualifiedName()}.Ior`; // rule 7a: rooted at the reader's qualified name
    const seed = { PackageModel: ior, LinkModel: ior };
    const { catalog, layout } = new Replaced().init(seed).layout();
    const owners = Object.keys(seed).map((name) => `${name} -> ${layout.ownerOf(catalog.classNamed(name))} (container ${layout.containerOf(catalog.classNamed(name))})`);
    expect(owners).toEqual(['PackageModel -> Package (container Ior)', 'LinkModel -> Link (container Ior)']);
  });
});
