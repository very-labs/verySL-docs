# 6 Canonical Asset Forms

> **Note**: UE integration lives in `ue/VerySL/ue_asset` and reflects public documentation ideas only (no UE source). Core `L0–L5` contains zero domain keywords.

Instead of hardcoding hundreds of `UObject` subclasses, `ClassOracle` routes assets along their real inheritance chain into **6 canonical forms**, reusing three standard `MountRec` decorators:

- `#[UeMeta{ guid = "...", pos = [x, y], class = "/Script/..." }]` — identity, layout, and class path
- `#[UeSlot{ ... }]` — UMG Slot, BT Decorator/Service, and Actor Attach properties
- `#[UeResidual{ tail_hex = "...", raw_props = [...] }]` — lossless binary tail fallback

![UE Assets Unified Into 6 Canonical Forms](/assets/ue-6-asset-forms.png)

Full specification: [`ue-asset-representation-architecture.md`](https://github.com/very-labs/verySL/blob/main/ue/VerySL/ue_asset/docs/ue-asset-representation-architecture.md).
