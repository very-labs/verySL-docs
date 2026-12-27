# Sparse Config & Layer Composition

Traditional config formats rely on copy-paste across environments. Inspired by OpenUSD, verySL composes `Base → Prod → Canary` weakest-to-strongest—storing only overrides and preserving **field-level provenance**.

![Scenario 1: Sparse Config & Layer Composition](/assets/scenario-config-overlay.png)

## Incremental Overlays & Hot Reload

Each field records which layer owns it; a live hot reload (such as `Port: 443 -> 8443`) ships only the minimal delta patch without reloading the whole file.

![Sparse Layer Composition & Hot-Reload](/assets/anim-overlay-compose.webp)
