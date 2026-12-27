# 为什么需要 verySL

**verySL**（*very Structured Language*）不是“再做一个配置文件格式”，而是一套用同一稳定底座表达**配置、节点图、资产关系与运行时状态**的通用结构描述语言及嵌入式 C11 / C++20 内核。

![用一套结构底座替代四套割裂格式](/assets/problem-overview.png)

## 与现有格式的关系

verySL 并不试图在所有场景替代 JSON 或 Protobuf，而是在系统内部统一结构、类型、关系、元信息与运行时交付，在边界处转换为已有交换格式。

![verySL 与现有格式的表达能力对比](/assets/scenario-compare.png)

## 三个核心扩展点

核心层 `L0–L5` 不含任何领域关键字。新增一个领域只需提供新的 **Profile + Schema + Rules**，无需修改核心解析器。

![零领域关键字与扩展管线](/assets/extension-points.png)

## 5 分钟跑起纯内存示例

仓库内置三个零外部依赖示例（CMake 3.21+、C11、C++20）：

```sh
cmake -S . -B build/start -DCMAKE_BUILD_TYPE=Release -DVSL_BUILD_TESTS=ON -DVSL_BUILD_EXTENSIONS=OFF
cmake --build build/start --config Release --target sdk_deliver sdk_validate sdk_reload
ctest --test-dir build/start -C Release -R "^sdk_(deliver|validate|reload)$" -V
```

- `sdk_deliver`（C11）：`documents=2 RefreshMs=250`
- `sdk_validate`（C++）：`rejected: /Queues/1/Size`
- `sdk_reload`（C++）：`generation 2: 16 -> 32`
