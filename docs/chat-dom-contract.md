# 聊天区 DOM 契约表（层 2）

> 用途：层 2 的 CSS/DOM 功能所依赖的宿主标记。每项在 DSH 0.3.0-rc.4（本机运行）与 0.4.0-alpha.1（源码对比）中都核过；升级 DSH 后按此表复核。
> 核对日期：2026-12-24。来源：`dsh-client-ui-chat`、`dsh-client-ui-conversation`、`dsh-client-ui-primitives`、`dsh-client-ui-tool` 的源码（0.3 与 0.4 源码一致）。

## 已用（chat-follow 第一版）

| 标记 | 含义 | 0.3.0-rc.4 位置 | 0.4.0-alpha.1 |
| --- | --- | --- | --- |
| `[data-conversation-scroll]` | 对话滚动容器（真正 owner） | `ui-conversation/.../ConversationContent.tsx` | 一致 |
| `[data-chat-flow]` | 对话列（同时命中过程组内容层 `[data-step-process-content]`，取嵌套前者） | `ui-chat/.../ChatView.tsx`、`ChatGroupSeat.tsx` | 一致 |
| `[data-chat-following-tail]` | 宿主跟随尾部状态标记（仅 follow 时存在，写在 ChatView 根） | `ChatView.tsx` | 一致 |
| `[data-streaming]` | 流式回答根（`AssistantMarkdown`）与思考折叠摘要 | `AssistantMarkdown.tsx`、`ReasoningRow.tsx` | 一致 |
| `[data-shimmer]` | 运行中 shimmer（仅 active 时） | `primitives/TextShimmer.tsx` | 一致 |
| `[data-chat-running]` | 运行状态行 | `ui-chat/.../RunningStatus.tsx` | 一致 |

## 参考 chat-follow 其它部分所需（尚未实现）

| 标记 | 用途 | 备注 |
| --- | --- | --- |
| `[data-step-process-body]`、`[data-step-process-content]`、`[data-step-process]`、`[data-group-expanded-mode]` | 被限高过程组内部追赶 | 0.3/0.4 一致；`data-group-expanded-mode` 仅不封顶（`!grouped`）时写 |
| `[data-variant="think"]`、`[data-expanded]`、`[data-state="running"]` | 思考行状态与吸顶标题抵消；chat-fold 自动展开/收起 | `data-expanded` 只在 `ReasoningRow` 根；`DisclosureRow` 用 `data-open` |
| `[data-disclosure-row][role="button"]`、`aria-expanded`、`[data-open]` | chat-fold 点击的宿主折叠控件 | `ReasoningRow` 传 `expandOnRowClick`，所以 `data-disclosure-row` 自身是 `role="button"`；无单独 button |
| `[data-disclosure-header]` 的 `nextElementSibling` | 思考展开后的正文容器（高度动画的对象） | 展开时 `DisclosureRow` 直接渲染 ReasoningRow 的 `thinkBody` 子树 |
| `[data-markdown-variant]` | 思考正文的文本元素（流窗口测量与平移的对象） | 参考 `REASONING_TEXT_SELECTOR`；DSH 中展开体为 `MarkdownText variant="compact"` |
| `[data-disclosure-header]`、`[data-disclosure-row]` | 吸顶思考标题 | 0.3/0.4 一致 |
| 回到底部按钮 | 重新定位到输入框上方 | **无 data 属性与稳定类名**，唯一稳定定位是 `aria-label`（「回到底部」/`Back to bottom`）；多语言下不稳，做之前需再评估 |

## 注意（0.3.0-rc.4 事实）

- 宿主有自己的跟随逻辑（阈值 25px，`wheel/touchstart/pointerdown/keydown/beforematch` 打断，`scrollTo` 平滑/即时）；未导出 service/事件。插件不写 `scrollTop`，只做 `transform` 动画，避免被宿主当成读者移动。
- 类名全部是 CSS Modules 本地名，不可作选择器；用 `data-*`。
- 参考契约里 `[data-current-subcall]`、`[data-turn-trigger]` 在当前源码不存在（后者只有 `data-chat-flow-kind="turn-trigger"` 值），不要用。
- 其它未用但存在的标记（按需查源码）：`data-chat-motion`、`data-chat-running` 的 `data-holding`、`data-conversation-overscroll`、`data-conversation-scroll-anchor`、`data-chat-flow-kind`、`data-chat-group-part`（`reasoning|response`）、`data-chat-call-id`、`data-tool`、`data-program-call`、`data-message-bubble`、`data-composer-seat`。

## 主题贴皮新增依赖（2026-12-25，0.3.0-rc.4 源码核对；0.4 待升级时复核）

| 标记 | 用途 |
| --- | --- |
| `[data-step-process-content]` | 过程组内容行也带 `data-chat-flow`；面板/边框选择器必须排除 |
| `[data-disclosure-row]`、`[data-disclosure-header]`、`[data-variant="think"]`、`[data-expanded]`、`[data-open]` | 思考/命令/工具等 DisclosureRow 折叠与前景色作用域 |
| `[data-turn-process]`、`[data-process-activity]` | 过程分组标题/活动行（文字颜色覆盖） |
| `[data-variant="others"] pre`、`[data-variant="bash"] pre`、`[data-code-wrap]` | 命令体与 Markdown 代码块（背景/描边） |
| `[data-document-preview]`、`[data-sidebar-right-panel]` | 文件预览根与右侧栏根（预览底色同 flow） |
| `[data-chat-running] [class*="_runningIcon"]` / `[class*="_runningText"]` | 运行行图标/文字（24px 图标、按主题替换图标用 `::before` SVG mask）；类名是 CSS Modules 片段，需保留 `[class*="…"]` 写法 |
| `[data-pending-steering]`、`[data-message-bubble]`、`[data-chat-flow-key]`、`[data-submission-echo]` | 运行行缝隙遮罩 `data-dsh-jing-tail` 的“下方是否还有内容”判断 |
| `body[data-ds-dark-theme]` | 宿主暗色主题标记（浅色专属覆盖用 `:not([data-ds-dark-theme])`） |
| `[data-sidebar-right-panel]` / `[data-document-preview]` 上的 CSS 变量重绑 | 右侧预览背景：`--dsw-alias-bg-base`/`--dsw-alias-bg-layer-1` 指向 `--dsh-jing-flow-bg` |
