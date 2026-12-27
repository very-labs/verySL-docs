import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'verySL',
  description: '极简、自描述、强类型的通用结构描述语言与 C11 / C++20 嵌入式内核',
  base: '/verySL-docs/',
  lastUpdated: true,
  cleanUrls: true,
  themeConfig: {
    search: {
      provider: 'local'
    },
    nav: [
      { text: '入门', link: '/guide/getting-started' },
      { text: '场景', link: '/scenarios/config-overlay' },
      { text: 'UE 实战', link: '/ue/integration' },
      { text: '运行时', link: '/runtime/sync' },
      { text: '资源', link: '/resources/spec-index' }
    ],
    sidebar: [
      {
        text: '快速入门',
        items: [
          { text: '为什么需要 verySL', link: '/guide/getting-started' },
          { text: '语言导览', link: '/guide/language-tour' },
          { text: '元信息与约束', link: '/guide/metadata-and-schema' },
          { text: '外部数据引用与 CLI', link: '/guide/dataref-and-cli' },
          { text: '扩展机制详解（以 UE 为例）', link: '/guide/extensions' }
        ]
      },
      {
        text: '典型场景',
        items: [
          { text: '分层配置与稀疏覆盖', link: '/scenarios/config-overlay' },
          { text: 'UI 布局树与事件绑定', link: '/scenarios/ui-tree' },
          { text: '强类型节点图与执行流', link: '/scenarios/node-graph' },
          { text: '统一寻址与反向图查询', link: '/scenarios/addressing-graph' },
          { text: '一源多端交付', link: '/scenarios/multi-target' }
        ]
      },
      {
        text: 'UE 离线资产专题',
        items: [
          { text: 'UE 接入完整指南', link: '/ue/integration' },
          { text: '6 大资产形态统一表达', link: '/ue/overview' },
          { text: '离线依赖与蓝图分析', link: '/ue/offline-analysis' },
          { text: '3 级基线差量回写', link: '/ue/delta-writeback' }
        ]
      },
      {
        text: '运行时与基准',
        items: [
          { text: '双同步模型', link: '/runtime/sync' },
          { text: '性能基准与测试覆盖', link: '/runtime/benchmarks' }
        ]
      },
      {
        text: '延伸阅读与索引',
        items: [
          { text: '规范与 API 索引', link: '/resources/spec-index' },
          { text: '知乎长文归档', link: '/resources/zhihu-intro' },
          { text: '总览演示稿（Marp）', link: '/resources/slides' },
          { text: 'UE 与扩展机制演示稿（Marp）', link: '/resources/ue-extensions-slides' }
        ]
      }
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/very-labs/verySL' }
    ],
    footer: {
      message: '基于 MPL-2.0 协议开源 · UE 章节仅反映公开文档思路，不含 UE 源码',
      copyright: 'very-labs / verySL'
    }
  }
})
