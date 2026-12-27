# 外部数据引用与 CLI

## `@` 结构化外部数据引用

大字节载荷不写进文本、物理偏移不硬编码。底层模型将 `@locator(params)#algo:hex` 存为独立的 `DataRefRec`，校验与解压逻辑通过 `DataRefExtensionRegistry` 按需挂载。

![结构化外部数据引用 @ 流程](/assets/dataref-flow.png)

## v0.9.0 内核能力与 CLI

v0.9.0 将图查询（`RelationIndex`）、跨字段/跨对象不变量（`check_invariants`）、JSON Schema 2020-12 导出器（`export_json_schema`）和双实现文法一致性回归全部接入了标准构建与 CLI。

![v0.9.0 内核能力与 CLI](/assets/kernel-v090.png)

## 常用命令速览

```sh
# 反向引用、传递闭包与环检测
vsl refs --reverse --closure --cycles scene.vsl

# 严格校验（含悬空引用与跨字段/跨对象不变量）
vsl check --no-dangling-refs model.vsl

# 导出 JSON Schema 2020-12（供 TS / Python / Go / Rust / C# 代码生成）
vsl schema --title Service --out service.schema.json service.vsl

# 分层组合与规范格式化
vsl compose base.vsl prod.vsl canary.vsl
vsl fmt --write model.vsl
```
