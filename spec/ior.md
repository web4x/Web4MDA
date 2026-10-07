# IOR — a typed UcpComponent with CORBA IOR extensions

*Spec 14 — **owned by oopPO**. Status: **I1–I3 built (not ruled DONE).** Plan of record: [plans/2026-10-01-typed-ior.md](plans/2026-10-01-typed-ior.md) (approved by Tron in plan mode, as-is).*

## Tron's directive (verbatim, 2026-10-01)

> "plan IOR as a typed UcpComponent not a string wrapping URL in radical oop with corba ior extensions"

Approved in plan mode **as-is** — so the plan's recommended defaults are the ruling: **F1 = YES**, **F2 = corbaloc-style comma list**, **F3 = SecureTransport only** (rules 4–6 below).

## Why — measured at Web4MDA `950a241`

[scenario.md](scenario.md) §3 already states the law: *an IOR is a class, never a bare string in code; the JSON carries its string form.* The code does not yet obey it:
- `Ior` is a class, but `IorModel` is **flat untyped strings** (`scheme`, `host`, `port`, `namespace` as a dotted string, `version` as a string); `parse` is a stub.
- **Every user holds IORs as bare strings** — `ScenarioUnitModel.ior` / `ownerIor` / `links` / `copies`, and `ScenarioUnit.typePath` takes the string apart with `split('/')`. `ScenarioIndexModel` keeps its own `host` / `port`.

## Rules

1. **An IOR is a graph of typed units, CORBA-shaped.** CORBA: `IOR = type_id + sequence<TaggedProfile>`; an IIOP profile = host, port, object_key, `sequence<TaggedComponent>`. Each concept is its own UcpComponent (own Model, one type per file, catalogued, generated to every target), held through **relationship ends, never strings**:

   | Class | CORBA concept | Holds |
   |---|---|---|
   | `Ior` | IOR | `typeId: RepositoryId` (~~1~~ **0..1 in I1–I2** — the current instance form carries no type; **1 for every IOR created from I3 on; 0..1 only for a parsed legacy untyped instance string**, rule 4), `profiles: TaggedProfile` (collection **1..n**) |
   | `RepositoryId` | type_id | `namespace: Namespace` (an instance of the existing component), `name`, `version: Version` (an instance) → renders `ns.Name.version` |
   | `TaggedProfile` (abstract) | TaggedProfile `{tag, data}` | `tag`; `components: TaggedComponent` (0..n) |
   | `InternetProfile` extends `TaggedProfile` | TAG_INTERNET_IOP | `host`, `port`, `objectKey: ObjectKey` |
   | `ObjectKey` | object_key | the component key (the type itself) **or** an instance `uuid` |
   | `TaggedComponent` (abstract) | TaggedComponent `{tag, data}` | `tag` — the extension slot |
   | `SecureTransport` extends `TaggedComponent` | TAG_SSL_SEC_TRANS | TLS required (+ port) |

