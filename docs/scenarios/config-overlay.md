# 分层配置与稀疏覆盖

传统配置靠复制粘贴维护多环境，改一处漏五处。verySL 借鉴 OpenUSD 的从弱到强组合思路：`Base → Prod → Canary` 每层只写差异字段，并完整保留**字段级来源（Provenance）**。

![分层配置与稀疏覆盖](/assets/scenario-config-overlay.png)

## 逐层叠加与增量热更新

组合结果记录每个字段来自哪一层；运行时热更新（如 `Port: 443 -> 8443`）只需下发变更字段的增量补丁，无需整文件重载。

![逐层叠加与热更新增量补丁](/assets/anim-overlay-compose.webp)
