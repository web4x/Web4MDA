import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2PlantUmlClass } from '../src/ts/EAM/layer2/M2PlantUmlClass.js';
import { PlantUmlServer } from '../../../../../PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import type { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';

/**
 * U3a (plan 2026-10-13 rulings 4-5): the component-diagram RENDERER. The node sets are handed in (M1ComponentView computes
 * them in U3b); this gates what the renderer owns — the boundary + layers, ONE box renderer with the U2 sections, each node
 * declared ONCE, and the five placements as directional PlantUML edges. Oracle: the MODEL (catalog), never the renderer.
 */
class ComponentFixture {
  private catalog = new M1Catalog();
  constructor() {}
  init(): this {
    this.catalog.init();
    return this;
  }
  named(name: string): ClassModel {
    return this.catalog.classNamed(name);
  }
  /** M1Graph in the centre; UcpComponent above AND left (a node placed twice); PlantUmlServer left; M1Layout right; M2PlantUmlClass below. */
  source(m2: M2PlantUmlClass = new M2PlantUmlClass().init()): string {
    return m2.componentSource(this.named('M1Graph'), { layer2: [this.named('M1Graph')] }, [this.named('UcpComponent')], [this.named('PlantUmlServer'), this.named('UcpComponent')], [this.named('M1Layout')], [this.named('M2PlantUmlClass')]);
  }
  /** How often `name` is DECLARED as a box (`class|abstract class|interface <name>[<…>][ <<component>>] {`). */
  declarations(puml: string, name: string): number {
    return puml.split('\n').filter((l) => new RegExp(`^(abstract class|class|interface) ${name}(<[^>]*>)?( <<component>>)? \\{$`).test(l)).length;
  }
}

describe('M2PlantUmlClass.componentSource — U3a renderer', () => {
  const fx = new ComponentFixture().init();
  const puml = fx.source();
  const lines = puml.split('\n');

  it('wraps the centre in the component boundary, its units in their LAYER package', () => {
    expect(puml).toMatch(/^@startuml\n/);
    expect(puml).toMatch(/\n@enduml\n$/);
    const boundary = lines.indexOf('package "M1Graph component" {');
    const layer = lines.indexOf('package "layer2" {');
    const centre = lines.findIndex((l) => /^(abstract class|class) M1Graph(<[^>]*>)? \{$/.test(l));
    expect([boundary >= 0, layer > boundary, centre > layer], 'boundary < layer < centre box').toEqual([true, true, true]);
  });

  it('declares EVERY node exactly once — a node placed above AND left is one box', () => {
    for (const name of ['M1Graph', 'UcpComponent', 'PlantUmlServer', 'M1Layout', 'M2PlantUmlClass']) expect(fx.declarations(puml, name), name).toBe(1);
  });

  it('every box carries the THREE U2 section headers (ONE renderer, ruling 3)', () => {
    for (const header of ['== Attributes ==', '== Properties ==', '== Relationships ==', '== Collections ==', '== Methods ==']) expect(lines.filter((l) => l.trim() === header).length, header).toBe(5); // spec/puml.md rule 2: all five headers
  });

  it('places the five sets by DIRECTIONAL edges: above -up-|>, left -left->, right <-right-, below -up-|>', () => {
    const superclass = fx.named('M1Graph').superclass.replace(/<.*>$/, ''); // the oracle: the MODEL's superclass, not the renderer's edge
    expect(lines).toContain(`M1Graph -up-|> ${superclass}`);
    expect(lines).toContain('M1Graph -left-> PlantUmlServer : uses');
    expect(lines).toContain('M1Graph -left-> UcpComponent : uses');
    expect(lines).toContain('M1Graph <-right- M1Layout : usedBy');
    expect(lines).toContain('M2PlantUmlClass -up-|> M1Graph');
  });

  it('marks the side COMPONENTS <<component>>; a node already placed above keeps its plain box', () => {
    expect(lines.some((l) => /^class PlantUmlServer(<[^>]*>)? <<component>> \{$/.test(l))).toBe(true);
    expect(lines.some((l) => /^class M1Layout(<[^>]*>)? <<component>> \{$/.test(l))).toBe(true);
    expect(lines.some((l) => /UcpComponent(<[^>]*>)? <<component>>/.test(l))).toBe(false);
  });

  it('RENDERS: the PlantUML server draws it without a syntax error (visibly skipped without a server)', async (ctx) => {
    const server = new PlantUmlServer().init();
    if (!(await server.isReachable())) ctx.skip();
    const svg = await server.svg(puml);
    expect(svg).toMatch(/^<svg /);
    expect(svg).not.toMatch(/Syntax Error/i);
    expect(svg).toContain('M1Graph component');
  });
});
