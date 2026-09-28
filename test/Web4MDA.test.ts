import { describe, expect, it, vi } from 'vitest';
import { Model } from '../src/Model.js';
import { Web4MDA } from '../src/Web4MDA.js';
import { Web4MDAModel } from '../src/Web4MDAModel.js';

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

  // AC3 budget (oopPO ruling 2026-09-28, oopTester measured): start() ~3.4s isolated, ~4.1s in the full suite = 80-97% of the
  // 5s default, so load variance timed it out (5044ms). 15s still REDs a 3x slowdown — no regression masked. This test only.
  it('start() runs when this module is the entry point, and exposes the whole chain as Web4MDA.running (AC3: every step awaited)', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    expect(Web4MDA.start(['node', '/x/Web4MDA.js'], 'file:///x/Web4MDA.js')).toBe(true);
    expect(Web4MDA.running).toBeInstanceOf(Promise);
    await Web4MDA.running;
    expect(log).toHaveBeenCalledWith('Web4MDA v0.1.0');
    log.mockRestore();
  }, 15_000);

  it('start() sets no chain running when this module is NOT the entry point (the guard is the only path)', () => {
    Web4MDA.running = undefined;
    expect(Web4MDA.start(['node', '/x/other.js'], 'file:///x/Web4MDA.js')).toBe(false);
    expect(Web4MDA.running).toBeUndefined();
  });
});
