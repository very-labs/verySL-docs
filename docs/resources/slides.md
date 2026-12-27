> 演示稿原始 Marp 版本位于代码仓库根目录或按需导出为 PDF / PPTX。

# verySL
### very Structured Language

一门极简、自描述、强类型的通用结构描述语言  
以及配套的 C11 / C++20 嵌入式内核

- **静态化 · 强类型 · 零领域关键字 · 一源多端交付**
- GitHub：<https://github.com/very-labs/verySL>（MPL-2.0）

---

## 本次介绍脉络

| 章节 | 核心问题 | 直观产出 |
|---|---|---|
| **01 动机与对比** | 为什么不再堆 JSON / YAML / Protobuf？ | 问题收敛图 · 表达能力矩阵 |
| **02 核心与语法** | 一门“零领域关键字”的语言长什么样？ | 分层架构 · 扩展点 · 最小文法 |
| **03 六大场景演示** | verySL 到底能表达什么？ | 六大场景对照与分步演示 |
| **04 内核与 CLI** | v0.9.0 新增了哪些可直接落地的能力？ | 图查询 · 不变量 · JSON Schema |
| **05 运行时与 UE 实践** | 如何安全地接进引擎和线上服务？ | 双同步模型 · **UE 6 大形态、离线分析与 3 级回写** · 基准 |

---

## 01 · 为什么需要 verySL？

![One Core Instead of Four Formats](/assets/problem-overview.png)

> 用同一套结构底座表达**配置、节点图、资产关系与运行时状态**，不再为每种需求重复造 Parser / Schema / Diff / Sync。

---

## 表达能力对比矩阵

![How verySL Compares to Existing Formats](/assets/scenario-compare.png)

> verySL 并不是为了取代所有场景的 JSON 或 Protobuf，而是把**强类型结构 + 一等关系 + 执行体 + 外置元信息 + 交付与同步**收敛到同一份源模型。

---

## 02 · 分层架构总览

![verySL Layered Architecture (v0.9.0)](/assets/architecture.png)

> 核心层 `L0–L5` 零领域关键字；可选在线模块独立于 `cmake/online_modules.cmake`，对应文档按 `docs/online/` 分组。

---

## 三个核心扩展点（零领域关键字）

![Extension Points: Zero Domain Keywords in Core](/assets/extension-points.png)

> 新增一个领域（UI、蓝图、管线、配置、资产）= 新增一份 **Profile + Schema + Rules**，不需要改核心 Parser。

---

## 极简语法与统一寻址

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

- **三种括号，一条规则**：`{}` 命名容器 · `[]` 列表容器 · `()` 参数容器（都保序）
- **统一寻址**：`/` 命名空间 · `.` 成员 · `..` 向上作用域 · `.#N` 列表位置 · `` `...` `` 字面量键

---

## 关系符号与两种执行体

![verySL Bodies: Named Graph vs Sequential Flow](/assets/relations-bodies.png)

> `=> { ... }` 键唯一、适合多入口命名图（如 `EventGraph`）；`=> [ ... ]` 允许重复/匿名调用和裸返回，适合线性语句流。

---

## 03 · 场景 1：分层配置与稀疏覆盖

![Scenario 1: Sparse Config & Layer Composition](/assets/scenario-config-overlay.png)

> **痛点**：传统配置文件靠复制粘贴维护多环境，改一处漏五处。  
> **解法**：`Base → Prod → Canary` 按从弱到强组合，只存储真正改变的字段，并完整保留**字段级来源（Provenance）**。

---

## 场景 1：逐层叠加与热更新

![Sparse Layer Composition & Hot-Reload](/assets/anim-overlay-compose.webp)

> 观察右侧 `Composed Runtime State`：每一层只覆写自己的差异字段；热更新（Step 4）只下发 `Port: 443 -> 8443` 增量补丁，无需整文件重载。

---

## 场景 2：UI 布局树与事件绑定

![Scenario 2: UI Layout Tree & Event Binding](/assets/scenario-ui-tree.png)

