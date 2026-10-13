// test-subject: M1Layout — its assertions check M1Layout.componentFolder and isComponent (U3a); the name does not say it
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../src/ts/EAM/layer2/M1Layout.js';

/**
 * U3a (plan 2026-10-13 ruling 4): a COMPONENT's diagram lives in its OWN `<Component>/latest/src/puml`, so the layout answers
 * that folder by component name (componentFolder), and says which names ARE components (isComponent, now public — M1ComponentView
 * derives the diagram set from it, never a hand list). Expected paths come from the component's NAMESPACE, not from the layout.
 */
describe('M1Layout.componentFolder + isComponent — U3a', () => {
  const catalog = new M1Catalog().init();
  const layout = M1Layout.pathsOnly(catalog);

  it('answers a component\'s own latest/<segments>, under its namespace folder', () => {
    const graph = catalog.classNamed('M1Graph');
    const expected = [...graph.namespace.split('.').slice(catalog.packageQualifiedName().split('.').length), graph.name, 'latest', 'src', 'puml'].join('/');
    expect(layout.componentFolder('M1Graph', 'src', 'puml').path.endsWith(`/${catalog.packageModel().name}/${expected}`), layout.componentFolder('M1Graph', 'src', 'puml').path).toBe(true);
  });

  it('answers the PACKAGE its own Version — the same folder packageFolder() names', () => {
    expect(layout.componentFolder(catalog.packageModel().name, 'src', 'puml').path).toBe(layout.packageFolder('src', 'puml').path);
  });

  it('isComponent: a concrete UcpComponent is one; a model, an interface and the Package are not', () => {
    expect(layout.isComponent('M1Graph')).toBe(true);
    expect(layout.isComponent('ClassModel')).toBe(false);
    expect(layout.isComponent(catalog.interfaceClasses()[0]?.name ?? 'no-interface')).toBe(false);
    expect(layout.isComponent(catalog.packageModel().name)).toBe(false);
  });
});
