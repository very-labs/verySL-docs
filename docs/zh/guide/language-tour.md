# 语言导览

## 最小语法：三种括号，一条规则

```vsl
package /project/config

Queue { Size : Int }
BaseService { RetryCount : Int = 3 }

HttpService : BaseService {
    Port : Int = 8080
    Queues : [Queue] = [{ Size = 4 }, { Size = 8 }]
}

ApiService : HttpService { Port = 9090 }
FirstSize = ApiService.Queues.#0.Size
```

- `{}` 命名容器（键唯一、保留声明顺序）
- `[]` 列表容器（允许匿名与重复项、保留顺序）
- `()` 参数容器

## 统一寻址

- `/` 命名空间或绝对路径：`/demo/scene/Scene/Items/#2/Name`
- `.` 成员访问：`Scene.Items.#2.Name`
- `..` 智能向上作用域查找、`../../` 精确向上退层
- `.#N` 列表位置下标
- `` `...` `` 反引号转义字面量键（避免被解析为 `#N`）

## 关系符号与两种执行体

- `=` 值绑定
- `<-` 输入关系 / 数据引用
- `->` 前向关系 / 回调块
- `<->` 双向关系

`=>` 将头部/参数与其执行体绑定：

- `=> { ... }`：**命名体**，键唯一，适合多入口事件图（如 `EventGraph` / Ubergraph）。
- `=> [ ... ]`：**顺序体**，遵循列表规则，允许重复或匿名调用及裸返回，支持 `#N` 位置寻址。

![关系符号与命名体、顺序体对比](/assets/relations-bodies.png)
