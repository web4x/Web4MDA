R = '/root/oopExpert-wt/src/'
n = 0


def rep(p, a, b):
    global n
    s = open(R + p).read()
    assert s.count(a) == 1, (p, a[:80], s.count(a))
    open(R + p, 'w').write(s.replace(a, b))
    n += 1


def imp(p, after, line):
    rep(p, after, after + line)


FILE = "import { NodeJSFile } from './NodeJSFile.js';\n"
FOLDER = "import { NodeJSFolder } from './NodeJSFolder.js';\n"
MFILE = "import { NodeJSFile } from '../../NodeJSFile.js';\n"
MFOLDER = "import { NodeJSFolder } from '../../NodeJSFolder.js';\n"

# ---- NodeShell: existence of a marker / a package-relative path -> NodeJSFile.exists()
rep('NodeShell.ts', """    const { existsSync } = await import('node:fs');
    const searched = [];""", """    const searched = [];""")
rep('NodeShell.ts', """      if (existsSync(new URL(marker, url))) return { url, marker };""", """      const at = new NodeJSFile().init({
        name: decodeURIComponent(new URL(marker, url).pathname), // a ROOT unit: its name is its absolute place
      });
      if (await at.exists()) return { url, marker };""")
rep('NodeShell.ts', """    const { existsSync } = await import('node:fs');
    return existsSync(new URL(relativePath, (await this.packageRoot()).url));""", """    const at = new NodeJSFile().init({
      name: decodeURIComponent(new URL(relativePath, (await this.packageRoot()).url).pathname),
    });
    return at.exists();""")

# ---- OoshUnit: load / save a .env unit through a NodeJSFile
rep('OoshUnit.ts', """    const fs = await import('node:fs');
    if (!fs.existsSync(path)) throw new Error(`OoshUnit.parseFile: no unit at ${path}`);
    return this.parse(fs.readFileSync(path, 'utf8'), model);""", """    const file = new NodeJSFile().init({
      name: path,
    });
    if (!(await file.exists())) throw new Error(`OoshUnit.parseFile: no unit at ${path}`);
    return this.parse(await file.read(), model);""")
rep('OoshUnit.ts', """    const fs = await import('node:fs');
    fs.writeFileSync(path, this.render(model));
    return path;""", """    const file = new NodeJSFile().init({
      name: path,
    });
    await file.write(this.render(model));
    return file.path;""")

# ---- NpmPackage: the manifest via writeAtomic (spec/component-model.md rule 2)
rep('NpmPackage.ts', """    const fs = await import('node:fs');
    const directory = root ?? (await new NodeShell().init().root());
    const path = `${directory}/package.json`;
    const temp = `${path}.generated`;
    fs.writeFileSync(temp, this.render());
    fs.renameSync(temp, path);
    return path;""", """    const directory = new NodeJSFolder().init({
      name: root ?? (await new NodeShell().init().root()),
    });
    const manifest = directory.file('package.json');
    if (!(manifest instanceof NodeJSFile)) throw new Error(`NpmPackage.write: '${manifest.path}' is not a NodeJS file unit`);
    await manifest.writeAtomic(this.render()); // temp beside it + rename: a reader never sees a half-written manifest
    return manifest.path;""")

# ---- M2PlantUmlClass.derived: the svg beside its class unit
rep('MOF/M2/M2PlantUmlClass.ts', """    const fs = await import('node:fs'); // dynamic: MOF stays browser-pure (spec/mof-self.md increment 2)
    const dir = layout.classFolder(m1.name, 'svg').path;
    fs.mkdirSync(dir, { recursive: true });
    const path = `${dir}/${m1.name}.svg`;
    fs.writeFileSync(path, await new PlantUmlServer().init().svg(m1.toSource()));
    return [path];""", """    const folder = new NodeJSFolder().init({
      name: layout.classFolder(m1.name, 'svg').path,
    });
    await folder.create();
    const file = folder.file(`${m1.name}.svg`);
    await file.write(await new PlantUmlServer().init().svg(m1.toSource()));
    return [file.path];""")

# ---- M2OoshClass: parse a script / regenerate into the layout
rep('MOF/M2/M2OoshClass.ts', """    const fs = await import('node:fs'); // dynamic: MOF stays browser-pure (spec/mof-self.md increment 2)
    const name = path.slice(path.lastIndexOf('/') + 1);
    return this.parse(name, fs.readFileSync(path, 'utf8'));""", """    const name = path.slice(path.lastIndexOf('/') + 1);
    const file = new NodeJSFile().init({
      name: path,
    });
    return this.parse(name, await file.read());""")
