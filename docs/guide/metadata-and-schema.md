# Metadata & Constraints

## `#[...]`: Single Entry, Strictly Layered

```vsl
#[!Health, Unit{ symbol = "HP" }]
Health : Int = 100

!Health = [
    Doc{ text = "Health" }
    !0
]
!0 = [Range{ min = 0, max = 999 }]
```

Core guarantees enforced by the parser and semantic checker:

- **Outside the data tree**: `!Health` and `!0` are top-level declarations that never enter normal object trees or occupy `#N` list indices.
- **Shared by reference**: Printing and serialization preserve references rather than duplicating payloads at every use site.
- **No meta on meta**: Metadata payloads are pure data—nested decorators are rejected.
- **Clear scoping**: `!0` is document-local; named declarations resolve across package shards or via `#[!/pkg/name]`.

![Grouped Metadata & Single-Source Validation](/assets/scenario-meta-schema.png)

## One Constraint Drives UI & Diagnostics

The data tree only sees `{ Health = 100 }`, while the same source drives an editor slider, JSON Schema 2020-12 export, and range rejection when out of bounds.

![Grouped Meta Drives UI, Schema & Checks](/assets/anim-meta-inspector.webp)
