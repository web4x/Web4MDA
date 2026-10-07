# OOSH-MDA — OOSH as a Web4MDA generation target

> **`gen/` RETIRED 2026-09-30 at `8bbf43c` (spec 12 inc 6, Tron ruling (a), oopPO):** every generated target now lives in its component at <Owner>/latest/src/<language> (ts, js, thinglish.ts, thinglish.js, puml, svg, mmd, oosh, sample); `gen/EAMD.ucp` is deleted. Read every `gen/` reference below as that component-home path; references kept as history, normative lines marked in place.


*Spec 6 — Tron, 2026-09-15: "create a oosh MDA spec. especially research about c2 conventions for parameters and methods. ALSO RESEARCH ABOUT NOUNS AS OBJECTS and verbs as methods. also research about this and the result system on return." + "you need to understand init and config as model."*

OOSH (Object-Oriented Shell) is a pseudo-OOP Bash framework: a **script file IS a class**, its functions are `scriptname.method()`, `scriptname.start()` is the constructor, and discovery is Tab-completion of the object's own self-description. This spec defines **OOSH as a Web4MDA generation TARGET** — a new M2 language, `M2OoshClass`, beside `M2TypescriptClass` / `M2ES2020Class` / `M2ThinglishClass` / `M2ThinglishTypescriptClass` / `M2PlantUmlClass` / `M2MermaidClass`. The **model is the source of truth; the OOSH script is generated from it.** It also names the OOSH **model layer** (`config` + `init`) so the same M1 model round-trips to Bash.

Owner: **oopBashExpert@WODA.prod** (the MDA-based / generated OOSH track). ooshTeam owns the **hand-written** oosh scripts; generated ↔ hand-written is the boundary.

*All facts below were read from the OOSH source on disk (`/root/oosh/{c2,this,config,odocker}`), not from memory.*

## 1. Nouns are objects, verbs are methods — the naming law

| OOSH | Meaning | Web4MDA model element |
|------|---------|-----------------------|
| the **script file** (`odocker`) | the top **object** (a noun) | an M1 `ClassModel` (its `name`) |
| a **nested noun** (`odocker.workspace`, `odocker.container`, `odocker.image`) | a **sub-object** | a contained/owned class (a `RelationshipModel` `contains`) |
| a **verb** (`build`, `run`, `stop`, `workspace.get`, `container.list`) | a **method** on a noun | a `MethodModel` |
| a **variant** (`run.sshd`, `build.all`, `list.running`) | a **more specific method** | a `MethodModel` whose name extends a verb |
| `private.` prefix (`private.odocker.container.list.all`) | a **private** method | a `MethodModel` `visibility: private` |

★ **object.verb IS the no-flag principle (TRON canon).** A variant is a more specific **METHOD**, never a `--flag`: `odocker run.sshd`, never `odocker run --sshd`; `odocker.build.all`, `odocker.list.running`. **The verb namespace IS the option space.** When generating, ask *"what is the object.verb?"* — never *"flag or positional?"*. A generated `--flag` variant is a defect (gate §6).

**Mapping:** `ClassModel.name` → the script (noun). `MethodModel.name` → the verb (`script.verb`). A method whose name is `verb.variant` → the nested, more-specific method. A `RelationshipModel` of kind `contains` → a nested noun (`script.child.verb`) when the child is owned behaviour, or a separate script when it is its own object.

## 2. c2 — the object answers for itself (methods + parameters)

**The method's signature doc-comment IS its model.** c2 parses the line

```bash
scriptname.verb() # <required> <?optional> <withDefault:value> # human description
{ ... }
```

into `METHOD_PARAMETER` and `PARAM_<name>` variables (`c2.get.function.parameter` → `line.parse.paramList.new`). It is self-describing — no separate interface file.

- `<param>` — **required** positional.
- `<?param>` — **optional** positional.
- `<param:default>` — **defaulted** positional.
- The trailing `# human description` is the method's Displayable text.

**Method discovery.** c2 Tab-lists an object's methods by grepping `scriptname.*()` (`c2.get.functions`), **filtering out `.completion` helpers and `private.` methods** (`c2.function.completion`). The object enumerates its own verbs.

★ **Parameter completion — the object answers for its own parameters.** For a parameter named `foo` of method `scriptname.verb`, define a sibling

```bash
scriptname.verb.completion.foo()   # emits the candidate VALUES for parameter foo
```

