p='src/MOF/M1/M1Catalog.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:70]
    s=s.replace(a,b)
rep(''' * (`src/Model.ts`, `src/Web4MDAModel.ts`, `src/Web4MDA.ts`).''',''' * (`src/Model.ts`, `src/TypedModel.ts`, `src/Web4MDAModel.ts`, `src/Web4MDA.ts`).
 * No scenario store yet (Tron): the models — and their once-minted uuids — live here in code until then.''')
rep('''    return [this.modelClass(), this.web4MDAModelClass(), this.web4MDAClass()];''',
    '''    return [this.modelClass(), this.typedModelClass(), this.web4MDAModelClass(), this.web4MDAClass()];''')
rep('''  /** `src/Model.ts` */
  modelClass(): ClassModel {
    const c = this.classModel('Model');
    c.isAbstract = true;
    return c;
  }

  /** `src/Web4MDAModel.ts` */
  web4MDAModelClass(): ClassModel {
    const c = this.classModel('Web4MDAModel');
    c.superclass = 'Model';
    c.imports = ["import { Model } from './Model.js';"];
    c.attributes = [this.attribute('name', '', 'public', "'Web4MDA'"), this.attribute('version', '', 'public', "'0.1.0'")];
    return c;
  }

  /** `src/Web4MDA.ts` */
  web4MDAClass(): ClassModel {
    const c = this.classModel('Web4MDA');''','''  /** `src/Model.ts` */
  modelClass(): ClassModel {
    const c = this.classModel('Model', '30f7523f-19b1-4932-b1f5-43465707d6d3');
    c.isAbstract = true;
    return c;
  }

  /** `src/TypedModel.ts` */
  typedModelClass(): ClassModel {
    const c = this.classModel('TypedModel', 'ece4cf5e-9f2d-4585-a861-79703f71161b');
    c.isAbstract = true;
    c.superclass = 'Model';
    c.imports = ["import { Model } from './Model.js';"];
    c.attributes = [this.attribute('uuid', '', 'public', 'crypto.randomUUID()'), this.attribute('name', '', 'public', "''")];
    return c;
  }

  /** `src/Web4MDAModel.ts` */
  web4MDAModelClass(): ClassModel {
    const c = this.classModel('Web4MDAModel', 'dd2fc912-075e-4ef3-8d58-823c3e3379ef');
    c.superclass = 'TypedModel';
    c.imports = ["import { TypedModel } from './TypedModel.js';"];
    const name = this.attribute('name', '', 'public', "'Web4MDA'");
    name.isOverride = true;
    c.attributes = [name, this.attribute('version', '', 'public', "'0.1.0'")];
    return c;
  }

  /** `src/Web4MDA.ts` */
  web4MDAClass(): ClassModel {
    const c = this.classModel('Web4MDA', '19420b3c-b5c5-46ea-b5e6-2d05dbd2d7e0');''')
rep('''  private classModel(name: string): ClassModel {
    const c = new ClassModel();
    c.name = name;
    c.level = 'M1';
    return c;
  }''','''  /** uuids are minted ONCE and kept here (no store yet); never re-minted for an existing name. */
  private classModel(name: string, uuid: string): ClassModel {
    const c = new ClassModel();
    c.uuid = uuid;
    c.name = name;
    c.level = 'M1';
    return c;
  }''')
open(p,'w').write(s)

p='src/MOF/M2/M2TypescriptClass.ts'; s=open(p).read()
rep('''    const visibility = a.visibility === 'public' ? '' : `${a.visibility} `;
    const type = a.type === '' ? '' : `: ${a.type}`;
    return `  ${visibility}${a.name}${type} = ${a.initializer};`;''','''    const visibility = a.visibility === 'public' ? '' : `${a.visibility} `;
    const override = a.isOverride ? 'override ' : '';
    const type = a.type === '' ? '' : `: ${a.type}`;
    return `  ${visibility}${override}${a.name}${type} = ${a.initializer};`;''')
open(p,'w').write(s)