2. **Component vs instance is what the `ObjectKey` keys** — the type itself, or an instance uuid — never a `scheme` string.
3. **The string form exists only at the transport boundary** (the scenario-unit JSON): produced by `toString()`, consumed by `parse()`. Single profile, no tagged components ⇒ **byte-identical** to the SC4 strings of [scenario.md](scenario.md). A port is decimal 1–65535 with no leading zeros — `:01234` is malformed, so every canonical string round-trips exactly.
4. **F1 — every instance IOR carries its type** (CORBA: every IOR has a type_id): `ior:instance://<host>:<port>/<ns>.<Name>.<version>/<uuid>`. `parse` also accepts the old untyped instance form once, and `toString` emits the new one. **AMENDED 2026-10-02 (oopPO, before I3 dispatch):** ~~`parse` also accepts the old untyped instance form once, and `toString` emits the new one~~ — impossible as written: the legacy string carries NO type, so re-emitting it typed would mean INVENTING one. Corrected: every IOR **created** from I3 on carries its type; a **legacy** untyped instance string parses into an `Ior` with no `typeId`, marked untyped, and **round-trips byte-identical** — it gains its type only when `resolve` can supply it from the store (F5), never by guessing.
5. **F2 — multiple profiles = the same object reachable at several endpoints** (CORBA fail-over), string form borrows corbaloc's address list: `ior:component://h1:p1,h2:p2/<ns>.<Name>.<version>`.
6. **F3 — first tagged component: `SecureTransport` only.** Tagged components render in the scenario unit's JSON next to the IOR string, never inside a hand-parsed suffix. An **unknown tag is preserved** as a generic `TaggedComponent`, never dropped (CORBA rule).
7. **`parse()` is side-effect-free:** it builds `Namespace` / `Version` instances by name and never calls `Namespace.declare` (no folder writes).
8. **A unit's OWN IOR (2026-10-07, references-by-IOR plan, approved by Tron in plan mode).** Every unit derives its own typed instance IOR (rule 4 form) — it is never stored on the unit, it is DERIVED: `ior:instance://<host>:<port>/<ns>.<Name>.<version>/<uuid>` where **`<host>:<port>`** = the ONE store's `InternetProfile` (`ScenarioIndexModel.profile`; I2), **`<ns>.<Name>`** = the unit's `ClassModel.namespace` and `ClassModel.name`, **`<version>`** = `ClassModel.version` (rule 10), **`<uuid>`** = the unit's own uuid. Exposed as the derived getter ~~`UcpUnit.ior`~~ **`UcpUnit.ownIor`** (R2). **[renamed 2026-10-07, R2 s2: `ownIor`, not `ior` — `Link.ior` (the IOR a link POINTS TO) and `ScenarioUnit.ior` (a stored scenario IOR) already own `ior` with other meanings; a base `ior` = "my own IOR" would be overridden with a different meaning, a type that lies (tsc TS2416). Ruled by oopPO on oopExpert's measurement.]** This is the form a **case-B reference end** stores ([model-json.md](model-json.md), "Storage form: BY REFERENCE"). **Reaching the store (ruled 2026-10-07 by oopPO on oopExpert's measurement, R2 s2; Tron may override):** nothing in `src` could reach a store (no stored profile, `put`/`get` were stubs, no singleton) and `UcpUnit` cannot import `ScenarioIndex` without a cycle. So **the store registers itself with `Mof`, as a class does**: `Mof.open(store)` / `Mof.store`, typed by the Thinglish **interface `Authority`** carrying `profile` (named `Authority`, not `*Store`: [scenario.md](scenario.md) §4 REACH bans a `\w*Store` type in src — measured RED; R4 adds what `resolve` needs) — `Mof` never imports `ScenarioIndex` (layering, browser purity). `UcpUnit.ownIor` reads `Mof.store.profile` and **returns an `Ior`, never its text** (rule 3: the string form exists only at the transport boundary; I2: no bare IOR string in code) — `UcpUnit` obtains the `Ior` class through the `Mof` class registry, never by a static import (the same no-cycle pattern as the store). *(s2 `86ce732e` shipped `get ownIor(): string` — corrected in s2b.)* **No open store, or a store without a profile → the named error `UcpUnit.ownIor: no store is open (rule 8)`** — never an invented authority. **ONE store:** opening a DIFFERENT store while one is open → named error (never two); `Mof.close()` exists for test isolation. Rejected: (B) `ior(store)` as a method — the plan rules a DERIVED getter; (C) a static `ScenarioIndex.one` — the same cycle, and a second registry beside `Mof`. Gate IOR8 (a): open a `ScenarioIndex` with a profile, assert the IOR authority EQUALS that profile's `host:port`; seeds — another profile → RED by name, no open store → the named error, a second different store → RED by name.
9. **`Ior.resolve()` — the ONE way back from a reference to a unit (2026-10-07).** Lives on **`Ior` only** — never on `Unit`, `UcpUnit`, `ModelUnit` or `RelationshipModel` (the `UnitReferencesInc2` MEMBER_REACH gate stays green). Semantics: an **instance** IOR resolves to `ScenarioIndex.get(uuid)` rehydrated as an instance of the **EXACT class the IOR names**, looked up in the class registry keyed **`<namespace>.<Name>`** (R2 — the simple-name key collides and is a defect); a **component** IOR resolves to the loaded class itself. It **never guesses and never falls back to a declared class**: an unknown `<ns>.<Name>`, an absent uuid or an untyped legacy instance IOR (rule 4) throws a **named** error. `parse` stays side-effect-free (rule 7); `resolve` is the only member that touches the store, and only through `get`.
10. **`version` (2026-10-07).** `ClassModel.version` is a model attribute, default **`'latest'`** (the `Version.latest` folder), mirrored in the catalog (R2). It is what rule 8 writes into `<version>` and what rule 9 matches on resolve.

## Canonical examples (the IOR2 derived scan reads these — each must round-trip byte-identical)

A version **tag never contains `.`** in the string form: the `.` separates namespace, name and version, so `…Name.0.1.0` would be ambiguous. `latest` and `prod` are Version instances (thinglish.md); a tag uses `[A-Za-z0-9_-]`.

- `ior:component://prod.wo-da.de:1234/com.ceruleanCircle.Web4MDA.Ior.latest`
- `ior:component://localhost:8080/com.ceruleanCircle.Web4MDA.ScenarioUnit.prod`
- `ior:component://test.wo-da.de:443/com.ceruleanCircle.Web4MDA.MOF.M3.M3Relationship.v0-1-0`
- `ior:instance://prod.wo-da.de:1234/276e4981-0b8a-4c1e-9f3a-2d7c5b6e8a10`
- `ior:instance://localhost:8080/0f1e2d3c-4b5a-4968-8776-655443322110`
- typed instance (I3, rule 4): "ior:instance://prod.wo-da.de:1234/com.ceruleanCircle.Web4MDA.ScenarioUnit.latest/276e4981-0b8a-4c1e-9f3a-2d7c5b6e8a10"
- two profiles (I3, rule 5): "ior:component://prod.wo-da.de:1234,test.wo-da.de:443/com.ceruleanCircle.Web4MDA.Ior.latest"
- local `Link` (relative path DERIVED from its folder and name, never stored): "Scenario/type/com.ceruleanCircle.Web4MDA.ScenarioUnit.latest/first-unit.scenario.json" (quoted, not backticked: an example path, not a repo citation — ARM5 resolves backticked citations)

