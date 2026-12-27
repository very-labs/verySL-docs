# Language Tour

## Minimal Syntax: Three Brackets, One Rule

```vsl
package /project/config

Queue { Size : Int }
BaseService { RetryCount : Int = 3 }

HttpService : BaseService {
    Port : Int = 8080
    Queues : [Queue] = [{ Size = 4 }, { Size = 8 }]
}

ApiService : HttpService { Port = 9090 }
FirstSize = ApiService.Queues.#0.Size
```

- `{}` named container (unique keys, declaration order preserved)
- `[]` list container (allows anonymous & duplicate entries, order preserved)
- `()` parameter container

## Unified Addressing

- `/` namespace or absolute path: `/demo/scene/Scene/Items/#2/Name`
- `.` member access: `Scene.Items.#2.Name`
- `..` upward scope lookup, `../../` exact parent traversal
- `.#N` positional list index
- `` `...` `` backtick-escaped literal key (prevents `#N` parsing)

## Relations & Two Execution Bodies

- `=` value binding
- `<-` input relation / data reference
- `->` forward relation / callback block
- `<->` bidirectional relation

`=>` attaches a head/parameters to its body:

- `=> { ... }`: **named body**, unique keys, ideal for multi-entry graphs (e.g., `EventGraph`).
- `=> [ ... ]`: **sequential body**, follows list rules, allows duplicate/anonymous calls and bare returns with `#N` addressing.

![verySL Bodies: Named Graph vs Sequential Flow](/assets/relations-bodies.png)
