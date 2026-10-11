import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { M2TypescriptClass } from '../../../MOF/M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { ThinglishParser } from '../src/ts/EAM/layer2/ThinglishParser.js';
import { Source } from '../../../latest/test/Source.js';

const NEXT = 'implemented in the following spec iteration (spec/scenario.md)';

/** What a call threw OR rejected with — AWAITED, so an async stub's rejection counts too; undefined when it settled. */
class Caught {
  private error: unknown = undefined;
  constructor() {}
  async init(call: () => unknown): Promise<this> {
    try {
      await call();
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
      toPIM: () => parser.toPIM(new ClassModel().init({ name: 'Demo', level: 'M1', language: '', namespace: '' , component: ''})),
      compile: () => parser.compile(new M2TypescriptClass().init()),
    };
    for (const [member, call] of Object.entries(calls)) {
      const thrown = new Thrown().init(call);
      expect(thrown.name, member).toBe('SpecIteration');
      expect(thrown.message, member).toBe(`ThinglishParser.${member}: ${NEXT}`);
    }
  });

  it('EVERY stub in the catalog (derived: a body carrying the spec-iteration comment LINE) fails through SpecIteration with ITS OWN Class.member — EXECUTED, every derived stub of every kind (static, abstract owner, getter, async), CHECKED/SKIPPED/TOTAL with SKIPPED 0 (oopTester SC5 close) — the error has ONE owner', async () => {
    await M1Catalog.load();
    const stubs = new M1Catalog()
      .init()
      .classes()
      .flatMap((c) => c.methods.filter((m) => m.body.some((l) => l.trim() === `// ${NEXT}`)).map((m) => ({ owner: c.name, abstract: c.isAbstract, method: m }))); // a stub = a body carrying the comment LINE (SpecIteration.fail's own message is not a stub)
    expect(stubs.map((s) => `${s.owner}.${s.method.name}`)).toEqual(expect.arrayContaining(['ThinglishParser.parse', 'ThinglishParser.toPIM', 'ThinglishParser.compile']));
    let checked = 0;
    for (const s of stubs) {
      const id = `${s.owner}.${s.method.name}`;
      expect(s.method.body.join('\n'), id).not.toMatch(/new Error\(|throw /); // no second, hand-rolled stub error
      // EXECUTED, not text-matched (oopPO rulings 2026-10-01) — CALLED through the mechanism its KIND needs, NEVER excluded:
      // a STATIC stub on the class itself; an instance stub on a real initialised instance, or for an ABSTRACT owner on a
      // bare receiver of Owner.prototype (no constructor, no init); a getter via its `get`, a method via Reflect.apply;
      // AWAITED, so an async stub's rejection counts. Early return, silent return, a foreign name: RED, for EVERY stub.
      const Owner = ((await import(pathToFileURL(`${process.cwd()}/${new Source().init().of(s.owner)}`).href)) as Record<string, new () => { init(): object }>)[s.owner];
      expect(Owner, `${id}: owner class not exported`).toBeDefined();
      const holder: object = s.method.isStatic ? Owner! : Owner!.prototype;
      const declared = Object.getOwnPropertyDescriptor(holder, s.method.name);
      const fn: unknown = s.method.isGetter ? declared?.get : declared?.value;
      expect(typeof fn, `${id}: not declared on ${s.method.isStatic ? 'the class' : 'the prototype'} as a ${s.method.isGetter ? 'getter' : 'method'}`).toBe('function');
      const caught = await new Caught().init(() => {
        const receiver: object = s.method.isStatic ? Owner! : s.abstract ? (Object.create(Owner!.prototype) as object) : new Owner!().init();
        return Reflect.apply(fn as (...args: unknown[]) => unknown, receiver, s.method.isGetter ? [] : s.method.parameters.map(() => undefined));
      });
      expect([caught.name, caught.message], id).toEqual(['SpecIteration', `${id}: ${NEXT}`]);
      checked++;
    }
    // CHECKED / SKIPPED / TOTAL (oopPO): every derived stub, of every kind, was executed — a skipped kind reopens the fail-open
    const total = stubs.length;
    expect(total, 'SC5: no derived stub at all — a check over nothing proves nothing').toBeGreaterThan(0);
    expect({ checked, skipped: total - checked, total }, `SC5 stubs CHECKED ${checked} / SKIPPED ${total - checked} / TOTAL ${total}`).toEqual({ checked: total, skipped: 0, total });
  });
});
