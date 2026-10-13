import { SpecIteration } from './SpecIteration.class.js';
import { ClassModel } from '../layer3/ClassModel.class.js';
import { Component } from '../layer3/Component.interface.js';
import { Displayable } from '../layer3/Displayable.interface.js';
import { Folder } from '../layer3/Folder.interface.js';
import { Interface } from './Interface.class.js';
import { ItemModel } from '../layer3/ItemModel.class.js';
import { Mof } from './Mof.class.js';
import { Model } from '../layer3/Model.class.js';
import { UcpUnit } from './UcpUnit.class.js';

export class UcpComponent extends UcpUnit {
  heldUnits = [];
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get implements() {
    return [Displayable, Component, Folder];
  }

  static get typeParameters() {
    return ['M'];
  }

  get type() {
    return Mof.of(this.constructor).classModel;
  }

  get displayName() {
    const displayName = this.display('displayName');
    return displayName === '' ? this.name : displayName;
  }

  get icon() {
    return this.display('icon');
  }

  get badge() {
    return this.display('badge');
  }

  get description() {
    return this.display('description');
  }

  defaultModel() {
    const modelClass = Mof.of(this.constructor).modelClass;
    if (modelClass === undefined) throw new Error(`${this.constructor.name}: no model class declared (typeArguments { UcpComponent: [XModel] })`);
    return new modelClass();
  }

  get children() {
    return Object.freeze([...this.heldUnits]);
  }

  get qualifiedName() {
    const crumb = this.breadcrumb; // rule 1: walk parent up, root → self (eamd-ucp rule 7a: EAMD.ucp is the ONLY root)
    const components = crumb.reduce((at, f, i) => (f.name === 'Components' && crumb[i - 1]?.name === 'EAMD.ucp' ? i : at), -1); // the NEAREST enclosing EAMD.ucp is the one root seen from here (oopPO 2026-10-12): a checkout nested in another root reads its own
    if (components < 0 || components === crumb.length - 1) throw new Error(`${this.constructor.name} '${this.path}': not below EAMD.ucp/Components — a namespace is READ from its folder path below Components, there is no other root`);
    return crumb.slice(components + 1).map((f) => f.name).join('.'); // every folder below Components is a namespace segment, the UcpComponent folder included
  }

  add(child) {
    if (!(child instanceof UcpUnit)) throw new Error(`${this.name}: a UcpComponent holds UcpUnits only — ${String(child)} is not one`);
    child.parent = this;
    this.heldUnits.push(child);
    return this;
  }

  display(field) {
    return this.model instanceof ItemModel ? this.model[field] : '';
  }

  get scenario() {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('UcpComponent.scenario');
  }

  async move(target, catalog) {
    const name = this.constructor.name;
    const layout = catalog.homeLayout('');
    if (layout.ownerOf(catalog.classNamed(name)) !== name) throw new Error(`${name}.move: the subject '${name}' is not a component — a move that would change nothing is refused, never a silent no-op`); // symmetric with the target (oopPO I5c)
    const model = catalog.storedModel(name); // the STORED state: its namespace is the ONE location fact
    if (target === name) throw new Error(`${name}.move: a component is never packaged in itself`);
    if (target !== '') {
      if (layout.ownerOf(catalog.classNamed(target)) !== target) throw new Error(`${name}.move: '${target}' is not a component`);
      for (let c = target; c !== ''; c = layout.containerOf(catalog.classNamed(c))) if (c === name) throw new Error(`${name}.move: '${target}' is packaged in ${name} — a cycle`);
    }
    for (const d of catalog.dependants(name)) {
      const located = catalog.classNamed(d).relationships.filter((r) => r.kind === 'dependency' && /[/.]/.test(r.target));
      if (located.length > 0) throw new Error(`${name}.move: ${d} names a location in a dependency fact (${located.map((r) => r.target).join(', ')}) — rule 8`);
    }
    model.namespace = target === '' ? catalog.packageQualifiedName() : `${catalog.classNamed(target).namespace}.${target}`; // ONE value, never empty; the root is the package QUALIFIED name (Tron, DRY: I4c; P2a)
    const written = [await catalog.persist(model)];
    for (const unit of this.rehome(catalog, [], 0)) written.push(await catalog.persist(unit)); // SAME mutation (I5 rulings A + 1)
    return written;
  }

  rehome(catalog, changed, round) {
    if (round > catalog.classes().length) throw new Error(`${this.constructor.name}.move: rehoming does not converge`);
    const layout = catalog.homeLayout('');
    const moving = catalog.classes().filter((c) => layout.ownerOf(c) !== c.name && layout.derivedNamespace(c) !== c.namespace);
    if (moving.length === 0) return changed;
    for (const c of moving) {
      const stored = catalog.storedModel(c.name);
      stored.namespace = layout.derivedNamespace(c);
      if (!changed.includes(stored)) changed.push(stored);
    }
    return this.rehome(catalog, changed, round + 1);
  }

  initFromScenario(unit) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('UcpComponent.initFromScenario');
  }
}
