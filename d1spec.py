p='spec/radical-oop.md'; s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:70]
    s=s.replace(a,b)
rep('''2. **`private model: Model = {}`** — the model is the object's data, i.e. its scenario unit (§7). Its declared type is the **abstract class `Model`** (`src/Model.ts`); its initial value is the **empty JSON `{}`**. `Model` deliberately has no required members, which is exactly what makes `{}` a legal empty `Model`. A concrete class pairs with a concrete model class, `XModel extends Model`, that carries the typed fields (`Web4MDAModel` → `name`, `version`).''',
'''2. **`private model: Model = {}`** — the model is the object's data, i.e. its scenario unit (§7). Its declared type is the **abstract class `Model`** (`src/Model.ts`); its initial value is the **empty JSON `{}`**. `Model` deliberately has no required members, which is exactly what makes `{}` a legal empty `Model`. **The attributes every model always has — `uuid`, `name` — live on the typed abstract class `TypedModel extends Model`** (`src/TypedModel.ts`; Tron, D1 2026-09-14): `uuid: string = crypto.randomUUID()` (every model is identified at birth; a rehydrated one carries its stored uuid), `name = ''`. A concrete class pairs with a concrete model class, `XModel extends TypedModel`, that carries the class-specific fields and overrides the name (`Web4MDAModel` → `override name = 'Web4MDA'`, `version`). Nothing typed ever goes on `Model` itself.''')
rep('''Reference implementation: `src/Model.ts`, `src/Web4MDAModel.ts`, `src/Web4MDA.ts` (tests: `test/Model.test.ts`, `test/Web4MDA.test.ts`).''',
    '''Reference implementation: `src/Model.ts` → `src/TypedModel.ts` → `src/Web4MDAModel.ts`; `src/Web4MDA.ts` (tests: `test/Model.test.ts`, `test/Web4MDA.test.ts`).

```
Model            abstract, memberless      — what `{}` is before init()
└─ TypedModel    abstract, uuid + name     — what every model IS once it exists
   └─ XModel     concrete, class-specific  — Web4MDAModel, ClassModel, AttributeModel, …
```''')
open(p,'w').write(s)

p='spec/howto-mda.md'; s=open(p).read()
rep('''- **D1 (inc-1) — where does `uuid` live vs. the `{}` empty model?** radical-oop §3 says `private model: Model = {}` and `Model` has no required members (that is what makes `{}` legal). "All classes have a uuid" wants `uuid` on `Model`. Options: **(a)** `Model.uuid?: string` — optional = "not yet minted" (the empty `{}` stays legal; `init()` mints or receives it) — *recommended*; **(b)** `uuid` on every concrete `XModel` only, `Model` stays memberless; **(c)** `uuid = ''` on `Model` and the empty model becomes `new EmptyModel()` — changes §3 wording.''',
'''- **D1 — DECIDED by Tron 2026-09-14: "all attributes like uuid and name go into the empty model as a typed abstract class extending Model."** → `Model` stays memberless (`{}` legal); `TypedModel extends Model` carries `uuid: string = crypto.randomUUID()` and `name = ''`; every `XModel extends TypedModel`. Done in `src/TypedModel.ts`, models rebased, catalog uuids minted once and kept in code (no store yet). None of my three options — Tron's is cleaner: the typing lives in a class, not in optionality.''')
rep('''### inc-1 — uuid everywhere (W3)
- Add `Uuid` class (`src/Uuid.ts`, §3 shape) owning `mint(): string` (`crypto.randomUUID()`) and `isValid(s)`.
- Add `uuid` to `ClassModel`, `AttributeModel`, `MethodModel`, `ParameterModel` (see D1 for `Model` itself).
- `M1Catalog` mints and **persists** the uuids of the three existing classes as JSON (`model/Model.class.json`, `model/Web4MDAModel.class.json`, `model/Web4MDA.class.json`) — minted once, committed, then read, never re-minted.
- **Gate:** every catalogued class has a valid uuid; the three uuids are distinct; re-running the catalog yields the *same* uuids (read from disk, not minted).''',
'''### inc-1 — uuid everywhere (W3) — ✅ DONE (D1 ruling; no store yet, so the JSON persistence part waits)
- `TypedModel extends Model` with `uuid: string = crypto.randomUUID()` + `name = ''`; `ClassModel`/`AttributeModel`/`MethodModel`/`ParameterModel`/`Web4MDAModel` extend it. (`Uuid` helper class not needed — `crypto.randomUUID()` is a browser+Node global; a class would own nothing.)
- `M1Catalog` keeps the once-minted uuids of the four existing classes **in code** (Tron: no scenario store yet); JSON units come with the store.
- **Gate (green):** every catalogued class has a valid v4 uuid; all distinct; a second catalog yields the *same* uuids; the generated JS model carries a uuid at birth.''')
open(p,'w').write(s)
print('ok')