rep('MOF/M2/M2OoshClass.ts', """    const fs = await import('node:fs'); // dynamic: MOF stays browser-pure (spec/mof-self.md increment 2)
    if (sourceDir === '')""", """    if (sourceDir === '')""")
rep('MOF/M2/M2OoshClass.ts', """      const path = `${sourceDir}/${name}`;
      if (!fs.existsSync(path)) {""", """      const source = new NodeJSFolder().init({
        name: sourceDir,
      }).file(name);
      const path = source.path;
      if (!(await source.exists())) {""")
rep('MOF/M2/M2OoshClass.ts', """      const dir = layout.packageUnitFolder(model, this.directory).path; // the tree is the address (eamd-ucp AC5)
      fs.mkdirSync(dir, { recursive: true });
      written.push(await m2.create(model).save(dir)); // M2 → M1 → disk""", """      const dir = layout.packageUnitFolder(model, this.directory).path; // the tree is the address (eamd-ucp AC5)
      await new NodeJSFolder().init({
        name: dir,
      }).create();
      written.push(await m2.create(model).save(dir)); // M2 → M1 → disk""")

# ---- M1Class.save
rep('MOF/M1/M1Class.ts', """    const path = this.extension === '' ? `${dir}/${this.name}` : `${dir}/${this.name}.${this.extension}`;
    const fs = await import('node:fs'); // dynamic: MOF stays browser-pure (spec/mof-self.md increment 2)
    fs.writeFileSync(path, source);
    return path;""", """    const file = new NodeJSFolder().init({
      name: dir,
    }).file(this.extension === '' ? this.name : `${this.name}.${this.extension}`);
    await file.write(source);
    return file.path;""")

# ---- M1Graph.generate
rep('MOF/M1/M1Graph.ts', """    const fs = await import('node:fs'); // dynamic: MOF stays browser-pure (spec/mof-self.md increment 2)
    const catalog = new M1Catalog().init();""", """    const catalog = new M1Catalog().init();""")
rep('MOF/M1/M1Graph.ts', """    const pumlDir = layout.packageFolder('src', 'puml').path;
    fs.mkdirSync(pumlDir, { recursive: true });
    const puml = `${pumlDir}/${this.name}.puml`;
    fs.writeFileSync(puml, this.toSource());
    const server = new PlantUmlServer().init();""", """    const pumlDir = new NodeJSFolder().init({
      name: layout.packageFolder('src', 'puml').path,
    });
    await pumlDir.create();
    const puml = pumlDir.file(`${this.name}.puml`);
    await puml.write(this.toSource());
    const server = new PlantUmlServer().init();""")
rep('MOF/M1/M1Graph.ts', """      return [puml];
    }
    const svgDir = layout.packageFolder('src', 'svg').path;
    fs.mkdirSync(svgDir, { recursive: true });
    const svg = `${svgDir}/${this.name}.svg`;
    fs.writeFileSync(svg, await server.svg(this.toSource()));
    return [puml, svg];""", """      return [puml.path];
    }
    const svgDir = new NodeJSFolder().init({
      name: layout.packageFolder('src', 'svg').path,
    });
    await svgDir.create();
    const svg = svgDir.file(`${this.name}.svg`);
    await svg.write(await server.svg(this.toSource()));
    return [puml.path, svg.path];""")

# ---- M1Sample.generate
rep('MOF/M1/M1Sample.ts', """    const fs = await import('node:fs'); // dynamic: MOF stays browser-pure (spec/mof-self.md increment 2)
    const catalog = new M1Catalog().init();""", """    const catalog = new M1Catalog().init();""")
rep('MOF/M1/M1Sample.ts', """    const pumlDir = layout.packageFolder('src', 'puml').path;
    fs.mkdirSync(pumlDir, { recursive: true });
    const puml = `${pumlDir}/${this.name}.puml`;
    fs.writeFileSync(puml, this.toSource());
    written.push(puml);""", """    const pumlDir = new NodeJSFolder().init({
      name: layout.packageFolder('src', 'puml').path,
    });
    await pumlDir.create();
    const puml = pumlDir.file(`${this.name}.puml`);
    await puml.write(this.toSource());
    written.push(puml.path);""")
