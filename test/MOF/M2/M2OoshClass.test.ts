import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import { ClassModel } from '../../../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ParameterModel.js';
import { M2OoshClass } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/src/ts/EAM/layer2/M2OoshClass.js';
import { M3Class } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M3/M3Class/latest/src/ts/EAM/layer2/M3Class.js';
import { RadicalOopGate } from '../../../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';

/** A hand-written OOSH fixture exercising every convention the parser must read (spec/oosh-mda.md). */
const FIXTURE = `#!/usr/bin/env bash
source line
source oo

greeter.hello() # <name> <?loud> # greets a name
{
  local name="$1"
  create.result 0 "hi $name"
}

private.greeter.secret()
{
  echo "shh"
}

greeter.workspace.set.completion.path() { compgen -d "$1"; }
`;

describe('M2OoshClass — OOSH as a Web4MDA generation target (spec/oosh-mda.md)', () => {
  it('has the §3 shape, creates itself through M3Class, is the OOSH language', () => {
    expect(new RadicalOopGate().init().check(M2OoshClass)).toEqual([]);
    const m2 = new M2OoshClass().init();
    expect(m2.language).toBe('OOSH');
    expect(m2.extension).toBe('');
    expect(m2.directory).toBe('oosh');
    expect(new M2OoshClass().init()).toBeInstanceOf(M2OoshClass);
  });

  it('WRITES a ClassModel as an OOSH script: nouns=objects/verbs=methods, uuid header, source=import, no --flag', () => {
    // the typed-JSON init style (spec/model-json.md AC5): construction is one prettified literal, never assignments
    const c = new ClassModel().init({
      uuid: '11111111-1111-4111-8111-111111111111',
      name: 'greeter',
      level: 'M1',
      language: 'OOSH',
      namespace: '',
      imports: [new ImportModel().init({ name: 'line', declaredBy: 'line' })],
      methods: [
        new MethodModel().init({
          name: 'hello',
          description: 'greets a name',
          parameters: [new ParameterModel().init({ name: 'name', type: '', defaultValue: '' }), new ParameterModel().init({ name: 'loud', type: '', defaultValue: '', isOptional: true })],
          returnType: '',
          body: ['  create.result 0 "hi $1"'],
          visibility: 'public',
        }),
        new MethodModel().init({ name: 'run.sshd', returnType: '', body: ['  docker run -d sshd'], visibility: 'public' }), // a VARIANT is a more specific method, never a --flag
        new MethodModel().init({ name: 'secret', returnType: '', body: ['  echo shh'], visibility: 'private' }),
      ],
    });
    const src = new M2OoshClass().init().create(c).toSource();
    expect(src).toContain('# greeter — OOSH class 11111111-1111-4111-8111-111111111111');
    expect(src).toContain('source line');
    expect(src).toContain('greeter.hello() # <name> <?loud> # greets a name');
    expect(src).toContain('greeter.run.sshd()'); // variant is a method
    expect(src).toContain('private.greeter.secret()');
    expect(src).not.toContain('--'); // no --flag anywhere
  });

  it('READS an OOSH script into a ClassModel: methods, params (<req>/<?opt>), private., source=import', () => {
    const c = new M2OoshClass().init().parse('greeter', FIXTURE);
    expect(c.name).toBe('greeter');
    expect(c.imports.map((i) => i.declaredBy)).toEqual(['line', 'oo']);
    expect(c.methods.map((m) => m.name)).toEqual(['hello', 'secret', 'workspace.set.completion.path']);
    const hello = c.methods.find((m) => m.name === 'hello');
    expect(hello?.description).toBe('greets a name');
    expect(hello?.parameters.map((p) => [p.name, p.isOptional])).toEqual([
      ['name', false],
      ['loud', true],
    ]);
    expect(hello?.body.join('\n')).toContain('create.result 0 "hi $name"');
    expect(c.methods.find((m) => m.name === 'secret')?.visibility).toBe('private');
    expect(c.methods.find((m) => m.name === 'workspace.set.completion.path')?.body).toEqual(['compgen -d "$1";']);
  });

  it('ROUND-TRIP: render(parse(x)) is a fixed point — parsing generated OOSH regenerates it identically', () => {
    const lang = new M2OoshClass().init();
    const g1 = lang.create(lang.parse('greeter', FIXTURE)).toSource();
    const g2 = lang.create(lang.parse('greeter', g1)).toSource();
    expect(g2).toBe(g1); // render∘parse is idempotent on its own output
  });

  it('is failable: a seeded --flag variant in generated OOSH breaks the no-flag assertion', () => {
    const c = new ClassModel();
    c.name = 'bad';
    const m = new MethodModel();
    m.name = 'run';
    m.description = 'run --sshd'; // a flag smuggled into the model
    c.methods = [m];
    expect(new M2OoshClass().init().create(c).toSource()).toContain('--sshd'); // the gate above would catch this
  });

  it('RUNS under bash: the generated object.verb is callable and returns via the RESULT system (create.result)', () => {
    const c = new ClassModel();
    c.name = 'greeter';
    const hello = new MethodModel();
    hello.name = 'hello';
    hello.parameters = [Object.assign(new ParameterModel(), { name: 'name' })];
    hello.body = ['  create.result 0 "hi $1"'];
    c.methods = [hello];
    const script = new M2OoshClass().init().create(c).toSource();
    const dir = mkdtempSync(`${tmpdir()}/web4mda-oosh-`);
    try {
      const path = `${dir}/greeter`;
      writeFileSync(path, script);
      // minimal RESULT-system shim (create.result per spec §3), then source + call the object.verb
      const harness = `create.result() { RETURN_VALUE="$1"; RESULT="$2"; }; source "${path}"; greeter.hello Tron; echo "$RESULT"`;
      const out = execFileSync('bash', ['-c', harness], { encoding: 'utf8' }).trim();
      expect(out).toBe('hi Tron');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // ── env-independent LOGIC on a CHECKED-IN synthetic oosh unit (oopPO MEDIUM rank) ──────────────────
  // Coverage must never hinge on an incidental fact (a box happening to have /root/oosh). These arms prove
  // the parse/generate/round-trip/determinism LOGIC on ANY box; the real-oosh arms in M2OoshGate.test.ts
  // COMPLEMENT them with FIDELITY where the runtime exists — neither replaces the other (a synthetic-only
  // OOSH gate would be a gate that mocks the mechanism).
  const SYNTH = 'test/fixtures/oosh/greeter';

  it('synthetic unit is present (checked in — not hostage to /root/oosh)', () => {
    expect(existsSync(SYNTH)).toBe(true);
  });

  it('LOGIC round-trip (any box): parse(generate(parse(x))) == parse(x) WITH uuids on the synthetic unit', () => {
    const lang = new M2OoshClass().init();
    const model = lang.parse('greeter', readFileSync(SYNTH, 'utf8'));
    const model2 = lang.parse('greeter', lang.create(model).toSource());
    expect(model2).toEqual(model); // full identity (option C: deterministic member uuids)
    // the conventions the unit exercises are recovered:
    expect(model.imports.map((i) => i.declaredBy)).toEqual(['line', 'oo']);
    expect(model.methods.map((m) => m.name)).toEqual(['hello', 'hello.loud', 'secret', 'workspace.set.completion.path']);
    const hello = model.methods.find((m) => m.name === 'hello');
    expect(hello?.parameters.map((p) => [p.name, p.isOptional, p.defaultValue])).toEqual([
      ['name', false, ''],
      ['loud', true, ''],
      ['greeting', false, 'hi'],
    ]);
    expect(model.methods.find((m) => m.name === 'secret')?.visibility).toBe('private');
  });

  it('LOGIC round-trip is FAILABLE (any box): a dropped method in the text yields a different model (seed -> RED)', () => {
    const lang = new M2OoshClass().init();
    const src = readFileSync(SYNTH, 'utf8');
    const model = lang.parse('greeter', src);
    const tampered = src.replace(/^greeter\.hello\.loud\(\)[^\n]*\n\{\n[\s\S]*?\n\}\n/m, '');
    expect(lang.parse('greeter', tampered)).not.toEqual(model); // a dropped method is a different model -> RED
  });

  it('LOGIC determinism (any box): member uuids derive from owner+name, stable across parses on the synthetic unit', () => {
    const lang = new M2OoshClass().init();
    const model = lang.parse('greeter', readFileSync(SYNTH, 'utf8'));
    expect(model.imports.length, 'greeter has imports to exercise import-uuid determinism').toBeGreaterThan(0);
    for (const imp of model.imports) expect(imp.uuid, imp.name).toBe(lang.memberUuid(model.uuid, imp.name)); // imports are units too (option C)
    for (const m of model.methods) {
      expect(m.uuid, m.name).toBe(lang.memberUuid(model.uuid, m.name));
      for (const p of m.parameters) expect(p.uuid, `${m.name}/${p.name}`).toBe(lang.memberUuid(m.uuid, p.name));
    }
    const again = lang.parse('greeter', readFileSync(SYNTH, 'utf8'));
    expect(again.methods.map((m) => m.uuid)).toEqual(model.methods.map((m) => m.uuid)); // no crypto.randomUUID
    expect(again.imports.map((i) => i.uuid)).toEqual(model.imports.map((i) => i.uuid)); // imports stable across parses too
  });

  it('LOGIC generate is idempotent (any box): render(parse(x)) is a fixed point on the synthetic unit', () => {
    const lang = new M2OoshClass().init();
    const g1 = lang.create(lang.parse('greeter', readFileSync(SYNTH, 'utf8'))).toSource();
    const g2 = lang.create(lang.parse('greeter', g1)).toSource();
    expect(g2).toBe(g1); // the reproduce-consistency LOGIC, env-independent (committed==regen relies on this)
  });

  it('parses the REAL odocker + oo faithfully (skipped if /root/oosh is absent)', async () => {
    const dir = process.env['OOSH_DIR'] ?? '/root/oosh';
    if (!existsSync(`${dir}/odocker`) || !existsSync(`${dir}/oo`)) return;
    const lang = new M2OoshClass().init();
    const odocker = await lang.parseFile(`${dir}/odocker`);
    const oo = await lang.parseFile(`${dir}/oo`);
    // every parsed method has a name; odocker's object.verb surface is recovered (log + its completion sibling)
    expect(odocker.methods.every((m) => m.name !== '')).toBe(true);
    expect(odocker.methods.some((m) => m.name === 'log')).toBe(true);
    expect(odocker.methods.some((m) => m.name === 'log.completion.container')).toBe(true);
    expect(oo.methods.some((m) => m.name === 'new')).toBe(true);
    // round-trip is a fixed point on the real scripts too
    for (const model of [odocker, oo]) {
      const g1 = lang.create(model).toSource();
      const g2 = lang.create(lang.parse(model.name, g1)).toSource();
      expect(g2, model.name).toBe(g1);
    }
  });
});
