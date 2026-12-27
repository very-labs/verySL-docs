# verySL（very Structured Language）：一套强调静态化与强类型的通用结构描述语言

最近在做一个开源项目，叫 **verySL**，读作 *very Structured Language*。

想解决的不是“再做一个配置文件格式”，而是另一个更底层的问题：**能不能用同一套结构，表达配置、节点图、资产关系和运行时状态，并且让这些结构可以在构建阶段被检查、索引、比较和交付？**

如果每个领域都重新做一套格式，后面还要重复做 Schema、编辑器模型、Diff、撤销和同步。verySL 的意图，是把结构、关系、类型和变化先做成一层稳定的基础设施；具体领域再在这层基础上增加自己的语义。

项目地址：<https://github.com/very-labs/verySL>

## 为什么需要这一层？

最早接触这类系统时，大家通常先做一个配置格式。后来需求一点点增加：要有类型，要能分环境覆盖，要能检查错误，还要支持热更新。

再往后，编辑器需要撤销和重做，节点图需要保存节点和连线，资产工具需要做引用追踪，运行时需要做增量同步。到了这一步，配置、节点图、编辑器数据和运行时状态看起来是四套东西，实际上一直在重复处理几件事：

- 这是什么结构；
- 它和什么东西有关；
- 哪些内容发生了变化；
- 变化交给下一个环节之前，怎么确认它是合法的。

很多项目会为每个场景单独设计一套格式，短期没问题，时间久了就开始出现重复的 Parser、重复的 Schema、重复的 Diff 和重复的编辑器模型。verySL 想做的，是把这层公共结构先固定下来，再让不同领域通过 Schema、Profile 和规则继续扩展。

另一个特点是：**类型化和静态化**。

能够在构建阶段确定的类型、引用、连接、约束和展开关系，尽量不要推迟到运行时再猜。类型和结构先在静态阶段检查，运行时拿到的是已经验证过、可以直接索引和比较的结果。这样既减少了运行时反复解析和判断的成本，也让错误尽量在构建阶段暴露出来。

所以我更愿意把 verySL 称为一种强类型 DSL：不是只给数据换一种写法，而是让结构、关系和约束都成为可以检查、可以索引、可以继续处理的内容。配置校验、节点图检查、依赖分析、离线交付和精简 Diff，都是建立在这件事之上的后续能力。

换成正式一点的介绍：**verySL（very Structured Language）是一门极简、自描述、可扩展的结构化语言，以及配套的 C11 / C++20 库。**它的核心只处理结构、地址、值和关系；领域语义由数据化的 Profile、Schema 和规则提供。

![verySL 分层架构图](/assets/architecture.png)

## 扩展点：Schema、Profile 和规则

- **Schema**：描述某个结构应该长什么样。它可以规定字段、类型、列表元素、默认值和范围约束，回答的是“这份数据是否合法”。
- **Profile**：把一整套领域约定组织起来。它不只包含类型，还可以声明这个领域有哪些对象、哪些字段允许出现、哪些元信息有意义，以及应该使用哪些规则。配置、节点图、资产和工作流可以各有自己的 Profile。
- **规则**：在 Schema 和 Profile 之上做检查、展开或转换。例如检查一个 Pin 能不能接到另一个 Pin，把高层节点展开成目标 IR，或者根据默认值生成一份新的配置。规则可以使用宿主程序提供的能力，但 verySL 的核心语法不需要为每个领域增加特殊关键字。

所以，verySL 的扩展方式不是修改 Parser：核心 Parser 只把文本读成结构，Profile 再告诉它“这些结构在当前领域里代表什么”。新增一个领域，通常是增加一份 Profile 和规则，而不是把 `material`、`blueprint`、`workflow` 之类的概念硬编码进语言。

## Package 抽象模块或者作用域

`package` 是逻辑上的命名空间：

```vsl
package /project/config
```

这个包下面可以有多份文档，甚至可以分散在不同目录里：

```text
project/
  config/
    base.vsl        package /project/config
    platform.vsl    package /project/config
  shared/
    types.vsl       package /project/shared
```

按项目的 VFS 适配设计，工程可以用一个 VFS 根把磁盘文件、编辑器缓冲区、版本库对象或只读资源包统一提供给解析器。文件提供的是内容和来源，`package /project/config` 提供的是逻辑身份；移动 `platform.vsl` 的物理位置，不应该自动改变它在语言里的包地址。这里的 VFS 是宿主的文档提供层，不是 verySL 核心语法新增的一套路径语法。

一个 Package 可以聚合多份可见文档，并负责同包声明的唯一性和跨文档链接。需要使用另一个包时，在文档头部写：

```vsl
package /project/config
using /project/shared
```

