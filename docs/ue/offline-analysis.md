# Offline Dependency & Blueprint Analysis

Run `vsl-ue` across multiple content roots without launching Unreal Editor to inspect dependencies, callers, data origins, and write impact.

![UE Offline Blueprint & Dependency Analysis (vsl-ue)](/assets/ue-offline-analysis.webp)

```sh
vsl-ue deps /Game/Example/BP_Item --mount "/Game=$GAME_CONTENT" --reverse --closure
vsl-ue deps /Game/Example/BP_Item.BP_Item_C --mount "/Game=$GAME_CONTENT" --is-a /Script/Engine.Actor
vsl-ue bp callers /Game/Example/BP_Item.BP_Item_C Refresh --mount "/Game=$GAME_CONTENT"
vsl-ue bp origins /Game/Example/BP_Item 36 Condition --mount "/Game=$GAME_CONTENT"
vsl-ue bp impact  /Game/Example/BP_Item 18 --entry /Game/Example/BP_HUD 12 --mount "/Game=$GAME_CONTENT"
```

Full reference: [`ue/VerySL/README.md`](https://github.com/very-labs/verySL/blob/main/ue/VerySL/README.md).
