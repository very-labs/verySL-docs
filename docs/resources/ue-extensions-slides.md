# verySL 扩展机制与 UE 实战专题

> 本页为专注于**零侵入扩展机制**与 **Unreal Engine 离线资产接入**的独立演示稿（共 15 页，Marp 兼容）。UE 相关内容仅反映公开文档思路，不包含 UE 源码。

---

# verySL 扩展机制与 UE 实战

### 核心零领域关键字 · 声明式扩展 · 引擎离线分析与安全回写

- **目标读者**：引擎工具链、技术美术、编辑器/管线工程师、架构师
- **源码仓库**：<https://github.com/very-labs/verySL>（MPL-2.0）
- **在线文档**：<https://very-labs.github.io/verySL-docs/>

---

## 本专题解决什么问题？

1. **核心语言如何保持干净**，同时又能承载 UE 这样极其复杂的资产系统？
2. **扩展一个新领域**时，到底要改什么——写 `.vsl` 数据，还是改 C++ 解析器？
3. **不启动 UE 编辑器**，如何安全地读取、静态分析、差量回写 `.uasset` / `.umap`？

---

## 核心扩展点 ↔ UE 扩展层一一映射

![verySL 核心扩展点与 UE 扩展层一一映射](/assets/ext-architecture-map.png)

> 关闭 `-DVSL_BUILD_EXTENSIONS=OFF` 后，核心库 `L0–L5` 完全独立编译，不含任何 UE 引用或关键字。

---

## 三个核心扩展点（零领域关键字）

![零领域关键字与核心扩展管线](/assets/extension-points.png)

> 新增一个领域 = 新增一份 **Profile + Schema + Rules**，不修改核心 Parser。

---

## 可插拔注册表与 C++ 扩展钩子

![可插拔注册表与 C++ 扩展钩子](/assets/ext-codec-and-nodes.png)

> **数据声明优先，必要时再挂 C++ Hook**：`CodecRegistry`、`GraphNodeRegistry`、`NativeLayoutRegistry` 共同产出标准 L0 `vsl::Model`。

---

## 贯穿全栈的三层覆写范式

![统一的三层覆写范式](/assets/ext-layering-pattern.png)

> 配置 `compose`、Bootstrap、Codec 尾解码、UE 节点规则全部遵循：**基线 → 分支/环境 → 项目/覆盖**；同层同键直接报错。

---

## 织机（Ariadne's Loom）与引线溯源

![Ariadne's Loom 声明式降维与引线溯源](/assets/ext-rule-pipeline.png)

> 把高层声明编织成确定性 IR，并留下一根 **Ariadne's Thread**（原始 `Span` 与 `RuleId`），让报错始终能沿线回到作者 `.vsl` 行号。

---

## `@` 外部数据引用与 `PayloadIndex`

![结构化外部数据引用 @ 流程](/assets/dataref-flow.png)

> 解析器只保存 `DataRefRec`；UE 扩展通过 `PayloadIndex`（按 `SavedHash`）解析真实偏移，文本里不硬编码脆性位置。

---

## UE 6 大资产形态统一表达

![UE 6 大资产形态统一表达](/assets/ue-6-asset-forms.png)

> 通过 `ClassOracle` 沿真实类继承链路由，仅用 `#[UeMeta]`、`#[UeSlot]`、`#[UeResidual]` 三个装饰器覆盖数百个 `UObject` 子类。

---

## UE 接入 5 步端到端流程

![UE 接入 5 步端到端流程](/assets/ue-integration-flow.png)

> 步骤 1–3 仅在升级引擎时执行一次；步骤 4–5 为日常无编辑器离线迭代。

---

## `.uasset` 容器、双代属性与声明式 Codec

![UE 包容器、双代 TaggedProperty 与声明式 Codec 架构](/assets/ue-codec-compat.png)

> 同时兼容 UE4/5.0–5.3 `FPropertyTag` 与 UE5.4+ `FPropertyTypeName`；新增尾格式只需补充 `CodecSchema`。

---

## Bootstrap 分片、稳定性与三层覆写

![Bootstrap 分片校验与三层覆写机制](/assets/ue-bootstrap-layers.png)

> `manifest.vsl` v2 校验每个分片的大小、`BLAKE3`、引擎与平台；`--stable` 双进程对比自动标记随机默认值。

---

## 离线依赖与蓝图静态分析（`vsl-ue`）

![UE 离线依赖与蓝图静态分析](/assets/ue-offline-analysis.webp)

> 覆盖 `deps`、`graph` 以及 `bp uses / callers / reads / writes / chain / origins / reaching / effects / impact / influence`。

---

## 3 级基线差量回写与 `VerySLDirtySync` 闭环

![UE 3 级基线差量回写](/assets/ue-delta-writeback.png)

![离线编辑与 UE 编辑器 VerySLDirtySync 增量闭环](/assets/ue-dirty-sync-loop.png)

---

## 模型卫生与安全门禁

![模型卫生与安全门禁](/assets/ext-hygiene-gate.png)

> 任何未通过固定点打印、内部键泄漏检查、不变量或环检测的候选模型，都会直接拦截并保留旧帧。

---

## 延伸阅读

- [扩展机制详解（以 UE 为例）](/guide/extensions)
- [UE 接入完整指南](/ue/integration)
- [规范与 API 索引（代码仓库）](/resources/spec-index)
