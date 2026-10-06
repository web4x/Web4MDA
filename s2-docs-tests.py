W='/root/oopExpert-s2/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
import os
docs = {
 ('SpecIteration','layer2','SpecIteration'): "/**\n * SpecIteration — the ONE named stub error of spec 13 (S2, S3): every member whose body is \"implemented in the following\n * spec iteration\" fails through `fail('X.y')`, so the message, the error name and the spec pointer have ONE owner.\n */\n",
 ('SpecIteration','layer3','SpecIterationModel'): "/** The model of a SpecIteration (every UcpComponent has a model, radical-oop §3). */\n",
 ('MOF/M2/ThinglishGrammar','layer2','ThinglishGrammar'): "/**\n * ThinglishGrammar — the grammar of record of Thinglish as the minimal PIM language (spec/thinglish.md, spec 13).\n * The EBNF is a MODEL attribute; SC8 gates it equal to the ```ebnf block of spec/thinglish.md (one source, compared).\n */\n",
 ('MOF/M2/ThinglishGrammar','layer3','ThinglishGrammarModel'): "/** The model of a ThinglishGrammar: `ebnf` = the grammar of record (spec/thinglish.md). */\n",
 ('MOF/M2/ThinglishParser','layer2','ThinglishParser'): "/**\n * ThinglishParser — Thinglish text → M2 PIM (`ClassModel`) → a target language (spec/thinglish.md, spec 13).\n * S2 holds the method STUBS only; each fails through SpecIteration (the bodies are the following spec iteration).\n */\n",
 ('MOF/M2/ThinglishParser','layer3','ThinglishParserModel'): "/** The model of a ThinglishParser (every UcpComponent has a model, radical-oop §3). */\n",
}
for (folder, layer, name), doc in docs.items():
    p=f'{W}/{folder}/latest/src/ts/EAM/{layer}/{name}.ts'; s=open(p).read()
    k=f'export class {name} '; assert s.count(k)==1; s=s.replace(k, doc+k); open(p,'w').write(s)
NEXT='implemented in the following spec iteration (spec/scenario.md)'
tests = {
'SpecIteration/latest/test/SpecIteration.test.ts': """import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { SpecIteration } from '../src/ts/EAM/layer2/SpecIteration.js';

describe('SpecIteration — the ONE named stub error (spec 13 S2)', () => {
  it('has the radical-OOP shape', () => {
    expect(new RadicalOopGate().init().check(SpecIteration)).toEqual([]);
  });

  it("fail('X.y') throws an Error NAMED SpecIteration with the exact message of record", () => {
    let thrown: unknown;
    try {
      new SpecIteration().init().fail('Demo.member');
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeInstanceOf(Error);
    expect((thrown as Error).name).toBe('SpecIteration');
    expect((thrown as Error).message).toBe('Demo.member: %s');
  });
});
""" % NEXT,
'MOF/ThinglishGrammar/latest/test/ThinglishGrammar.test.ts': """import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { ThinglishGrammar } from '../src/ts/EAM/layer2/ThinglishGrammar.js';

/** The ```ebnf blocks of a spec text — derived from the document, never copied into the test. */
class EbnfBlocks {
  private text = '';
  constructor() {}
  init(text: string): this {
    this.text = text;
    return this;
  }
  get all(): string[] {
    return [...this.text.matchAll(/^```ebnf\\n([\\s\\S]*?)\\n```$/gm)].map((m) => m[1] ?? '');
  }
}

describe('ThinglishGrammar — the grammar of record (spec/thinglish.md, spec 13 S2)', () => {
  const spec = readFileSync('spec/thinglish.md', 'utf8');

  it('has the radical-OOP shape', () => {
    expect(new RadicalOopGate().init().check(ThinglishGrammar)).toEqual([]);
  });

  it('SC8 — ONE source: the model attribute ebnf EQUALS the one ```ebnf block of spec/thinglish.md', () => {
    const blocks = new EbnfBlocks().init(spec).all;
    expect(blocks).toHaveLength(1); // exactly one grammar of record in the spec
    expect(new ThinglishGrammar().init().ebnf).toBe(blocks[0]);
    expect(new ThinglishGrammar().init().ebnf).toContain('unit         = namespace'); // non-vacuous: the real grammar, not ''
  });

  it('SC8 is failable: a DRIFT in the spec block (or in the model) no longer equals (seed -> RED)', () => {
    const grammar = new ThinglishGrammar().init().ebnf;
    const drifted = spec.replace('collection   = "collection"', 'collection   = "kollection"'); // the seed, in the SPEC
    expect(drifted).not.toBe(spec);
    expect(new EbnfBlocks().init(drifted).all[0]).not.toBe(grammar);
    expect(grammar.replace('relationship = ', 'relation = ')).not.toBe(new EbnfBlocks().init(spec).all[0]); // the seed, in the MODEL
  });
});
""",
'MOF/ThinglishParser/latest/test/ThinglishParser.test.ts': """import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { RadicalOopGate } from '../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { ClassModel } from '../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { M2TypescriptClass } from '../../../M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { ThinglishParser } from '../src/ts/EAM/layer2/ThinglishParser.js';

const NEXT = '%s';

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

  it('EVERY stub in the catalog (derived: a body carrying the spec-iteration comment) fails through SpecIteration with ITS OWN Class.member — the error has ONE owner', async () => {
    await M1Catalog.load();
    const stubs = new M1Catalog()
      .init()
      .classes()
      .flatMap((c) => c.methods.filter((m) => m.body.some((l) => l.includes(NEXT))).map((m) => ({ owner: c.name, method: m })));
    expect(stubs.map((s) => `${s.owner}.${s.method.name}`)).toEqual(expect.arrayContaining(['ThinglishParser.parse', 'ThinglishParser.toPIM', 'ThinglishParser.compile']));
    for (const s of stubs) {
      const body = s.method.body.join('\\n');
      expect(body, `${s.owner}.${s.method.name}`).toContain(`new SpecIteration().init().fail('${s.owner}.${s.method.name}');`);
      expect(body, `${s.owner}.${s.method.name}`).not.toMatch(/new Error\\(|throw /); // no second, hand-rolled stub error
    }
  });
});
""" % NEXT,
}
for rel, text in tests.items():
    p=f'{W}/{rel}'; os.makedirs(os.path.dirname(p), exist_ok=True); open(p,'w').write(text); print('test', rel)
