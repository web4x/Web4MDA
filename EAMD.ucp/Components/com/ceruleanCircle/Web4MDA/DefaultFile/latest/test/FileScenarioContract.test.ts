import { describe, expect, it } from 'vitest';
import { BrowserFile } from '../src/ts/EAM/layer4/BrowserFile.js';
import { DefaultFile } from '../src/ts/EAM/layer2/DefaultFile.js';
import { NodeJSFile } from '../src/ts/EAM/layer2/NodeJSFile.js';

const NEXT = 'implemented in the following spec iteration (spec/scenario.md)';

/** What an async call rejected with (undefined when it resolved). */
class Rejection {
  private error: unknown = undefined;
  constructor() {}
  async init(call: () => Promise<unknown>): Promise<this> {
    try {
      await call();
    } catch (e) {
      this.error = e;
    }
    return this;
  }
  get message(): string {
    return this.error instanceof Error ? this.error.message : '';
  }
  get name(): string {
    return this.error instanceof Error ? this.error.name : '';
  }
}

describe('the file-unit contract gains link(target) / copyTo(target) (spec/scenario.md §4, spec 13 S3)', () => {
  it('DefaultFile and BrowserFile REFUSE both (the contract has no I/O there)', async () => {
    for (const file of [new DefaultFile().init(), new BrowserFile().init()]) {
      for (const op of ['link', 'copyTo'] as const) {
        const refused = await new Rejection().init(() => file[op]('elsewhere'));
        expect(refused.message, `${file.constructor.name}.${op}`).toContain(`.${op}(): the file-unit contract has no I/O here`);
        expect(refused.name, `${file.constructor.name}.${op}`).not.toBe('SpecIteration'); // a REFUSAL, not a stub
      }
    }
  });

  it('NodeJSFile STUBS copyTo (it stays the only node:fs user; link is implemented since R7b — gated in M1Catalog.test R7b)', async () => {
    for (const op of ['copyTo'] as const) {
      const stubbed = await new Rejection().init(() => new NodeJSFile().init()[op]('elsewhere'));
      expect(stubbed.name, op).toBe('SpecIteration');
      expect(stubbed.message, op).toBe(`NodeJSFile.${op}: ${NEXT}`);
    }
  });
});
