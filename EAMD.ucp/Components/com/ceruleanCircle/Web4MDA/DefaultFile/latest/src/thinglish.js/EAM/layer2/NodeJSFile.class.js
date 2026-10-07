import { SpecIteration } from '../../../../../../latest/src/thinglish.js/EAM/layer2/SpecIteration.class.js';
import { DefaultFile } from './DefaultFile.class.js';
import { FileModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/FileModel.class.js';

export class NodeJSFile extends DefaultFile {
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }

  static get typeArguments() {
    return { UcpComponent: [FileModel] };
  }

  static isMissing(error) {
    return error instanceof Error && Reflect.get(error, 'code') === 'ENOENT';
  }

  static async whereIs(unit) {
    const fs = await import('node:fs/promises');
    try {
      return await fs.realpath(unit.path);
    } catch (error) {
      if (!NodeJSFile.isMissing(error)) throw error;
    }
    try {
      await fs.lstat(unit.path);
    } catch (error) {
      if (NodeJSFile.isMissing(error)) return '';
      throw error;
    }
    throw new Error(`NodeJSFile.whereIs: '${unit.path}' is a dangling link`);
  }

  async read() {
    const fs = await import('node:fs/promises');
    return fs.readFile(this.path, 'utf8');
  }

  async write(text) {
    const fs = await import('node:fs/promises');
    await fs.writeFile(this.path, text);
    return this;
  }

  async writeAtomic(text) {
    const fs = await import('node:fs/promises');
    const temp = `${this.path}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(temp, text);
    try {
      await fs.rename(temp, this.path);
    } catch (error) {
      await fs.rm(temp, {
        force: true,
      });
      throw error;
    }
    return this;
  }

  async exists() {
    const fs = await import('node:fs/promises');
    try {
      await fs.access(this.path);
      return true;
    } catch (error) {
      if (NodeJSFile.isMissing(error)) return false;
      throw error;
    }
  }

  async remove() {
    const fs = await import('node:fs/promises');
    await fs.rm(this.path);
    return this;
  }

  async link(target) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('NodeJSFile.link');
  }

  async copyTo(target) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('NodeJSFile.copyTo');
  }
}

NodeJSFile.start();
