# Single Source, Multi-Target Delivery

Maintain one `.vsl` source model and deliver simultaneously to:

- **`.vslb` binary wire**: compact, deterministic, read-only pack
- **JSON Schema 2020-12**: codegen for TypeScript, Python, Go, Rust, and C#
- **`vsl_bind` memory sync**: direct AoS / SoA binding and hot reload (C11 / C++20)
- **LSP server**: autocomplete, go-to-definition, hover, and exact diagnostics
- **`vsl::live` / `vsl::window`**: bitmap deltas and windowed stream sync

![Scenario 6: Single Source, Multi-Target Delivery](/assets/scenario-multi-target.png)
