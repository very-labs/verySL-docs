# Dual Sync Models: `vsl::live` & `vsl::window`

verySL separates two distinct sync semantics instead of forcing them into one ambiguous protocol:

- **State sync (`vsl::live`)**: for configs, scenes, and snapshots where endpoints care about the latest state. Shares a Schema, sends compact bitmap deltas (`ChangeMask`), and layers `SyncPolicy` (`CoalesceMode`, `CommitMode`, `FallbackMode`, `OrderMode`, `PrefetchMode`, `VerifyMode`) plus `StateWatermark { epoch, revision }`.
- **Windowed partial sync (`vsl::window`)**: for chat streams and large ordered lists. Supports `latest` / `before` / `after` / `around` / `seek`, `append_text`, chunked `TextReference` streaming, and memory/count budgets (`Timeline::erase` keeps retired IDs to prevent reuse).
- **Zero-dependency bridge**: [`policy_bridge.hpp`](https://github.com/very-labs/verySL/blob/main/src/window/include/vsl/window/policy_bridge.hpp) maps `Subscription`, `Page`, and `Cursor` to `vsl::live::StateWatermark`.

![verySL Sync: Live State vs Windowed Stream](/assets/sync-modes.png)
