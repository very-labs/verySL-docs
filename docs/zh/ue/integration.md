# UE 接入完整指南（步骤、原理与机制）

> **边界说明**：UE 扩展位于代码仓库 `ue/VerySL/` 下，与 `verySL` 核心库 `L0–L5` 严格解耦。相关设计仅反映公开文档思路，不包含 UE 源码；所有对外文档、配置与快照在分发前请检查本机路径与项目敏感信息。

本指南说明如何把 **verySL** 接入 Unreal Engine 工程，涵盖从插件挂载、Bootstrap 知识包导出、离线查询与静态分析，到基线差量回写与引擎同步的完整流程和内部机制。

---

## 一、整体分层与组件职责

UE 接入采用**“编辑器采集一次 + 离线无引擎处理”**的架构：只有编辑器插件需要由 UBT 编译，其余解析、查询、静态分析与差量改写全部在引擎外完成。

| 目录 / 文件 | 职责 | 是否由 UE 编译 |
|---|---|---|
| `VerySL.uplugin` / `Source/VerySLEditor/` | 编辑器插件、Commandlet（`VerySLBootstrap`、`VerySLGraphExport`、`VerySLGraphReference`、`VerySLDirtySync`） | 是 |
| `tools/hooks/postbuild_bootstrap.py` | 由 `VerySL.uplugin` 的 `PostBuildSteps` 在 Win64 / Mac / Linux 构建后按需触发 | 否 |
| `tools/scripts/` | `export_bootstrap.py`、`bootstrap_bundle.py`、`stable_defaults.py`、`check_event_graph.py` | 否 |
| `tools/cli/` | 离线命令行工具 `vsl-ue`（CMake 构建） | 否 |
| `ue_asset/` | 引擎无关的 `.uasset` / `.umap` 解析、声明式 Codec、依赖索引与回写 C++20 库 | 否 |

![UE 离线安全改写管线与目录分层](/assets/ue-atomic-pipeline.png)

---

## 二、完整接入步骤

![UE 接入 5 步端到端流程](/assets/ue-integration-flow.png)

### 步骤 1：挂载编辑器插件

将仓库中的 `ue/VerySL/` 目录放置到目标 UE 工程的 `Plugins/` 下，使用 Unreal Build Tool 编译 Editor 目标。

`VerySL.uplugin` 已配置跨平台 `PostBuildSteps`（`Win64` / `Mac` / `Linux`），构建完成后会自动调用 `tools/hooks/postbuild_bootstrap.py`。

### 步骤 2：构建离线工具 `vsl-ue`

在 `verySL` 仓库根目录构建可选扩展与 CLI 工具（Python 工具链依赖 `blake3`，位于 `ue/VerySL/tools/requirements.txt`）：

```sh
python3 -m venv build/bootstrap-env
. build/bootstrap-env/bin/activate
python3 -m pip install -r ue/VerySL/tools/requirements.txt

cmake -S . -B build -DVSL_BUILD_EXTENSIONS=ON -DPython3_EXECUTABLE="$(command -v python3)"
cmake --build build --target vsl-ue vsl
```

产物位于 `build/extensions/ue_asset/vsl-ue` 与 `build/vsl`。

### 步骤 3：导出 Bootstrap 反射知识包

为同一套引擎、插件与项目模块导出一次知识包，此后即可直接离线读取未烹饪的 `.uasset`（普通蓝图更新无需重新导出）：

```sh
bundle=build/bootstrap
tool=build/extensions/ue_asset/vsl-ue

# 全量导出（--stable 启动两次过滤随机漂移，--probe-k2 采集 K2 节点模板）
python3 ue/VerySL/tools/scripts/export_bootstrap.py "$UE_CMD" "$PROJECT" "$bundle" --stable --probe-k2

# 增量刷新指定模块（如修改探针或插件模块后）
python3 ue/VerySL/tools/scripts/export_bootstrap.py "$UE_CMD" "$PROJECT" "$bundle" \
  --stable --probe-k2 --mode incremental --modules BlueprintGraph,UMG
```

常用查询与校验：

```sh
# 查指定模块与引脚模板
"$tool" bootstrap "$bundle" --module BlueprintGraph > build/k2.tsv
"$tool" bootstrap "$bundle" --module BlueprintGraph --templates > build/templates.tsv

# 查 CDO / 结构体默认值
"$tool" defaults "$bundle" /Script/Engine.Pawn NetPriority
"$tool" defaults "$bundle" /Script/Engine.RichCurveKey Time

# 叠加分支/项目手写覆写（基础 -> 分支 -> 项目，后层优先）
"$tool" defaults "$bundle" /Script/Engine.Pawn NetPriority --override-bootstrap overrides/project
```

> 升级引擎或切换构建/平台时，建议新建空目录执行无筛选全量导出，再使用 `diff -u old.tsv new.tsv` 检查模板消失、类型变更与默认值漂移。

### 步骤 4：离线依赖查询与蓝图静态分析

无需启动编辑器，用 `--mount` 指定一个或多个 Content 根（区分大小写的完整包路径或对象路径）：

