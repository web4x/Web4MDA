// test-subject: M2OoshClass — the class this file tests (H5m: placement is derived from the unit; the name does not say it)
import { Child } from '../../../../../latest/test/Child.js';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { M2OoshClass } from '../src/ts/EAM/layer2/M2OoshClass.js';
import { Generated } from '../../../../../latest/test/Generated.js';
import { Scratch } from '../../../../../latest/test/Scratch.js';

/**
 * The OOSH generation-target gate (oopTester RANK-2). OOSH is a GENERATE target, not a catalog re-renderer:
 * the prod surface is the generated scripts in the Package layout Folder for oosh (EAMD.ucp) AND their behaviour under a REAL oosh runtime.
 * Four arms, each proven FAILABLE (seed a real drop -> RED). Visibly skipped (never silent) when /root/oosh is absent.
 */
const OOSH_DIR = process.env['OOSH_DIR'] ?? ''; // no machine-specific default (oopPO: /root/oosh is WODA-only, /Users/donges/oosh on Mac)
/** The generated scripts as COMMITTED (the output side — a gate may read it; the product never derives its input from its output). */
const NAMES = readdirSync(new Generated().init('').ooshFolder()).sort();
const bash = (script: string): string =>
  Child.execSync(script, { shell: '/bin/bash', encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
/**
 * oosh needs a CONFIG_PATH (it writes its 5 colour env files there). It is created THROUGH Scratch and removed in the same
 * call, even when bash throws — the former `$(mktemp -d)` was never removed: 1868 leaked /tmp/tmp.* dirs before H2, one
 * per call in the repo scratch after it (Tron-found, 2026-10-06).
 */
const c2Functions = (file: string): string => {
  const config = new Scratch().at(import.meta.url).fixture('oosh-config');
  try {
    return bash(`export OOSH_DIR=${OOSH_DIR}; export CONFIG_PATH=${config}; source $OOSH_DIR/this; source $OOSH_DIR/line; source $OOSH_DIR/c2; c2.get.functions ${file}`);
  } finally {
    rmSync(config, { recursive: true, force: true });
  }
};
/** Every CONFIG_PATH-shaped dir in the ONE scratch tmp: ours (`oosh-config-*`) and the old mktemp form (`tmp.*`). */
const configDirs = (): string[] => readdirSync(new Scratch().tmp).filter((d) => /^(oosh-config-|tmp\.)/.test(d)).sort();
const regen = async (root: string, names = NAMES): Promise<void> => {
  await new M2OoshClass().init().generate(OOSH_DIR, names, root);
};

describe('OOSH target gate (oopTester RANK-2) — generated surface + behaviour under real oosh', () => {
  const gen = new Generated().init(''); // eamd-ucp AC5: every generated path is ASKED of the layout
  it('a c2 run leaves 0 CONFIG_PATH dirs behind; the former $(mktemp -d) form leaves one (seed -> RED)', (ctx) => {
    if (OOSH_DIR === '' || !existsSync(OOSH_DIR)) return ctx.skip(`OOSH_DIR ${OOSH_DIR === '' ? 'unset' : OOSH_DIR}: set it to gate the OOSH target`);
    const before = configDirs();
    c2Functions(`${process.cwd()}/${gen.oosh('odocker')}`);
    expect(configDirs()).toEqual(before); // 0 left behind
    bash(`export OOSH_DIR=${OOSH_DIR}; export CONFIG_PATH=$(mktemp -d); source $OOSH_DIR/this; source $OOSH_DIR/line; source $OOSH_DIR/c2; c2.get.functions ${process.cwd()}/${gen.oosh('odocker')}`); // the seed: the old form
    const leaked = configDirs().filter((d) => !before.includes(d));
    expect(leaked).toHaveLength(1); // SEEN — the gate is failable
    for (const d of leaked) rmSync(`${new Scratch().tmp}/${d}`, { recursive: true, force: true }); // the seed cleans up after itself
    expect(configDirs()).toEqual(before);
  });

  it('reproduce-consistency: committed layout oosh == regenerated (closes the e822a9f drop)', async (ctx) => {
    if (OOSH_DIR === '' || !existsSync(OOSH_DIR)) return ctx.skip(`OOSH_DIR ${OOSH_DIR === '' ? 'unset' : OOSH_DIR}: set it to gate the OOSH target`);
    const tmp = new Scratch().at(import.meta.url).fixture('oosh-regen');
    await regen(tmp);
    for (const name of NAMES) {
      expect(existsSync(gen.oosh(name)), `committed ${gen.oosh(name)}`).toBe(true);
      expect(readFileSync(gen.oosh(name), 'utf8'), name).toBe(readFileSync(new Generated().init(tmp).oosh(name), 'utf8'));
    }
    rmSync(tmp, { recursive: true, force: true });
  });

  it('reproduce-consistency is FAILABLE: a DROPPED or ALTERED committed file is detected (seed -> RED)', async (ctx) => {
    if (OOSH_DIR === '' || !existsSync(OOSH_DIR)) return ctx.skip(`OOSH_DIR ${OOSH_DIR === '' ? 'unset' : OOSH_DIR}: set it to gate the OOSH target`);
    const truth = new Scratch().at(import.meta.url).fixture('oosh-truth');
    await regen(truth);
    const truthOosh = new Generated().init(truth).ooshFolder();
    const seeded = new Scratch().at(import.meta.url).fixture('oosh-seeded');
    cpSync(gen.ooshFolder(), `${seeded}/oosh`, { recursive: true });
    rmSync(`${seeded}/oosh/odocker`); // seed the e822a9f shape: a dropped generated file
    expect(readdirSync(`${seeded}/oosh`).sort()).not.toEqual(readdirSync(truthOosh).sort()); // DROP detected
    cpSync(gen.oosh('odocker'), `${seeded}/oosh/odocker`); // restore the list, now seed a CONTENT change
    writeFileSync(`${seeded}/oosh/oo`, `${readFileSync(`${seeded}/oosh/oo`, 'utf8')}\n# tampered\n`);
    expect(readFileSync(`${seeded}/oosh/oo`, 'utf8')).not.toBe(readFileSync(`${truthOosh}/oo`, 'utf8')); // ALTER detected
    rmSync(truth, { recursive: true, force: true });
    rmSync(seeded, { recursive: true, force: true });
  });

  it('c2-discovery: real oosh c2.get.functions lists the generated odocker object.verbs', (ctx) => {
    if (OOSH_DIR === '' || !existsSync(OOSH_DIR)) return ctx.skip(`OOSH_DIR ${OOSH_DIR === '' ? 'unset' : OOSH_DIR}: set it to gate the OOSH target`);
    const out = c2Functions(`${process.cwd()}/${gen.oosh('odocker')}`);
    expect(out).toContain('odocker.build()'); // c2 lists the PUBLIC object.verb surface
    expect(out.split('\n').filter((l) => /^\s*odocker\.[\w.]+\(\)/.test(l)).length).toBeGreaterThanOrEqual(30); // measured 32 public verbs
  });

  it('c2-discovery is FAILABLE: a generated odocker with a dropped method lists it no longer (seed -> RED)', async (ctx) => {
    if (OOSH_DIR === '' || !existsSync(OOSH_DIR)) return ctx.skip(`OOSH_DIR ${OOSH_DIR === '' ? 'unset' : OOSH_DIR}: set it to gate the OOSH target`);
    const tmp = new Scratch().at(import.meta.url).fixture('oosh-c2fail');
    await regen(tmp, ['odocker']);
    const file = new Generated().init(tmp).oosh('odocker');
    const dropped = readFileSync(file, 'utf8').replace(/^odocker\.build\(\)[^\n]*\n\{\n[\s\S]*?\n\}\n/m, '');
    writeFileSync(file, dropped);
    expect(c2Functions(file)).not.toContain('odocker.build()'); // dropped verb gone (build.all remains, so match exact) -> RED
    rmSync(tmp, { recursive: true, force: true });
  });

  it('create.result under REAL oosh: a GENERATED greeter returns via OOSH create.result (no shim)', (ctx) => {
    if (OOSH_DIR === '' || !existsSync(`${OOSH_DIR}/this`)) return ctx.skip(`OOSH_DIR ${OOSH_DIR === '' ? 'unset' : OOSH_DIR}: real oosh runtime absent`);
    // A generated OOSH script whose method body calls the REAL create.result (not a bash RESULT= assignment).
    const c = new ClassModel();
    c.name = 'greeter';
    const m = new MethodModel();
    m.name = 'hello';
    const param = new ParameterModel();
    param.name = 'name';
    m.parameters = [param];
    m.body = ['  create.result 0 "hi $1"'];
    c.methods = [m];
    const script = new M2OoshClass().init().create(c).toSource(); // generated OOSH, not hand-written
    const tmp = new Scratch().at(import.meta.url).fixture('oosh-result');
    const file = `${tmp}/greeter`;
    writeFileSync(file, script);
    // source /root/oosh/this -> the REAL create.result; greeter is sourced so it sets $RESULT in-process.
    const out = bash(`export OOSH_DIR=${OOSH_DIR}; source ${OOSH_DIR}/this; source ${file}; greeter.hello Tron; echo "$RESULT"`).trim();
    expect(out).toBe('hi Tron');
    rmSync(tmp, { recursive: true, force: true });
  });

  it('create.result RUN is FAILABLE: a generated method that does NOT create.result yields empty $RESULT (seed -> RED)', (ctx) => {
    if (OOSH_DIR === '' || !existsSync(`${OOSH_DIR}/this`)) return ctx.skip(`OOSH_DIR ${OOSH_DIR === '' ? 'unset' : OOSH_DIR}: real oosh runtime absent`);
    const c = new ClassModel();
    c.name = 'greeter';
    const m = new MethodModel();
    m.name = 'hello';
    m.body = ['  true # deliberately does not call create.result'];
    c.methods = [m];
    const script = new M2OoshClass().init().create(c).toSource();
    const tmp = new Scratch().at(import.meta.url).fixture('oosh-result-fail');
    const file = `${tmp}/greeter`;
    writeFileSync(file, script);
    const out = bash(`export OOSH_DIR=${OOSH_DIR}; source ${OOSH_DIR}/this; source ${file}; greeter.hello Tron; echo "$RESULT"`).trim();
    expect(out).not.toBe('hi Tron'); // no create.result -> no RESULT -> the RUN assertion would go RED
    rmSync(tmp, { recursive: true, force: true });
  });

  it('round-trip: parse(generate(parse(x))) == parse(x) WITH uuids (deterministic, option C) for real odocker + oo', (ctx) => {
    if (OOSH_DIR === '' || !existsSync(OOSH_DIR)) return ctx.skip(`OOSH_DIR ${OOSH_DIR === '' ? 'unset' : OOSH_DIR}: set it to gate the OOSH target`);
    for (const name of NAMES) {
      const src = readFileSync(`${OOSH_DIR}/${name}`, 'utf8');
      const model = new M2OoshClass().init().parse(name, src);
      const regenerated = new M2OoshClass().init().create(model).toSource();
      const model2 = new M2OoshClass().init().parse(name, regenerated);
      // FULL identity (option C): member uuids are derived deterministically, so they round-trip WITH the model.
      expect(model2, name).toEqual(model);
    }
  });

  it('round-trip is FAILABLE: a dropped method in the text yields a different model (seed -> RED)', (ctx) => {
    if (OOSH_DIR === '' || !existsSync(OOSH_DIR)) return ctx.skip(`OOSH_DIR ${OOSH_DIR === '' ? 'unset' : OOSH_DIR}: set it to gate the OOSH target`);
    const src = readFileSync(`${OOSH_DIR}/odocker`, 'utf8');
    const model = new M2OoshClass().init().parse('odocker', src);
    const tampered = src.replace(/^odocker\.build\(\)[^\n]*\n\{\n[\s\S]*?\n\}\n/m, '');
    const tamperedModel = new M2OoshClass().init().parse('odocker', tampered);
    expect(tamperedModel).not.toEqual(model); // a dropped method is a different model -> RED
  });

  it('determinism sub-gate (option C): member uuids derive from owner+name, stable across parses', (ctx) => {
    if (!existsSync(OOSH_DIR)) return ctx.skip('no /root/oosh');
    const lang = new M2OoshClass().init();
    const model = lang.parse('odocker', readFileSync(`${OOSH_DIR}/odocker`, 'utf8'));
    for (const m of model.methods) {
      expect(m.uuid, m.name).toBe(lang.memberUuid(model.uuid, m.name)); // method uuid = derive(classUuid, name)
      for (const param of m.parameters) {
        expect(param.uuid, `${m.name}/${param.name}`).toBe(lang.memberUuid(m.uuid, param.name)); // param uuid = derive(methodUuid, name)
      }
    }
    const again = new M2OoshClass().init().parse('odocker', readFileSync(`${OOSH_DIR}/odocker`, 'utf8'));
    expect(again.methods.map((m) => m.uuid)).toEqual(model.methods.map((m) => m.uuid)); // stable across independent parses
  });

  it('determinism is FAILABLE: a perturbed name / owner yields a different derived uuid (seed -> RED)', () => {
    const lang = new M2OoshClass().init();
    expect(lang.memberUuid('owner-1', 'hello')).toBe(lang.memberUuid('owner-1', 'hello')); // deterministic, not crypto.randomUUID
    expect(lang.memberUuid('owner-1', 'hello')).not.toBe(lang.memberUuid('owner-1', 'hello2')); // name change -> RED
    expect(lang.memberUuid('owner-1', 'hello')).not.toBe(lang.memberUuid('owner-2', 'hello')); // owner change -> RED
  });

  it('import-uuid determinism on the PROD surface: every OOSH unit that HAS imports gets a derived (deterministic) uuid — the REAL scripts plus the checked-in greeter as a guaranteed-non-empty guard (never hollow; a real script gaining imports is auto-covered)', () => {
    const lang = new M2OoshClass().init();
    const units: Array<{ name: string; src: string }> = [{ name: 'greeter', src: readFileSync('EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/test/fixtures/oosh/greeter', 'utf8') }];
    if (existsSync(OOSH_DIR)) for (const n of NAMES) if (existsSync(`${OOSH_DIR}/${n}`)) units.push({ name: n, src: readFileSync(`${OOSH_DIR}/${n}`, 'utf8') });
    let imports = 0;
    for (const u of units) {
      const model = lang.parse(u.name, u.src);
      for (const imp of model.imports) {
        expect(imp.uuid, `${u.name}/${imp.name}`).toBe(lang.memberUuid(model.uuid, imp.name));
        imports += 1;
      }
    }
    expect(imports, 'at least the greeter must exercise an import — never a hollow pass').toBeGreaterThan(0);
  });

});

describe('D3 — ONE source for the OOSH script list (I6.6): the input side is the OOSH target model, the gate reads the output', () => {
  it('the committed generated oosh folder (derived) EQUALS the declared sources of M2OoshClass; a divergence either way is RED (seeded on copies)', () => {
    const declared = [...new M2OoshClass().init().sources].sort();
    expect(NAMES.length).toBeGreaterThan(0); // not a hollow green: the committed folder holds scripts
    expect(NAMES).toEqual(declared);
    expect(() => expect(NAMES).toEqual([...declared, 'ghostScript'].sort()), 'seed: a script declared but never generated').toThrow();
    expect(() => expect(NAMES.slice(1)).toEqual(declared), 'seed: a committed generated script deleted').toThrow();
  });
});