`using` 是文档级导入，不等于把物理文件路径拼进语言引用。宿主先通过 VFS 找到可见文档，再由包索引解析 `using` 和声明之间的关系。

## 目前比较实际的几个用途

### 分层配置

基础层、平台层、环境层和临时覆盖层可以逐层合并，每层只写自己关心的字段。发布前再对合并结果做 Schema 校验。

```vsl
package /project/config

Queue {
    Size : Int
}

Settings {
    Queues : [Queue] = [{ Size = 4 }, { Size = 8 }]
}
```

这里把 `Queue` 单独声明成类型，`Settings.Queues` 明确是一个 `Queue` 列表。如果覆盖层把第二项的 `Size` 改成了 `2.5`，校验器会直接拒绝并精确定位到 `/Queues/1/Size`。

![分层配置与稀疏覆盖](/assets/scenario-config-overlay.png)

![逐层叠加与热更新增量补丁](/assets/anim-overlay-compose.webp)

### 节点图和工作流

节点图是另一类很常见的结构数据。这里的“节点”和“Pin”不是 verySL 核心语法自带的概念，而是节点图 Profile 对结构关系的解释。比如一个计算节点有两个输入和一个输出：

```text
Add
├── A : Int
├── B : Int
└── Result : Int
```

材质图、行为树、技能编辑器、AI 工作流、低代码流程，基本都要保存类似的节点、Pin 和连接。

![强类型节点图与顺序执行体对照](/assets/scenario-node-graph.png)

![顺序体逐行求值与节点图数据流](/assets/anim-dataflow.webp)

### UI 布局树与事件绑定

同样的结构树也能直接表达界面层级、布局装饰器、锚点绑定和事件回调（见仓库示例 `examples/03-tree.vsl`）：

![UI 布局树源码与对话框预览对照](/assets/scenario-ui-tree.png)

### 游戏资产、蓝图分析与离线安全改写

我也做了游戏编辑器方向的扩展（`ue/VerySL/ue_asset`），把资产、蓝图节点、引脚和引用关系映射成结构化数据。这样不用启动编辑器，也可以做引用追踪、依赖查询和数据流分析。

在“读得方便”之后，离线改写也按分层能力逐步打通：

- **可控改写范围**：支持 `.uasset` / `.umap` 的增量 Export 改写、变长属性回写、`NameMap` 追加、带 `BootstrapRegistry` 的全类型 `TaggedProperty` 增删，以及 `FPackageTrailer` 解析、偏移重定位与载荷替换；
- **校验与原子落盘**：写入前重算摘要与偏移（如 `SavedHash`、`AssetRegistryData` 内部偏移），落盘采用 **sidecar 临时文件 → 备份原文件 → 原子替换 → 清理或归档历史池**，避免中途崩溃损坏资产；
- **元数据与引擎钩子**：通过自定义版本元数据（`FVerySLObjectVersion`）和 `DirtyManifest` 记录离线修改项，编辑器启动或命令行执行 `VerySLDirtySync` 时自动识别并补齐最后一步重建。

在表达层上，我们不按上百个 `UObject` 子类平铺硬编码，而是通过 `ClassOracle` 继承链路由把 UE 资产收敛为 **6 大规范形态**（类 + 节点图、树 + 槽位、表达式 DAG、表格/Schema、曲线/时间轴、通用属性袋 + 原生尾），并统一复用 `#[UeMeta]`、`#[UeSlot]`、`#[UeResidual]` 三个标准装饰器：

![UE 6 大资产形态统一表达](/assets/ue-6-asset-forms.png)

在分析层上，无需启动编辑器即可用 `vsl-ue` 做跨包依赖反查、蓝图调用者定位、数据引脚来源回溯与变量写入影响分析（仅反映公开文档思路，不含 UE 源码）：

![UE 离线依赖与蓝图静态分析](/assets/ue-offline-analysis.webp)

```sh
vsl-ue deps /Game/Example/BP_Item --mount "/Game=$GAME_CONTENT" --reverse --closure
vsl-ue bp callers /Game/Example/BP_Item.BP_Item_C Refresh --mount "/Game=$GAME_CONTENT"
vsl-ue bp origins /Game/Example/BP_Item 36 Condition --mount "/Game=$GAME_CONTENT"
vsl-ue bp impact  /Game/Example/BP_Item 18 --entry /Game/Example/BP_HUD 12 --mount "/Game=$GAME_CONTENT"
```

在回写层上，绝不从零拼装 `.uasset`，而是始终以原始包为基线执行 **3 级差量回写**（原地 POD 补丁 / `TaggedProperty` 段重编码 / `CodecTail` 逆编码），未改动 Export 逐字节原样保留，最后通过原子替换安全落盘：

![UE 3 级基线差量回写](/assets/ue-delta-writeback.png)

![UE 离线安全改写管线与目录分层](/assets/ue-atomic-pipeline.png)

