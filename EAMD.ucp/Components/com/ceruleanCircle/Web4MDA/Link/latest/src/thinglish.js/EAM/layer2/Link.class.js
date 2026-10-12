import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.js/EAM/layer2/DefaultFolder.class.js';
import { Ior } from '../../../../../../Ior/latest/src/thinglish.js/EAM/layer2/Ior.class.js';
import { LinkModel } from '../layer3/LinkModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class Link extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Link';
  }

  static get typeArguments() {
    return { UcpComponent: [LinkModel] };
  }

  get ior() {
    return this.model.ior;
  }

  get folder() {
    return this.model.folder;
  }

  get relativePath() {
    return this.folder === undefined ? this.name : `${this.folder.path}/${this.name}`; // DERIVED like DefaultFolder.path (AC2-AC4)
  }

  toString() {
    return this.ior?.toString() ?? this.relativePath;
  }

  toReference() {
    return this.toString(); // A3: a LINK is stored as its canonical string - its path or IOR (spec/model-json.md A3)
  }

  static fromReference(stored, components) {
    return typeof stored === 'string' ? Link.parse(stored) : super.fromReference(stored, components); // A3: the canonical string reads back
  }

  static parse(text) {
    if (text.startsWith('ior:')) {
      return new Link().init({
        name: '',
        folder: undefined,
        ior: Ior.parse(text),
      });
    }
    const segments = text.split('/');
    const name = segments.pop() ?? '';
    return new Link().init({
      name: name,
      folder: Link.folderOf(segments, undefined),
      ior: undefined,
    });
  }

  static folderOf(segments, parent) {
    // in memory, by name: a folder chain whose breadcrumb IS the relative path — nothing declared, nothing written
    const [first, ...rest] = segments;
    if (first === undefined) return parent;
    const folder = new DefaultFolder().init({
      name: first,
    });
    parent?.add(folder);
    return Link.folderOf(rest, folder);
  }
}

Link.start();