c2 dispatches to `scriptname.verb.completion.<currentParamName>` by cursor position (`c2.completion.discover`). Real examples read from `/root/oosh/odocker`:

```bash
odocker.log.completion.container()      { private.odocker.container.list.all; }
odocker.workspace.set.completion.path() { compgen -d "$1"; }
```

The **caller never rebuilds the answer** — the object's own completion emits it. This is radical-OOP in Bash: the object owns its answer.

**Mapping:** a `MethodModel` (`name`, `ParameterModel[]`, `returnType`, `description`) → the signature line. Each `ParameterModel` → a `<name>` / `<?name>` / `<name:default>` token (optional ⇐ `ParameterModel` marked optional, default ⇐ its `defaultValue`). A `ParameterModel` whose domain is enumerable (an enum type, a file/dir, a list from another object) → a generated `scriptname.verb.completion.<name>()` body that emits that domain.

## 3. `this` + the RESULT system on return

**`this` is the OOSH kernel.** `this.call` resolves `scriptname method args` → `scriptname.method args` (it tries the bare function, then `caller.function`, then loads the script on demand). Running `./scriptname verb a b` dispatches to `scriptname.verb a b`. `scriptname.start()` is the **process constructor** — the entry that runs when the script is invoked directly.

★ **Return is DUAL-CHANNEL** (`create.result`, read from `/root/oosh/this`):

```bash
create.result <RETURN_VALUE:0> <RESULT:string> <option:$1>
```

- **`RETURN_VALUE`** — the numeric process/exit **status** (0 = success). This is what `result` echoes and what a subprocess exits with.
- **`RESULT`** — the string **value** the method produced.
- If the first argument is not a number it is taken as `RESULT` with `RETURN_VALUE=0` (convenience).
- `option = "save"` persists the result; `option = "$1"` marks the start of the next command.

**Sourced vs started — the rule that governs whether RESULT survives:**
- **Sourced** (dotted, in-process: `scriptname.method`, after `source oo`) → `$RESULT` lives in the caller's process; the caller reads it directly.
- **Started** (spaced, subprocess: `scriptname method`) → the process ends and `$RESULT` is **lost** — unless the method does `create.result <rc> "<value>" save` and the caller does `result.load` / `result.into <var>`.

`result.save` writes `$CONFIG_PATH/result.env` with the value **and its provenance** — `RESULT_RETURN_VALUE`, `RESULT`, `RESULT_DATE`, `RESULT_CALLER`, `RESULT_CALL_STACK`, `RESULT_SOURCE_STACK`, `RESULT_NEXT_ARGS`. That `result.env` is a **transient result unit** (see §4: `.env` = the OOSH unit).

**Mapping:** `MethodModel.returnType` → the pair `create.result <RETURN_VALUE> <RESULT>` at each return point — `RESULT` carries the typed value, `RETURN_VALUE` the status. A `void`/statusless method emits `RETURN_VALUE` only. A method whose result must cross a `started` (subprocess) boundary is generated with `create.result ... save`. *(DELIVERED, I6.1 — [plan 2026-10-06 I6](plans/2026-10-06-i6-oosh-lossless-typed-references.md): `ClassModel.isEntry` ⇄ the top-level `<name>.start "$@"` — the process constructor invoked when the script is run directly.)*

## 4. `init` + `config` = the OOSH MODEL layer (the store and the unit)

★ **`config` IS the OOSH model store.** An object's **attributes are environment variables**; their persistent home is `~/config/user.env` via `config` (read from `/root/oosh/config`):

- `config.init()` → `CONFIG_PATH=~/config`, `CONFIG_FILE=user.env`, `CONFIG=~/config/user.env` — the store bootstrap.
- `config.set <envVariable> <value>` → persist (`export VAR="value"`; idempotent — updates in place or appends).
- `config.get <envVariable>` → read it back.
- `config.save <name> <ENV_PREFIX>` → serialize **all env vars matching a prefix** into `<name>.env` — a **namespaced model unit**.

★ **The `.env` file IS the OOSH scenario unit** — `KEY="value"` serialization, the Bash analogue of the JSON scenario unit in Web4RawBin / Web4MDA. This **supersedes the earlier "no unit store on Bash"**: the store is `config`, the unit is the `.env` file, and `result.env` (§3) is one such unit produced on return.

