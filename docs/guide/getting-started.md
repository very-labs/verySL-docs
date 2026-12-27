# Why verySL

**verySL** (*very Structured Language*) is not "just another config format." It provides one stable, strongly typed foundation for **configuration, node graphs, asset relationships, and runtime state**—paired with an embedded C11 / C++20 library suite.

![One Core Instead of Four Formats](/assets/problem-overview.png)

## How It Compares

verySL does not aim to replace JSON or Protobuf everywhere. Instead, it unifies structure, types, relations, metadata, and runtime delivery inside your system, converting to exchange formats at the boundary.

![How verySL Compares to Existing Formats](/assets/scenario-compare.png)

## Three Core Extension Points

Core layers `L0–L5` contain zero domain keywords. Adding a domain means adding a **Profile + Schema + Loom rules**—never modifying the core parser.

![Extension Points: Zero Domain Keywords in Core](/assets/extension-points.png)

## Quick Start (Pure In-Memory Samples)

Three zero-dependency samples ship in the repository (CMake 3.21+, C11, C++20):

```sh
cmake -S . -B build/start -DCMAKE_BUILD_TYPE=Release -DVSL_BUILD_TESTS=ON -DVSL_BUILD_EXTENSIONS=OFF
cmake --build build/start --config Release --target sdk_deliver sdk_validate sdk_reload
ctest --test-dir build/start -C Release -R "^sdk_(deliver|validate|reload)$" -V
```

- `sdk_deliver` (C11): `documents=2 RefreshMs=250`
- `sdk_validate` (C++): `rejected: /Queues/1/Size`
- `sdk_reload` (C++): `generation 2: 16 -> 32`
