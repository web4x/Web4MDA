import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Child } from './Child.js';
import { Generated } from './Generated.js';
import { Scratch } from './Scratch.js';

/**
 * G1 (oopTester I6, red first on 3a2288e) — the generated OOSH is EXECUTED under a REAL oosh runtime (no shim) and
 * compared to the REAL script it was parsed from. The OOSH lane gates were 30/30 green while the generated `oo` and
 * `odocker` could not dispatch (no entry call: 0 lines rc 0 vs real 59 / 68 rc 1). Two arms:
 *  (A) BEHAVIOUR — a no-argument run prints the same output with the same exit code as the real script;
 *  (B) LOSSLESS PARSE — no top-level non-comment line of the real script is dropped (oopPO: the loss is WIDER than the
 *      entry call — odocker also drops its 2 ODOCKER_WORKSPACES config defaults, which a usage compare cannot see).
 * The script list is DERIVED from the committed generated oosh folder (each file = one parsed real script), never a hand list.
 * Visibly skipped (never silent) when OOSH_DIR is unset or absent.
 */
const OOSH_DIR = process.env['OOSH_DIR'] ?? '';
const KNOWN = ['odocker', 'oo']; // the scripts the brief NAMES — the derived list must contain them (non-vacuous coverage)
const FUNCTION_HEADER = /^\s*(function\s+)?[A-Za-z_][\w.]*\s*\(\)\s*(\{.*)?(#.*)?$/; // re-rendered by the generator: the round-trip gate's job, not this one's

/** A no-argument run under the REAL oosh, normalised for what is layout, not behaviour: the script's own path and oosh's `line <N>:` trace. */
const run = (file: string): { output: string; status: number | null } => {
  const r = Child.spawnSync('bash', [file], { cwd: new Scratch().tmp, env: { ...process.env, OOSH_DIR }, encoding: 'utf8', timeout: 30000 });
  return { output: `${r.stdout}${r.stderr}`.replaceAll(file, '<script>').replace(/line \d+:/g, 'line N:'), status: r.status };
};

/** Lines of the REAL script that must survive generation: trimmed, non-blank, not a comment, not a function header. */
const dropped = (real: string, generated: string): string[] => {
  const kept = new Set(generated.split('\n').map((l) => l.trim()).filter((l) => l !== ''));
  return real
    .split('\n')
    .filter((l) => l.trim() !== '' && !l.trim().startsWith('#') && !FUNCTION_HEADER.test(l))
    .map((l) => l.trim())
    .filter((l) => !kept.has(l));
};

const ooshMissing = (): boolean => OOSH_DIR === '' || readdirSync(OOSH_DIR).length === 0;

describe('G1 (oopTester I6) — the generated OOSH EXECUTES like the real script, under REAL oosh', () => {
  const gen = new Generated().init(''); // every generated path is ASKED of the layout
  const names = readdirSync(gen.ooshFolder()).sort(); // DERIVED: the committed generated surface

  it('the derived script list is non-vacuous and covers the scripts the brief names', () => {
    expect(names.length).toBeGreaterThan(0);
    for (const name of KNOWN) expect(names, `derived oosh list must contain ${name}`).toContain(name);
  });

  it('(A) BEHAVIOUR: each generated script, run with no arguments, prints what the real one prints, same exit code', (ctx) => {
    if (ooshMissing()) return ctx.skip(`OOSH_DIR ${OOSH_DIR === '' ? 'unset' : OOSH_DIR}: set it to gate the OOSH target`);
    const differ: string[] = [];
    for (const name of names) {
      const file = resolve(gen.oosh(name)); // ABSOLUTE: the run's cwd is a tmp dir (a relative path ran as 'No such file', rc 127 — a false RED, oopTester)
      expect(existsSync(file), `generated ${file}`).toBe(true);
      const real = run(`${OOSH_DIR}/${name}`);
      const generated = run(file);
      if (generated.output !== real.output || generated.status !== real.status) {
        differ.push(`${name}: generated ${generated.output.split('\n').filter((l) => l !== '').length} lines rc ${generated.status} vs real ${real.output.split('\n').filter((l) => l !== '').length} lines rc ${real.status}; generated says: ${JSON.stringify(generated.output.slice(0, 160))}`);
      }
    }
    expect(differ, differ.join(' | ')).toEqual([]);
  }, 13000);

  it('(A) is SATISFIABLE and FAILABLE: a COPY of the generated script equals the real run; the copy with its entry call REMOVED does not', (ctx) => {
    if (ooshMissing()) return ctx.skip(`OOSH_DIR ${OOSH_DIR === '' ? 'unset' : OOSH_DIR}: set it to gate the OOSH target`);
    // The seed INJECTS its own fault into a copy (oopPO rule, I6): it never depends on the product still lacking the entry call.
    const tmp = new Scratch().at(import.meta.url).fixture('oosh-g1');
    for (const name of names) {
      const entry = `${name}.start "$@"`;
      const body = readFileSync(gen.oosh(name), 'utf8');
      expect(body.split('\n').filter((l) => l.trim() === entry), `${name}: the generated copy carries its entry call exactly once (the seed has something to remove)`).toHaveLength(1);
      const real = run(`${OOSH_DIR}/${name}`);
      const copy = `${tmp}/${name}`;
      writeFileSync(copy, body);
      const unseeded = run(copy);
      expect(unseeded.output, `${name}: unseeded copy`).toBe(real.output);
      expect(unseeded.status, `${name}: unseeded copy rc`).toBe(real.status);
      writeFileSync(copy, body.split('\n').filter((l) => l.trim() !== entry).join('\n')); // SEED: the entry call removed
      expect(run(copy).output, `${name}: copy with the entry call removed`).not.toBe(real.output);
    }
    rmSync(tmp, { recursive: true, force: true });
  }, 12000);

  it('(B) LOSSLESS PARSE: no top-level non-comment line of the real script is dropped by generation', (ctx) => {
    if (ooshMissing()) return ctx.skip(`OOSH_DIR ${OOSH_DIR === '' ? 'unset' : OOSH_DIR}: set it to gate the OOSH target`);
    const losses = Object.fromEntries(names.map((name) => [name, dropped(readFileSync(`${OOSH_DIR}/${name}`, 'utf8'), readFileSync(gen.oosh(name), 'utf8'))]));
    expect(losses, `dropped top-level lines: ${JSON.stringify(losses)}`).toEqual(Object.fromEntries(names.map((name) => [name, []])));
  });

  it('(B) is FAILABLE and not over-strict: the real script against itself drops 0; with one top-level line removed it drops exactly that line', (ctx) => {
    if (ooshMissing()) return ctx.skip(`OOSH_DIR ${OOSH_DIR === '' ? 'unset' : OOSH_DIR}: set it to gate the OOSH target`);
    for (const name of names) {
      const real = readFileSync(`${OOSH_DIR}/${name}`, 'utf8');
      expect(dropped(real, real), `${name} vs itself`).toEqual([]);
      const entry = `${name}.start "$@"`;
      expect(real.split('\n').map((l) => l.trim()), `${name} has its entry call`).toContain(entry);
      const seeded = real.split('\n').filter((l) => l.trim() !== entry).join('\n');
      expect(dropped(real, seeded), `${name} with its entry call removed`).toEqual([entry]);
    }
  });
});