★★ **A `.env` unit is a MODEL in shell format — like a JSON model, but `sh`-format, and it is PURE DATA (Tron, 2026-09-15).** A unit file contains **ONLY data** — `export KEY="value"` assignments — **NEVER code**: no functions, no logic, no branches, no side-effecting statements. It is the exact counterpart of a JSON model (inert data), just written so Bash can read it. **The ONLY executable operation on a unit is `source <file>.env` to load it** — the Bash counterpart of `JSON.parse`. `source` for input, nothing else. **Model = data; behaviour lives in the class (the script), never in the unit.** A `.env` unit that contains a function or a command is a defect (gate §6.8), and `source`-ing it would be code execution, not data loading — forbidden.

**`init` is the environment/runtime constructor** — it bootstraps `CONFIG`, `PATH`, and the sourcing chain so the object and its store exist. It is the OOSH instantiation step (the `M0`/runtime bring-up), the counterpart of `config.init` for the process.

★ **`source` is the OOSH composition operator — it is both `extends` AND `import` (Tron, 2026-09-15), and the unit loader.** Bash has no `extends`/`import` keyword; **`source <script>` is all three**:
- **`extends`** — a class inherits a parent by sourcing it (`source oo`, `source this`): the parent's methods become available on the child. `ClassModel.superclass` → `source <parent>`.
- **`import`** — an object uses another object's methods by sourcing it. Each `ClassModel.imports` (`ImportModel`) → `source <script>`.
- **unit load (§4)** — `source <file>.env` reads a data unit into the environment (the `JSON.parse` counterpart).

So `source` is the **single executable composition/loading operation** in OOSH — and per "NO code except source for input", the **only** one permitted to touch a unit. Behaviour is composed by sourcing classes; data is loaded by sourcing units; both go through the same operator, and nothing else executes against a unit.

**Mapping:** `AttributeModel` → a `config`-persisted env var (`config.set`/`config.get`), or a `local` for transient state; `private` attrs are script-internal. An M1 object's **model data** (a `ClassModel` instance) → a **namespaced `.env` unit** (`config.save <name> <PREFIX>`). Scenario-unit-as-transport on Bash → the `.env` file. The MODEL is still the source of truth: the generated script reads/writes its attributes through `config`, it does not invent a second store (one-store law). *(DELIVERED, I6.2 — [plan 2026-10-06 I6](plans/2026-10-06-i6-oosh-lossless-typed-references.md): the concrete idiom is a top-level `: ${VAR:=<initializer>}` ⇄ an `AttributeModel` with a config-backed initializer; ONE variable = ONE attribute (oopPO ruling 2026-10-06): its first `: ${VAR:=…}` is the `initializer` (link 1), later CONTIGUOUS ones are its ordered `fallbacks: string[]` (links 2..n), uuid `memberUuid(owner, VAR)`; a non-contiguous redefinition is a loud named error, and every non-OOSH language refuses a non-empty `fallbacks` loudly (`rendersDefaultChains`).)*

## 4a. The READER — a `.env` unit → a Model (endgame ii, "the bridge")

*Owned by **oopPO**; ranked 2026-09-24 for oopBashExpert. The **STORE (one-store iii) stays HELD** ~~— the reader does not open it~~ **except `put`/`get`/`has`, released 2026-10-07 by the Tron-approved references-by-IOR plan; the reader still does not open the store — it reads a unit INTO a model.** Acceptance criteria are numbered `AC-R*` deliberately, to avoid collision with `bootstrap.md`'s `AC1…AC16`.*

The reader is the `sh`-format counterpart of `JSON → Model`: it rehydrates a Model from a `.env` unit exactly as typed `init(json)` rehydrates one from JSON ([model-json.md](model-json.md), Spec 7). It does nothing else.

- **AC-R1 — the input is a UNIT, not a script.** Accepts a `.env` unit: comments, blanks, and `KEY="value"` lines only — PURE DATA (§4). Any executable line (anything else) is refused with a **loud, named error**: never a silent skip, never partial acceptance.
- **AC-R2 — the output is a rehydrated MODEL.** Returns a Model **instance** — not a plain object, not a string map — so the unit is the transport form (radical-oop §7). The `sh` twin of `init(json)`.
- **AC-R3 — the mapping is DERIVED, never guessed.** Key→attribute mapping comes from the **model's declared attributes**, not a hand-written table and not positionally. An undeclared key is a **loud, named error** — refuse rather than guess (same law as AC15's root accessors and the catalog-derived class list).
- **AC-R4 — round-trip, BOTH directions.** `read(write(model))` reconstructs an equal model **and** `write(read(unit))` reproduces the unit byte-identically. Either alone is insufficient.
- **AC-R5 — no machine defaults.** The unit path is a **parameter** with no default and no fallback to a machine-specific location; absent → loud error or **visible** skip (the `M2OoshClass.ts` 118/266 pattern — a machine default is a positional guess in an env-var costume).
- **AC-R6 — every arm FAILABLE.** Each arm is proven by seeding a violation and observing **RED**, then reverting GREEN: an executable line in the unit, an undeclared key, a broken round-trip in each direction, a machine default. A gate that cannot be made to fail is not a gate (§6, R2).

