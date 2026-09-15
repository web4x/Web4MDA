import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import { M2OoshClass } from '../../../src/MOF/M2/M2OoshClass.js';

/**
 * The OOSH generation-target gate (oopTester RANK-2). OOSH is a GENERATE target, not a catalog re-renderer:
 * the prod surface is the generated scripts in gen/oosh/ AND their behaviour under a REAL oosh runtime.
 * Four arms, each proven FAILABLE (seed a real drop -> RED). Visibly skipped (never silent) when /root/oosh is absent.
 */
const OOSH_DIR = '/root/oosh';
const NAMES = ['odocker', 'oo'];
const bash = (script: string): string =>
  execSync(script, { shell: '/bin/bash', encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const c2Functions = (file: string): string =>
  bash(
    `export OOSH_DIR=${OOSH_DIR}; export CONFIG_PATH=$(mktemp -d); ` +
      `source $OOSH_DIR/this; source $OOSH_DIR/line; source $OOSH_DIR/c2; c2.get.functions ${file}`,
  );
const regen = (root: string, names = NAMES): void => {
  M2OoshClass.create().generate(OOSH_DIR, names, root);
};

describe('OOSH target gate (oopTester RANK-2) — generated surface + behaviour under real oosh', () => {
  it('reproduce-consistency: committed gen/oosh == regenerated (closes the e822a9f drop)', (ctx) => {
    if (!existsSync(OOSH_DIR)) return ctx.skip();
    const tmp = mkdtempSync(`${tmpdir()}/oosh-regen-`);
    regen(tmp);
    for (const name of NAMES) {
      expect(existsSync(`gen/oosh/${name}`), `committed gen/oosh/${name}`).toBe(true);
      expect(readFileSync(`gen/oosh/${name}`, 'utf8'), name).toBe(readFileSync(`${tmp}/oosh/${name}`, 'utf8'));
    }
    rmSync(tmp, { recursive: true, force: true });
  });

  it('reproduce-consistency is FAILABLE: a DROPPED or ALTERED committed file is detected (seed -> RED)', (ctx) => {
    if (!existsSync(OOSH_DIR)) return ctx.skip();
    const truth = mkdtempSync(`${tmpdir()}/oosh-truth-`);
    regen(truth);
    const seeded = mkdtempSync(`${tmpdir()}/oosh-seeded-`);
    cpSync('gen/oosh', `${seeded}/oosh`, { recursive: true });
    rmSync(`${seeded}/oosh/odocker`); // seed the e822a9f shape: a dropped generated file
    expect(readdirSync(`${seeded}/oosh`).sort()).not.toEqual(readdirSync(`${truth}/oosh`).sort()); // DROP detected
    cpSync('gen/oosh/odocker', `${seeded}/oosh/odocker`); // restore the list, now seed a CONTENT change
    writeFileSync(`${seeded}/oosh/oo`, `${readFileSync(`${seeded}/oosh/oo`, 'utf8')}\n# tampered\n`);
    expect(readFileSync(`${seeded}/oosh/oo`, 'utf8')).not.toBe(readFileSync(`${truth}/oosh/oo`, 'utf8')); // ALTER detected
    rmSync(truth, { recursive: true, force: true });
    rmSync(seeded, { recursive: true, force: true });
  });

  it('c2-discovery: real oosh c2.get.functions lists the generated odocker object.verbs', (ctx) => {
    if (!existsSync(OOSH_DIR)) return ctx.skip();
    const out = c2Functions(`${process.cwd()}/gen/oosh/odocker`);
    expect(out).toContain('odocker.build()'); // c2 lists the PUBLIC object.verb surface
    expect(out.split('\n').filter((l) => /^\s*odocker\.[\w.]+\(\)/.test(l)).length).toBeGreaterThanOrEqual(30); // measured 32 public verbs
  });

  it('c2-discovery is FAILABLE: a generated odocker with a dropped method lists it no longer (seed -> RED)', (ctx) => {
    if (!existsSync(OOSH_DIR)) return ctx.skip();
    const tmp = mkdtempSync(`${tmpdir()}/oosh-c2fail-`);
    regen(tmp, ['odocker']);
    const file = `${tmp}/oosh/odocker`;
    const dropped = readFileSync(file, 'utf8').replace(/^odocker\.build\(\)[^\n]*\n\{\n[\s\S]*?\n\}\n/m, '');
    writeFileSync(file, dropped);
    expect(c2Functions(file)).not.toContain('odocker.build()'); // dropped verb gone (build.all remains, so match exact) -> RED
    rmSync(tmp, { recursive: true, force: true });
  });

  it('create.result under real oosh: a generated method returns via $RESULT (pure, no domain side effects)', (ctx) => {
    if (!existsSync(OOSH_DIR)) return ctx.skip();
    const src = '#!/usr/bin/env bash\n# greeter — OOSH class\n\ngreeter.hello()\n{\n  RESULT="hi $1"\n}\n';
    const script = M2OoshClass.create().create(M2OoshClass.create().parse('greeter', src)).toSource();
    const tmp = mkdtempSync(`${tmpdir()}/oosh-result-`);
    const file = `${tmp}/greeter`;
    writeFileSync(file, script);
    const out = bash(`export OOSH_DIR=${OOSH_DIR}; source $OOSH_DIR/this; source ${file}; greeter.hello Tron; echo "$RESULT"`).trim();
    expect(out).toBe('hi Tron');
    rmSync(tmp, { recursive: true, force: true });
  });

  it('round-trip: parse(generate(parse(x))) == parse(x) for the real odocker + oo', (ctx) => {
    if (!existsSync(OOSH_DIR)) return ctx.skip();
    const noUuid = (m: unknown): unknown => JSON.parse(JSON.stringify(m, (k, v) => (k === 'uuid' ? '' : v)));
    for (const name of NAMES) {
      const src = readFileSync(`${OOSH_DIR}/${name}`, 'utf8');
      const model = M2OoshClass.create().parse(name, src);
      const regenerated = M2OoshClass.create().create(model).toSource();
      const model2 = M2OoshClass.create().parse(name, regenerated);
      // Structural round-trip: the OOSH text serializes the CLASS uuid (header) but NOT per-method uuids,
      // so parse mints fresh method uuids each read -> round-trip is faithful MODULO uuid (finding surfaced to 1.0/PO).
      expect(noUuid(model2), name).toEqual(noUuid(model));
    }
  });

  it('round-trip is FAILABLE: a dropped method in the text yields a different model (seed -> RED)', (ctx) => {
    if (!existsSync(OOSH_DIR)) return ctx.skip();
    const noUuid = (m: unknown): unknown => JSON.parse(JSON.stringify(m, (k, v) => (k === 'uuid' ? '' : v)));
    const src = readFileSync(`${OOSH_DIR}/odocker`, 'utf8');
    const model = M2OoshClass.create().parse('odocker', src);
    const tampered = src.replace(/^odocker\.build\(\)[^\n]*\n\{\n[\s\S]*?\n\}\n/m, '');
    const tamperedModel = M2OoshClass.create().parse('odocker', tampered);
    expect(noUuid(tamperedModel)).not.toEqual(noUuid(model)); // a dropped method is a different model -> RED
  });
});
