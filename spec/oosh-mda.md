# OOSH-MDA — OOSH as a Web4MDA generation target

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

**Mapping:** `MethodModel.returnType` → the pair `create.result <RETURN_VALUE> <RESULT>` at each return point — `RESULT` carries the typed value, `RETURN_VALUE` the status. A `void`/statusless method emits `RETURN_VALUE` only. A method whose result must cross a `started` (subprocess) boundary is generated with `create.result ... save`.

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

**Mapping:** `AttributeModel` → a `config`-persisted env var (`config.set`/`config.get`), or a `local` for transient state; `private` attrs are script-internal. An M1 object's **model data** (a `ClassModel` instance) → a **namespaced `.env` unit** (`config.save <name> <PREFIX>`). Scenario-unit-as-transport on Bash → the `.env` file. The MODEL is still the source of truth: the generated script reads/writes its attributes through `config`, it does not invent a second store (one-store law).

## 5. `M2OoshClass` — the target (to build; absent at HEAD `97871ee`)

`M2OoshClass` is a new M2 language in `src/MOF/M2/`, created through `M3Class` (`M2OoshClass.create()`), rendering an M1 `ClassModel` as an OOSH script into `gen/oosh/`.

- **File / extension.** OOSH scripts are **extensionless** (`odocker`, `config`, `this`). `M2OoshClass` overrides the file naming (`directory = 'oosh'`, no dotted extension) rather than using the default `<name>.<ext>`.
- **`sourceOf(c: ClassModel)` renders:**
  - a header carrying `c.name` **and `c.uuid`** (traceability, as puml/mmd already do) in a `#` comment;
  - `c.superclass` → `source <parent>` (extends); each `ImportModel` in `c.imports` → `source <script>` (import) — `source` is the OOSH `extends`/`import` (§4);
  - each `MethodModel` → `c.name.verb() # <params> # description { … create.result <RETURN_VALUE> <RESULT> }`;
  - each `ParameterModel` → a `<param>` / `<?param>` / `<param:default>` token plus a `local x="$n"` binding, positional in declared order;
  - each `ParameterModel` with an enumerable domain → a `c.name.verb.completion.<param>()` sibling emitting that domain;
  - each `AttributeModel` → `config`-backed state (`config.get`/`config.set`) or a `local`; `private` via the `private.` prefix;
  - the constructor → `c.name.start()`;
  - a **variant** method (name `verb.variant`) → a nested method, **never a `--flag`**.
- **Open questions (oopPO/Tron to rule, do not invent):** (a) name casing — M1 names are PascalCase, OOSH scripts are lowercase; (b) how a Thinglish **interface** (abstract class) renders in OOSH (no `abstract` in Bash) — as a documented contract, or skipped; (c) whether a contained sub-object becomes a nested noun in one file or its own script.

## 6. Gates (failable — R2 stub-must-fail; `session/base-skills/gating-canon.md`)

1. A generated OOSH script passes **c2 method discovery**: `c2.get.functions` lists **exactly** the model's methods (no more, no fewer).
2. Each `ParameterModel` renders as the correct `<param>` / `<?param>` / `<param:default>` token — `c2.get.function.parameter` recovers the parameter names.
3. Each `ParameterModel` with an enum domain has a matching `c.name.verb.completion.<param>()`; **failable** by seeding an enum param with no completion → the gate reports the gap.
4. `create.result` appears at each method with a `returnType`; a statusless method has `RETURN_VALUE` only.
5. Config-backed attributes **round-trip**: `config.set` then `config.get` returns the value.
6. The script header carries `c.name` + `c.uuid` (grep-verifiable traceability).
7. **No-flag gate:** a generated `--flag` (instead of a `.variant` method) is a defect; **failable** by seeding one → the gate flags it.
8. **Unit-is-data gate:** a `.env` unit contains **only** `export KEY="value"` assignments — no function definitions, no commands, no logic. **Failable** by seeding a function or a bare command into a `.env` → the gate flags it (the only permitted way to consume a unit is `source`, and a unit must be inert under it).

## 7. Lineage

OOSH is the Web4x / ONCE object-oriented shell: the script file IS the class, `script.start()` is the constructor, methods are `script.method()`, and the object describes itself (c2 / Tab). This spec makes that self-description **generated from the model** — the OOSH target of Web4MDA — so a single M1 `ClassModel` emits TypeScript, Thinglish, the diagram languages, **and** OOSH, each idiomatic to its language.
