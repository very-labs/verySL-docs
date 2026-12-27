# 3-Level Baseline Delta Writeback

verySL **never rebuilds a `.uasset` from scratch**. It always patches against the original binary baseline, using Merkle diff / `SparseOver` to pinpoint dirty Exports while copying unchanged Exports byte-for-byte.

![UE Baseline Delta Writeback (3 Safety Levels)](/assets/ue-delta-writeback.png)

| Level | Trigger | Mechanism |
|---|---|---|
| **Level 1: In-Place POD Patch** | Fixed-size scalar / struct `TaggedProperty` | Overwrite bytes at `value_offset` with zero layout shift |
| **Level 2: `TaggedProperty` Re-encode** | Variable strings, arrays, added/removed props | Re-encode dirty prop section, copy `remaining_tail` verbatim |
| **Level 3: `CodecTail` Inverse Encode** | DataTable rows, Curve keys, MI params, graph edits | Inverse encode via `CodecRegistry` and update `ExportMap` offsets |

![UE Offline Safe Rewrite Pipeline](/assets/ue-atomic-pipeline.png)
