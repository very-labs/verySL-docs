# Unified Addressing & RelationIndex

List items (`.#2`), 2D matrices (`.#1.#0`), absolute paths (`/demo/...`), and backtick-escaped keys (`` `A#2` ``) share one grammar and feed directly into `RelationIndex` for forward/reverse lookups, transitive closures, and cycle detection.

![Scenario 5: Unified Addressing & RelationIndex](/assets/scenario-addressing-graph.png)

```sh
vsl refs --reverse --closure --cycles scene.vsl
```

Source example: [`examples/10-addressing.vsl`](https://github.com/very-labs/verySL/blob/main/examples/10-addressing.vsl).
