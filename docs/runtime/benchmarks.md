# Benchmarks & Verification

`vsl_bind` applies `ChangeMask` bitmaps, dense slot scheduling, `SubObjectSpan` skipping, dormancy backoff, and element-level `KeyedListTracker` deltas.

![vsl_bind Performance & Verification](/assets/benchmarks.png)

## Test Coverage

- **CTest**: 129 / 129 passing (core model, sema, `RelationIndex`, invariants, JSON Schema export, CLI integration, C ABI, window & blob edge cases)
- **Python prototype**: 71 / 71 passing (including `grammar/verysl.ebnf` cross-implementation parity)