## Increments (oopPO ranks; oopExpert builds; oopTester gates; Tron rules DONE)

- **I0 — specs (oopPO):** this file, plan of record, index, [scenario.md](scenario.md) §3 Ior row amended in place, README status row.
- **I1 — typed parts + parse:** `RepositoryId`, `ObjectKey`, `TaggedProfile`, `InternetProfile`, `TaggedComponent` (+ Models); `IorModel` flat fields → relationship ends; `toString()` renders from the parts; `parse()` implemented.
- **I2 — no bare IOR string in code:** `ScenarioUnit` `ior` / `ownerIor` / `links` / `copies` become `Ior` / `Ior[]` in code; JSON unchanged; `typePath` derived from the `RepositoryId`; `ScenarioIndex` host/port expressed as an `InternetProfile`. links become Link[] — a Link is a remote Ior OR a local ln link whose relative path is DERIVED from its folder and name, never stored (eamd-ucp.md AC2); copies become Ior[].
- **I3 — CORBA extensions:** multi-profile (rule 5), `SecureTransport` (rule 6), typed instance IOR (rule 4). ⚠ The I1 IOR2 scan's matcher stops at `,` — I3 extends it to the corbaloc address list, or multi-profile examples are silently truncated.

## Acceptance criteria (each failable: seed → RED by its named guard → revert → GREEN)

- **IOR1 typed:** `IorModel` has no string attribute for host / port / namespace / version — derived from the **catalog ClassModels**, never a source grep; seed a string `namespace` attribute → RED.
- **IOR2 round-trip both ways:** `parse(i.toString())` ~~deep-equals `i`~~ is **STRUCTURALLY equal** to `i` (same parts, same values — each unit's own identity uuid excluded, since every unit mints one at birth; amended on oopTester's I1 finding), and `parse(s).toString() === s` for **every IOR string in the repo's scenario JSON and spec examples that is in the CANONICAL form of the current increment** — a derived scan reporting CHECKED / SKIPPED / TOTAL with SKIPPED == 0.
- **IOR3 backward compatible:** ~~every existing SC4 string round-trips byte-identical~~ every SC4 **component** string round-trips byte-identical in every increment, and every SC4 **instance** string does so **until I3**; `npm start` zero diff.
- ~~**IOR3b one-way instance migration (I3, rule 4):** the legacy untyped instance form `ior:instance://h:p/<uuid>` is accepted by `parse` and re-emitted TYPED — `parse(old).toString()` equals the typed form~~ **IOR3b legacy instance IORs are never typed by invention (I3, rule 4, amended 2026-10-02):** a legacy untyped `ior:instance://h:p/<uuid>` parses, reports itself untyped, and round-trips byte-identical; every IOR constructed with a type emits the typed form `ior:instance://h:p/<ns>.<Name>.<version>/<uuid>`; seed: `parse(legacy)` returning an `Ior` with ANY `typeId` → RED. *(The original wording required a type the string does not contain.)*
- **IOR4 the typed parts are the real classes:** `RepositoryId.namespace` is EXACTLY a `Namespace` and `.version` EXACTLY a `Version` — exact class, because `Version extends Namespace` makes `instanceof` vacuous.
- **IOR5 parse rejects malformed text** (missing port, missing version, empty host, unknown scheme) with a named error, and writes nothing to disk.
- **IOR6 no bare IOR string in code (I2):** no catalogued ClassModel holds an IOR as a string attribute — IOR-valued members are relationship ends to `Ior`; seed `ownerIor = ''` back → RED.
- **IOR7 CORBA extensions (I3):** a 2-profile IOR round-trips; a `SecureTransport` survives the JSON round-trip; an unknown tag is preserved.
- **IOR8 own IOR (R2):** every catalogued unit yields an own typed IOR per rule 8 that `Ior.parse` round-trips byte-identical; two same-named classes in different namespaces both resolve (seed: a simple-name registry key → RED).
- **IOR9 resolve exact (R4):** `Ior.parse(u.ownIor.toString()).resolve()` returns an instance whose `constructor` is the unit's EXACT class (a stored `NodeJSFolder` → `NodeJSFolder`); an unknown class, an absent uuid and an untyped legacy instance IOR each throw by NAME (seed: a resolver that falls back to the declared class → RED).
- **Per increment:** the pushed sha in the shared checkout, inside the repo, in an SM-coordinated window (~~isolated clone~~ — forbidden by the scratch-location law, H7 2026-10-06); cold `npm test` on the default PATH, rc = 0 with count > 0; AC3 46/46 by name; `npm start` zero diff.
