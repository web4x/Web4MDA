from paired import Pair
p = Pair('M1Layout')
p.ts_rep("  static pathsOnly(catalog: M1Catalog): M1Layout {", "  static pathsOnly(catalog: M1Catalog, base = ''): M1Layout {")
p.line('return probe.layOutHome(catalog);', 'return probe.layOutHome(catalog, base);')
p.df_rep("""          name: 'pathsOnly',
          parameters: [
            new ParameterModel().init({""", """          name: 'pathsOnly',
          parameters: [
            new ParameterModel().init({""")
import re
s = p.d; i = s.index("name: 'pathsOnly',"); j = s.index("returnType: 'M1Layout',", i)
block = s[i:j]
nb = block.replace("""              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
""", """              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '%s',
              name: 'base',
              type: '',
              defaultValue: "''",
            }),
""" % __import__('uuid').uuid4())
assert nb != block; p.d = s[:i] + nb + s[j:]
p.save()
