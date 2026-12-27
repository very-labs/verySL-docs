---
layout: home

hero:
  name: verySL
  text: very Structured Language
  tagline: A minimalist, self-describing, strongly typed structural description language with an embedded C11 / C++20 kernel
  actions:
    - theme: brand
      text: Get Started
      link: /guide/getting-started
    - theme: alt
      text: Scenarios
      link: /scenarios/config-overlay
    - theme: alt
      text: GitHub
      link: https://github.com/very-labs/verySL

features:
  - title: Zero Domain Keywords
    details: Core L0–L5 knows nothing about engines or industries. Supply domain semantics as data via Schema, Profile, and Loom rules.
  - title: First-Class Relations & Bodies
    details: Built-in <-, ->, <-> relations plus named bodies => { ... } and sequential bodies => [ ... ].
  - title: Grouped Metadata Outside Data
    details: "#[...] is the single meta entry; !Name and !0 declarations never enter the data tree or #N indices, with no meta on meta."
  - title: Single Source, Multi-Target
    details: Author once in .vsl and deliver .vslb binary packs, JSON Schema 2020-12, vsl_bind memory sync, LSP, and live deltas.
  - title: UE Offline Analysis & Safe Patching
    details: 6 canonical asset forms, headless Blueprint analysis via vsl-ue, and 3-level baseline delta writeback (public docs ideas only).
  - title: Dual Sync Models
    details: Use vsl::live for state deltas and vsl::window for cursor-based streams, aligned via StateWatermark.
---

## Layered Architecture

![verySL Layered Architecture (v0.9.0)](/assets/architecture.png)
