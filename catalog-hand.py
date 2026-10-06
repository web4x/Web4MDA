import sys
root = sys.argv[1]; p = f'{root}/src/MOF/M1/M1Catalog.ts'; s = open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:70]; s = s.replace(a, b)
u = open('/root/oopExpert-patches/isRest-uuid.txt').read().strip()
a = """          uuid: '36ba6687-b592-4fc7-9a52-d527f4b40f00',
          name: 'isOptional',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
"""
rep(a, a + f"""        new AttributeModel().init({{
          uuid: '{u}',
          name: 'isRest',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }}),
""")
rep("""        written.push(...(await language.derived(m1, layout)));
      }
    }
    return written;
  }
""", """        written.push(...(await language.derived(m1, layout)));
      }
      written.push(...(await this.place(language, layout)));
    }
    return written;
  }

""" + open('/root/oopExpert-patches/catalog-hand-block.ts.txt').read())

rep("""            "  NpmPackage.dependency('4a3c1f90-2b57-4e8a-9d31-6c0f2b8e5a17', '@types/node', '^26.5.1'),",
""", """            "  NpmPackage.dependency('4a3c1f90-2b57-4e8a-9d31-6c0f2b8e5a17', '@types/node', '^26.5.1'),",
            "  NpmPackage.dependency('0eaa0f07-a0b9-4804-abaf-6a19eced8537', 'esbuild', '^0.28.2'),",
""")
open(p, 'w').write(s); print('hand edits applied')
