# 离线依赖与蓝图静态分析

无需启动 Unreal Editor，即可使用 `vsl-ue` CLI 扫描多挂载根项目，完成跨包依赖反查、蓝图调用点定位、数据引脚来源回溯与变量写入影响分析。

![UE 离线依赖与蓝图静态分析](/assets/ue-offline-analysis.webp)

## 常用命令

```sh
# 跨包依赖、反向引用、传递闭包、环检测与继承判断
vsl-ue deps /Game/Example/BP_Item --mount "/Game=$GAME_CONTENT" --reverse --closure
vsl-ue deps /Game/Example/BP_Item.BP_Item_C --mount "/Game=$GAME_CONTENT" --is-a /Script/Engine.Actor

# 蓝图调用者、变量读写、数据来源回溯与写入影响
vsl-ue bp callers /Game/Example/BP_Item.BP_Item_C Refresh --mount "/Game=$GAME_CONTENT"
vsl-ue bp origins /Game/Example/BP_Item 36 Condition --mount "/Game=$GAME_CONTENT"
vsl-ue bp impact  /Game/Example/BP_Item 18 --entry /Game/Example/BP_HUD 12 --mount "/Game=$GAME_CONTENT"
```

- 结果输出为结构化 TSV 或 `.vsl` 图；可选 `--bootstrap "$BUNDLE"` 补全原生类与成员重定向信息。
- 完整参数说明与分析边界见 [`ue/VerySL/README.md`](https://github.com/very-labs/verySL/blob/main/ue/VerySL/README.md)。
