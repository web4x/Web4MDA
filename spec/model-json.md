# Model JSON — `toJSON()` + typed `init()` (the scenario-unit foundation)

*Spec 6 — Tron, 2026-09-18. **Owned by oopPO** (Tron: "you need to own the spec updates for all I tell you"). oopExpert implements the framework mechanism against this spec; oopTester gates against the acceptance criteria. This spec is faithful to Tron's word; its mechanics are refined with oopExpert, never overriding Tron's intent.*

## Tron's directive (verbatim, 2026-09-18)

> "we started with an empty json in the model. all further model are add attributes to the xyzModel class. but all models need a toJSON method that is like adding attributes to a component is adding attributes to the model json. and the init should init such a json in a typed way in init. … so we need to assign in init a plain json to a model that is then typescript type checked for all attributes. later we will use these jsons to specify the scenario units in a specific way."

## The contract

1. **Empty JSON at birth** (radical-oop §3, unchanged): before `init()` an object holds the empty JSON `{}`; a concrete `XModel` builds a model by **adding typed attributes** to the `XModel` class.
2. **`toJSON()` on every Model**: returns the model's attributes as a **plain JSON object**. Adding an attribute to a component *is* adding that attribute to the model's JSON — the attributes ARE the JSON.
3. **Typed `init(json)`**: `init` assigns a **plain JSON** to the model, and TypeScript **type-checks that JSON against ALL of the model's attributes** — a missing required attribute, a wrong attribute type, or an unknown key **fails `tsc`**. The JSON literal is the model's typed input; state still enters through `init()`, never the constructor (radical-oop §3).
4. **Round-trip**: `init(model.toJSON())` reconstructs the model — the JSON is the model's transport form (radical-oop §7: the scenario unit is the model, and the only transport).
5. **Scenario-unit foundation**: these typed JSONs will later **specify the scenario units** (the one-store law). This spec builds the typed-JSON mechanism only; the **store itself is separate and HELD** pending Tron's program-level ratification. The component-folder that later *holds its unit-class + model files* holds this `toJSON()` output as its model file — so this mechanism precedes that population step.

## Acceptance criteria (oopTester gates each, every one failable)

- **AC1 — typed init**: `init` accepts a plain object literal typed against the `XModel`'s attributes; seed an unknown key or a wrong attribute type → **`tsc` RED** (a real type-check gate, run by `tsc`, not a runtime shim).
- **AC2 — `toJSON()` == attributes**: `toJSON()` returns exactly the model's declared attributes as JSON; add or remove an attribute and it appears/disappears in the output; seed a divergence → RED.
- **AC3 — round-trip**: `init(m.toJSON())` deep-equals `m` on all attributes; seed a lossy `toJSON()` → RED.
- **AC4 — generated from the model**: the mechanism belongs to the model machinery (a base method and/or generated per `XModel`), **not** hand-written per class — consistent with the MDA (the generator produces `toJSON()` + typed `init` for every model). oopExpert decides base-class vs generated-per-class; the gate asserts every catalogued `XModel` has it.

## Mechanics (oopExpert's design, folded here by the spec owner)

- **`Json<M>` is a named type alias, not code.** TypeScript refuses an inline self-referential mapped type, so `Json<M>` is a module-level `type` alias in `Model.ts`. A type alias is *erased* at build — a name for a type, never runtime code — so it is **not** "code outside a class" in the radical-oop §2 sense (precedent already in the tree: `Instantiable<T>` in `M3Element`). oopExpert modelled type aliases as first-class (`TypeAliasModel`, `ClassModel.typeAliases`; the TS family renders them, the JS family drops them and strips the `as` casts) — thinglish.md convention 6, mof.md §10d. **A radical-oop §2 clarification that type aliases are allowed is Tron's doctrine call — surfaced, not self-applied.**
- **The typed JSON is assigned to the MODEL** (Tron: "assign in init a plain json to a model"): `Model.init(json: Json<this>)`. A component's `init(model)` stays radical-oop §3 — a component takes its `Model`, and the `Model` was built from the typed JSON. A component-level typed `init(json)` would require generics on `UcpUnit` (every subclass's signature changes) — not built; available if Tron wants it.

## Ownership

- **Spec owner**: oopPO (Tron 2026-09-18). Keeps Tron's word as durable spec; PO is accountable for its faithfulness and completeness.
- **Implementation**: oopExpert — the exact TS typing (a mapped/derived type of the model's attributes) is its design lane.
- **Gate**: oopTester — AC1–AC4, failable, on the prod/render surface.
