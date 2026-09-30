import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DefaultFile } from '../../../Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { File } from '../../../Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer3/File.js';
import { DefaultFolder } from '../../../Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { Folder } from '../../../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Folder.js';
import { M1Sample } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Sample/latest/src/ts/EAM/layer2/M1Sample.js';
import { PlantUmlServer } from '../../../Components/com/ceruleanCircle/Web4MDA/PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { RadicalOopGate } from '../../../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { Web4MDA } from '../../../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.js';
import { Generated } from '../../Generated.js';

describe('M1Sample — Web4MDA creates a sample md file in a folder (Tron); rendered as an M0 object diagram from the units', () => {
  const gen = new Generated().init(); // eamd-ucp AC5: every generated path is ASKED of the layout
  const sample = new M1Sample().init().fromModel();
  const puml = sample.toSource();

  it('Web4MDA.sample() creates a Folder with a readme.md File among its children (a Folder narrows children to Files); uuids minted once', () => {
    const folder = new Web4MDA().init().sample();
    expect(folder).toBeInstanceOf(DefaultFolder);
    expect(folder.path).toBe('sample');
    expect(folder.children).toHaveLength(1);
    const md = folder.children[0];
    expect(md).toBeInstanceOf(DefaultFile);
    expect(md).not.toBeInstanceOf(DefaultFolder);
    expect(md?.path).toBe('sample/readme.md');
    expect([folder.uuid, md?.uuid]).toEqual(['5b1c2e0a-7d3f-4c8e-9a61-2f0b7c4d8e13', 'c9e4f7a2-1b6d-4e0f-8c35-7a2d9b1e6f04']);
    expect(new Web4MDA().init().sample().uuid).toBe(folder.uuid);
    expect(Folder.typeArguments).toEqual({}); // Container retired into Tree: nothing left to bind
  });

  it('M1Sample walks the sample along the MODEL\'s containment ends: 2 units, 1 link named by the end', () => {
    expect(new RadicalOopGate().init().check(M1Sample)).toEqual([]);
    expect(sample.name).toBe('Web4MDA-sample');
    expect(sample.units.map((u) => u.constructor.name)).toEqual(['DefaultFolder', 'DefaultFile']);
    expect(sample.links.map((l) => [l.name, l.kind, l.multiplicity])).toEqual([['children', 'contains', '0..n']]);
    expect(sample.links[0]?.source).toBe(sample.units[0]?.uuid);
    expect(sample.links[0]?.target).toBe(sample.units[1]?.uuid);
  });

  it('the object diagram carries both objects with their unit fields and the containment link', () => {
    expect(puml).toContain('title Web4MDA-sample: 2 objects, 1 links');
    expect(puml).toContain('object "sample : DefaultFolder" as o1 {');
    expect(puml).toContain('object "readme.md : DefaultFile" as o2 {');
    expect(puml).not.toContain('path = '); // no STORED path (eamd-ucp rule 1): where readme.md is, is the children link below
    expect(puml).toContain('  uuid = c9e4f7a2-1b6d-4e0f-8c35-7a2d9b1e6f04');
    expect(puml).toContain('o1 *-- o2 : children');
  });

  it('the committed artifacts ARE what the sample renders: puml, the md file on disk, and a real svg (visible skip)', async (ctx) => {
    expect(readFileSync(gen.packageFile('Web4MDA-sample.puml', 'src', 'puml'), 'utf8')).toBe(puml);
    const md = readFileSync(gen.packageFile('readme.md', 'test', 'sample'), 'utf8');
    expect(md).toBe(sample.markdownOf(new Web4MDA().init().sample().children[0] as DefaultFile));
    expect(md).toMatch(/^# readme\.md\n/);
    expect(md).toContain('- uuid: c9e4f7a2-1b6d-4e0f-8c35-7a2d9b1e6f04');
    if (!(await new PlantUmlServer().init().isReachable())) ctx.skip();
    const svg = readFileSync(gen.packageFile('Web4MDA-sample.svg', 'src', 'svg'), 'utf8');
    expect(svg).toMatch(/^<svg /);
    expect(svg).toContain('readme.md');
    expect(svg).not.toContain('Welcome to PlantUML');
  });

  it('is failable: a second file and a subfolder appear as more objects and links; an emptied folder renders none', () => {
    const folder = new Web4MDA().init().sample();
    const sub = new DefaultFolder().init();
    folder.add(sub).add(new DefaultFile().init()); // attach through add() — the ONE path (children is a read-only view)
    const seeded = new (class extends M1Sample {
      override fromModel(): this {
        Reflect.set(this, 'root', folder);
        return this;
      }
    })().init().fromModel();
    expect(seeded.units).toHaveLength(4);
    expect(seeded.links).toHaveLength(3);
    expect(seeded.toSource()).not.toBe(puml);
    Reflect.set(seeded, 'root', new DefaultFolder().init()); // an EMPTIED folder: a fresh one (a held set is never mutated through children)
    expect(seeded.links).toHaveLength(0);
  });
});
