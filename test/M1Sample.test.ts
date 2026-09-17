import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { File } from '../src/File.js';
import { Folder } from '../src/Folder.js';
import { M1Sample } from '../src/MOF/M1/M1Sample.js';
import { Web4MDA } from '../src/Web4MDA.js';

/**
 * The M0 sample gate (oopTester): Web4MDA.sample() builds a Folder with a readme.md File in its children
 * (a file, like any subfolder would be — Folder extends File, children: File[]), rendered by M1Sample
 * into gen/puml/Web4MDA-sample.puml. Model/render-derived, source-independent; each arm failable.
 */
describe('M1Sample — the M0 sample (Web4MDA.sample): a readme.md File in a Folder, rendered from the model', () => {
  const rendered = new M1Sample().init().fromModel().toSource();

  it('Web4MDA.sample() is a Folder named sample with ONE child: a plain readme.md File (not a subfolder)', () => {
    const folder = new Web4MDA().init().sample();
    expect(folder).toBeInstanceOf(Folder);
    expect(folder.path).toBe('sample'); // File/Folder are UcpUnits: uuid + path (from FileModel), no Displayable name getter
    expect(folder.children.length).toBe(1);
    const [file] = folder.children;
    expect(file).toBeInstanceOf(File);
    expect(file).not.toBeInstanceOf(Folder); // a plain File child, not a subfolder
    expect(file?.path).toBe('sample/readme.md');
  });

  it('renders the folder, the md File, and the children containment link', () => {
    expect(rendered).toMatch(/^@startuml\n/);
    expect(rendered).toContain('object "sample : Folder"');
    expect(rendered).toContain('object "readme.md : File"');
    expect(rendered).toContain('*-- '); // the children containment link o1 *-- o2
    expect(rendered).toContain(': children');
  });

  it('the committed gen/puml/Web4MDA-sample.puml IS what the model renders (reproduce)', () => {
    expect(readFileSync('gen/puml/Web4MDA-sample.puml', 'utf8')).toBe(rendered);
  });

  it('is failable: a sample folder with the readme.md child dropped renders WITHOUT it (seed -> RED)', () => {
    const folder = new Web4MDA().init().sample();
    folder.children = []; // seed: remove the readme.md File from the folder
    const seeded = new M1Sample().init();
    (seeded as unknown as { root: Folder }).root = folder;
    const without = seeded.toSource();
    expect(without).not.toContain('readme.md'); // the child file is gone -> RED vs "renders the md File"
    expect(without).not.toContain('*-- '); // no containment link either
    expect(without).not.toBe(rendered); // drift from truth
  });

  it('is failable: committed-vs-rendered DRIFT is detected (seed -> RED)', () => {
    const committed = readFileSync('gen/puml/Web4MDA-sample.puml', 'utf8');
    expect(committed).toBe(rendered); // reproduce holds on the real committed file
    const drifted = committed.replace('readme.md : File', 'TAMPERED : File');
    expect(drifted).not.toBe(committed); // the seed changed something
    expect(drifted).not.toBe(rendered); // a committed artifact drifting from the render -> RED
  });
});
