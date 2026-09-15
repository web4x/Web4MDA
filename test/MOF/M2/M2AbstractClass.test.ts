import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../src/MOF/M1/M1Catalog.js';
import { RadicalOopGate } from '../../../src/RadicalOopGate.js';
import { ClassModel } from '../../../src/ClassModel.js';
import { M2AbstractClass } from '../../../src/MOF/M2/M2AbstractClass.js';

describe('M2AbstractClass', () => {
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M2AbstractClass)).toEqual([]);
  });

  it('creates the existing abstract M1 classes: the model bases, the Thinglish interfaces, UcpComponent', () => {
    const m1s = new M2AbstractClass().init().createExisting(new M1Catalog().init());
    expect(m1s.map((c) => c.name)).toEqual(['Model', 'TypedModel', 'ItemModel', 'Interface', 'Displayable', 'Component', 'View', 'Tree', 'UcpComponent']);
    const source = m1s[0]?.toSource() ?? '';
    expect(source).toBe('export abstract class Model {\n  constructor() {}\n}\n');
    expect(readFileSync('src/Model.ts', 'utf8')).toContain(source.trimEnd());
  });

  it('forces every class it creates to be abstract', () => {
    const c = new ClassModel();
    c.name = 'Shape';
    const m1 = new M2AbstractClass().init().create(c);
    expect(m1.classModel.isAbstract).toBe(true);
    expect(m1.toSource()).toMatch(/^export abstract class Shape \{/);
  });
});
