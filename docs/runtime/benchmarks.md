# 性能基准与测试覆盖

`vsl_bind` 借鉴了位图 `ChangeMask`、密集槽位调度、子对象整块跳过（`SubObjectSpan`）、休眠退避与元素级增量列表（`KeyedListTracker`）。

![vsl_bind 性能基准与验证覆盖](/assets/benchmarks.png)

## 回归覆盖范围

- **CTest**：129 / 129 通过（包含核心模型、语义检查、`RelationIndex`、不变量、JSON Schema 导出、CLI 集成、C ABI、窗口与 Blob 边界）
- **Python 原型测试**：71 / 71 通过（含 `grammar/verysl.ebnf` 跨实现文法一致性回归）
