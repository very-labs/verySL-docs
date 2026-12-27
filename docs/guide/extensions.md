# 扩展机制详解（以 UE 为例）

verySL 核心层 `L0–L5`（Parser、Model、Wire、Sema、Rules、Compose）不包含任何引擎或行业关键字。当关闭 `-DVSL_BUILD_EXTENSIONS=OFF` 时，核心库完全独立构建、零领域耦合。

所有领域能力都通过 **5 个通用扩展契约**以数据或插件方式接入——`ue/VerySL/ue_asset` 正是这套机制的完整示范。

---

## 一、核心扩展点与 UE 能力一一映射

![verySL 核心扩展点与 UE 扩展层一一映射](/assets/ext-architecture-map.png)

| 核心通用契约（`L0–L5`） | 通用职责 | UE 扩展层的具体实现 |
|---|---|---|
| **Profile 与私有类型索引** | 承载领域类型与约定，隔离命名空间 | `ue_base.vsl`、`ue_reflection.vsl`、`ue_codec.vsl`（独立存放在 `UeAssetExtension::bootstrap_profile()`） |
| **统一 `MountRec` 装饰器** | `#[...]` 唯一入口，严格位于数据树外且禁止嵌套 | `#[UeMeta]`（GUID / 坐标 / 类路径）、`#[UeSlot]`（UI/BT/Attach 槽位）、`#[UeResidual]`（无损尾字节） |
| **Schema 与声明式规则** | 校验、版本守卫与织机（Ariadne's Loom）降维并保留引线溯源 | `CodecSchema`（带 `When` 条件）与 `GraphNodeRegistry`（K2 节点规则） |
| **`DataRefExtensionRegistry`** | 将 `@locator(params)#algo:hex` 存为独立 `DataRefRec` | `PayloadIndex`（按 `SavedHash` 将逻辑 ID 解析为当前包内 `offset` / `length`） |
| **`Model` Diff 与 `RelationIndex`** | Merkle Diff、`sparse-over`、正/反查、闭包与环检测 | `BaselineDeltaWriter`（3 级差量回写）与 `AssetIndex` / `AssetGraph`（跨包依赖查询） |

![零领域关键字与核心扩展管线](/assets/extension-points.png)

---

## 二、可插拔注册表与 C++ 扩展钩子

扩展遵循**“数据声明优先，必要时再挂 C++ Hook”**的原则。新增一种二进制尾格式或蓝图节点规则，通常只需添加 `.vsl` 文件，不必重新编译解析器。

![可插拔注册表与 C++ 扩展钩子](/assets/ext-codec-and-nodes.png)

### 1. `CodecRegistry`：声明式二进制尾解码

在 `.vsl` 中用 `CodecSchema` / `CodecField` 与 `When` 版本条件描述尾字节布局（支持最多 8 层容器嵌套与 `MinUE5` / `CustomVer` / `HasCustomVer` 守卫）。遇到无法用通用原语表达的字段时，将其标为 `Wire = .Custom` 并通过 C++ 注册解码钩子：

```cpp
ext.codecs().register_custom_hook(
    "project.vector",
    ext.layouts().make_hook("/Script/CoreUObject.Vector")
);
```

未识别或暂未建模的字节会原样保留在 `#[RawTail]` / `#[UeResidual]` 中，不静默丢数据。

### 2. `GraphNodeRegistry`：蓝图节点规则与动态展开

按完整 UE 类路径匹配节点规则（默认位于 `profiles/built-in/nodes/blueprint/`），支持通过 CLI 参数 `--nodes <目录>` 替换为项目自己的规则集。

- 优先在 `.vsl` 中绑定动态展开逻辑；
- 缺少静态查询能力时，可在宿主 C++ 中通过 `register_source(...)` 注册数据源回调；
- 由 `extract_blueprint_graphs` 解码、`project_event_graphs` 产出标准 `vsl::Model`。

### 3. `NativeLayoutRegistry`：实测持久化偏移