*I6.4 DELIVERED (unset), I6.5 DELIVERED (typed) — ([plan 2026-10-06 I6](plans/2026-10-06-i6-oosh-lossless-typed-references.md); model-json.md §"Typed references", AC12): an UNSET reference is written by OMITTING its key (the form `JSON.stringify` already produces) and reads back as the attribute default — never a throw (**DELIVERED I6.4**: `OoshUnit.render` filters `undefined`); a SET reference ~~is stored BY VALUE (its whole JSON model)~~ **[SUPERSEDED 2026-10-07: stored BY REFERENCE as an IOR string — [model-json.md](model-json.md) "Storage form"; OoshUnit transports IOR strings in R5 of [plans/2026-10-06-references-by-ior.md](plans/2026-10-06-references-by-ior.md); the BY-VALUE text below is history]** was stored BY VALUE (its whole JSON model) and rehydrates through the shared `init(json)` per the POLYMORPHIC rule of AC12 (amended 2026-10-06): exact / derived-unique (`IorModel.profiles` → `InternetProfile`) / refused BY NAME (`TaggedProfileModel.components`) / the declared class with a DISCLOSED residual (a stored `NodeJSFolder` in `LinkModel.folder` comes back as `DefaultFolder`; likewise `RepositoryIdModel.namespace`: a stored `Version` comes back as `Namespace`) — resolved at GENERATION time by `M1Catalog.referenceEnds` and rendered as each XModel's `static get referenceEnds()`; a stored component holding units is refused by name (**DELIVERED I6.5**). By-value vs by-reference is OPEN with Tron.*

**Out of scope — HELD:** the one-store (iii) **except `put`/`get`/`has` (released 2026-10-07 by the Tron-approved references-by-IOR plan)**. No ~~`scenario/index`,~~ store access from the reader, no name→uuid, no component source generated from units. The reader reads a unit **into** a model; it does not become the store.

## 5. `M2OoshClass` — the target ~~(to build; absent at HEAD `97871ee`)~~ **BUILT + PROVEN (`461ef51`, 190/190 green)**

`M2OoshClass` (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/src/ts/EAM/layer2/M2OoshClass.ts`) is the OOSH M2 language, created through `M3Class` (`M2OoshClass.create()`). It **reads and writes OOSH itself**: `parse(name, source)` reads a hand-written OOSH script into a `ClassModel`, `sourceOf(c)` renders a `ClassModel` back to an OOSH script (`<Name>/latest/src/oosh/`, extensionless), and `generate(sourceDir, names, root, allowMissing)` drives the round trip top-down M3 → M2 → M1. Proven on the real `odocker` (65 methods) + `oo` (59) **and** a checked-in synthetic unit (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/test/fixtures/oosh/greeter`). ~~*(originally specified as future work)*~~

