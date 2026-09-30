import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DefaultFile } from '../Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { M1Sample } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Sample/latest/src/ts/EAM/layer2/M1Sample.js';
import { Web4MDA } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.js';
import { Generated } from './Generated.js';

/**
 * The M0 sample gate (oopTester): Web4MDA.sample() builds a DefaultFolder with a readme.md DefaultFile in its children
 * (a file, like any subfolder would be — a Folder narrows a Tree's children to Files), rendered by M1Sample
 * into the Package src/puml/Web4MDA-sample.puml (EAMD.ucp layout). Model/render-derived, source-independent; each arm failable.
 */
describe('M1Sample — the M0 sample (Web4MDA.sample): a readme.md DefaultFile in a DefaultFolder, rendered from the model', () => {
  const gen = new Generated().init(); // eamd-ucp AC5: every generated path is ASKED of the layout
  const rendered = new M1Sample().init().fromModel().toSource();

  it('Web4MDA.sample() is a DefaultFolder named sample with ONE child: a plain readme.md DefaultFile (not a subfolder)', () => {
    const folder = new Web4MDA().init().sample();
    expect(folder).toBeInstanceOf(DefaultFolder);
    expect(folder.path).toBe('sample'); // a DefaultFolder is a UcpComponent: uuid + path (from FileModel) + Displayable name
    expect(folder.children.length).toBe(1);
    const [file] = folder.children;
    expect(file).toBeInstanceOf(DefaultFile);
    expect(file).not.toBeInstanceOf(DefaultFolder);
    expect(file).not.toBeInstanceOf(DefaultFolder); // a plain File child, not a subfolder
    expect(file?.path).toBe('sample/readme.md');
  });

  it('renders the folder, the md DefaultFile, and the children containment link', () => {
    expect(rendered).toMatch(/^@startuml\n/);
    expect(rendered).toContain('object "sample : DefaultFolder"');
    expect(rendered).toContain('object "readme.md : DefaultFile"');
    expect(rendered).toContain('*-- '); // the children containment link o1 *-- o2
    expect(rendered).toContain(': children');
  });

  it('the committed layout puml Web4MDA-sample.puml IS what the model renders (reproduce)', () => {
    expect(readFileSync(gen.packageFile('Web4MDA-sample.puml', 'src', 'puml'), 'utf8')).toBe(rendered);
  });

  it('is failable: a sample folder with the readme.md child dropped renders WITHOUT it (seed -> RED)', () => {
    const sample = new Web4MDA().init().sample();
    const folder = new DefaultFolder().init({
      name: sample.name,
    });
    for (const c of sample.children) if (c.name !== 'readme.md') folder.add(c); // seed: the same folder WITHOUT readme.md, built through add() (children is read-only)
    expect(folder.children.length).toBe(sample.children.length - 1); // the seed really dropped exactly one child
    const seeded = new M1Sample().init();
    (seeded as unknown as { root: DefaultFolder }).root = folder;
    const without = seeded.toSource();
    expect(without).not.toContain('readme.md'); // the child file is gone -> RED vs "renders the md DefaultFile"
    expect(without).not.toContain('*-- '); // no containment link either
    expect(without).not.toBe(rendered); // drift from truth
  });

  it('is failable: committed-vs-rendered DRIFT is detected (seed -> RED)', () => {
    const committed = readFileSync(gen.packageFile('Web4MDA-sample.puml', 'src', 'puml'), 'utf8');
    expect(committed).toBe(rendered); // reproduce holds on the real committed file
    const drifted = committed.replace('readme.md : DefaultFile', 'TAMPERED : DefaultFile');
    expect(drifted).not.toBe(committed); // the seed changed something
    expect(drifted).not.toBe(rendered); // a committed artifact drifting from the render -> RED
  });
});