专门保存当前引擎**持久化序列化实测**的 `Size`、`Offset`、`Width`、`Wire`（不使用 C++ 内存偏移）。`decode` 读取定长小端字节生成 VSL 值，64 位整数以十进制字符串保留完整精度。

### 4. `@` 外部数据引用扩展

核心解析器只把 `@locator(params)#algo:hex` 记录为 `DataRefRec`，不解释具体存储或压缩格式。宿主按需挂载扩展：

- **通用场景**：对接本地/远端 Blob 存储、摘要校验（`sha256` / `blake3` / `iohash`）与按需解压；
- **UE 场景**：配合 `PayloadIndex` 解析 `FPackageTrailer` 中的载荷偏移，支持离线替换大字节资源而不暴露脆性偏移。

![结构化外部数据引用 @ 流程](/assets/dataref-flow.png)

---

## 三、贯穿全栈的三层覆写范式

verySL 在所有可扩展子系统上复用了同一套**“从弱到强、后层覆盖前层、同层同键报错”**的叠加模型：

![统一的三层覆写范式](/assets/ext-layering-pattern.png)

| 子系统 | 第一层（基线） | 第二层（分支/环境） | 第三层（项目/覆盖） | 合并粒度 |
|---|---|---|---|---|
| **配置与数据** | 基础配置 | 平台 / 环境层 | 临时热修覆盖 | 字段级（`sparse-over` 仅存差异） |
| **Bootstrap 知识包** | `export_bootstrap.py` 产物 | `--fork-bootstrap` | `--override-bootstrap` | 对象 / 结构体 / 字段 / 下标 |
| **Codec 尾解码** | `profiles/built-in/serialization/codecs/` | `--fork-codecs` | `--override-codecs` | 完整 `TargetClass` 路径 |
| **UE 节点规则** | `profiles/built-in/nodes/blueprint/` | 工作室共享规则目录 | `--nodes <项目目录>` | 按目录树事务性加载 |

这样升级上游基线（例如升级 UE 版本或更新内置 Profile）时，工作室与项目层的自定义修改不会被覆盖，也不必直接修改内置文件。

---

## 四、织机（Ariadne's Loom）与引线溯源

扩展规则不只是“宏替换”。借希腊神话的意象，可以把这一层叫作 **Ariadne's Loom（阿里阿德涅之织机）**——它把高层声明编织成确定性 IR，同时留着一根 **Ariadne's Thread（引线 / Provenance）**，让产物随时能沿线回到最初的 `.vsl` 源码位置：

![Ariadne's Loom 声明式降维与引线溯源](/assets/ext-rule-pipeline.png)

- **整理（Normalize）**：规范化引用、合并 `#[...]` 元信息组、折叠默认值，得到规范 AST；
- **展开（Expand）**：展开宏/节点规则、执行 `CodecSchema` 版本守卫、实例化模板；
- **校验（Validate）**：执行类型与引脚检查、跨字段/跨对象不变量（`FieldOrder` / `RequiredWhen` / `Cardinality`）与悬空引用检测；
- **落定（Lower / Emit）**：产出 lowered IR、`.vslb` 二进制包或列式 AoS/SoA 烘焙数据，并挂载完整的引线映射，确保 LSP 与 CLI 诊断能精准指回作者原始 `.vsl` 行号。

## 五、扩展边界与验证门禁

1. **私有索引隔离**：`UeAssetExtension` 将 `profiles/built-in/bootstrap/` 隔离在私有索引中，防止 UE 内部类型污染宿主业务 Profile。
2. **卫生门禁（Hygiene Gate）**：所有投影器产出标准 L0 `vsl::Model`，必须通过四道门禁后才允许输出或回写：

![模型卫生与安全门禁](/assets/ext-hygiene-gate.png)

3. **可选编译**：通过 `-DVSL_BUILD_EXTENSIONS=OFF` 可彻底剥离全部扩展；`vsl-ue` 仅作为开发者扩展工具构建，不进入核心库安装列表。

更多实操步骤见 [UE 接入完整指南](/ue/integration)。