**DELIVERED — the import ⇄ regenerate direction:**
- **File / extension.** Extensionless (`directory = 'oosh'`); `M1Class.save` writes `<name>` with no dotted extension.
- **Header** — `c.name` + `c.uuid` in a `#` comment; the class uuid is `stableUuid(name)` (deterministic, so each component's `latest/src/oosh/` does not churn).
- **`source`** — `c.superclass` and each `ImportModel` in `c.imports` → `source <target>` (extends + import, §4).
- **Methods** — each `MethodModel` → `c.name.verb() # <params> # description { body }`, body **verbatim** from the model; `private.` prefix for a private method; a **variant** (`verb.variant`) is a nested method, **never a `--flag`**.
- **Parameters** — `<param>` / `<?param>` / `<param:default>` from each `ParameterModel` (optional, default).
- **Deterministic uuids (option C).** class, method, param **and import** uuids all derive from owner + name (`memberUuid(ownerUuid, name)`), so `parse(generate(parse(x)))==parse(x)` holds WITH identity and nothing churns. Member uuids never reach the output text (only the class uuid is in the header).
- **Pipeline.** The OOSH step of `Web4MDA.generate()` (idempotent; **visible-skip** on a missing source, never silent); generation chains it, so removing a component's generated `latest/src/oosh/` and re-running `npm start` reproduces it (verified empty-diff on a box with `/root/oosh`).
- **Gates** — `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/test/M2OoshClass.test.ts` (env-independent LOGIC on the synthetic unit: round-trip, determinism incl. imports, idempotent-generate) + `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/test/M2OoshGate.test.ts` (real-oosh fidelity: reproduce-consistency, c2-discovery, create.result under real oosh) — every arm proven failable (§6).

**PLANNED — I6 ([plan 2026-10-06 I6](plans/2026-10-06-i6-oosh-lossless-typed-references.md), plan approved by oopPO 2026-10-06; each bullet flips to DELIVERED only in the increment commit that turns its gate GREEN):**
- **Entry** (I6.1) — **DELIVERED** (G1 (A) behaviour arm GREEN: each generated script, run under the real `/root/oosh`, now behaves like the real one) — `parse()` sets `ClassModel.isEntry` from a top-level `<name>.start "$@"`; `sourceOf()` renders it as the last line when `isEntry` (the same field `M2ES2020Class` renders).
- **Top-level attributes** (I6.2) — **DELIVERED** (G1 (B) GREEN) — a top-level `: ${VAR:=<initializer>}` ⇄ an `AttributeModel`: one variable = one attribute, `initializer` = link 1, contiguous repeats = ordered `fallbacks`; rendered in place after the `source` lines, one line per link (real `odocker`: `ODOCKER_WORKSPACES` = config-get, then the literal path).
- **Lossless parse** (I6.2) — **DELIVERED** — any other top-level non-comment line, or a non-contiguous redefinition, is a loud, named error from `parse()`; nothing is dropped silently.
- **`sources`** (I6.6) — **DELIVERED** (D3 arms GREEN, seeded RED by re-hard-coding the list) — the scripts the OOSH target imports are declared ONCE, as the `sources` attribute of `M2OoshClass`'s model; `generate()` defaults to it and `start()` passes no list.

**NOT YET — the forward MODEL → idiomatic-OOSH direction (planned, not built):** ~~each `ParameterModel` → a `local x="$n"` binding~~ · ~~each enumerable `ParameterModel` → an auto-synthesized `c.name.verb.completion.<param>()`~~ · ~~each `AttributeModel` → `config`-backed state (`config.get`/`config.set`)~~ · ~~the constructor → `c.name.start()`~~. ~~In the DELIVERED import direction these already exist in the parsed body/methods and round-trip verbatim;~~ **[FALSE for the entry call and for top-level config defaults — struck 2026-10-06 (I6 D1, measured on `3a2288e`): `parse()` drops every top-level line that is neither a `source` nor a function, so `<name>.start "$@"` and `: ${VAR:=…}` never reach the model; parameter bindings and completions do live in the parsed bodies and round-trip verbatim.]** **synthesizing** them from an abstract model is future work, opened with the forward direction.

- **Open questions — still OPEN** (not exercised by the delivered import direction; Tron/oopPO to rule when forward generation is opened): (a) name casing — M1 names are PascalCase, OOSH scripts lowercase; (b) how a Thinglish **interface** (abstract class) renders in OOSH (no `abstract` in Bash); (c) whether a contained sub-object becomes a nested noun in one file or its own script.

## 6. Gates (failable — R2 stub-must-fail; `session/base-skills/gating-canon.md`)

**IMPLEMENTED** (`461ef51`, every arm proven failable — seed a real drop/perturbation → RED):

*Real-oosh fidelity — `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/test/M2OoshGate.test.ts` (visible `ctx.skip` when `/root/oosh` is absent; physics limit):*
1. **reproduce-consistency:** committed ~~`gen/oosh/*`~~ **[now: each component's generated `<Owner>/latest/src/oosh/*`; `gen` retired 2026-09-30, `8bbf43c`]** == freshly regenerated (closes the e822a9f drop).
2. **c2-discovery:** real-oosh `c2.get.functions` lists the generated `odocker` object.verbs (≥ 30 public verbs).
3. **create.result under real oosh:** a generated greeter, sourced under `$OOSH_DIR/this`, returns via the REAL `create.result` (no shim).
4. **import-uuid determinism on the prod surface:** `imp.uuid === memberUuid(classUuid, imp.name)` across every unit with imports (real + the greeter as a non-hollow guard).

*Env-independent LOGIC — `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/test/M2OoshClass.test.ts` (a CHECKED-IN synthetic unit, proven on ANY box):*
5. **round-trip full identity:** `parse(generate(parse(x))) == parse(x)` WITH uuids (real odocker/oo + synthetic). *Note (2026-10-06): identity is only meaningful on a LOSSLESS parse — a parse that drops the same lines every time is identical to itself while losing source (I6 D1); the lossless-parse arm below is what makes this gate prove fidelity.*
6. **determinism:** class/method/param/import uuids derive from owner + name, stable across parses.
7. **generate is idempotent:** `render(parse(x))` is a fixed point (the reproduce-consistency LOGIC, env-independent).
8. **No-flag / header traceability:** a `--flag` variant is a defect; the header carries `c.name` + `c.uuid`.

**PLANNED — I6 gates, RED on `3a2288e` (oopTester ref `oopTester-I6-gate` = b9a003f); each moves to IMPLEMENTED in the commit that turns it GREEN:**
- **G1 (A) behaviour** (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/OoshExecute.test.ts`) — each generated script, executed under the REAL `/root/oosh` (no shim), behaves like the real script (I6.1) — **IMPLEMENTED + GREEN at I6.1**. Its companion arm "(A) is SATISFIABLE and FAILABLE" seeds by APPENDING the entry call, an oracle pinned to the pre-fix state; after the fix it must seed by REMOVAL (strip the generated entry call → must differ from the real run) — handed to the gate owner, not edited by the builder.
- **G1 (B) lossless parse** — dropped top-level non-comment lines == 0 over every real source script (I6.2) — **IMPLEMENTED + GREEN at I6.2** (oo 1→0, odocker 3→0).
- **D2 typed references** (`EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/test/TypedReferences.test.ts`, model-json AC12) — unset references round-trip without a throw (I6.4 — **IMPLEMENTED + GREEN at I6.4**: the 7 throwers → 0 over the 30 concrete models); set references (I6.5): oopTester's SET arm predates the AC12 amendment and asserts EVERY end typed — at I6.5 it REDs ONLY on the end the amended AC12 REFUSES BY NAME (`TaggedProfileModel.components`, both paths); its amendment (refusal-by-name + the inverted canary) is oopTester's. **RETIRED 2026-10-07: with references stored BY REFERENCE the refusal and the inverted canary retire; AC12 is rewritten ([model-json.md](model-json.md)) and the arms turn POSITIVE in R4/R5.** The amended rules are gated GREEN and seeded RED in `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/test/ReferencePolymorphism.test.ts` (I6.5).
- **D3 one source** (I6.6) — **IMPLEMENTED + GREEN at I6.6**: `M2OoshGate` derives its script list from the committed generated folder and asserts it EQUALS `M2OoshClass.sources`, seeded both ways; behaviour arms (`M2OoshClass.test`): a declared third script is attempted by `generate()` (observed as its visible skip), and `start()` passes no list (observed on the call). A grep for the literal is a report only, never a proof.

**PLANNED** (open with the forward MODEL → OOSH direction and the store-bridge; **not yet gated**):
- ~~Each `ParameterModel` with an enum domain has a matching `c.name.verb.completion.<param>()`.~~
- ~~`create.result` appears at each method with a `returnType`; a statusless method has `RETURN_VALUE` only.~~
- ~~Config-backed attributes **round-trip**: `config.set` then `config.get` returns the value.~~
- ~~**Unit-is-data gate:** a `.env` unit contains **only** `export KEY="value"` assignments — no functions/commands/logic; the only way to consume a unit is `source`.~~ *(the unit-is-data rule §4 stands as a rule; gating it lands with the store-bridge, which is HELD for Tron.)*

## 7. Lineage

OOSH is the Web4x / ONCE object-oriented shell: the script file IS the class, `script.start()` is the constructor, methods are `script.method()`, and the object describes itself (c2 / Tab). This spec makes that self-description **generated from the model** — the OOSH target of Web4MDA — so a single M1 `ClassModel` emits TypeScript, Thinglish, the diagram languages, **and** OOSH, each idiomatic to its language.
