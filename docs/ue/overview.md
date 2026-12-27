# 6 大资产形态统一表达

> **说明**：UE 相关扩展位于代码仓库 `ue/VerySL/ue_asset`，仅反映公开文档思路，不包含 UE 源码；通用内核 `L0–L5` 零领域关键字。

UE 有上百个 `UObject` 子类，但数据结构可收敛为 **6 大规范形态**，并通过 `ClassOracle` 沿真实继承链路由到对应投影器（未知子类安全降级到第 6 类）。全部投影统一复用 `MountRec` 的三个标准装饰器：

- `#[UeMeta{ guid = "...", pos = [x, y], class = "/Script/..." }]` — 身份、布局与类路径
- `#[UeSlot{ ... }]` — UMG Slot、BT Decorator/Service、Actor Attach 等槽位属性
- `#[UeResidual{ tail_hex = "...", raw_props = [...] }]` — 不可建模或未知版本的无损二进制残差

![UE 6 大资产形态统一表达](/assets/ue-6-asset-forms.png)

更细的字段与投影器设计见代码仓库 [`ue-asset-representation-architecture.md`](https://github.com/very-labs/verySL/blob/main/ue/VerySL/ue_asset/docs/ue-asset-representation-architecture.md)。
