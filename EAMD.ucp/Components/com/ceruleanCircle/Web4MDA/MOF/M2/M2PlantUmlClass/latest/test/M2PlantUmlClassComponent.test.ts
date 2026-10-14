import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2PlantUmlClass } from '../src/ts/EAM/layer2/M2PlantUmlClass.js';
import { PlantUmlServer } from '../../../../../PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { TrackedTree } from '../../../../../latest/test/TrackedTree.js';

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
    const layer = lines.indexOf('package "layer2" as layer2 {'); // rule 5: a layer package carries its alias (the hidden stacking links name it)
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

/**
 * spec/puml.md rule 5 / AC P5 (R1b): the EAM layers STACK — layer 5 at the TOP, layer 1 at the BOTTOM. TEXT: in every committed
 * `.component.puml` each present layer group links `-[hidden]down-` to the NEXT LOWER present one, descending, no gap, nothing
 * else. RENDER: PlantUML steers, it does not obey — so in every committed `.component.svg` each layer group's title lies ABOVE the
 * next lower layer's (smaller y), read from the SVG coordinates. Every violation is NAMED by component (never a silent pass).
 */
class LayerStack {
  constructor() {}
  init(): this {
    return this;
  }
  private rank(layer: string): number {
    return Number(layer.replace(/\D/g, ''));
  }
  /** TEXT: the expected chain from the PRESENT layer packages vs the hidden links actually emitted. */
  textFinding(file: string, puml: string): string[] {
    const present = [...puml.matchAll(/^package "(layer\d+)" as \1 \{$/gm)].map((m) => m[1] ?? '').sort((a, b) => this.rank(b) - this.rank(a));
    const want = present.slice(1).map((l, i) => `${present[i] ?? ''} -[hidden]down- ${l}`);
    const got = puml.split('\n').filter((l) => l.includes('-[hidden]'));
    return JSON.stringify(got) === JSON.stringify(want) ? [] : [`${file}: hidden chain ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`];
  }
  /** RENDER: the y of each layer title in an SVG (a `<text>` whose content is exactly `layerN`). */
  titles(svg: string): Array<{ layer: string; y: number }> {
    return [...svg.matchAll(/<text\b[^>]*\by="([\d.]+)"[^>]*>(layer\d+)<\/text>/g)].map((m) => ({ layer: m[2] ?? '', y: Number(m[1]) }));
  }
  renderFinding(file: string, svg: string): string[] {
    const t = this.titles(svg).sort((a, b) => this.rank(b.layer) - this.rank(a.layer));
    const out: string[] = [];
    for (let i = 1; i < t.length; i++) {
      const upper = t[i - 1];
      const lower = t[i];
      if (upper !== undefined && lower !== undefined && !(upper.y < lower.y)) out.push(`${file}: ${upper.layer} (y ${upper.y}) is NOT above ${lower.layer} (y ${lower.y})`);
    }
    return out;
  }
}

/**
 * CrossLayer — the oopPO ruling (2026-10-14) on rule 5 vs subclass-under-base: an inheritance edge whose SUBCLASS sits in a
 * HIGHER layer than its BASE is emitted layout-neutral (`-[norank]-|>` / `.[norank].|>`), so the layer stack decides placement;
 * every other inheritance edge keeps its directional default. Layers come from the diagram's layer packages (the MODEL's
 * grouping, gated by TEXT above), never from a name list.
 */
class CrossLayer {
  private layerOf: Map<string, number> = new Map();
  private lines: string[] = [];
  constructor() {}
  init(puml: string): this {
    this.lines = puml.split('\n');
    let layer = 0;
    let depth = 0;
    for (const l of this.lines) {
      const pkg = l.match(/^package "layer(\d+)" as layer\1 \{$/);
      if (pkg !== null) {
        layer = Number(pkg[1]);
        depth = 1;
        continue;
      }
      if (layer === 0) continue;
      const box = l.match(/^(?:abstract class|class|interface|enum) (\w+)/);
      if (box !== null && depth === 1) this.layerOf.set(box[1] ?? '', layer);
      if (/\{$/.test(l)) depth++;
      if (/^\}$/.test(l) && --depth === 0) layer = 0;
    }
    return this;
  }
  /** Every inheritance edge between two LAYERED boxes, with both layers. */
  edges(): Array<{ sub: string; arrow: string; base: string; from: number; to: number }> {
    const out: Array<{ sub: string; arrow: string; base: string; from: number; to: number }> = [];
    for (const l of this.lines) {
      const m = l.match(/^(\w+) ([-.](?:up|\[norank\])[-.]\|>) (\w+)$/);
      const from = this.layerOf.get(m?.[1] ?? '');
      const to = this.layerOf.get(m?.[3] ?? '');
      if (m !== null && from !== undefined && to !== undefined) out.push({ sub: m[1] ?? '', arrow: m[2] ?? '', base: m[3] ?? '', from, to });
    }
    return out;
  }
  /** RED when an edge's form disagrees with the layers: [norank] exactly when the subclass sits in a higher layer. */
  findings(file: string): string[] {
    return this.edges()
      .filter((e) => (e.from > e.to) !== e.arrow.includes('[norank]'))
      .map((e) => `${file}: ${e.sub}(layer${e.from}) ${e.arrow} ${e.base}(layer${e.to}) — expected ${e.from > e.to ? '[norank]' : 'the directional default'}`);
  }
  neutral(): Array<{ sub: string; base: string }> {
    return this.edges().filter((e) => e.arrow.includes('[norank]')).map((e) => ({ sub: e.sub, base: e.base }));
  }
}

const committedComponents = (ext: string): string[] => new TrackedTree().init().list(`*.component.${ext}`);

describe('M2PlantUmlClass R1b — EAM layers stack, layer 5 TOP to layer 1 BOTTOM (spec/puml.md rule 5, AC P5)', () => {
  it('TEXT — every committed .component.puml chains its present layers -[hidden]down-, descending, no gap; NAMED by component', () => {
    const files = committedComponents('puml');
    expect(files.length, 'one component diagram per component').toBeGreaterThan(50);
    const multi = files.filter((f) => (readFileSync(f, 'utf8').match(/^package "layer\d+"/gm) ?? []).length > 1);
    expect(multi.length, 'diagrams with 2+ layers (non-vacuous)').toBeGreaterThan(10);
    expect(files.flatMap((f) => new LayerStack().init().textFinding(f, readFileSync(f, 'utf8')))).toEqual([]);
  });

  it('TEXT is FAILABLE — a reversed link and a gap are RED by component; the renderer emits exactly the chain', () => {
    const stack = new LayerStack().init();
    const good = 'package "layer4" as layer4 {\n}\npackage "layer3" as layer3 {\n}\npackage "layer2" as layer2 {\n}\nlayer4 -[hidden]down- layer3\nlayer3 -[hidden]down- layer2\n';
    expect(stack.textFinding('Seed', good)).toEqual([]);
    expect(stack.textFinding('Seed', good.replace('layer4 -[hidden]down- layer3', 'layer3 -[hidden]down- layer4'))).toHaveLength(1);
    expect(stack.textFinding('Seed', good.replace('layer4 -[hidden]down- layer3\nlayer3 -[hidden]down- layer2', 'layer4 -[hidden]down- layer2'))).toHaveLength(1);
    const c = new M1Catalog().init().classes()[0] as ClassModel;
    const puml = new M2PlantUmlClass().init().componentSource(c, { layer2: [c], layer4: [c], layer3: [c] }, [], [], [], []);
    expect(puml.split('\n').filter((l) => l.includes('-[hidden]'))).toEqual(['layer4 -[hidden]down- layer3', 'layer3 -[hidden]down- layer2']);
    expect(stack.textFinding('rendered', puml)).toEqual([]);
  });

  it('RENDER — in every committed .component.svg each layer title lies ABOVE the next lower layer; NAMED by component', () => {
    const files = committedComponents('svg');
    expect(files.length, 'rendered component diagrams (the Web4MDA package is the ruled 414 skip)').toBeGreaterThan(50);
    const stack = new LayerStack().init();
    const multi = files.filter((f) => stack.titles(readFileSync(f, 'utf8')).length > 1);
    expect(multi.length, 'rendered diagrams with 2+ layer titles (non-vacuous)').toBeGreaterThan(10);
    expect(files.flatMap((f) => stack.renderFinding(f, readFileSync(f, 'utf8')))).toEqual([]);
  });

  it('RENDER is FAILABLE — layer 3 drawn BELOW layer 2 is RED naming both', () => {
    const svg = '<svg><text x="1" y="100">layer3</text><text x="1" y="400">layer2</text></svg>';
    expect(new LayerStack().init().renderFinding('Seed.svg', svg)).toEqual([]);
    expect(new LayerStack().init().renderFinding('Seed.svg', svg.replace('y="100"', 'y="500"'))).toEqual(['Seed.svg: layer3 (y 500) is NOT above layer2 (y 400)']);
  });

  it('CROSS-LAYER (oopPO ruling) — every committed .component.puml: an inheritance edge is [norank] EXACTLY when its subclass sits in a HIGHER layer; NAMED by component', () => {
    const files = committedComponents('puml');
    const neutral = files.flatMap((f) => new CrossLayer().init(readFileSync(f, 'utf8')).neutral());
    expect(neutral.length, 'cross-layer subclass edges exist (non-vacuous)').toBeGreaterThan(0);
    expect(files.flatMap((f) => new CrossLayer().init(readFileSync(f, 'utf8')).findings(f))).toEqual([]);
  });

  it('CROSS-LAYER — every [norank] arrow is STILL DRAWN in its rendered .component.svg (PlantUML link comment); NAMED by component', () => {
    const missing: string[] = [];
    let checked = 0;
    for (const f of committedComponents('puml')) {
      const svgFile = f.replace('/src/puml/', '/src/svg/').replace(/\.puml$/, '.svg');
      const pairs = new CrossLayer().init(readFileSync(f, 'utf8')).neutral();
      if (pairs.length === 0 || !existsSync(svgFile)) continue;
      const svg = readFileSync(svgFile, 'utf8');
      for (const { sub, base } of pairs) {
        checked++;
        if (!svg.includes(`<!--link ${sub} to ${base}-->`) && !svg.includes(`<!--reverse link ${base} to ${sub}-->`)) missing.push(`${svgFile}: ${sub} -> ${base} not drawn`);
      }
    }
    expect(checked, 'rendered cross-layer arrows checked (non-vacuous)').toBeGreaterThan(0);
    expect(missing).toEqual([]);
  });

  it('CROSS-LAYER is FAILABLE — a seeded higher-layer subclass keeps the layer ORDER and its ARROW; a directional edge there is RED; a same-layer subclass keeps the default', () => {
    const base = new ClassModel();
    base.name = 'SeedBase';
    const sub = new ClassModel();
    sub.name = 'SeedSub';
    const same = new ClassModel();
    same.name = 'SeedSame';
    const puml = new M2PlantUmlClass().init().componentSource(base, { layer2: [base, same], layer4: [sub] }, [], [], [], [sub, same]);
    const lines = puml.split('\n');
    expect(lines, 'the arrow is drawn, layout-neutral').toContain('SeedSub -[norank]-|> SeedBase');
    expect(lines, 'a same-layer subclass keeps the default').toContain('SeedSame -up-|> SeedBase');
    expect(new LayerStack().init().textFinding('seed', puml), 'layer order kept: layer4 chained above layer2').toEqual([]);
    expect(lines.indexOf('package "layer4" as layer4 {')).toBeLessThan(lines.indexOf('package "layer2" as layer2 {'));
    expect(new CrossLayer().init(puml).findings('seed')).toEqual([]);
    expect(new CrossLayer().init(puml.replace('SeedSub -[norank]-|> SeedBase', 'SeedSub -up-|> SeedBase')).findings('seed')).toEqual(['seed: SeedSub(layer4) -up-|> SeedBase(layer2) — expected [norank]']);
    expect(new CrossLayer().init(puml.replace('SeedSame -up-|> SeedBase', 'SeedSame -[norank]-|> SeedBase')).findings('seed')).toHaveLength(1);
  });
});
