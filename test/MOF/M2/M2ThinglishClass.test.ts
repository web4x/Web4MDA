import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../src/MOF/M1/M1Catalog.js';
import { M2ES2020Class } from '../../../src/MOF/M2/M2ES2020Class.js';
import { M2ThinglishClass } from '../../../src/MOF/M2/M2ThinglishClass.js';
import { RadicalOopGate } from '../../../src/RadicalOopGate.js';

describe('M2ThinglishClass — pure JavaScript, interfaces by convention (spec/thinglish.md)', () => {
  const root = mkdtempSync(`${tmpdir()}/web4mda-thinglish-`);
  beforeAll(async () => {
    const catalog = new M1Catalog().init();
    for (const m1 of M2ThinglishClass.create().createExisting(catalog)) m1.save(root);
  });
  afterAll(() => rmSync(root, { recursive: true, force: true }));

  const file = (name: string): string => `${root}/${name}.${name === 'Displayable' ? 'interface' : 'class'}.js`;
  const load = async (name: string): Promise<Record<string, unknown>> => (await import(pathToFileURL(file(name)).href)) as Record<string, unknown>;

  it('has the radical-OOP shape, creates itself through M3, is a JS dialect: .class.js / .interface.js files in gen/thinglish/', () => {
    expect(new RadicalOopGate().init().check(M2ThinglishClass)).toEqual([]);
    const m2 = M2ThinglishClass.create();
    expect(m2).toBeInstanceOf(M2ES2020Class);
    expect(m2.language).toBe('Thinglish');
    expect(m2.extension).toBe('js');
    expect(m2.directory).toBe('thinglish');
    const catalog = new M1Catalog().init();
    expect(m2.extensionOf(catalog.displayableClass())).toBe('interface.js');
    expect(m2.extensionOf(catalog.web4MDAClass())).toBe('class.js');
    expect(m2.create(catalog.displayableClass()).extension).toBe('interface.js');
  });

  it('renders EVERY class, interfaces included — Thinglish has an artifact where ES2020 has none', () => {
    const catalog = new M1Catalog().init();
    const thinglish = M2ThinglishClass.create().createExisting(catalog).map((c) => c.toSource());
    const es2020 = M2ES2020Class.create().createExisting(catalog).map((c) => c.toSource());
    expect(thinglish.every((s) => s !== '')).toBe(true);
    expect(es2020.filter((s) => s === '')).toHaveLength(1);
  });

  it('an interface is a class that extends Interface; its members throw; Interface is an empty marker', async () => {
    const displayable = readFileSync(file('Displayable'), 'utf8');
    expect(displayable).toContain("import { Interface } from './Interface.class.js';");
    expect(displayable).toContain('export class Displayable extends Interface {');
    expect(displayable).toContain("throw new Error('Displayable.displayName: interface member');");
    expect(displayable.replace(/'[^']*'/g, "''")).not.toMatch(/\b(interface|implements)\b/); // keywords, not string contents
    const { Interface } = await load('Interface');
    const { Displayable } = await load('Displayable');
    const marker = Interface as new () => object;
    const iface = Displayable as new () => { displayName: string };
    expect(Object.getPrototypeOf(iface)).toBe(marker);
    expect(new iface()).toBeInstanceOf(marker);
    expect(Object.getOwnPropertyNames(marker.prototype)).toEqual(['constructor']);
    expect(() => new iface().displayName).toThrow('Displayable.displayName: interface member');
  });

  it('implements is a static getter returning the Interface classes; import type became a value import', async () => {
    const ucp = readFileSync(file('UcpComponent'), 'utf8');
    expect(ucp).toContain("import { Displayable } from './Displayable.interface.js';");
    expect(ucp).toContain("import { ItemModel } from './ItemModel.class.js';");
    expect(ucp).not.toContain('import type');
    expect(ucp).not.toMatch(/from '\.\/\w+\.js'/);
    expect(ucp).toContain('  static get implements() {\n    return [Displayable];\n  }');
    const { UcpComponent } = await load('UcpComponent');
    const { Displayable } = await load('Displayable');
    const { Interface } = await load('Interface');
    const implemented = (UcpComponent as { implements: unknown[] }).implements;
    expect(implemented).toEqual([Displayable]);
    for (const i of implemented) expect(Object.getPrototypeOf(i)).toBe(Interface);
    const { Web4MDA } = await load('Web4MDA');
    expect((Web4MDA as { implements: unknown[] }).implements).toEqual([Displayable]);
  });

  it('a class that implements nothing has no implements getter; Thinglish executes like ES2020', async () => {
    expect(readFileSync(file('Model'), 'utf8')).not.toContain('implements');
    const { Web4MDA } = await load('Web4MDA');
    const w = new (Web4MDA as new () => { init(): { describe(): string; name: string; displayName: string } })();
    expect(w.init().describe()).toBe('Web4MDA v0.1.0');
    expect([w.init().name, w.init().displayName]).toEqual(['Web4MDA', 'Web4 MDA']);
  });

  it('is failable: a seeded second interface shows up in implements', () => {
    const c = new M1Catalog().init().ucpComponentClass();
    c.interfaces.push('Serializable');
    expect(M2ThinglishClass.create().create(c).toSource()).toContain('return [Displayable, Serializable];');
  });
});
