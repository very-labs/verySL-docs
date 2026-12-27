# External Data References (`@`) & CLI

## Structured `@` Data References

Large binary payloads stay out of text and fragile byte offsets are never hardcoded. The core model stores `@locator(params)#algo:hex` as a compact `DataRefRec`; verification and decompression plug in through `DataRefExtensionRegistry`.

![Structured External Data References (@)](/assets/dataref-flow.png)

## v0.9.0 Kernel Capabilities & CLI

`RelationIndex`, cross-field/cross-object invariants (`check_invariants`), JSON Schema 2020-12 export (`export_json_schema`), and cross-implementation grammar parity tests are all wired into the CLI.

![v0.9.0 Kernel Capabilities & CLI](/assets/kernel-v090.png)

## Common Commands

```sh
# Reverse references, transitive closure, and cycle detection
vsl refs --reverse --closure --cycles scene.vsl

# Strict validation (including dangling references & invariants)
vsl check --no-dangling-refs model.vsl

# Export JSON Schema 2020-12 (for TS / Python / Go / Rust / C# codegen)
vsl schema --title Service --out service.schema.json service.vsl

# Weakest-to-strongest composition and canonical formatting
vsl compose base.vsl prod.vsl canary.vsl
vsl fmt --write model.vsl
```