rep('MOF/M1/M1Sample.ts', """      if (this.declaresFile(u)) {
        fs.writeFileSync(`${base}/${u.path}`, this.markdownOf(u));
        written.push(`${base}/${u.path}`);
      } else if (this.declaresFolder(u)) fs.mkdirSync(`${base}/${u.path}`, { recursive: true });""", """      if (this.declaresFile(u)) {
        const file = new NodeJSFile().init({
          name: `${base}/${u.path}`,
        });
        await file.write(this.markdownOf(u));
        written.push(file.path);
      } else if (this.declaresFolder(u)) {
        await new NodeJSFolder().init({
          name: `${base}/${u.path}`,
        }).create();
      }""")
rep('MOF/M1/M1Sample.ts', """    const svgDir = layout.packageFolder('src', 'svg').path;
    fs.mkdirSync(svgDir, { recursive: true });
    const svg = `${svgDir}/${this.name}.svg`;
    fs.writeFileSync(svg, await server.svg(this.toSource()));
    written.push(svg);""", """    const svgDir = new NodeJSFolder().init({
      name: layout.packageFolder('src', 'svg').path,
    });
    await svgDir.create();
    const svg = svgDir.file(`${this.name}.svg`);
    await svg.write(await server.svg(this.toSource()));
    written.push(svg.path);""")

# ---- M1Catalog (the ONE exempt, hand-maintained MOF file)
rep('MOF/M1/M1Catalog.ts', """    const fs = await import('node:fs'); // dynamic: MOF stays browser-pure (spec/mof-self.md increment 2)
    await M1Layout.load(this);""", """    await M1Layout.load(this);""")
rep('MOF/M1/M1Catalog.ts', """        const folder = layout.classFolder(m1.name, language.directory);
        fs.mkdirSync(folder.path, { recursive: true });
        const path = await m1.save(folder.path);""", """        const folder = layout.classFolder(m1.name, language.directory);
        await new NodeJSFolder().init({
          name: folder.path,
        }).create();
        const path = await m1.save(folder.path);""")
rep('MOF/M1/M1Catalog.ts', """    const fs = await import('node:fs');
    const folder = layout.classFolder(placed.name, language.directory);
    fs.mkdirSync(folder.path, { recursive: true });
    const path = `${folder.path}/${placed.name}.${language.extensionOf(placed)}`;
    fs.writeFileSync(path, await this.placedSource(language));
    return [path];""", """    const folder = new NodeJSFolder().init({
      name: layout.classFolder(placed.name, language.directory).path,
    });
    await folder.create();
    const file = folder.file(`${placed.name}.${language.extensionOf(placed)}`);
    await file.write(await this.placedSource(language));
    return [file.path];""")
rep('MOF/M1/M1Catalog.ts', """    const fs = await import('node:fs');
    const source = fs.readFileSync(new URL('./M1Catalog.ts', import.meta.url), 'utf8');""", """    const own = new NodeJSFile().init({
      name: decodeURIComponent(new URL('./M1Catalog.ts', import.meta.url).pathname),
    });
    const source = await own.read();""")

# imports (alphabetical placement is not enforced; keep them beside their neighbours)
imp('NodeShell.ts', "import { NodeShellModel } from './NodeShellModel.js';\n", FILE)
imp('OoshUnit.ts', "import { Model } from './Model.js';\n", FILE)
imp('NpmPackage.ts', "import { NodeShell } from './NodeShell.js';\n", FILE + FOLDER)
print('substitutions', n)
imp('MOF/M2/M2PlantUmlClass.ts', "import { ClassModel } from '../../ClassModel.js';\n", MFOLDER)
imp('MOF/M2/M2OoshClass.ts', "import { ClassModel } from '../../ClassModel.js';\n", MFILE + MFOLDER)
imp('MOF/M1/M1Class.ts', "import { ClassModel } from '../../ClassModel.js';\n", MFOLDER)
imp('MOF/M1/M1Graph.ts', "import { ClassModel } from '../../ClassModel.js';\n", MFOLDER)
imp('MOF/M1/M1Sample.ts', "import { ClassModel } from '../../ClassModel.js';\n", MFILE + MFOLDER)
imp('MOF/M1/M1Catalog.ts', "import { Model } from '../../Model.js';\n", MFILE + MFOLDER)
print('with imports', n)
