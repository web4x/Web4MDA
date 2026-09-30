import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import { ItemModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ItemModel.js';
import { NpmDependency } from '../Components/com/ceruleanCircle/Web4MDA/NpmDependency/latest/src/ts/EAM/layer2/NpmDependency.js';
import { NpmPackage } from '../Components/com/ceruleanCircle/Web4MDA/NpmPackage/latest/src/ts/EAM/layer2/NpmPackage.js';
import { NpmPackageModel } from '../Components/com/ceruleanCircle/Web4MDA/NpmPackage/latest/src/ts/EAM/layer3/NpmPackageModel.js';
import { RadicalOopGate } from '../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { UcpComponent } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpComponent.js';
import { UcpUnit } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpUnit.js';
import { Web4MDA } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.js';
import { Source } from './Source.js';

/** The same package with ONE field overridden — built through the public init(), never by touching a protected model. */
class Variant {
  private overrides = {};
  constructor() {}
  init(overrides: Record<string, string>): this {
    this.overrides = overrides;
    return this;
  }
  get pkg(): NpmPackage {
    const base = {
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
    };
    const p = new NpmPackage().init({ ...base, ...this.overrides });
    for (const d of NpmPackage.of().dependencies) p.depend(d);
    return p;
  }
}

describe('NpmPackage — package.json under unit management (spec/bootstrap.md rule 5, increment 2)', () => {
  it('has the radical-OOP shape; its dependencies are UNITS with uuids, not strings', () => {
    for (const ctor of [NpmPackage, NpmDependency]) expect(new RadicalOopGate().init().check(ctor), ctor.name).toEqual([]);
    const pkg = NpmPackage.of();
    expect(pkg).toBeInstanceOf(UcpComponent);
    // MEASURED, not assumed: after Design A a component implements Displayable, Component, Folder. `Unit` is NOT in
    // that list (UcpComponent's getter does not spread super.implements) — a component is a unit by TYPE instead.
    expect(NpmPackage.implements.map((i) => i.name)).toEqual(['Displayable', 'Component', 'Folder']);
    expect(pkg).toBeInstanceOf(UcpUnit);
    expect(pkg.uuid).toMatch(/^[0-9a-f-]{36}$/);
    expect(pkg.dependencies.map((d) => d.name)).toEqual(['@types/node', 'esbuild', 'tsx', 'typescript', 'vitest']); // esbuild: the placed M1Catalog's JS compile (design (a))
    for (const d of pkg.dependencies) {
      expect(d, d.name).toBeInstanceOf(NpmDependency);
      expect(d.uuid, d.name).toMatch(/^[0-9a-f-]{36}$/);
      expect(d.range, d.name).toMatch(/^\^\d/);
      expect(d.isDev, d.name).toBe(true);
    }
    expect(new Set(pkg.dependencies.map((d) => d.uuid)).size).toBe(pkg.dependencies.length); // every uuid distinct — derived, not a pinned count
  });

  it('AC2 by CONSTRUCTION: the model has no `scripts` field, only the two verb fields, so a THIRD verb is UNREPRESENTABLE — the gate is the proof, not the defence', () => {
    expect(Object.keys(new NpmPackageModel())).not.toContain('scripts');
    expect(Object.keys(new NpmPackageModel()).filter((k) => k.endsWith('Command'))).toEqual(['startCommand', 'testCommand']);
    const scripts = NpmPackage.of().toPackageJson()['scripts'] as Record<string, string>;
    expect(Object.keys(scripts)).toEqual(['start', 'test']);
    expect(scripts['test']).toBe("node scripts/node22.mjs 'node scripts/bootstrap.mjs test'");
    expect(readFileSync(new Source().init().of('NpmPackageModel'), 'utf8')).not.toMatch(/^\s+scripts/m);
  });

  it('AC5: the COMMITTED package.json is byte-identical to what the model renders', () => {
    expect(NpmPackage.of().render()).toBe(readFileSync('package.json', 'utf8'));
  });

  it('AC5 is failable: a changed model value no longer matches the committed file', () => {
    const drifted = new Variant().init({ version: '9.9.9' }).pkg;
    expect(drifted.render()).not.toBe(readFileSync('package.json', 'utf8'));
    expect(drifted.render()).toContain('"version": "9.9.9"');
  });

  it('AC6: the SEED is a SUBSET of the full render, checked by CONTENT not by key — which is what makes AC5 and AC6 cohere', () => {
    const pkg = NpmPackage.of();
    expect(pkg.seed).toEqual(['name', 'type', 'engines.node', 'scripts.start']);
    expect(pkg.missingSeed(pkg.toPackageJson())).toEqual([]);
  });

  it('AC16 is failable at CONTENT depth: a present-but-empty scripts.start or engines.node is MISSING, not satisfied', () => {
    const empty = new Variant().init({ startCommand: '' }).pkg;
    expect(empty.missingSeed(empty.toPackageJson())).toEqual(['scripts.start']);
    const noEngine = new Variant().init({ engineNode: '' }).pkg;
    expect(noEngine.missingSeed(noEngine.toPackageJson())).toEqual(['engines.node']);
    // the shallow key check this replaced accepted BOTH of these and wrote an empty entry point over a working one
  });

  it('AC17: the rendered file carries ONLY npm keys — no uuid, displayName, icon or badge (npm would carry our metadata)', () => {
    const json = NpmPackage.of().toPackageJson();
    for (const forbidden of ['uuid', 'displayName', 'icon', 'badge']) expect(Object.keys(json), forbidden).not.toContain(forbidden);
    // `description` IS a legitimate npm key, so it stays — the MDA metadata is what must not leak.
    expect(Object.keys(json)).toContain('description');
    // and the proof that the projection is NOT the model's own JSON:
    expect(Object.keys(new NpmPackageModel().toJSON())).toContain('uuid');
    expect(new NpmPackageModel()).toBeInstanceOf(ItemModel);
  });

  it('AC16: write() REFUSES a broken render and touches NO file — proven in a SCRATCH root, never against the real manifest', async () => {
    const before = readFileSync('package.json', 'utf8');
    const scratch = mkdtempSync(`${tmpdir()}/web4mda-npm-`);
    try {
      const broken = new Variant().init({ startCommand: '' }).pkg;
      await expect(broken.write(scratch)).rejects.toThrow(/REFUSED/);
      expect(existsSync(`${scratch}/package.json`), 'a refused write must leave NO file behind').toBe(false);
      expect(existsSync(`${scratch}/package.json.generated`), 'and no temp file either').toBe(false);
      const good = NpmPackage.of();
      expect(await good.write(scratch)).toBe(`${scratch}/package.json`);
      expect(readFileSync(`${scratch}/package.json`, 'utf8')).toBe(before);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
    expect(readFileSync('package.json', 'utf8'), 'the real manifest is untouched by this gate').toBe(before);
  });

  it('the ORDERING is a contract rule: main() regenerates package.json BEFORE install, so the dependency UNITS are what gets installed', () => {
    const source = readFileSync(new Source().init().of('Web4MDA'), 'utf8');
    const write = source.indexOf('npmPackage().write()');
    const install = source.indexOf('this.install()');
    const generate = source.indexOf('this.generate()');
    expect(write).toBeGreaterThan(0);
    expect(write).toBeLessThan(install);
    expect(install).toBeLessThan(generate);
    expect(new Web4MDA().init().npmPackage()).toBeInstanceOf(NpmPackage);
  });
});
