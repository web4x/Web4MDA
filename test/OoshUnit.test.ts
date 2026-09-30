import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import { AttributeModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/AttributeModel.js';
import { FileModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/FileModel.js';
import { OoshUnit } from '../Components/com/ceruleanCircle/Web4MDA/OoshUnit/latest/src/ts/EAM/layer2/OoshUnit.js';

/** A real FileModel unit (strings only). */
const fileModel = (): FileModel => new FileModel().init({ uuid: '5b1c2e0a-1111-4222-8333-444455556666', name: 'readme.md', description: 'the sample readme' });

describe('OoshUnit — the .env scenario unit ↔ Model (spec/oosh-mda.md §4a, AC-R1..R6)', () => {
  it('AC-R2 — read returns a rehydrated MODEL instance (the sh twin of init(json))', () => {
    const unit = new OoshUnit().render(fileModel());
    const read = new OoshUnit().parse(unit, new FileModel());
    expect(read).toBeInstanceOf(FileModel);
    expect(read.name).toBe('readme.md');
    expect(read.description).toBe('the sample readme');
    expect(read.uuid).toBe('5b1c2e0a-1111-4222-8333-444455556666');
  });

  it('AC-R1 — the input is a UNIT not a script: an executable (non-assignment) line is a LOUD, named error', () => {
    const unit = new OoshUnit().render(fileModel());
    const withCode = `${unit}rm -rf "$HOME"\n`;
    expect(() => new OoshUnit().parse(withCode, new FileModel())).toThrow(/not a unit — executable/);
    // comments + blanks are allowed (not code)
    expect(() => new OoshUnit().parse(`# a comment\n\n${unit}`, new FileModel())).not.toThrow();
  });

  it('AC-R3 — the mapping is DERIVED from the model, undeclared key is a LOUD, named error (never guessed)', () => {
    const unit = `${new OoshUnit().render(fileModel())}bogus='"x"'\n`;
    expect(() => new OoshUnit().parse(unit, new FileModel())).toThrow(/undeclared key 'bogus' for FileModel/);
  });

  it('AC-R4 — round-trip BOTH directions, and TYPED (bool survives, not stringified)', () => {
    // read(write(model)) reconstructs an equal model — with a boolean attribute preserved as a boolean
    const attr = new AttributeModel().init({ uuid: 'a1b2c3d4-1111-4222-8333-444455556666', name: 'items', type: 'string[]', initializer: '[]', visibility: 'public', isOverride: true });
    const unit = new OoshUnit().render(attr);
    const back = new OoshUnit().parse(unit, new AttributeModel());
    expect(back.toJSON()).toEqual(attr.toJSON());
    expect(back.isOverride).toBe(true); // a real boolean, not the string "true"
    expect(unit).toContain("isOverride='true'");
    // write(read(unit)) reproduces the unit BYTE-IDENTICALLY
    expect(new OoshUnit().render(new OoshUnit().parse(unit, new AttributeModel()))).toBe(unit);
  });

  it('AC-R4 — a value containing a single quote (apostrophe) round-trips (sh escape)', () => {
    const m = new FileModel().init({ uuid: '5b1c2e0a-1111-4222-8333-444455556666', name: "Tron's file" });
    const unit = new OoshUnit().render(m);
    expect(new OoshUnit().parse(unit, new FileModel()).name).toBe("Tron's file");
    expect(new OoshUnit().render(new OoshUnit().parse(unit, new FileModel()))).toBe(unit);
  });

  it('AC-R5 — no machine defaults: the unit path is a required parameter; absent → loud error', async () => {
    await expect(new OoshUnit().parseFile('', new FileModel())).rejects.toThrow(/no unit path given/);
    await expect(new OoshUnit().parseFile('/no/such/web4mda/unit.env', new FileModel())).rejects.toThrow(/no unit at/);
    await expect(new OoshUnit().writeFile(fileModel(), '')).rejects.toThrow(/no unit path given/);
    // and it loads a real file when the path IS given
    const dir = mkdtempSync(`${tmpdir()}/web4mda-oosh-unit-`);
    try {
      const path = `${dir}/readme.env`;
      writeFileSync(path, new OoshUnit().render(fileModel()));
      expect((await new OoshUnit().parseFile(path, new FileModel())).name).toBe('readme.md');
      const saved = `${dir}/saved.env`;
      expect(await new OoshUnit().writeFile(fileModel(), saved)).toBe(saved);
      expect((await new OoshUnit().parseFile(saved, new FileModel())).name).toBe('readme.md');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('AC-R6 — FAILABLE: seed each violation and observe it caught (a gate that cannot fail is not a gate)', () => {
    const u = new OoshUnit();
    // seed: a TRUE executable (non-assignment) line → the exec-line guard fires (distinct from the quote-value guard, oopTester nuance)
    expect(() => u.parse('echo pwned', new FileModel())).toThrow(/not a unit — executable/);
    // seed: a declared key with an unquoted (bare) value → the quote-value guard fires
    expect(() => u.parse('name=$(rm -rf /)', new FileModel())).toThrow(/not a quoted unit value/);
    // seed: undeclared key → caught
    expect(() => u.parse("nope='\"1\"'", new FileModel())).toThrow(/undeclared key/);
    // seed: a lossy write (drop a line) breaks read(write) equality — proven by construction: a full unit round-trips, a truncated one does not
    const full = u.render(fileModel());
    const truncated = full.split('\n').slice(1).join('\n');
    expect(u.parse(truncated, new FileModel()).toJSON()).not.toEqual(fileModel().toJSON());
    expect(u.parse(full, new FileModel()).toJSON()).toEqual(fileModel().toJSON());
  });
});