```sh
# 1. 跨包依赖、反向引用、传递闭包、环检测与继承链判断
"$tool" deps /Game/Example/BP_Item --mount "/Game=$GAME_CONTENT" --mount "/Engine=$UE_CONTENT" --reverse --closure
"$tool" deps /Game/Example/BP_Item --mount "/Game=$GAME_CONTENT" --cycles
"$tool" deps /Game/Example/BP_Item.BP_Item_C --mount "/Game=$GAME_CONTENT" --bootstrap "$bundle" --is-a /Script/Engine.Actor

# 2. 导出 EventGraph 与 FunctionGraphs（包含跨包成员绑定状态）
"$tool" graph "$GAME_CONTENT/Example/BP_Item.uasset" --functions \
  --mount "/Game=$GAME_CONTENT" --bootstrap "$bundle" --out build/item.vsl

# 3. 蓝图使用点、调用者、变量读写、调用链、来源回溯、写入影响与条件依赖
pkg=/Game/Example/BP_Item
cls="$pkg.BP_Item_C"
"$tool" bp uses      "$pkg" --mount "/Game=$GAME_CONTENT"
"$tool" bp callers   "$cls" Refresh --mount "/Game=$GAME_CONTENT"
"$tool" bp reads     "$cls" Count --mount "/Game=$GAME_CONTENT"
"$tool" bp writes    "$cls" Count --mount "/Game=$GAME_CONTENT"
"$tool" bp chain     "$cls" Refresh --reverse --mount "/Game=$GAME_CONTENT"
"$tool" bp origins   "$pkg" 36 Condition --mount "/Game=$GAME_CONTENT"
"$tool" bp reaching  "$pkg" 24 --mount "/Game=$GAME_CONTENT"
"$tool" bp effects   "$pkg" 12 --mount "/Game=$GAME_CONTENT"
"$tool" bp impact    "$pkg" 18 --entry /Game/Example/BP_HUD 12 --mount "/Game=$GAME_CONTENT"
"$tool" bp influence "$pkg" 24 --mount "/Game=$GAME_CONTENT"
```

![UE 离线依赖与蓝图静态分析](/assets/ue-offline-analysis.webp)

### 步骤 5：与编辑器逐项核对、批量导出与增量同步

需要核对离线投影是否与编辑器加载结果一致时，使用 `VerySLGraphReference` 对照：

```sh
"$UE_CMD" "$PROJECT" -run=VerySLGraphReference -unattended -NullRHI -NoP4 \
  -Asset=/Game/Example/BP_Item.BP_Item -Out="$PWD/build/reference.json"
python3 ue/VerySL/tools/scripts/check_event_graph.py build/reference.json build/item.vsl
```

批量导出整个工程的 `UbergraphPages` 供下游分析时，可使用 `VerySLGraphExport`（输出 UTF-8 JSONL）：

```sh
"$UE_CMD" "$PROJECT" -run=VerySLGraphExport -Root=/Game \
  -Out="$PWD/events.jsonl" -unattended -NullRHI -NoP4
```

离线改写完成后，工具会写入自定义版本元数据（`FVerySLObjectVersion`）与 `DirtyManifest`；编辑器启动或执行 `VerySLDirtySync` 时会自动识别脏包并补齐最后一步重建。

![离线编辑与 UE 编辑器 VerySLDirtySync 增量闭环](/assets/ue-dirty-sync-loop.png)

---

## 三、核心原理与机制

### 1. 6 大资产形态与 `ClassOracle` 继承链路由

不按上百个 `UObject` 子类平铺硬编码，而是通过 `ClassOracle` 沿真实类继承链（`SuperIndex` + 可选原生反射链）路由到 6 类规范形态，并统一复用 `MountRec` 的三个装饰器：

- `#[UeMeta{ guid = "...", pos = [x, y], class = "/Script/..." }]` — 身份、坐标与类路径
- `#[UeSlot{ ... }]` — UMG Slot、BT Decorator/Service、Actor Attach 等槽位属性
- `#[UeResidual{ tail_hex = "...", raw_props = [...] }]` — 不可建模或未知版本的无损二进制残差

未知子类会安全降级到第 6 类（通用属性袋 + 原生二进制尾），避免数据丢失。

![UE 6 大资产形态统一表达](/assets/ue-6-asset-forms.png)

### 2. 包容器、双代 `TaggedProperty` 与声明式 Codec

`ue_asset` 直接解析 `.uasset` / `.umap` 二进制结构：

- **包容器**：支持 `FPackageFileSummary`（`LegacyFileVersion` `-2..-9`）、`CustomVersionContainer`、`SoftObjectPaths`、UTF-16LE `NameMap`、`ImportMap`、`ExportMap` 与无损 `#[RawTail]`。
- **双代属性解码**：同时兼容 UE4 / UE5.0–5.3 的 `FPropertyTag` 与 UE5.4+ 的 `FPropertyTypeName`。
- **声明式 Codec**：按 `.vsl` 编写的 `CodecSchema` / `CodecField` 与 `When` 版本守卫（`MinUE5`、`CustomVer` / `HasCustomVer`）解码原生尾字节；新增字段组合只需补充 Schema，不必修改 C++ 解析器。
- **外部载荷索引**：配合 `@` 语法与 `PayloadIndex`（按 `SavedHash` 缓存），把逻辑 ID 映射为当前包内真实 `offset` / `length`，避免把脆性偏移写进文本。

