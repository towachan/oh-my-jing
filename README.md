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
- 过程组折叠与摘要：运行中的过程组保持展开，结束的收起（该轮尚未出现回答时最后一组保持展开）；读者在当前阶段手动切换过的组不被自动改动；组头文字替换为计数摘要（执行 N 次思考，输出 N 段文字，调用 N 次工具，记录 N 条；放不下时用「思考×N」紧凑式）。
- 长消息折叠：读者消息（user/steering/echo）气泡超过 320px 时折叠并加底部渐隐，下面出现「展开全文 / 收起」按钮，选择按气泡记住。
- 过程组展开/收起也走折叠高度动画（180ms）。
- `reasoningDisplay` 三档已实现：`stepped`（默认，两行步进窗口）、`continuous`（逐字跟随，全展开无窗口）、`collapsed`（保持折叠不自动展开）；目前从 `localStorage` 的 `dsh-cetacean-ui:prefs` 读取（刷新生效），设置界面留到 M2。
- 被限高过程组内部追赶：正文超出且读者未在其上滚动时，平滑滚到底（读者滚轮/触摸/按键即停，回到末端 4px 内解除）。
- 「回到底部」按钮重定位：按宿主 `.root` 的下一个兄弟节点里的 button 定位（不依赖 aria-label），用 `[data-composer-card]` 最低可见卡片顶部 +12px、对话列水平中心固定定位。
- 与 `dsh-chat-ux` 同场时让位：页面已存在 `#dsh-chat-ux-style` 或 boot 列表里有该插件时，不安装 chat-fold/chat-follow 全部功能。
- 尚未实现：设置开关（等 M2）；同场让位只在装载时判断一次（运行中热启用 dsh-chat-ux 需刷新）。
- `locale/zh.json`、`locale/en.json` 提供插件标题与描述；`icon.svg` 为原创鲸豚图标。

## 本地安装与重载

本地目录安装须用绝对路径，经插件管理的「添加插件」或 `plugin_manager` 的 `install_bundle` 完成；不要手改 profile 的 `package.json` 或 `cordis.patch.yml`。

改盘后重复 `install_bundle` 返回 `already-installed` 不重载；用 `set_plugin` 对已安装行重新启用（重组）或等 Client HMR 推送。

同一时刻只启用一个主题：启用本插件前先禁用其他主题插件（如 `dsh-claude-style`），避免两套主题样式互相覆盖。

## 许可边界

本插件代码原创，采用 MIT。参考仓库中不属于 MIT 的部分（Sodium 渲染引擎、Anthropic 字体、Clawd/Deepy/鲸娘素材、Gemini 预览与索引、品牌/厂商图形等）不得搬入；聊天区滚动动画若移植自 `dsh-chat-ux`（MIT）须保留其版权与许可声明。
