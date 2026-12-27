# 3 级基线差量回写

verySL **绝不从 `.vsl` 文本从零拼装 `.uasset`**。始终以原始 `.uasset` 为基线，通过 Merkle Diff / `SparseOver` 锁定脏 Export，其余未改动 Export 逐字节原样保留。

![UE 3 级基线差量回写](/assets/ue-delta-writeback.png)

## 写回分级

| 级别 | 触发条件 | 机制 |
|---|---|---|
| **Level 1：原地 POD 补丁** | 仅修改固定宽度标量/Struct `TaggedProperty` | 按 `value_offset` 原地覆写，零结构变动 |
| **Level 2：`TaggedProperty` 段重编码** | 变长字符串/数组或增删属性 | 仅重编码脏属性段，原样拼接 `remaining_tail` |
| **Level 3：`CodecTail` 逆编码** | DataTable 行、Curve 关键帧、MI 参数、树/图编辑 | 走声明式 `CodecRegistry` 逆编码并重算 `ExportMap` 偏移表 |

## 原子落盘管线

落盘遵循 **sidecar 临时文件 → 备份原文件 → 原子替换**，并通过 `VerySLDirtySync` 无缝衔接编辑器增量刷新。

![UE 离线安全改写管线与目录分层](/assets/ue-atomic-pipeline.png)
