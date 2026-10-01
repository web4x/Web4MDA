import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { M2TypescriptClass } from '../../../MOF/M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { ThinglishParser } from '../src/ts/EAM/layer2/ThinglishParser.js';

const NEXT = 'implemented in the following spec iteration (spec/scenario.md)';

/** What a call threw — the error itself, or undefined when it returned. */
class Thrown {
  private error: unknown = undefined;
  constructor() {}
  init(call: () => unknown): this {
    try {
      call();
    } catch (e) {
      this.error = e;
    }
    return this;
  }
  get name(): string {
    return this.error instanceof Error ? this.error.name : '';
  }
  get message(): string {
    return this.error instanceof Error ? this.error.message : '';
  }
}

describe('ThinglishParser — STUBS of spec 13 S2 (parse, toPIM, compile)', () => {
  it('has the radical-OOP shape', () => {
    expect(new RadicalOopGate().init().check(ThinglishParser)).toEqual([]);
  });

  it('each stub fails through SpecIteration with its own X.y and the message of record', () => {
    const parser = new ThinglishParser().init();
    const calls: Record<string, () => unknown> = {
      parse: () => parser.parse('namespace x'),
      toPIM: () => parser.toPIM(new ClassModel().init({ name: 'Demo', level: 'M1', language: '', namespace: '' })),
      compile: () => parser.compile(new M2TypescriptClass().init()),
    };
    for (const [member, call] of Object.entries(calls)) {
      const thrown = new Thrown().init(call);
      expect(thrown.name, member).toBe('SpecIteration');
      expect(thrown.message, member).toBe(`ThinglishParser.${member}: ${NEXT}`);
    }
  });

  it('EVERY stub in the catalog (derived: a body carrying the spec-iteration comment LINE) fails through SpecIteration with ITS OWN Class.member — the error has ONE owner', async () => {
    await M1Catalog.load();
    const stubs = new M1Catalog()
      .init()
      .classes()
      .flatMap((c) => c.methods.filter((m) => m.body.some((l) => l.trim() === `// ${NEXT}`)).map((m) => ({ owner: c.name, method: m }))); // a stub = a body carrying the comment LINE (SpecIteration.fail's own message is not a stub)
    expect(stubs.map((s) => `${s.owner}.${s.method.name}`)).toEqual(expect.arrayContaining(['ThinglishParser.parse', 'ThinglishParser.toPIM', 'ThinglishParser.compile']));
    for (const s of stubs) {
      const body = s.method.body.join('\n');
      expect(body, `${s.owner}.${s.method.name}`).toContain(`new SpecIteration().init().fail('${s.owner}.${s.method.name}');`);
      expect(body, `${s.owner}.${s.method.name}`).not.toMatch(/new Error\(|throw /); // no second, hand-rolled stub error
    }
  });
});