> 左侧为仓库真实示例 [03-tree.vsl](https://github.com/very-labs/verySL/blob/main/examples/03-tree.vsl)：同一个对象树同时表达 **布局装饰器**（`#[Layout{...}]`）、**层级结构**（`children[...]`）、**锚点关系**（`anchor <- center`）与 **事件回调**（`on_click -> RetryClicked`）。

---

## 场景 3：强类型节点图与顺序执行流

![Scenario 3: Typed Node Graph & Sequential Body](/assets/scenario-node-graph.png)

> 左侧为真实示例 [02-graph.vsl](https://github.com/very-labs/verySL/blob/main/examples/02-graph.vsl)：纯文本本身就是一个有序、强类型的数据流图。  
> `#0`、`#1`、`#2` 可直接被 `.#N` 精准引用，编译降维到 IR 时保留完整来源映射。

---

## 场景 3：文本即执行图

![Plain Text IS a Typed Dataflow Graph](/assets/anim-dataflow.webp)

> 逐行高亮与右侧节点图同步求值：`Agility = 15, Base = 25` → `#0 Add = 40` → `#1 Multiply(40, 2) = 80` → `#2 <- #1` 返回 `80`。

---

## 场景 4：分组元信息与零侵入校验

![Scenario 4: Grouped Metadata & Single-Source Validation](/assets/scenario-meta-schema.png)

> `#[...]` 是元信息的**唯一入口**，`!Health` / `!0` 不进入业务数据树、不占用 `#N` 索引，也不允许元信息嵌套。  
> 数据树里始终只有干净的 `Health = 100`，但同一份源文件可同时驱动 **编辑器检视器、JSON Schema 2020-12 与静态/运行时校验**。

---

## 场景 4：一条约束同时驱动 UI 与报错

![Grouped Meta Drives UI, Schema & Checks](/assets/anim-meta-inspector.webp)

> 滑块在 `0..100` 内时校验通过；拖到 `120` 立即触发 `Range{ max = 100 }` 拒绝提交，同时左侧源码与业务数据树零污染。

---

## 场景 5：统一寻址与反向图查询

![Scenario 5: Unified Addressing & RelationIndex](/assets/scenario-addressing-graph.png)

> 基于真实示例 [10-addressing.vsl](https://github.com/very-labs/verySL/blob/main/examples/10-addressing.vsl)：列表元素（`.#2`）、二维矩阵（`.#1.#0`）、绝对路径（`/demo/...`）和转义键（`` `A#2` ``）共用一套文法，并直接支持 `RelationIndex` 的正/反向引用、传递闭包与环检测。

---

## 场景 6：一源多端交付

![Scenario 6: Single Source, Multi-Target Delivery](/assets/scenario-multi-target.png)

> 只维护一份 `.vsl` 源模型，就能同步产出 `.vslb` 二进制包、跨语言 `JSON Schema 2020-12`、`vsl_bind` 内存布局、`LSP` 语言服务和 `vsl::live / window` 增量同步，彻底消除“配置、代码、工具、文档四处漂移”。

---

## 外部二进制引用：`@` 语法

![Structured External Data References (@)](/assets/dataref-flow.png)

> 大字节不进文本、物理偏移不硬编码；支持摘要校验、参数预检与离线安全替换载荷（不限于 UE，也适用于任意音频/贴图/模型资源）。

---

## 04 · v0.9.0 新内核能力与 CLI

![v0.9.0 Kernel Capabilities & CLI](/assets/kernel-v090.png)

> 全部能力已接入 C++20 静态库与 `vsl` CLI：`vsl refs`（正/反查、闭包、环检测）、`vsl check --no-dangling-refs`（跨字段/跨对象不变量）、`vsl schema`（JSON Schema 2020-12）、双实现文法一致性回归。

---

## 常用 CLI 命令速览

```sh
# 1. 反向引用、传递闭包与环检测
vsl refs --reverse --closure --cycles scene.vsl

# 2. 严格校验（含悬空引用与跨字段/跨对象不变量）
vsl check --no-dangling-refs model.vsl

# 3. 导出标准 JSON Schema 2020-12（供 TS / Python / Go / Rust / C# 代码生成）
vsl schema --title Service --out service.schema.json service.vsl

# 4. 分层组合与稀疏覆盖 / 规范格式化
vsl compose base.vsl prod.vsl canary.vsl
vsl fmt --write model.vsl
```

---

## 05 · 运行时同步：两套互补模型

![verySL Sync: Live State vs Windowed Stream](/assets/sync-modes.png)

> 全量/增量状态同步用 `vsl::live`，对话流 / 大列表等部分驻留场景用 `vsl::window`；`policy_bridge.hpp` 零额外链接依赖对齐 `StateWatermark`。

---

## UE 实践：6 大资产形态统一表达

![UE Assets Unified Into 6 Canonical Forms](/assets/ue-6-asset-forms.png)

> 不按上百个 `UObject` 子类硬编码：通过 `ClassOracle` 沿真实继承链路由到 6 类标准形态，统一复用 `#[UeMeta]`、`#[UeSlot]`、`#[UeResidual]` 三个装饰器。

---

## UE 实践：离线依赖与蓝图静态分析

![UE Offline Blueprint & Dependency Analysis](/assets/ue-offline-analysis.webp)

> 不启动 UE 编辑器，即可完成跨包依赖反查、蓝图调用点定位、数据引脚来源回溯与变量写入影响范围分析。

---

## UE 实践：`vsl-ue` 常用离线命令

```sh
# 跨包依赖、反向引用、传递闭包、环检测与继承判断
vsl-ue deps /Game/Example/BP_Item --mount "/Game=$GAME_CONTENT" --reverse --closure
vsl-ue deps /Game/Example/BP_Item.BP_Item_C --mount "/Game=$GAME_CONTENT" --is-a /Script/Engine.Actor

# 蓝图调用者、变量读写、数据来源回溯与写入影响
vsl-ue bp callers /Game/Example/BP_Item.BP_Item_C Refresh --mount "/Game=$GAME_CONTENT"
vsl-ue bp origins /Game/Example/BP_Item 36 Condition --mount "/Game=$GAME_CONTENT"
vsl-ue bp impact  /Game/Example/BP_Item 18 --entry /Game/Example/BP_HUD 12 --mount "/Game=$GAME_CONTENT"
```

- 结果为结构化 TSV / `.vsl` 图；可选 `--bootstrap "$BUNDLE"` 补全原生类与成员重定向信息
- 仅反映公开文档思路，不包含 UE 源码

---

## UE 实践：3 级基线差量回写

![UE Baseline Delta Writeback](/assets/ue-delta-writeback.png)

> 绝不从零拼装 `.uasset`：始终以原始包为基线，通过 Merkle Diff / `SparseOver` 锁定脏 Export，未改动 Export 逐字节原样保留。

---

## UE 实践：离线安全改写管线与目录分层

![UE Offline Safe Rewrite Pipeline](/assets/ue-atomic-pipeline.png)

> 落盘采用 sidecar 临时文件 → 备份原文件 → 原子替换，并通过 `VerySLDirtySync` 无缝衔接编辑器增量刷新。

---

## 性能基准与验证覆盖

![vsl_bind Performance & Verification](/assets/benchmarks.png)

> 全套 **129 / 129 CTest** 与 **71 / 71 Python 原型测试**通过，覆盖文法一致性（18 合法 + 10 非法用例）、CLI 集成、C ABI 与窗口/Blob 边界回归。

---

## 快速上手（纯内存示例，零外部依赖）

```sh
cmake -S . -B build/start -DCMAKE_BUILD_TYPE=Release -DVSL_BUILD_TESTS=ON -DVSL_BUILD_EXTENSIONS=OFF
cmake --build build/start --config Release --target sdk_deliver sdk_validate sdk_reload
ctest --test-dir build/start -C Release -R "^sdk_(deliver|validate|reload)$" -V
```

- `sdk_deliver`（C11）：`documents=2 RefreshMs=250`
- `sdk_validate`（C++）：`rejected: /Queues/1/Size`
- `sdk_reload`（C++）：`generation 2: 16 -> 32`

---

## 参考与致谢

- **CUE**（Schema 与数据同构） · **Nickel**（声明与覆写分离） · **HOCON**（极简路径引用）
- **OpenUSD**（分层覆盖与稀疏组合） · **Rust**（`#[...]` 与严格诊断码）
- **TypeScript**（结构化类型与 LSP） · **LLVM**（IR 降维与 Provenance）
- **UE Iris / `FRepLayout`**（公开文档思路：ChangeMask、密集调度、增量列表）

### 欢迎交流与反馈
- GitHub：<https://github.com/very-labs/verySL>
- License：MPL-2.0
