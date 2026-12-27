# 一源多端交付

只维护一份 `.vsl` 源模型，即可同步产出：

- **`.vslb` 二进制线格式**：紧凑、确定性、只读包零解析直读
- **JSON Schema 2020-12**：供 TypeScript / Python / Go / Rust / C# 代码生成
- **`vsl_bind` 内存同步**：C11 / C++20 直接 AoS / SoA 绑定与热更新
- **LSP 语言服务**：补全、跳转、悬浮与精确诊断路径
- **`vsl::live` / `vsl::window`**：位图增量同步与窗口化部分驻留

![一源多端交付](/assets/scenario-multi-target.png)
