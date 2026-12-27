# 统一寻址与反向图查询

列表元素（`.#2`）、二维矩阵（`.#1.#0`）、绝对路径（`/demo/...`）和反引号转义键（`` `A#2` ``）共用一套文法，并可直接交给 `RelationIndex` 做正向依赖、反向引用、传递闭包与环检测。

![统一寻址树与 RelationIndex 查询](/assets/scenario-addressing-graph.png)

## CLI 调用示例

```sh
vsl refs --reverse --closure --cycles scene.vsl
```

对应仓库真实示例：[`examples/10-addressing.vsl`](https://github.com/very-labs/verySL/blob/main/examples/10-addressing.vsl)。
