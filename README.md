# verySL Docs

[verySL](https://github.com/very-labs/verySL) 的独立文档与图解站点仓库（基于 [VitePress](https://vitepress.dev/) 构建）。

- **规范与 API 单一真相源**仍保留在代码仓库 `very-labs/verySL`（`grammar/verysl.ebnf`、`docs/reference-spec.md`、`docs/wire-format.md`、`docs/c-abi.md`、`docs/api-guide.md`）。
- 本仓库集中维护入门指南、场景图解、UE 实战专题、运行时同步说明、演示稿与长文归档。

## 本地预览

```sh
npm install
npm run docs:dev
```

## 构建静态站点

```sh
npm run docs:build
npm run docs:preview
```

## 部署到 GitHub Pages

推送到 `main` 分支后，`.github/workflows/deploy.yml` 会自动构建并发布到 GitHub Pages。首次使用请在仓库 **Settings → Pages → Build and deployment** 中将 Source 设为 **GitHub Actions**。

## 许可

[MPL-2.0](https://github.com/very-labs/verySL/blob/main/LICENSE)。
