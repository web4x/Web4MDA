import { appendFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';

/** One reading a CPU gate left on disk: its id (gate#pid#time), the gate name and its measured numbers. */
export type GateReading = { id: string; gate: string } & Record<string, unknown>;

/**
 * GateMetrics — the ONE place a CPU gate RECORDS its measured value (F4, oopPO ruling 2026-10-12 (4)). A gate whose
 * threshold sits near the edge of natural variance (FIRST store ratio 10.43 vs 10.5, chain 20.05 vs 20 CPU-s, 6 whole-suite
 * runs) is only diagnosable if EVERY run leaves its reading behind — green or red. A console print is not that evidence
 * (CLAUDECODE hides prints, and a passing chain run printed nothing at all). One JSON line per reading; the gate asserts
 * its OWN line came back, so a dead instrument is RED, never a silent gap.
 * The file is GATE_METRICS_FILE (a measurement batch sets one per run) or an OS-temp default — never inside the repo
 * tree, which the placement gates walk.
 */
export class GateMetrics {
  private file = '';

  constructor() {}

  init(file: string = process.env['GATE_METRICS_FILE'] ?? `${tmpdir()}/web4mda-gate-metrics.jsonl`): this {
    this.file = file;
    return this;
  }

  get path(): string {
    return this.file;
  }

  /** Appends one reading and returns its id, so the gate can assert that THIS reading reached the disk. */
  record(gate: string, reading: Record<string, number>): string {
    const id = `${gate}#${process.pid}#${Date.now()}`;
    appendFileSync(this.file, `${JSON.stringify({ id, gate, ...reading })}\n`);
    return id;
  }

  /** The readings on disk carrying this id — the instrument's own proof (exactly one expected). */
  recorded(id: string): GateReading[] {
    return readFileSync(this.file, 'utf8')
      .split('\n')
      .filter((line) => line !== '')
      .map((line) => JSON.parse(line) as GateReading)
      .filter((reading) => reading.id === id);
  }
}
