import { format } from 'node:util';
import { describe, expect, it, vi } from 'vitest';
import { Model } from '../src/ts/EAM/layer3/Model.js';
import { PlantUmlServerError } from '../../PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServerError.js';
import { Web4MDA } from '../src/ts/EAM/layer2/Web4MDA.js';
import { Web4MDAModel } from '../src/ts/EAM/layer3/Web4MDAModel.js';
import { Web4MDADefinition } from '../model/Web4MDADefinition.js';

describe('Web4MDA', () => {
  it('has an empty, parameterless constructor (spec §3)', () => {
    expect(Web4MDA.length).toBe(0);
    expect(new Web4MDA()).toBeInstanceOf(Web4MDA);
  });

  it('is not initialized after construction; its model is the empty JSON {} (spec §3)', () => {
    const mda = new Web4MDA();
    expect(mda.isInitialized).toBe(false);
    expect(mda).toHaveProperty('model', {});
    expect(mda.describe()).toBe('Web4MDA (uninitialized)');
  });

  it('init() sets the model, marks initialized, and returns this (spec §3)', () => {
    const mda = new Web4MDA();
    const model = new Web4MDAModel();
    expect(mda.init(model)).toBe(mda);
    expect(mda.isInitialized).toBe(true);
    expect(mda).toHaveProperty('model', model);
    expect(model).toBeInstanceOf(Model);
    expect(model.uuid).toMatch(/^[0-9a-f-]{36}$/);
    expect(model.name).toBe('');
    expect(mda.name).toBe('Web4MDA');
    expect(mda.displayName).toBe('Web4 MDA');
    expect([mda.icon, mda.badge, mda.description]).toEqual(['symbol-structure', 'M1', 'Web4 Model-Driven Architecture']);
    expect(model.icon).toBe('symbol-structure');
    expect(model.badge).toBe('M1');
    expect(model.description).toBe('Web4 Model-Driven Architecture');
  });

  it('describes itself from its model', () => {
    expect(new Web4MDA().init().describe()).toBe('Web4MDA v0.1.0');
  });

  it('start() does nothing when imported (not the entry point)', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    expect(Web4MDA.start(['node', '/some/other/entry.js'], 'file:///src/Web4MDA.ts')).toBe(false);
    expect(log).not.toHaveBeenCalled();
    log.mockRestore();
  });

  // AC3 budget — RE-DERIVED 2026-10-10 @c03a203d (flake diagnosis): `main` is MOCKED below, so start() is only its DISPATCH:
  // measured 4-6 ms alone (3 runs, box load ~11) and 1 ms in 2 full-suite runs; no hooks; the repo default 8500 ms applies
  // (TestBudget gates it). A timeout "at 5s" cannot come from this test under the repo config — it is an INSTRUMENT signal
  // (a run without vitest.config.ts), not this test. (Struck: "~3.4s isolated, ~4.1s in the full suite … 15s budget" — that
  // measured the REAL chain, before the chain moved to Pipeline.test.ts; no explicit budget remains, none is needed.)
  // AC2b (b): this test once ran the REAL chain here — generate + package.json write — in the REPO ROOT, rewriting 536
  // tracked files every suite run. What it claims is start()'s DISPATCH; the chain's output is gated where it may run:
  // test/Pipeline.test.ts runs the real `npm start` (this same entry) in a SCRATCH copy and compares the generated files byte for byte.
  it('start() runs the chain when this module is the entry point, and exposes it as Web4MDA.running — without writing the repo', async () => {
    const chain = Promise.resolve(true);
    const main = vi.spyOn(Web4MDA.prototype, 'main').mockReturnValue(chain);
    try {
      expect(Web4MDA.start(['node', '/x/Web4MDA.js'], 'file:///x/Web4MDA.js')).toBe(true);
      expect(main).toHaveBeenCalledOnce();
      expect(Web4MDA.running).toBe(chain); // the SAME promise the chain returned — a caller awaits the whole chain
      await Web4MDA.running;
    } finally {
      main.mockRestore();
    }
  });

  it('start() sets no chain running when this module is NOT the entry point (the guard is the only path)', () => {
    Web4MDA.running = undefined;
    expect(Web4MDA.start(['node', '/x/other.js'], 'file:///x/Web4MDA.js')).toBe(false);
    expect(Web4MDA.running).toBeUndefined();
  });
});

