import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../src/MOF/M1/M1Catalog.js';
import { RadicalOopGate } from '../../../src/RadicalOopGate.js';
import { M2ES2020Class } from '../../../src/MOF/M2/M2ES2020Class.js';

describe('M2ES2020Class', () => {
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M2ES2020Class)).toEqual([]);
    expect(new M2ES2020Class().init().language).toBe('ES2020');
  });

  it('creates the existing M1 classes as ES2020: no types, no visibility, no abstract', () => {
    const m1s = new M2ES2020Class().init().createExisting(new M1Catalog().init());
    expect(m1s.map((c) => c.name)).toEqual(['Model', 'TypedModel', 'ItemModel', 'AttributeModel', 'ParameterModel', 'MethodModel', 'RelationshipModel', 'ClassModel', 'PlantUmlServerModel', 'PlantUmlServer', 'RadicalOopGate', 'Web4MDAModel', 'Web4MDA']);
    const sources = m1s.map((c) => c.toSource());
    const web4mda = m1s.find((c) => c.name === 'Web4MDA')?.toSource() ?? '';
    expect(sources[0]).toBe('export class Model {\n  constructor() {}\n}\n');
    expect(web4mda).toContain('  model = {};');
    expect(web4mda).toContain('  init(model = new Web4MDAModel()) {');
    expect(web4mda).toContain('  static start(argv = globalThis.process?.argv ?? [], entry = import.meta.url) {');
    expect(web4mda).toContain('\nWeb4MDA.start();\n');
    for (const s of sources) {
      expect(s).not.toMatch(/: (Model|string|boolean|this)\b/);
      expect(s).not.toMatch(/\b(private|abstract|readonly)\b/);
    }
  });
});
