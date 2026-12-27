import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'verySL',
  base: '/verySL-docs/',
  lastUpdated: true,
  cleanUrls: true,
  themeConfig: {
    search: {
      provider: 'local'
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/very-labs/verySL' }
    ]
  },
  locales: {
    root: {
      label: 'English',
      lang: 'en-US',
      description: 'A minimalist, self-describing, strongly typed structural description language and embedded C11 / C++20 kernel',
      themeConfig: {
        nav: [
          { text: 'Guide', link: '/guide/getting-started' },
          { text: 'Scenarios', link: '/scenarios/config-overlay' },
          { text: 'UE Integration', link: '/ue/integration' },
          { text: 'Runtime', link: '/runtime/sync' },
          { text: 'Resources', link: '/resources/spec-index' }
        ],
        sidebar: [
          {
            text: 'Getting Started',
            items: [
              { text: 'Why verySL', link: '/guide/getting-started' },
              { text: 'Language Tour', link: '/guide/language-tour' },
              { text: 'Metadata & Constraints', link: '/guide/metadata-and-schema' },
              { text: 'DataRef & CLI', link: '/guide/dataref-and-cli' },
              { text: 'Extensions (UE Example)', link: '/guide/extensions' }
            ]
          },
          {
            text: 'Scenarios',
            items: [
              { text: 'Sparse Config & Overlays', link: '/scenarios/config-overlay' },
              { text: 'UI Layout Tree & Events', link: '/scenarios/ui-tree' },
              { text: 'Typed Node Graph & Flow', link: '/scenarios/node-graph' },
              { text: 'Addressing & RelationIndex', link: '/scenarios/addressing-graph' },
              { text: 'Single Source, Multi-Target', link: '/scenarios/multi-target' }
            ]
          },
          {
            text: 'UE Offline Assets',
            items: [
              { text: 'UE Integration Guide', link: '/ue/integration' },
              { text: '6 Canonical Asset Forms', link: '/ue/overview' },
              { text: 'Offline Analysis (vsl-ue)', link: '/ue/offline-analysis' },
              { text: '3-Level Delta Writeback', link: '/ue/delta-writeback' }
            ]
          },
          {
            text: 'Runtime & Benchmarks',
            items: [
              { text: 'Live State vs Windowed Sync', link: '/runtime/sync' },
              { text: 'Benchmarks & Verification', link: '/runtime/benchmarks' }
            ]
          },
          {
            text: 'Reference & Decks',
            items: [
              { text: 'Spec & API Index', link: '/resources/spec-index' },
              { text: 'Overview Slides (Marp)', link: '/resources/slides' },
              { text: 'UE & Extensions Deck (Marp)', link: '/resources/ue-extensions-slides' }
            ]
          }
        ],
        footer: {
          message: 'Open source under MPL-2.0 · UE notes reflect public documentation ideas only (no UE source)',
          copyright: 'very-labs / verySL'
        }
      }
    },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/zh/',
      description: '极简、自描述、强类型的通用结构描述语言与 C11 / C++20 嵌入式内核',
      themeConfig: {
        nav: [
          { text: '入门', link: '/zh/guide/getting-started' },
          { text: '场景', link: '/zh/scenarios/config-overlay' },
          { text: 'UE 实战', link: '/zh/ue/integration' },
          { text: '运行时', link: '/zh/runtime/sync' },
          { text: '资源', link: '/zh/resources/spec-index' }
        ],
        sidebar: [
          {
            text: '快速入门',
            items: [
              { text: '为什么需要 verySL', link: '/zh/guide/getting-started' },
              { text: '语言导览', link: '/zh/guide/language-tour' },
              { text: '元信息与约束', link: '/zh/guide/metadata-and-schema' },
              { text: '外部数据引用与 CLI', link: '/zh/guide/dataref-and-cli' },
              { text: '扩展机制详解（以 UE 为例）', link: '/zh/guide/extensions' }
            ]
          },
          {
            text: '典型场景',
            items: [
              { text: '分层配置与稀疏覆盖', link: '/zh/scenarios/config-overlay' },
              { text: 'UI 布局树与事件绑定', link: '/zh/scenarios/ui-tree' },
              { text: '强类型节点图与执行流', link: '/zh/scenarios/node-graph' },
              { text: '统一寻址与反向图查询', link: '/zh/scenarios/addressing-graph' },
              { text: '一源多端交付', link: '/zh/scenarios/multi-target' }
            ]
          },
          {
            text: 'UE 离线资产专题',
            items: [
              { text: 'UE 接入完整指南', link: '/zh/ue/integration' },
              { text: '6 大资产形态统一表达', link: '/zh/ue/overview' },
              { text: '离线依赖与蓝图分析', link: '/zh/ue/offline-analysis' },
              { text: '3 级基线差量回写', link: '/zh/ue/delta-writeback' }
            ]
          },
          {
            text: '运行时与基准',
            items: [
              { text: '双同步模型', link: '/zh/runtime/sync' },
              { text: '性能基准与测试覆盖', link: '/zh/runtime/benchmarks' }
            ]
          },
          {
            text: '延伸阅读与索引',
            items: [
              { text: '规范与 API 索引', link: '/zh/resources/spec-index' },
              { text: '知乎长文归档', link: '/zh/resources/zhihu-intro' },
              { text: '总览演示稿（Marp）', link: '/zh/resources/slides' },
              { text: 'UE 与扩展机制演示稿（Marp）', link: '/zh/resources/ue-extensions-slides' }
            ]
          }
        ],
        footer: {
          message: '基于 MPL-2.0 协议开源 · UE 章节仅反映公开文档思路，不含 UE 源码',
          copyright: 'very-labs / verySL'
        },
        outline: { label: '本页目录' },
        lastUpdated: { text: '最后更新' },
        docFooter: { prev: '上一页', next: '下一页' }
      }
    }
  }
})
