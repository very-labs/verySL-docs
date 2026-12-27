# UI 布局树与事件绑定

同一份 `.vsl` 对象树可以直接表达界面层级、布局装饰器（`#[Layout{...}]`）、锚点关系（`anchor <- center`）和交互回调（`on_click -> RetryClicked`）。

![UI 布局树源码与对话框预览对照](/assets/scenario-ui-tree.png)

对应仓库真实示例：[`examples/03-tree.vsl`](https://github.com/very-labs/verySL/blob/main/examples/03-tree.vsl)。
