import { describe, expect, it, vi } from 'vitest';
import { Web4MDA } from './Web4MDA.js';

describe('Web4MDA', () => {
  it('has an empty, parameterless constructor (spec §3)', () => {
    expect(Web4MDA.length).toBe(0);
    expect(new Web4MDA()).toBeInstanceOf(Web4MDA);
  });

  it('describes itself', () => {
    expect(new Web4MDA().describe()).toBe('Web4MDA v0.1.0');
  });

  it('start() does nothing when imported (not the entry point)', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    expect(Web4MDA.start(['node', '/some/other/entry.js'], 'file:///src/Web4MDA.ts')).toBe(false);
    expect(log).not.toHaveBeenCalled();
    log.mockRestore();
  });

  it('start() runs when this module is the entry point', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    expect(Web4MDA.start(['node', '/x/Web4MDA.js'], 'file:///x/Web4MDA.js')).toBe(true);
    expect(log).toHaveBeenCalledWith('Web4MDA v0.1.0');
    log.mockRestore();
  });
});
