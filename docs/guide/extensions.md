# Extension Mechanisms (UE as a Case Study)

Core layers `L0–L5` (Parser, Model, Wire, Sema, Loom, Compose) contain zero engine or domain keywords. With `-DVSL_BUILD_EXTENSIONS=OFF`, the core builds completely standalone with zero domain coupling.

All domain semantics plug in through **five generic contracts**—`ue/VerySL/ue_asset` is a full-scale reference implementation.

---

## 1. Core Contracts ↔ UE Mapping

![verySL Extension Mechanisms: Core <-> UE Mapping](/assets/ext-architecture-map.png)

| Core Contract (`L0–L5`) | Generic Role | UE Extension Implementation |
|---|---|---|
| **Profile & Private Type Index** | Domain conventions & namespace isolation | `ue_base.vsl`, `ue_reflection.vsl`, `ue_codec.vsl` (isolated in `bootstrap_profile()`) |
| **Unified `MountRec` Decorators** | `#[...]` single entry, outside data, no nesting | `#[UeMeta]`, `#[UeSlot]`, `#[UeResidual]` |
| **Schema & Loom Rules** | Validation, version guards & lowering with Thread | `CodecSchema` (`When` guards) & `GraphNodeRegistry` (K2 node rules) |
| **`DataRefExtensionRegistry`** | Stores `@locator(params)#algo:hex` as `DataRefRec` | `PayloadIndex` (resolves `offset`/`length` via `SavedHash`) |
| **`Model` Diff & `RelationIndex`** | Merkle diff, `sparse-over`, closures & cycles | `BaselineDeltaWriter` (3-level patch) & `AssetIndex` / `AssetGraph` |

![Extension Points: Zero Domain Keywords in Core](/assets/extension-points.png)

---

## 2. Pluggable Registries & C++ Hooks

Extensions follow **"data declarations first, C++ hooks only when needed."** Adding a new binary tail layout or Blueprint node rule usually requires only `.vsl` files—no parser recompile.

![Pluggable Registries & C++ Extension Hooks](/assets/ext-codec-and-nodes.png)

### `CodecRegistry`: Declarative Binary Tail Decoding

Describe binary tail layouts in `.vsl` with `CodecSchema` / `CodecField` and `When` guards (up to 8 container nesting levels). For custom fields, mark `Wire = .Custom` and register a C++ hook:

```cpp
ext.codecs().register_custom_hook(
    "project.vector",
    ext.layouts().make_hook("/Script/CoreUObject.Vector")
);
```

Unrecognized bytes remain lossless inside `#[RawTail]` / `#[UeResidual]`.

### `GraphNodeRegistry`: Blueprint Node Rules

Matches rules by full UE class path (`profiles/built-in/nodes/blueprint/`), overridable via `--nodes <dir>`. Supports dynamic VSL expansion or C++ `register_source(...)` callbacks.

### `NativeLayoutRegistry`: Measured Wire Offsets

Stores **measured persistent wire offsets** (`Size`, `Offset`, `Width`, `Wire`)—never C++ memory offsets. Decodes fixed-size little-endian structs cleanly, preserving `u64` as decimal strings.

### `@` External Data Reference Extensions

![Structured External Data References (@)](/assets/dataref-flow.png)

---

## 3. One Unified 3-Layer Override Pattern

Every extensible subsystem shares the exact same weakest-to-strongest model: **later layers win, duplicate keys in the same layer fail loudly**.

![One Unified 3-Layer Override Pattern Across verySL](/assets/ext-layering-pattern.png)

---

## 4. Loom & Thread (Declarative Lowering & Provenance)

**Loom** weaves high-level declarations into deterministic IR while keeping a **Thread** (origin `Span` & `RuleId`) back to the author's `.vsl` line:

![Loom: Declarative Lowering & Thread](/assets/ext-rule-pipeline.png)

- **Normalize**: Canonicalize refs, merge `#[...]` groups, fold defaults.
- **Expand**: Expand macro/node rules, evaluate `CodecSchema` guards, instantiate templates.
- **Validate**: Run type/pin checks, declarative invariants, and dangling-reference checks.
- **Lower / Emit**: Emit lowered IR, `.vslb`, or AoS/SoA columns with full Thread mapping.

---

## 5. Hygiene Gates & Isolation

Every projector emits a standard L0 `vsl::Model` gated by four automated checks before output or writeback:

![Model Hygiene & Safety Gates Before Delivery](/assets/ext-hygiene-gate.png)

See [UE Integration Guide](/ue/integration) for the full step-by-step setup.
