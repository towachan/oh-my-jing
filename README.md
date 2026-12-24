# dsh-cetacean-ui

DeepSeek Harness（dsh）Web GUI 的鲸豚主题插件：**层 1 原生主题（`ctx.theme.overrideTokens`）起步，按需叠加层 2 的 CSS/DOM 外观覆盖**。

- 参照 `dsh-claude-style` 的架构与功能清单自建；不搬用其非 MIT 代码与素材。
- 调研与规划：[docs/dsh-claude-style-reference.md](docs/dsh-claude-style-reference.md)、[docs/plan.md](docs/plan.md)、[docs/chat-dom-contract.md](docs/chat-dom-contract.md)
- 测试设施：[docs/testing.md](docs/testing.md)（隔离真实 DSH + 本地 mock LLM + Playwright e2e，支持用 dsh-claude-style 对照）
- 决策记录：[.dsh/DECISIONS.md](.dsh/DECISIONS.md)

## 当前状态

M1 最小可装载骨架 + M3 第一版聊天区滚动动画：

- `package.json` 声明 `dsh.bundle.patch` 与 `dsh.client`（`platform: "web"`）；版本约束写在顶层 `engines.dsh`（`^0.3.0-rc.4 || ^0.4.0-alpha.1`，兼容 0.3.x 与 0.4.x）。
- `cordis.patch.yml` 插入 `ui-skin-cetacean` 一行；`index.js` 是空 host 入口壳。
- `client.js` 使用 `window.__ModuleLoader__.load` 注册客户端模块，经 `ctx.theme.overrideTokens` 覆写一组主题令牌（占位配色，待配色方案确定后替换）。
- `client.js` 内实现聊天区流式滑入动画（chat-follow 第一版）：流式输出且跟随尾部时，对话列自下向上滑回（`translateY` WAAPI 替换动画），含到达间隔自适应时长、密集到达退让、读者接管/减弱动效时停滑；不写滚动位置。行为参考 `dsh-chat-ux` / `dsh-claude-style` 的 `chat-follow`（MIT，© 2026 Alm），为独立改写。
- `client.js` 内实现思考行自动展开/收起（chat-fold）：`[data-variant="think"]` 行在 `data-state="running"` 时自动点开宿主折叠控件，`data-state` 变为 `ok` 后自动收起；只自动收起自己展开的行，读者在结束后手动展开的行不动。
- 思考流窗口（两行步进）：运行中展开的思考正文外套高度上限 280px 的裁切窗口（步长 2 行，每 840ms 向上推进到最新行，过渡 500ms），超限时上下渐隐；`prefers-reduced-motion` 下不启用。
- 折叠高度动画：展开时正文从 0 滚到实际高度（180ms）；收起时拦截宿主控件点击，先滚到 0 再重放点击让 React 真正卸载；仅覆盖思考行的鼠标点击（键盘触发不拦截）。
- 折叠与滚动的协调：折叠滚动期间（`foldBusy` 窗口）思考流窗口保持上限高度、聊天区滑入暂停，避免收起前正文突然铺开造成跳动。
- 尚未实现：过程组折叠与摘要、长消息折叠、`reasoningDisplay` 设置项（三种模式）。
- 尚未实现：被限高过程组内部追赶、回到底部按钮重定位、设置开关（等 M2 设置）。
- `locale/zh.json`、`locale/en.json` 提供插件标题与描述；`icon.svg` 为原创鲸豚图标。

## 本地安装与重载

本地目录安装须用绝对路径，经插件管理的「添加插件」或 `plugin_manager` 的 `install_bundle` 完成；不要手改 profile 的 `package.json` 或 `cordis.patch.yml`。

改盘后重复 `install_bundle` 返回 `already-installed` 不重载；用 `set_plugin` 对已安装行重新启用（重组）或等 Client HMR 推送。

同一时刻只启用一个主题：启用本插件前先禁用其他主题插件（如 `dsh-claude-style`），避免两套主题样式互相覆盖。

## 许可边界

本插件代码原创，采用 MIT。参考仓库中不属于 MIT 的部分（Sodium 渲染引擎、Anthropic 字体、Clawd/Deepy/鲸娘素材、Gemini 预览与索引、品牌/厂商图形等）不得搬入；聊天区滚动动画若移植自 `dsh-chat-ux`（MIT）须保留其版权与许可声明。
