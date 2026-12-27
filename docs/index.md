---
layout: home

hero:
  name: verySL
  text: very Structured Language
  tagline: 极简、自描述、强类型的通用结构描述语言与 C11 / C++20 嵌入式内核
  actions:
    - theme: brand
      text: 快速入门
      link: /guide/getting-started
    - theme: alt
      text: 六大场景图解
      link: /scenarios/config-overlay
    - theme: alt
      text: GitHub 仓库
      link: https://github.com/very-labs/verySL

features:
  - title: 零领域关键字
    details: 核心层 L0–L5 不耦合任何引擎或行业概念，通过 Schema、Profile 和 Rules 扩展任意领域。
  - title: 一等关系与两种执行体
    details: 内置 <-、->、<-> 关系符号，以及 => { ... } 命名图与 => [ ... ] 顺序流两种执行体。
  - title: 分组元信息严格分层
    details: "#[...] 唯一入口，独立声明 !Name / !0 不进入数据树、不占 #N 索引，禁止嵌套。"
  - title: 一源多端交付
    details: 同一份 .vsl 源码同步产出 .vslb 二进制包、JSON Schema 2020-12、vsl_bind 内存布局、LSP 与增量同步。
  - title: UE 离线分析与安全改写
    details: 6 大资产形态统一表达、vsl-ue 跨包蓝图静态分析与 3 级基线差量回写（仅反映公开文档思路）。
  - title: 双同步模型
    details: 全量/增量状态同步用 vsl::live，对话流/大列表等部分驻留用 vsl::window，通过 StateWatermark 对齐。
---

## 分层架构总览

![verySL 分层架构总览](/assets/architecture.png)
