# dsh-go-plugin-alias

简体中文 | **[English](README.md)**

一个 **DSH Go** 安卓 App 的原生面板：集中查看已装插件、一键开关、给插件起中文别名，并保护不能随便关的插件。

> **只适用于 DSH Go 手机 App。** 这是 dsh-go 原生插件（原生面板），不是 Harness Web UI / Cordis 插件。

> **⚠️ AI 生成。** 本插件由 AI 智能体（运行在安卓 DSH Go 内的 DeepSeek Harness）与用户协作设计、编写并测试完成，未经独立安全审计。安装前请先读源码——全部逻辑都在一个约 660 行的文件里。

---

## 安装

**从 npm 安装（推荐，一行搞定）：**

```sh
dsh plugin --profile web add dsh-go-plugin-alias
```

**从源码安装：**

```sh
git clone https://github.com/NIKHELLTNT/dsh-go-plugin-alias.git \
  ~/.dsh/dsh-go/plugins/dsh-go-plugin-alias

dsh plugin --profile web add ~/.dsh/dsh-go/plugins/dsh-go-plugin-alias
```

装好后重启一次引擎（**设置 → 引擎 → 重启引擎**）让新代码生效。

入口：**对话详情 →「插件」页签**，或「全部功能」里搜「简单插件管理」。

---

## ⚠️ 先说明它**不会**做什么

这是最容易被误解的地方，请先看清楚：

| 常见误解 | 实际情况 |
|---|---|
| ❌ 会把插件包改名 | **不会。** 不碰任何插件的 `package.json`，不改包名 |
| ❌ 会改「设置 → 插件」里显示的名字 | **不会。** 那一行名字由插件包自己的 `dshGo.title` 决定，外部插件改不了 |
| ❌ 会卸载插件 | **不会。** 只切启用/停用，不删文件 |

**它实际会改的只有一处**：本机的一个别名表文件

```
$DSH_HOME/cache/local-alias/aliases.json
```

里面长这样，纯粹是「包名 → 你想叫的名字」的对照：

```json
{
  "dsh-go-api-balance": "我的余额",
  "dsh-context": "上下文洞察"
}
```

所以你在**这个面板里**看到的是中文名，在 **App 的插件页**看到的仍然是原来的名字。两边各自独立，互不影响。

---

## 功能

### 1. 集中查看

13 个左右的插件一行一个，直接可见。状态分三种：

- `● 已启用` — 插件正在运行（绿底）
- `○ 已停用` — 插件已关闭（红底），可以再点「启用」拉起来
- `⚠ 受保护` — 危险插件，不给停用按钮

展开任意一项可以看到包名、名字输入框和操作按钮。

### 2. 改中文别名

- 每张卡片展开后有「新名字」输入框，填好点「保存名字」
- **留空保存 = 恢复默认名**
- 也可以在聊天框直接写命令：

```
/alias dsh-go-api-balance 我的余额     改名
/alias dsh-go-api-balance              恢复默认
/alias list                            看全部
```

改过的名字会在卡片标题里显示成 `你的名字（原名）`。

### 3. 开关插件

- 点「停用」/「启用」**立刻生效**，界面马上刷新
- 关掉的插件**不会消失**，会留在原位置显示成「已停用」，随时可以再开
- 插件**卸载**后会从列表里自动移除

### 4. 危险插件保护

有些插件关掉会让引擎出问题，面板会拦住：

| 插件 | 关掉的后果 |
|---|---|
| `billion-context` | 压缩闸门被移除，对话发不出去，必须重启引擎 |
| `dsh-llm-deepseek` | 模型不可用 |
| `dsh-agent` | 智能体无法工作 |

官方 `@deepseek-ai/*` 核心包不在列表里——关掉它们 App 可能起不来。

---

## 状态可能不「实时」的时候

- 在**这个面板里**操作：立刻刷新
- 在**别处**（App 插件页、命令行）改的：最多 10 秒后同步
- 顶部有「刷新」按钮，点了立即重读

---

## 数据与隐私

只读写本机两个文件，**不联网**：

| 文件 | 内容 |
|---|---|
| `~/.dsh/cache/local-alias/aliases.json` | 你起的别名 |
| `~/.dsh/cache/local-alias/known.json` | 插件列表顺序（保证开关后位置不乱） |

卸载插件会自动清理它的别名，不会留下垃圾记录。

---

## 卸载

```
dsh plugin --profile web remove local-alias
rm -rf ~/.dsh/dsh-go/plugins/local-alias
rm -rf ~/.dsh/cache/local-alias
```

只卸载插件、想保留别名的话，第二条和第三条别执行。

---

## 维护说明

这是一次性个人工具，**按现状分享，不打算维护**。

想改、想修、想加功能，fork 走自己搞 —— MIT 许可证允许你这么做。仓库的 issue 是**故意关掉的**：没人会处理，所以别提了等修。遇到问题就在自己的 fork 里改。

## License

MIT — 见 [LICENSE](LICENSE)。
