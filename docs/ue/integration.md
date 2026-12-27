# UE Integration Guide (Steps, Architecture & Mechanisms)

> **Scope note**: The UE extension lives under `ue/VerySL/` and is strictly decoupled from `verySL` core `L0–L5`. All UE references reflect public documentation ideas only—no UE source code is included.

This guide walks through integrating **verySL** into an Unreal Engine project: mounting the editor plugin, building `vsl-ue`, exporting a Bootstrap bundle, running headless Blueprint & dependency analysis, and safely applying baseline delta writebacks.

---

## 1. Architecture & Components

Only `VerySLEditor` compiles under UBT. Everything else—parsing, queries, static analysis, and delta writeback—runs outside Unreal Editor.

| Path | Responsibility | Built by UE? |
|---|---|---|
| `VerySL.uplugin` / `Source/VerySLEditor/` | Editor plugin & Commandlets (`VerySLBootstrap`, `VerySLGraphExport`, `VerySLGraphReference`, `VerySLDirtySync`) | Yes |
| `tools/hooks/postbuild_bootstrap.py` | Triggered via `PostBuildSteps` on Win64 / Mac / Linux | No |
| `tools/scripts/` | `export_bootstrap.py`, `bootstrap_bundle.py`, `stable_defaults.py`, `check_event_graph.py` | No |
| `tools/cli/` | Offline CLI `vsl-ue` (CMake) | No |
| `ue_asset/` | Engine-free `.uasset`/`.umap` parser, declarative codecs, dependency index & writer | No |

![UE Offline Safe Rewrite Pipeline](/assets/ue-atomic-pipeline.png)

---

## 2. Five-Step Integration Workflow

![UE Integration: 5-Step End-to-End Workflow](/assets/ue-integration-flow.png)

### Step 1: Mount the Editor Plugin
Copy `ue/VerySL/` into your project's `Plugins/` directory and build the Editor target. `PostBuildSteps` invokes `postbuild_bootstrap.py` automatically on Win64, Mac, and Linux.

### Step 2: Build `vsl-ue`
```sh
python3 -m venv build/bootstrap-env
. build/bootstrap-env/bin/activate
python3 -m pip install -r ue/VerySL/tools/requirements.txt

cmake -S . -B build -DVSL_BUILD_EXTENSIONS=ON -DPython3_EXECUTABLE="$(command -v python3)"
cmake --build build --target vsl-ue vsl
```

### Step 3: Export the Bootstrap Bundle
```sh
bundle=build/bootstrap
tool=build/extensions/ue_asset/vsl-ue

python3 ue/VerySL/tools/scripts/export_bootstrap.py "$UE_CMD" "$PROJECT" "$bundle" --stable --probe-k2
python3 ue/VerySL/tools/scripts/export_bootstrap.py "$UE_CMD" "$PROJECT" "$bundle" \
  --stable --probe-k2 --mode incremental --modules BlueprintGraph,UMG
```

### Step 4: Headless Analysis & Queries
```sh
"$tool" deps /Game/Example/BP_Item --mount "/Game=$GAME_CONTENT" --mount "/Engine=$UE_CONTENT" --reverse --closure
"$tool" deps /Game/Example/BP_Item.BP_Item_C --mount "/Game=$GAME_CONTENT" --bootstrap "$bundle" --is-a /Script/Engine.Actor
"$tool" graph "$GAME_CONTENT/Example/BP_Item.uasset" --functions --mount "/Game=$GAME_CONTENT" --bootstrap "$bundle" --out build/item.vsl

pkg=/Game/Example/BP_Item
cls="$pkg.BP_Item_C"
"$tool" bp callers "$cls" Refresh --mount "/Game=$GAME_CONTENT"
"$tool" bp origins "$pkg" 36 Condition --mount "/Game=$GAME_CONTENT"
"$tool" bp impact  "$pkg" 18 --entry /Game/Example/BP_HUD 12 --mount "/Game=$GAME_CONTENT"
```

![UE Offline Blueprint & Dependency Analysis (vsl-ue)](/assets/ue-offline-analysis.webp)

### Step 5: Verify Against Editor & Sync Dirty Packages
```sh
"$UE_CMD" "$PROJECT" -run=VerySLGraphReference -unattended -NullRHI -NoP4 \
  -Asset=/Game/Example/BP_Item.BP_Item -Out="$PWD/build/reference.json"
python3 ue/VerySL/tools/scripts/check_event_graph.py build/reference.json build/item.vsl
```

![Headless Edit <-> UE Editor Sync (VerySLDirtySync)](/assets/ue-dirty-sync-loop.png)

---

## 3. Core Mechanisms

### 6 Canonical Asset Forms & `ClassOracle`
![UE Assets Unified Into 6 Canonical Forms](/assets/ue-6-asset-forms.png)

### Package Container, Dual-Gen `TaggedProperty` & Declarative Codecs
![UE Package Container & Declarative Codec Architecture](/assets/ue-codec-compat.png)

### Bootstrap Sharding, BLAKE3 Verification & 3-Layer Overrides
![Bootstrap Bundle: Sharding, Integrity & 3-Layer Override](/assets/ue-bootstrap-layers.png)

### 3-Level Baseline Delta Writeback
![UE Baseline Delta Writeback (3 Safety Levels)](/assets/ue-delta-writeback.png)

See [Extension Mechanisms (UE Example)](/guide/extensions) for how every UE feature plugs into core `L0–L5` without adding domain keywords.
