# 双同步模型：`vsl::live` 与 `vsl::window`

verySL 将两类同步语义刻意分开，避免揉成一套含糊的协议：

- **状态同步（`vsl::live`）**：面向配置、场景对象、快照等“关心当前最新状态”的场景。共享 Schema 后仅传变化字段（`ChangeMask` / 自适应精简帧），并通过纯策略层 `SyncPolicy`（`CoalesceMode` / `CommitMode` / `FallbackMode` / `OrderMode` / `PrefetchMode` / `VerifyMode`）与 `StateWatermark { epoch, revision }` 管理因果一致性。
- **窗口化部分同步（`vsl::window`）**：面向对话流、消息列表等“按游标分页、不要求全量历史”的场景。支持 `latest` / `before` / `after` / `around` / `seek`、`append_text`、`TextReference` 分块流式拉取与客户端预算上限（`Timeline::erase` 刻意保留已删除 ID 索引以防旧 ID 复用）。
- **零依赖桥接**：[`policy_bridge.hpp`](https://github.com/very-labs/verySL/blob/main/src/window/include/vsl/window/policy_bridge.hpp) 把 `Subscription`、`Page`、`Cursor` 映射到 `vsl::live::StateWatermark`。

![vsl::live 状态同步与 vsl::window 窗口化部分同步](/assets/sync-modes.png)