![UE 包容器、双代 TaggedProperty 与声明式 Codec 架构](/assets/ue-codec-compat.png)

```vsl
package /plugin/readers

ItemTail : CodecSchema {
    TargetClass = "/Script/Example.Item"
    Prefix = "UObjectGuid"
    Labels : CodecField {
        Wire = .MapProperty
        Key { Wire = .NameProperty }
        Value { Wire = .StrProperty }
    }
    Revision : CodecField { Wire = .IntProperty, When { MinUE5 = 1012 } }
}
```

### 3. Bootstrap 分片、稳定性与三层覆写

- **分片校验**：`manifest.vsl` v2 记录每个分片的大小与 `BLAKE3` 32 字节摘要（`modules/<模块或_shared>/<BLAKE3>.vsl`）。读取时校验大小、摘要、引擎与平台，未列出的分片不参与加载。
- **单写者发布**：确认没有旧读者后再使用 `--gc` 清理过期分片。
- **随机默认值检测**：`--stable` 通过两次独立进程导出对比，将发生变化的默认字段标记为 `Unstable = true`，离线补值阶段自动跳过。
- **三层叠加**：`bootstrap`、`defaults`、`graph`、`scan`、`export` 均支持 **基础 → 分支（`--fork-bootstrap`）→ 项目（`--override-bootstrap`）**，后层按对象/字段/下标覆写，同层同键直接报错。
- **CDO 与领域表**：完整保留 `Defaults`（含组件子对象）、`StructDefaults`、`MaterialPins`、`MaterialAttributes`、`PanelSlots`、`Redirects` 与实测持久化偏移 `NativeLayouts`（不使用 C++ 内存偏移）。

![Bootstrap 分片校验与三层覆写机制](/assets/ue-bootstrap-layers.png)

### 4. 3 级基线差量回写与原子落盘

verySL **绝不从 `.vsl` 文本从零拼装 `.uasset`**。始终以原始包为基线，通过 Merkle Diff / `SparseOver` 锁定脏 Export：

| 级别 | 触发条件 | 回写机制 |
|---|---|---|
| **Level 1：原地 POD 补丁** | 仅修改固定宽度标量或 Struct `TaggedProperty` | 按 `value_offset` 原地覆写，零结构变动 |
| **Level 2：`TaggedProperty` 段重编码** | 修改变长字符串/数组或增删属性 | 仅重编码脏属性段，原样拼接 `remaining_tail` |
| **Level 3：`CodecTail` 逆编码** | DataTable 行、Curve 关键帧、MI 参数、树/图编辑 | 走声明式 `CodecRegistry` 逆编码并重算 `ExportMap` 偏移表 |

其余未改动 Export 逐字节原样拷贝；落盘采用 **sidecar 临时文件 → 备份原文件 → 原子替换**，写入前重算 `SavedHash` 与相关内部偏移，避免中途崩溃损坏资产。

![UE 3 级基线差量回写](/assets/ue-delta-writeback.png)

### 5. 静态分析边界与预算保护

离线蓝图分析基于显式连线推导，保证结果可解释且可追溯：

- **可达与来源语义**：区分 `write`、`possible-alias`、`entry`、`unreachable`、`opaque-call` 与 `recursive-call`。
- **控制依赖**：仅对标准 `K2Node_IfThenElse` 基于支配退出路径分析直接控制边；两个出口都会经过的合流节点不计入直接控制依赖。
- **预算上限**：`origins` 限制结果行与待处理分支合计 16,384 项；`effects` / `impact` 限制 65,536 个调用上下文节点与累计处理预算，超限明确报错，不返回静默截断结果。
- **未建模范围**：宏展开、动态分派、原生函数内部实现、外部对象调用副作用与跨帧状态暂不建模——**空结果不证明运行时没有影响**。

---

## 四、常用检查清单

1. **导出包分发前**：检查是否混入本机路径默认值（例如插件/模块自定义写入的设置字段）；需要干净分发时另建空目录全量导出。
2. **自定义 Codec 扩展**：默认放在项目目录并用 `--codecs` / `--override-codecs` 叠加，避免直接修改内置 `profiles/built-in/`。
3. **升级引擎后**：重新无筛选全量导出 Bootstrap，对比 `templates.tsv` 并重跑 `VerySLGraphReference` 核对代表性蓝图。
4. **C++ 宿主接入**：需要嵌入到自有工具时，直接使用 `UeAssetExtension`、`NativeLayoutRegistry`、`GraphNodeRegistry` 与 `AssetIndex` / `AssetGraph` / `ClassOracle`。

关于核心层如何保持零领域关键字并支持这些扩展机制，见 [扩展机制详解（以 UE 为例）](/zh/guide/extensions)。