具体引擎只是一个应用场景，核心库依然不依赖某个引擎。

### 热更新、状态同步与窗口化部分同步

运行时更新配置时，新帧先完整校验。校验失败就继续使用旧帧；校验通过，才按 generation 切换。读线程还持有旧帧时，旧帧不会突然失效。

在实际同步场景里，verySL 刻意区分了两类互补的能力，不把它们揉成一套含糊的协议：

- **状态同步（`vsl::live`）**：绝大多数场景（配置、场景对象、游戏快照、运行时属性）关心的是“当前最新状态”。两端共享 Schema 后只传变化字段（`ChangeMask` / 自适应精简帧），再用哈希和 `Ack`（`epoch` / `revision`）确认状态。
  - 在此之上提供纯策略层 `SyncPolicy`（[`sync_policy.hpp`](https://github.com/very-labs/verySL/blob/main/src/live/include/vsl/live/sync_policy.hpp)），集中声明合并策略（`CoalesceMode`: `None` / `Latest` / `Batch`）、提交与降级策略（`CommitMode` / `FallbackMode`）、顺序与预取（`OrderMode` / `PrefetchMode`）以及校验级别（`VerifyMode`）。
  - 对于需要与状态同步对齐时序的异步资源回调或离散触发，用 **`StateWatermark { epoch, revision }`** 做因果水位线校验（`Ready` / `Waiting` / `EpochMismatch`），避免裸开一条独立 RPC 通道导致“触发先到了，状态还是旧值”的竞态。
- **窗口化部分同步（`vsl::window`）**：像 AI 对话聊天、消息流这类“只需要先拉最近 N 条、按游标翻页、不要求全量历史”的场景，交给独立的 `Timeline` / `Window` 模块：
  - 支持 `latest`、`before` / `after`、`around` / `seek`、`interest` 区间增量恢复与服务端 `expire_before`（`Timeline::erase` 刻意保留已删除 ID 索引以防旧 ID 复用）；
  - 支持单条消息流式追加（`append_text`），以及大文本/附件按 `TextReference` 分块流式拉取（含内容分块 `block_manifest`）；
  - 客户端 `Window` 维护记录数与字节预算上限（`Limits`）、锚点 `pin`/`unpin`、显式淘汰 `evict` 以及缺口追踪 `gaps()`；
  - 可通过零额外链接依赖的 [`policy_bridge.hpp`](https://github.com/very-labs/verySL/blob/main/src/window/include/vsl/window/policy_bridge.hpp) 把 `Subscription`、`Page`、`Cursor` 映射到 `vsl::live::StateWatermark`。

![vsl::live 状态同步与 vsl::window 窗口化部分同步](/assets/sync-modes.png)

### 远程 Harness 与低带宽控制

对于需要远程调试、参数调优、自动化测试编排或 Agent/工具链远程驱动宿主的场景（Remote Harness），verySL 的二进制线格式和增量协议可以直接作为控制与状态同步层：

- **高效序列化、低带宽**：`.vslb` 与基于共享 Schema 的位图增量帧省去重复字段名和冗余文本，只传变更本身；
- **来回控制与回执**：控制端下发结构化变更或指令，宿主校验应用后通过 `Ack` / 回执与最新状态增量回传，支持断线补发与临时预测回滚；
- **强类型边界**：远程指令和参数先过 Schema 检查再触达宿主内存，减少联调和自动化控制中的“静默错参”。

## 基础语法其实很简单

verySL 主要由声明、值和关系组成：

```vsl
package /project/config

Queue {
    Size : Int
}

BaseService {
    RetryCount : Int = 3
    TimeoutMs  : Int = 1000
}

HttpService : BaseService {
    Port : Int = 8080
    Queues : [Queue] = [{ Size = 4 }, { Size = 8 }]
}

ApiService : HttpService {
    Port = 9090
}

FirstSize = ApiService.Queues.#0.Size
```

这个例子里，`Queue`、`BaseService` 和 `HttpService` 是声明，`ApiService : HttpService` 表示继承或实例化关系。`ApiService` 里的 `Port = 9090` 是对已经声明过的字段提供新值，所以不重复写类型；第一次声明字段时，通常写成 `Name : Type` 或 `Name : Type = Value`。

从语法上看，verySL 主要有几种声明形式：

```text
Name : Type = Value       // 声明类型并给初值
Name : Type { ... }       // 声明一个有结构的对象
Name = Value              // 不另写类型，直接绑定一个值或引用
Name <- Value             // 建立输入关系
Name -> Target            // 建立带目标的前向关系
Name <-> Ref              // 建立双向关系
Name => { ... } / [ ... ] // 将声明头/参数与命名体或顺序体显式挂接
```

`{}` 是有名字的结构，成员顺序会保留；`[]` 是有序列表。普通配置对象是一棵结构树，节点图、执行流和领域对象是在这棵结构树上增加关系、类型和规则，而不是另起一门语言。

## 寻址与作用域：`/`、`.`、`..` 和 `.#N`

verySL 的源码引用可以统一按“包或命名空间 + 成员路径”来理解：

```vsl
// 绝对引用：/ 定位命名空间，. 逐层访问成员，.#N 访问列表位置
SecondSize = /project/config.Settings.Queues.#1.Size

// 相对引用：省略包路径
SecondSize = Settings.Queues.#1.Size

// 跨包引用：保留命名空间前缀
Label : /project/shared.Queue
```

核心路径规则是：

```text
path-body = seg { ( "/" | "." ) seg }
seg       = name | "#" decimal-id
```

语法上允许 `/` 与 `.` 组合；工程约定是**先用 `/` 定位命名空间，进入包后用 `.` 逐层访问成员，列表位置使用独立的 `.#N` 路径段**，不建议把两种分隔符交叉混用。

在嵌套对象内部，还可以用 `.`、`..` 和 `../../` 控制作用域查找：

```vsl
package /demo/scope

A : Node {
    RootTag : Text = "root"
    Health  : Int  = 100

    B : Node {
        Health : Int = 200

        C : Node {
            Health : Int  = 300
            self   : Int  = .Health       // C.Health (300, 当前 self)
            outer  : Int  = ..Health      // B.Health (200, 智能向上跳过 C)
            ancest : Text = ..RootTag     // A.RootTag (智能向上跨层命中)
            exact  : Int  = ../../Health  // A.Health (100, 精确退两层)
            chain  : Int  = Health        // C.Health (300, 作用域链当前优先)
        }
    }
}
```

![统一寻址树与 RelationIndex 查询](/assets/scenario-addressing-graph.png)

## 从结构到节点图：Node 抽象与 Pin 是怎么来的？

很多读者会从可视化编程、工作流编排、材质编辑器或游戏蓝图的视角来看 verySL。在这些系统里，最常见的两个概念是：

- **Node（节点）**：一个带输入、输出和参数的逻辑/数据单元（比如一个 `Add` 加法节点或 `Clamp` 限幅节点）；
- **Pin（引脚/端口）**：节点上用来插连线的接口（比如 `Add` 的输入端口 `A`、`B` 和输出端口 `Result`）。

这就很容易引出一个问题：**Node 和 Pin 是 verySL 核心语言内置的概念吗？**

严格来说，**不是**。verySL 核心层只定义**结构（Entry / 块）、地址、值和关系**，它并不知道“节点”“Pin”“材质”或“蓝图”是什么。

```vsl
Add {
    A : Int = 0
    B : Int = 0
    Result : Int
}
```

这段代码在 core 层只是一个有三个成员的结构对象：

- 放在**配置 Profile** 里，它就是一份普通的数据对象；
- 放在**节点图 Profile** 里，`Add` 可以被抽象解释成一个 **Node**，`A`、`B` 被解释成输入 **Pin**，`Result` 被解释成输出 **Pin**。输入输出方向、一个 Pin 是否允许多条连接、是否允许隐式类型转换，全由 Profile、Schema 和 Host 决定，而不是焊死在 Parser 里。

在具体实现上，`vsl_profile` 已经提供了一个**可选开启的端口图契约**（[`<vsl/profile/pins.hpp>`](https://github.com/very-labs/verySL/blob/main/src/profile/include/vsl/profile/pins.hpp)，不改变普通 `analyze`、中立图、规则、C ABI 或二进制格式）：

- **显式声明，不靠名字猜**：调用方通过 `PinDef` 显式给出 `domain`、`role`、传输语义（`PinUpdate`：`Once` / `Observe` / `Delta` / `Event` / `Sample`）、`readable` / `writable`、`nullable` 以及连接上限 `limit`（`0` 允许扇出，接收端通常设为 `1`），并通过 `PinRule` 明确允许配对的端口角色；
- **双向端点强校验**：`pin_syntax(model, entry)` 会保留引用和可选回调块（字面量输入与纯回调块的 `targets` 为空，由领域决定是否拒绝）；调用 `PinGraph::connect` 时按连接符严格校验方向与能力：
  - `<-`（`In`）：检查右端可读 → 左端可写；
  - `->`（`Out`）：检查左端可读 → 右端可写；
  - `<->`（`InOut`）：要求两端同时可读可写、可空性完全一致且为单次值语义（`Once`）；
  - **不做隐式类型或领域转换**，校验失败不消耗连接计数，并返回包含**双端源码 Span** 的 `PinIssue`（覆盖 `Unknown` / `Operator` / `Domain` / `Direction` / `Access` / `Pair` / `Type` / `Nullability` / `Update` / `Limit`）；
- **职责边界清晰**：`PinGraph` 不负责调度、生命周期或权限授权，也不自动调用函数或挂监听器——环是否合法（例如事件循环 vs 求值循环）由所属领域自己决定。

在这个抽象之上，verySL 的 **Loom（织机）** 还可以进一步把高层 Node 展开成更底层的节点图或目标 IR，同时全程保留回到源码的 **Thread（引线）** 与循环保护。

举个更有挑战性的例子——游戏引擎里通常最难静态表达的 **蓝图 `EventGraph`**。它和一般纯数据节点（如 `Add`）有一个很重要的区别：

- **一般数据节点**只关心“数据从哪来、算完给谁”（数据引脚）；
- **`EventGraph`** 除了数据引脚，还多了一条显式的 **执行引脚 / 执行流**（决定事件触发后“先执行哪一步、再跳转到哪一步”，包括分支、回调和多条执行出口）。

在仓库的 UE 资产表达设计里（`ue/VerySL/ue_asset`），`EventGraph` 就是直接用 verySL 的基础原语映射出来的：

```vsl
package /Game/Characters/BP_Hero
#[UeMeta{ class = "/Script/Engine.Blueprint" }]
BP_Hero: Character {
    Health: Float = 100.0
    BeginPlay: EventGraph {
        #[UeMeta{ guid = "A1B2...", pos = [0, 0] }]
        Start: K2Event { Then -> Print }
        #[UeMeta{ guid = "C3D4...", pos = [240, 0] }]
        Print: K2Call { Text <- "Hi" }
    }
}
```

可以看到，核心 Parser 依然不需要认识任何蓝图关键字，几类不同的语义全靠原有原语正交表达：

- **`Then -> Print`（执行引脚 / 执行流）**：`->` 表达节点间的控制流跳转（如事件 `Start` 执行完后沿着 `Then` 引脚进入 `Print`）；
- **`Text <- "Hi"`（数据输入引脚）**：`<-` 表达数据依赖输入，和执行流在语义与语法上天然分开；
- **`<->`（引用引脚）**：表达双向/引用类引脚连接；
- **`#[UeMeta{ guid = "...", pos = [x, y] }]`**：这是 UE 扩展层定义的标准元数据装饰器，用来保存节点 GUID、坐标和类路径，不污染节点本身的数据与连线结构。

这样设计的好处很直接：verySL 不需要为了支持某一种节点图或引擎，就把领域概念写死在语言核心里——配置、节点图、工作流、资产关系共享同一套结构底座，各自只需要叠加对应的 Profile 和展开规则。

## `=`、`<-`、`->` 和 `<->` 分别做什么？

这里容易把赋值和连线混在一起。verySL 里，`=` 是给条目提供值，其他几个符号表示关系。

### `<-`：建立一条关系

```vsl
Clamp {
    Value <- Add.Result
    Min = 0
    Max = 100
}
```

`Value <- Add.Result` 记录的是 `Clamp.Value` 和 `Add.Result` 之间的关系，不是简单地把某个整数复制过来。节点图 Profile 通常会把它解释成“输入 Pin 接收上游结果”，但语言本身只保存关系，并不直接把 `Value` 定义成 Pin。

### `->`：带目标或回调块的前向关系

`->` 不应该简单理解成“输出运算符”。它的右边可以是一个目标，也可以是一个块，两者至少有一个：

```vsl
Start -> Load

OnLoaded -> {
    Print { Text = "ready" }
}
```

前一种可以被节点系统解释成跳转或前向连接，后一种是回调块。verySL 保存目标和块的结构，至于最后由 C++ 回调、脚本还是工作流运行时执行，是宿主自己的事情。

### `<->`：两个引用之间的双向关系

```vsl
Slider.Value <-> Settings.Volume
```

这表示两端存在双向关系，但不自动承诺“实时双向绑定”。谁触发更新，发生冲突时谁优先，是否只允许单向写入，都由上层规则决定。

## `=>`：显式挂接命名体与顺序体

在 verySL 中，**`{}` 对象和 `[]` 列表本身都保留声明顺序**。`=>` 的作用不是“补上顺序”，而是作为 Entry 的 `tail`（文法 `body = "=>" , ( block | list )`），把声明头/参数和它的“体（body）”显式挂接起来；核心语言本身不执行节点，也不定义控制流语义：

- **`=> { ... }`（命名体，类似 UE 蓝图的 `EventGraph` / Ubergraph）**：遵守对象规则，成员必须具名且唯一。适合没有单一线性起止、允许多个事件入口、异步回调与节点间互相跳转的图结构（如 `Then -> Print`、`OnDone -> { ... }`）。
- **`=> [ ... ]`（顺序体，类似普通函数体 / 线性语句流）**：底层复用列表规则，**允许重复/匿名调用和裸返回（如 `<- Result`）**，条目按 `#N` 寻址（如 `ComputeArmor.#0`、`ComputeArmor.#1`）。之所以不能用 `{}`，正是因为 `{}` 禁止重名和无名 Entry，装不下“调用两次 `Print` + 裸返回”这类语句流。

```vsl
ComputeArmor(Agility : Int, Base : Int) => [
    PrintString { InString = "Start" }

    Temp <- Add {
        A <- Agility
        B <- Clamp { Value <- Base, Min = 0, Max = 100 }
    }

    <- ComputeArmor.#1
]
```

在工作流或节点图 Profile 中，这个挂接在 `ComputeArmor` 上的顺序体可以被解释成执行体，其中的条目、关系与元信息（如 `#[Layout]`）分别映射到节点、Pin 和布局。工具可以据此检查输入来源、类型是否匹配、执行关系是否形成循环，也可以把它展开成宿主自己的 IR。

![verySL 关系符号与 => 命名体/顺序体对比](/assets/relations-bodies.png)

## 外部二进制与数据块引用：`@` 语法

配置和资产描述经常要指向一段大体积的二进制载荷（贴图 mip、音频、附件、包内 BulkData 等）。直接把字节塞进文本会让文件不可读；把物理偏移（`offset`）硬编码进文本，一旦前面改了几个字节就会全面失效。

为此，verySL 在核心语法的值位置增加了**结构化外部数据引用 `@`**：

```ebnf
data-ref     = "@" , data-locator , [ "(" , [ member , { sep , member } , [ sep ] ] , ")" ] , [ "#" , data-digest ] ;
data-locator = "#" , decimal-id | path-body | STRING ;
data-digest  = IDENT , ":" , digest-hex | digest-hex ;
```

在实际写法里，默认尽量保持简短，需要外部导入或显式校验时再展开：

```vsl
// 极简引用：包内载荷索引（如默认导出）
Payloads = [@#0]

// 逻辑路径 + 摘要校验
Icon = @assets/icons/hero.png#iohash:a9858ab41c59a319

// 带元参数的引用（如长度预检）
Audio = @audio/sfx/hit.wav(size = 4096)#iohash:0123456789abcdef
```

底层模型把 `@` 存成独立的结构化表项（`DataRefRec`），不膨胀通用 `ValueRec` 的体积。解析器本身依然零领域关键字：真正的定位、摘要校验和解压（如可选的运行时解压扩展）通过可扩展注册表（`DataRefExtensionRegistry`）挂载，由业务层按需提供。

在 UE 资产扩展中，配合 `PayloadIndex`（按 `SavedHash` 缓存）可以把逻辑 ID 解析成当前包内真实的 `offset` 与 `length`，既不在文本里暴露脆性偏移，也支持离线替换载荷。

![结构化外部数据引用 @ 流程](/assets/dataref-flow.png)

## 元信息：分组、引用与独立声明

在 verySL 中，`#[...]` 是挂载元信息的**唯一入口**。分类/内联元信息必须前置绑定下一个宿主 Entry；后置位置也支持纯引用形态的 `#[!ref]` 组（如 `X = 1 #[!Common]`、`#[A] X = 1 #[!0]`），会按源码顺序接在已有前置项之后。元信息与业务数据严格分层：

```vsl
package /game/character

#[!Character]
Character : Struct {
    #[ReadOnly, Unique]
    Id : uint64

    #[!Health, Unit("HP")]
    Health : float32

    #[!0]
    Armor : float32
}

!Character = [DisplayName("Character")]
!Health = [
    !0
    DisplayName("Health")
    Range{ min = 0, max = 100 }
]
!0 = [Editable, Replicated]
```

这套设计有几个很实用的约束（直接由 Parser 与语义层保证）：

- **独立于对象树**：`!Character`、`!Health`、`!0` 是文档顶层的元信息声明，不进入普通根列表、不占用对象名，也不影响列表 `#N` 索引；打印和序列化会保留共享引用，不会把每个使用点复制成多份。
- **多种挂载形态统一在 `#[...]` 内**：无参数分类 `#[ReadOnly]`、单值 `#[Align(16)]`、具名对象 `#[Range{ min = 0, max = 10 }]`、列表参数 `#[Choices[1, 2, 3]]`、匿名对象 `#[{ label = "ID" }]`，以及引用与内联混用 `#[!Common, ReadOnly]`。
- **有序、可复用、禁止嵌套**：组内至少一项且顺序有意义；声明可前向引用、共享和组合，但不允许重名或循环引用；元信息载荷内部是纯数据，**不允许再嵌套挂载（No meta on meta）**。
- **作用域清晰**：纯数字声明 `!0` 仅在当前文档有效（和列表位置 `.#0` 无关）；命名声明 `#[!theme]` 在包级接口下可跨同包分片解析，跨包则使用显式绝对路径 `#[!/std/meta/theme]`。

![分组元信息同时驱动 UI、JSON Schema 与校验](/assets/scenario-meta-schema.png)

![一条约束同时驱动检视器滑块与越界校验](/assets/anim-meta-inspector.webp)

## Schema、默认值和类型约束

类型和约束也用同一种结构表示：

```vsl
Settings {
    #[Optional] Note : Text
    #[Range{ min = 1, max = 64 }, Default] Limit : Int = 16
    Rows : [{ Size : Int }]
}
```

`Optional` 只表示字段可以不存在，`Default` 才表示缺失时可以补入原型中的值。`Range` 约束数值范围，`Length` 可以约束字符串或列表长度。

校验不会修改原文档。需要补默认值时，调用方显式生成一份新的文档。这样检查、修改和回滚之间的边界比较清楚。

## 跨文档、跨包的类型引用

类型不一定和实例写在同一个文件里：

```vsl
package /project/config
using /project/shared

Service {
    Primary : Queue
    Backups : [Queue]
    Label : /project/shared.Queue
}
```

构建阶段可以从 `Service` 这个根类型出发，解析它实际依赖的 `Queue` 等声明，然后把需要的类型一起打进产物。

离线端拿到这一个文件，就可以恢复 Schema、校验实例、报告具体字段路径上的错误，并补齐缺失的默认值。运行机器不需要访问仓库，也不需要携带完整类型源文件。

## 结构化模型带来的其他能力

![一源多端交付](/assets/scenario-multi-target.png)

![v0.9.0 内核能力与 CLI](/assets/kernel-v090.png)

节点和配置共用底层结构之后，很多工具能力就不必重新实现一遍：

- 文本（`.vsl`）与二进制（`.vslb`）无损互转，二进制格式带索引，运行时支持只读 mmap 直接访问；
- 流式零拷贝词法扫描与 `XXH3-64` 哈希（均通过 HAL 封装支持 SIMD 加速）；
- 分层合并、结构化 Diff、Patch、撤销、稀疏覆盖提取（`sparse-over`）和批量重命名；
- 构建阶段按内容摘要做增量构建（`vsl bake`）；
- 类型和引用变化后的依赖影响分析；
- 从文本结构展开成更低层节点图或目标 IR，并保留来源（Provenance）；
- LSP 补全、跳转定义、悬浮提示和实时诊断；
- Host 对象 / 列表绑定和不可变帧热更新；
- 基于共享 Schema 的 ChangeMask 增量同步与单向原语组合的 `vsl_bind`（支持 AoS / SoA / ECS Chunk）；
- **通用图查询与反向引用索引（`RelationIndex`）**：领域无关的 `outgoing` / `incoming`、`find_by_meta`、`dependency_closure` / `reverse_closure` 与 `find_cycles()`，已接入 `vsl refs` CLI；
- **声明式不变量检查（`check_invariants`）**：支持字段序关系（如 `min <= max`）、条件必填（`RequiredWhen`）、列表基数（`Cardinality`）与无悬空引用检查（`vsl check --no-dangling-refs`）；
- **JSON Schema Draft 2020-12 导出（`export_json_schema`）**：把类型、列表、`$ref`、`#[Optional]`、`#[Range]`、`#[Length]` 导出为标准 JSON Schema（`vsl schema --title T --out schema.json`），方便接入 TS / Python / Go / Rust / C# 代码生成；
- **跨实现文法一致性回归**：`tests/test_grammar_parity.py` 对同一组 18 条合法 / 10 条非法语料同时校验 C++ `vsl` 与 Python 原型 `prototype/vsl.py`，持续防漂移；
- 策略层 `SyncPolicy`（合并、提交、降级、预取、校验与 `StateWatermark` 因果水位线）；
- 面向对话流/大列表的 `vsl::window` 窗口化部分同步（`latest`、游标翻页、区间恢复、流式追加、大文本分块与 `policy_bridge.hpp`）；
- 结构化外部数据引用 `@` 与可扩展载荷解析/校验/解压管线。

### v0.9.0 新增的几条常用 CLI 命令

```sh
# 反向依赖、闭包、元信息标签查询与环检测
vsl refs --meta Core graph.vsl
vsl refs --path A --closure graph.vsl
vsl refs --path C --reverse --closure graph.vsl
vsl refs --cycles graph.vsl

# 无悬空引用检查
vsl check --no-dangling-refs graph.vsl

# 导出 JSON Schema Draft 2020-12
vsl schema --title Demo --out schema.json schema.vsl
```

底层提供 C11 函数表 ABI，也有 C++20 的薄封装。在 macOS arm64、Release `-O3` 下的 `vsl_bind` 基准（`test_bind --bench`）：

- AoS Shadow Watch（1,000 对象 × 11 字段）：`0.135 ms/tick`
- AoS Push Dirty（1,000 对象池中 1 脏对象）：`0.0001 ms/tick`
- SoA SIMD Chunk（10,000 实体 × 4 列）：`0.007 ms/tick`（约 `0.7 ns/实体`）

## 快速跑起来

仓库内置了三个纯内存运行的示例，不需要网络或外部服务（CMake 3.21+、C11、C++20）：

```sh
cmake -S . -B build/start -DCMAKE_BUILD_TYPE=Release -DVSL_BUILD_TESTS=ON -DVSL_BUILD_EXTENSIONS=OFF
cmake --build build/start --config Release --target sdk_deliver sdk_validate sdk_reload
ctest --test-dir build/start -C Release -R "^sdk_(deliver|validate|reload)$" -V
```

- `sdk_deliver`（C11）：`documents=2 RefreshMs=250`
- `sdk_validate`（C++）：`rejected: /Queues/1/Size`
- `sdk_reload`（C++）：`generation 2: 16 -> 32`

## 它和 JSON、YAML、Protocol Buffers 的关系

JSON 和 YAML 适合交换数据、写配置；Protocol Buffers 更适合固定消息结构和高效序列化。verySL 关注的是结构从声明到运行时的整个过程：节点和关系、类型检查、分层覆盖、编辑、Diff、交付和版本切换。

所以它不是要替代这些格式。更现实的用法是，在系统内部用 verySL 保存结构、类型和连接，在边界处转换成已有的交换格式。

![verySL 与现有格式的表达能力对比](/assets/scenario-compare.png)

## 参考与致敬

verySL 在具体的语法表达与工程实现上，借鉴了以下语言与系统的关键设计：

- **[CUE](https://github.com/cue-lang/cue)**：**Schema 与数据同构**。类型、默认值、范围约束（如 `#[Range{ min = 1, max = 64 }, Default]`）与具体实例共用同一套声明语法，不需要维护两套 DSL。
- **[Nickel](https://github.com/tweag/nickel)**：**声明式记录与类型覆写分离**。第一次声明写 `Port : Int = 8080`，继承/覆盖层直接写 `Port = 9090`，把“类型契约”和“实例取值”自然分开。
- **[HOCON](https://github.com/lightbend/config)**：**极简声明与路径引用**。弱化冗余引号与样板符号，支持在块内以清晰路径（如 `FirstSize = ApiService.Queues.#0.Size`）直接建立引用关系。
- **[OpenUSD](https://github.com/PixarAnimationStudios/OpenUSD)**：**弱到强的分层覆盖与稀疏组合**。`compose` 多层合成与 `sparse-over` 稀疏覆盖提取，让基础层、平台层、环境层和临时覆盖层可独立维护和回放。
- **[Rust](https://github.com/rust-lang/rust)**：**`#[...]` 前置属性语法与严格诊断码**。用 `#[...]` 作为统一的元信息挂载入口（如 `#[ReadOnly, Unique]`、`#[Align(16)]`），并配合明确错误码（如 `E0133`、`E0135`）避免挂载归属歧义。
- **[TypeScript](https://github.com/microsoft/TypeScript)**：**结构化类型约束与 LSP 体验**。围绕类型检查、精确错误路径与内置 LSP（补全、跳转、悬浮、诊断、增量重扫）构建一致的编辑反馈。
- **[LLVM](https://github.com/llvm/llvm-project)**：**分层 IR 降维与 Provenance 溯源**。**Loom（织机）**将高层抽象节点展开降维为底层节点图与 lowered IR，并在转换过程中保留回到源码的 **Thread（引线）**，供后端按需映射。
- **[Unreal Engine Iris / `FRepLayout`](https://dev.epicgames.com/documentation/en-us/unreal-engine/iris-replication-system-in-unreal-engine)**：**运行时增量差分与调度**（仅参考公开文档思路，不含 UE 源码）。`vsl_bind` 借鉴了位图 `ChangeMask`、密集槽位调度、子对象整块跳过（`SubObjectSpan`）、休眠退避、优先级累积与元素级增量列表（`KeyedListTracker`）。

## 目前的状态

项目还在持续开发。语法、Schema 规则和部分高级工具还会调整，长期兼容性也需要更多真实使用来验证。

如果你正在做配置系统、节点图、工作流、编辑器数据、资产分析或运行时同步，欢迎看看这个项目。也欢迎直接提问题，尤其是哪些地方太复杂、哪些接口不够顺手，或者你的场景里还缺什么。

- GitHub：<https://github.com/very-labs/verySL>
- License：MPL-2.0