describe('Web4MDA · AC24 (spec/bootstrap.md): the PlantUML server is ensured BEFORE generate, by its ONE owner', () => {
  /** A stack-frame line as Node prints one ("    at fn (file:…:12:3)"); ONE matcher for the gate and its failability arm. */
  const noStackFrame = /\n\s+at |^\s*at .*:\d+:\d+/m;
  /** Does `main()` ensure the server (through plantUml -> PlantUmlServer.ensure) strictly before it generates? */
  const ensuresFirst = (body: readonly string[]): boolean => {
    const ensure = body.findIndex((l) => l.includes('this.plantUml()'));
    const generate = body.findIndex((l) => l.includes('this.generate()'));
    return ensure >= 0 && generate >= 0 && ensure < generate;
  };
  const method = (name: string): readonly string[] => new Web4MDADefinition().model.methods.find((m) => m.name === name)?.body ?? [];

  it('main() ensures before it generates, and plantUml() delegates to PlantUmlServer.ensure() (read from the MODEL)', () => {
    expect(ensuresFirst(method('main'))).toBe(true);
    expect(method('plantUml').some((l) => l.includes('server.ensure()'))).toBe(true);
  });

  it('is failable: generate moved before the ensure -> RED; the ensure dropped -> RED', () => {
    const body = [...method('main')];
    const e = body.findIndex((l) => l.includes('this.plantUml()'));
    const g = body.findIndex((l) => l.includes('this.generate()'));
    const swapped = [...body];
    [swapped[e], swapped[g]] = [body[g] ?? '', body[e] ?? ''];
    expect(ensuresFirst(swapped)).toBe(false);
    expect(ensuresFirst(body.filter((l) => !l.includes('this.plantUml()')))).toBe(false);
  });

  it('the F6 instrument SEES a stack: console formatting of an Error object prints frames the no-stack matcher catches (failability)', () => {
    const printed = format(new PlantUmlServerError().init('a cause')); // what console.error would write for the OBJECT
    expect(printed).toMatch(noStackFrame); // a regression to console.error(error) is RED, not hidden
    expect(format('PlantUmlServer.ensure: a cause')).not.toMatch(noStackFrame); // the message alone has none
  });

  it('a failure is ONE named line on stderr, NO stack-frame lines, exit code 1 — asserted on what plantUml() really prints (oopTester F6)', async () => {
    const lines: string[] = [];
    const error = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => void lines.push(format(...args))); // EXACTLY what console writes
    const path = process.env['PATH'];
    const server = process.env['PLANTUML_SERVER'];
    const exitCode = process.exitCode;
    process.env['PATH'] = ''; // no docker, no java: the real missing-tool path
    process.env['PLANTUML_SERVER'] = 'http://127.0.0.1:1'; // nothing answers there
    try {
      const mda = new Web4MDA().init() as unknown as { plantUml(): Promise<boolean> };
      expect(await mda.plantUml()).toBe(false);
      expect(process.exitCode).toBe(1);
      expect(lines).toHaveLength(1);
      expect(lines[0]).toContain('PlantUmlServer.ensure: no PlantUML server answers at http://127.0.0.1:1');
      expect(lines.join('\n')).not.toMatch(noStackFrame); // no stack frame anywhere
    } finally {
      process.env['PATH'] = path;
      if (server === undefined) delete process.env['PLANTUML_SERVER'];
      else process.env['PLANTUML_SERVER'] = server;
      process.exitCode = exitCode;
      error.mockRestore();
    }
  });
});
