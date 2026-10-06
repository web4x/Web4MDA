import uuid
from paired import Pair
p = Pair('M1Layout')
p.line('const probe = new M1Layout().init();', 'const probe = M1Layout.pathsOnly(catalog);')
p.line('probe.standIn = true; // a PATH-ONLY layout: component folders are stood in by DefaultFolder — their classes are what this loads', [])
p.line('probe.layOutHome(catalog);', [])
p.ts_rep("""  static async load(catalog: M1Catalog): Promise<void> {""", """  static pathsOnly(catalog: M1Catalog): M1Layout {
    const probe = new M1Layout().init();
    probe.standIn = true; // a PATH-ONLY layout: component folders are stood in by DefaultFolder — no class is imported
    return probe.layOutHome(catalog);
  }

  static async load(catalog: M1Catalog): Promise<void> {""")
p.df_rep("""        new MethodModel().init({
          uuid: '9663f594-0998-4b7f-9b7a-63f83dd90e84',""", f"""        new MethodModel().init({{
          uuid: '{uuid.uuid4()}',
          name: 'pathsOnly',
          parameters: [
            new ParameterModel().init({{
              uuid: '{uuid.uuid4()}',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }}),
          ],
          returnType: 'M1Layout',
          body: [
            'const probe = new M1Layout().init();',
            'probe.standIn = true; // a PATH-ONLY layout: component folders are stood in by DefaultFolder — no class is imported',
            'return probe.layOutHome(catalog);',
          ],
          visibility: 'public',
          isStatic: true,
        }}),
        new MethodModel().init({{
          uuid: '9663f594-0998-4b7f-9b7a-63f83dd90e84',""")
p.save()
