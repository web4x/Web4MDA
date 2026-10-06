# ONCE — the loader, and the OS Web4MDA starts

> **`gen/` RETIRED 2026-09-30 at `8bbf43c` (spec 12 inc 6, Tron ruling (a), oopPO):** every generated target now lives in its component at <Owner>/latest/src/<language> (ts, js, thinglish.ts, thinglish.js, puml, svg, mmd, oosh, sample); `gen/EAMD.ucp` is deleted. Read every `gen/` reference below as that component-home path; references kept as history, normative lines marked in place.


**Plans that changed this spec** (git-tracked, recovered verbatim; the spec wins where they differ): [spec 8+9 plan (2026-09-24)](plans/2026-09-24-spec08-09-bootstrap-once.md) · [spec 10 plan (2026-09-29)](plans/2026-09-29-spec10-eamd-ucp.md)

*Spec 9 — Tron, 2026-09-24. **Owned by oopPO** (Tron: "a loader named ONCE, which is itself a UcpComponent and will be the OS that Web4MDA starts"). Depends on [bootstrap.md](bootstrap.md) (Spec 8) rules 6–8: the `static start()` contract, the `type()` reflection, and root-relative paths.*

## Tron's directive (verbatim, 2026-09-24)

> "We will also establish a loader named ONCE, which is itself a UcpComponent and will be the OS that Web4MDA starts to load the components that are genereated under gen through a bytestream and register them with the js runtime."

## The lineage — honoured, not forked

Real ONCE exists and works: `/var/dev/EAMD.ucp/Components/tla/EAM/layer1/Thinglish/Once/4.3.0/src/js/Once.class.js` (**NOTE 2026-09-29, Tron: `/var/dev` is an OUTDATED root** — an EAMD.ucp is best looked for in the OS shared directory, `/home/shared` or `/Users/Shared`; the layout itself is [eamd-ucp.md](eamd-ucp.md), where ONCE is **EAM layer1**, the base infrastructure), ~7628 lines. Its contract is **path-as-namespace + side-effecting script execution + `Namespace.declare()` registration**: `Namespace.declare` derives a dotted namespace from the component's *path* (the version folder becoming a segment), registers the class, builds a `TypeDescriptor`, and appends it to `declarationListPerScript`; the `EAMDucpLoader` then calls `startClass()` for **every** class a loaded script contributed, invoking its `static start()` **once**, guarded by `isStarted`. Loader selection is a **`canLoad()` bidding contest** returning 0..1. Node execution is `vm.Script.runInThisContext`; browser is `<script>` injection. Web4MDA's `UcpComponent`, `UcpUnit`, `View`, `Component`, `Container`, `Tree`, `File`, `Folder`, `Displayable` are that system's vocabulary — direct lineage.

Web4MDA's generated JS (each component's `latest/src/js/`) is a different world: **ESM, named exports, relative sibling imports, deliberately browser-clean** (no `node:`, no bare `process.`). ONCE must bridge the two.

**Ruled by Tron (2026-09-24): a NEW ONCE inside Web4MDA, ESM- and bytestream-native.** It is a catalogued Web4MDA `UcpComponent`, generated like every other component class. It **borrows 4.3.0's vocabulary and lifecycle** — a registry, declare-style registration, start-each-class-exactly-once, loader capability by bidding — and **shares none of its code**. **4.3.0 is left untouched.**

**ACCEPTED RISK, on the record rather than discovered later:** this knowingly yields **two ONCEs**, a DRY tension against this repo's highest directive. Tron accepted it for now; convergence or replacement is a later decision, explicitly not this arc's.

## The contract

1. **ONCE is a `UcpComponent`.** `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Once/latest/src/ts/EAM/layer2/Once.ts`, with its own model, catalogued in `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts` exactly like every other component class — so ONCE is itself generated, self-describing, and answers `type()` ([bootstrap.md](bootstrap.md) rule 7).
2. **Web4MDA starts ONCE.** `Web4MDA.start()` starts it; ONCE is the OS layer beneath the application, not a utility called from the side.
3. **Loading is by bytestream, not by path-import.** ONCE reads a generated component's code **as bytes** and instantiates it as a module in the runtime. A convenience `import('./gen/js/X.js')` is **not** an implementation of this rule — the byte path is the contract, because it is what makes the source of a component a *stream* (a store, a socket, a package) rather than a filesystem path.
4. **Registration with the JS runtime.** Every class obtained from a loaded stream is registered in ONCE's registry and reachable by name. This is 4.3.0's `Namespace.declare` role, expressed for ESM: a module may contribute several types, and **all** of them register (4.3.0's `declarationListPerScript` is the precedent).
5. **Each loaded class is started exactly once.** After registration ONCE calls the class's `static start()` — the type-initialisation point of [bootstrap.md](bootstrap.md) rule 6 — guarded so a class already started is never started twice (4.3.0's `isStarted`).
6. **A loaded class is indistinguishable from an imported one.** In particular it answers `type()` with its own `ClassModel`. Tron's requirement that the reflection gap be closed *"in the next new once"* means the loader must not reintroduce it: a component that arrives as bytes self-describes exactly as one that arrives as a static import.
7. **Everything ONCE resolves is root-relative** ([bootstrap.md](bootstrap.md) rule 8), anchored at the Web4MDA root via `.git`. ONCE never assumes where the tree lives, because the tree it loads from is `EAMD.ucp/Components/` ([eamd-ucp.md](eamd-ucp.md)) and may sit anywhere.
8. **Environment-agnostic by construction.** The same ONCE runs under Node and in a browser. Node-only mechanics sit behind the dynamic-import boundary of [bootstrap.md](bootstrap.md) rule 3; the browser path uses only platform APIs. Mechanism is oopExpert's to choose — the specification is *bytes in, registered started classes out*.

## Acceptance criteria (oopTester gates each, every one failable)

- **AC10 — bytes, not paths.** ONCE loads ~~a `gen/` component~~ **[now: a component-home `<Owner>/latest/src/<language>` component; `gen` retired 2026-09-30, `8bbf43c`]** from a **byte source**; seed a path-import shortcut → **RED**. The gate must distinguish the two (a test that passes when the loader is silently re-written to `import()` is blind and is itself a defect).
- **AC11 — registered, and started exactly once.** Every class ONCE loads is reachable from the registry by name, and its `static start()` was invoked **once**; seed a missing registration → **RED**; seed a double start → **RED**.
- **AC12 — ONCE is catalogued.** ONCE appears in the catalog like every other ~~`src/`~~ **[now: component]** class and answers `type()`; seed its removal from the catalog → **RED**.
- **AC13 — 4.3.0 is untouched.** Nothing in Web4MDA reads or writes anything under `/var/dev/EAMD.ucp`; seed such an access → **RED**.
- **AC7 (from [bootstrap.md](bootstrap.md)) holds through the loader.** A byte-loaded class answers `type()` with its own `ClassModel`, identically to a statically imported one; seed a loader path that skips type-init → **RED**.

## Ownership

**oopPO** owns this spec. **oopExpert** implements and owns the mechanism — the byte→module step, the registry's shape, the browser/Node split. **oopTester** gates every AC, each proven failable. **TRON rules DONE.**
