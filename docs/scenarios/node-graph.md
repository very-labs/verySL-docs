# 强类型节点图与顺序执行流

纯文本本身就是一个有序、强类型的数据流图。在顺序体 `=> [ ... ]` 中，每个节点按顺序编号为 `#0`、`#1`、`#2`，可直接被 `.#N` 精准引用，编译降维到 IR 时保留完整来源映射。

![强类型节点图与顺序执行体对照](/assets/scenario-node-graph.png)

## 逐步求值过程

当输入 `Agility = 15, Base = 25` 时，`#0 Add` 求得 `40`，`#1 Multiply(40, 2)` 求得 `80`，最终 `#2 <- #1` 返回 `80`。

![顺序体逐行求值与节点图数据流](/assets/anim-dataflow.webp)

对应仓库真实示例：[`examples/02-graph.vsl`](https://github.com/very-labs/verySL/blob/main/examples/02-graph.vsl)。