# tests
p='test/MOF/M1/M1Catalog.test.ts'; s=open(p).read()
rep("expect(catalog.abstractClasses().map((c) => c.name)).toEqual(['Model']);","expect(catalog.abstractClasses().map((c) => c.name)).toEqual(['Model', 'TypedModel']);")
rep("expect(written).toEqual(['ts/Model.ts', 'ts/Web4MDAModel.ts', 'ts/Web4MDA.ts', 'js/Model.js', 'js/Web4MDAModel.js', 'js/Web4MDA.js']);",
    "expect(written).toEqual(['ts/Model.ts', 'ts/TypedModel.ts', 'ts/Web4MDAModel.ts', 'ts/Web4MDA.ts', 'js/Model.js', 'js/TypedModel.js', 'js/Web4MDAModel.js', 'js/Web4MDA.js']);")
s=s.replace("for (const name of ['Model', 'Web4MDAModel', 'Web4MDA']) {","for (const name of ['Model', 'TypedModel', 'Web4MDAModel', 'Web4MDA']) {")
rep("      expect(js, name).not.toMatch(/\\b(private|abstract|readonly|protected|public)\\b/);","      expect(js, name).not.toMatch(/\\b(private|abstract|readonly|protected|public|override)\\b/);")
rep('''    const Model = await jsClass('Model');
    const Web4MDAModel = await jsClass('Web4MDAModel');''','''    const Model = await jsClass('Model');
    const TypedModel = await jsClass('TypedModel');
    const Web4MDAModel = await jsClass('Web4MDAModel');''')
rep('''    expect(new Web4MDAModel()).toBeInstanceOf(Model);
    expect(Web4MDA.length).toBe(0);''','''    const model = new Web4MDAModel() as { uuid: string; name: string };
    expect(new Web4MDAModel()).toBeInstanceOf(TypedModel);
    expect(new Web4MDAModel()).toBeInstanceOf(Model);
    expect(model.name).toBe('Web4MDA');
    expect(model.uuid).toMatch(/^[0-9a-f-]{36}$/);
    expect(Web4MDA.length).toBe(0);''')
rep('''  it('splits abstract and concrete classes', () => {''','''  it('every catalogued class has a distinct, once-minted uuid (D1)', () => {
    const uuids = new M1Catalog().init().classes().map((c) => c.uuid);
    expect(uuids.every((u) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(u))).toBe(true);
    expect(new Set(uuids).size).toBe(uuids.length);
    expect(new M1Catalog().init().classes().map((c) => c.uuid)).toEqual(uuids);
  });

  it('splits abstract and concrete classes', () => {''')
open(p,'w').write(s)

p='test/MOF/M2/M2AbstractClass.test.ts'; s=open(p).read()
rep("expect(m1s.map((c) => c.name)).toEqual(['Model']);","expect(m1s.map((c) => c.name)).toEqual(['Model', 'TypedModel']);")
rep("  it('creates the existing abstract M1 class: Model', () => {","  it('creates the existing abstract M1 classes: Model, TypedModel', () => {")
open(p,'w').write(s)

for p in ['test/MOF/M2/M2TypescriptClass.test.ts','test/MOF/M2/M2ES2020Class.test.ts']:
    s=open(p).read()
    rep("expect(m1s.map((c) => c.name)).toEqual(['Model', 'Web4MDAModel', 'Web4MDA']);","expect(m1s.map((c) => c.name)).toEqual(['Model', 'TypedModel', 'Web4MDAModel', 'Web4MDA']);")
    s=s.replace("expect(sources[2]).toContain","expect(sources[3]).toContain")
    s=s.replace("const version = c.attributes[1];","const version = c.attributes[1];")
    open(p,'w').write(s)

p='test/Web4MDA.test.ts'; s=open(p).read()
rep('''    expect(mda).toHaveProperty('model', model);
    expect(model).toBeInstanceOf(Model);''','''    expect(mda).toHaveProperty('model', model);
    expect(model).toBeInstanceOf(Model);
    expect(model.uuid).toMatch(/^[0-9a-f-]{36}$/);
    expect(model.name).toBe('Web4MDA');''')
open(p,'w').write(s)
print('ok')
