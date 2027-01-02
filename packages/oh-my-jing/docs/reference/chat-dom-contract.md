# 聊天区 DOM 契约表（层 2）

> 用途：层 2 的 CSS/DOM 功能所依赖的宿主标记。当前支持基线为 DSH 0.4（精确范围以 [package.json](../../package.json) 的 `engines.dsh` 为准；0.3 仅作历史对照、不在支持范围）；各项验证版本见节标题/备注（历史记录含 0.3.0-rc.4 与 0.4.0-alpha.1 源码对比、0.4.0-alpha.2 运行态；当前安装 0.4.1-alpha.1 尚未复核的项不标为已验证）；升级 DSH 后按此表复核。
> 来源：`dsh-client-ui-chat`、`dsh-client-ui-conversation`、`dsh-client-ui-primitives`、`dsh-client-ui-tool` 的源码。
> 登记约定：新增/修改宿主依赖时在同次改动里补一行（用途 + 验证版本 + 守卫测试）；关键结构门断言做一次临时变异确认会红，再还原（记录在 [docs/guides/testing.md](../guides/testing.md)）。

## 已用（chat-follow 第一版）

| 标记 | 含义 | 0.3.0-rc.4 位置 | 0.4.0-alpha.1 |
| --- | --- | --- | --- |
| `[data-conversation-scroll]` | 对话滚动容器（真正 owner） | `ui-conversation/.../ConversationContent.tsx` | 一致 |
| `[data-chat-flow]` | 对话列（同时命中过程组内容层 `[data-step-process-content]`，取嵌套前者） | `ui-chat/.../ChatView.tsx`、`ChatGroupSeat.tsx` | 一致 |
| `[data-chat-following-tail]` | 宿主跟随尾部状态标记（仅 follow 时存在，写在 ChatView 根） | `ChatView.tsx` | 一致 |
| `[data-streaming]` | 流式回答根（`AssistantMarkdown`）与思考折叠摘要 | `AssistantMarkdown.tsx`、`ReasoningRow.tsx` | 一致 |
| `[data-shimmer]` | 运行中 shimmer（仅 active 时） | `primitives/TextShimmer.tsx` | 一致 |
| `[data-chat-running]` | 运行状态行 | `ui-chat/.../RunningStatus.tsx` | 一致 |

## 过程组与跟随相关宿主标记

| 标记 | 用途 | 备注 |
| --- | --- | --- |
| `[data-step-process-body]`、`[data-step-process-content]`、`[data-step-process]`、`[data-group-expanded-mode]` | 被限高过程组内部追赶 | 0.3/0.4 一致；`data-group-expanded-mode` 仅不封顶（`!grouped`）时写 |
| `[data-variant="think"]`、`[data-expanded]`、`[data-state="running"]` | 思考行状态与吸顶标题抵消；chat-fold 自动展开/收起 | `data-expanded` 只在 `ReasoningRow` 根；`DisclosureRow` 用 `data-open` |
| `[data-disclosure-row][role="button"]`、`aria-expanded`、`[data-open]` | chat-fold 点击的宿主折叠控件 | `ReasoningRow` 传 `expandOnRowClick`，所以 `data-disclosure-row` 自身是 `role="button"`；无单独 button |
| `[data-disclosure-header]` 的 `nextElementSibling` | 思考展开后的正文容器（高度动画的对象） | 展开时 `DisclosureRow` 直接渲染 ReasoningRow 的 `thinkBody` 子树 |
| `[data-markdown-variant]` | 思考正文的文本元素（流窗口测量与平移的对象） | 参考 `REASONING_TEXT_SELECTOR`；DSH 中展开体为 `MarkdownText variant="compact"` |
| `[data-disclosure-header]`、`[data-disclosure-row]` | 吸顶思考标题 | 0.3/0.4 一致 |
| 回到底部按钮 | 重新定位到输入框上方 | **宿主无 data 属性与稳定类名**（插件定位成功后自写 `data-dsh-jing-follow-tail`）；`installFollowTail` 用结构路径定位 `flow.parentElement.parentElement.nextElementSibling.querySelector('button')`，水平按 `[data-chat-flow]` 会话列中心（与输入卡中心一致）居中，不取跨右栏的 `[data-conversation-scroll]` 外框中心，并负责状态行与输入 dock 槽（`[data-slot="conversation.input.dock"]`）内可见建议/提示条上方避让（`composerFloatingBottom`；槽位条目包在 display:contents 包装层，需遍历槽的可见后代而非直接子元素）；宿主结构变化需复核；守卫测试见 `test/composer.mjs` 的 `follow-tail button tracks composer seat gap` 与 `desktop return-to-bottom button lifts above a visible input-dock suggestion strip` |

## 注意（宿主行为与选择器边界）

- 宿主有自己的跟随逻辑（阈值 25px，`wheel/touchstart/pointerdown/keydown/beforematch` 打断，`scrollTo` 平滑/即时）；未导出 service/事件。插件不写 `scrollTop`，只做 `transform` 动画，避免被宿主当成读者移动。
- 类名全部是 CSS Modules 本地名，不可作选择器；用 `data-*`。
- `[data-turn-trigger]` 当前源码不存在（只有 `data-chat-flow-kind="turn-trigger"` 值）；`[data-current-subcall]` 在 DSH 0.3/0.4 源码中没有匹配节点，仅在流程行单列 CSS 中保留防御性规则，不依赖它存在。
- 其它未用但存在的标记（按需查源码）：`data-chat-motion`、`data-chat-running` 的 `data-holding`、`data-conversation-overscroll`、`data-conversation-scroll-anchor`、`data-chat-flow-kind`、`data-chat-group-part`（`reasoning|response`）、`data-chat-call-id`、`data-tool`、`data-program-call`、`data-message-bubble`、`data-composer-seat`。

## 主题贴皮依赖（验证：0.3.0-rc.4 源码；0.4.0-alpha.2 运行态）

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

## 字体功能依赖（验证：0.3.0-rc.4 源码；0.4.0-alpha.2 运行态）

| 标记 | 用途 | 备注 |
| --- | --- | --- |
| 宿主 markdown 简写 token：`--dsw-font-markdown-base` / `-base-strong` / `-h1`..`-h4` / `-table-head` / `-table` | 正文字体覆盖 | 全部只在 `body` 声明且被 `MarkdownText.module.css` 消费；同 sheet 提供 `*-font-weight` / `*-font-size` / `*-line-height` 子变量。我们在 `[data-conversation-scroll]` 上用这些子变量重写 8 个简写 token（不改 `--dsw-font-markdown-small`，它被文档预览提示条用） |
| body 字体变量 `--dsw-font-family` / `--ds-font-family-code` / `--dsw-font-mono` | 界面/代码自定义字体栈的覆盖入口 | 宿主在 `base.css` 的 `body` 声明；自定义栈末尾采用宿主两段式 fallback（`var(--dsh-font-family-text, default), default`），不带裸 `monospace` |
| `--dsh-font-family-text` / `--dsh-font-family-code` | 宿主原生字体设置写入的 users 列表 | 我们的 UI/code 自定义栈把它接在自定义字体之后，不覆盖宿主的用户字体设置（关闭主题/清空自定义即还原） |
| `data-markdown-variant` | 仅 compact（思考）markdown 有，普通回答**没有** | 不要再拿它当正文选择器；正文覆盖改走 token 后无需匹配 markdown 类名/属性 |
| 宿主字体设置行（Settings→General，`settings.general.item` font-size） | 不重复实现宿主字号/字体选择 | 字体功能只写本地 prefs 与 body 内联属性，不调用 `ctx.theme.setFontFamily/setFontSize` |

## 输入框重绘依赖（验证：0.3.0-rc.4 与 0.4.0-alpha.1 源码；0.4.0-alpha.2 运行态）

| 标记 | 用途 | 备注 |
| --- | --- | --- |
| `[data-conversation-content]` 的 `data-conversation-variant="main"` / `data-content-phase="hero"｜"active"` | 判断主会话输入框处于首页 hero 还是对话 active，并排除 `embedded` 子代理输入框 | `settling` 不处理（宿主隐藏过渡态） |
| `[data-composer-card]`、`[data-composer-input]`、`[data-composer-placeholder]`、`[data-composer-seat]`、`[data-composer-dock]` | 输入框卡片/输入区/占位/座位/底栏 | 卡片直接父级是 InputBar `.root`（无 data 属性）；我们通过 `data-dsh-jing-composer-root="conversation"` 标记它来调底部 `padding-bottom`（compact 0 / roomy 16px） |
| `[data-composer-input]`、`[data-composer-chip-selected]`、`[data-composer-seat] textarea`、`[data-question-key]`/`[data-dsh-jing-question-surface]` textarea；父容器 `.grow`、`div.field`、`li.row` | 光标动画目标与父容器 | 富输入用 collapsed Range（BR/空行探针兜底）；纯文本 textarea 用隐藏 mirror；`data-composer-chip-selected` 时宿主故意隐藏光标，插件不自绘；layer 插父容器，`div.field` 命中 `.field > *` 的 grid/padding 时必须完整重置并给父容器 `position:relative`；`display:contents` 父容器跳过；测量失败不写 `data-dsh-jing-caret`，回退原生光标 |
| `[data-dsh-jing-composer-word]`（运行行活动词 span） | 运行行活动词 | 运行行由 `createRunningStatusRow` 在 `conversation.input.dock` 槽位渲染（order -100，位于任务卡/时间线卡之前）；活动词由 `[data-chat-flow]` 内运行/准备中的工具行（`[data-tool]`/`[data-program-call]`/`[data-sample]`/`[data-team-command]` 的 `data-state`）推导，不读取 `[data-chat-running]` 的文本或属性；结构 `.dsh-jing-composer-status-text` 内嵌 `.dsh-jing-composer-status-word`（只对词段做 WAAPI 上移切换，时钟前缀与尾部 `···` 保持静止）；前缀/后缀节点为 `.dsh-jing-composer-status-part` span（前缀为前置用时如「用时 4秒，」，后缀只留尾部 `···`）；流光渐变挂在各叶子 span 上（父 `.dsh-jing-composer-status-text` 只做裁剪，禁用 background-clip:text，避免父层重绘子字形产生残影）；outAnim 切换文本前 `cancel()` 移除旧填充层 |
| `data-dsh-jing-caret` / `data-dsh-jing-caret-host` / `data-dsh-jing-caret-layer` / `data-dsh-jing-caret-visible` / `data-dsh-jing-caret-shape` / `data-dsh-jing-caret-tone` / `--dsh-jing-caret-color` | 光标动画自有标记 | 只在自绘光标成功定位后给 input 写 `data-dsh-jing-caret`（CSS 才设 `caret-color: transparent`）；layer 形状 `line`(2px)/`block`（字符宽度，半透明）；`body[data-dsh-jing-caret-tone="brand|warm|secondary"]` 在原生光标模式给未标记输入框上色（native 不写该属性；link 与宿主原生相同，不单列）；卸载/主题关闭/off/reduced-motion 时全部清理并还原原生光标 |
| `[data-composer-input][aria-haspopup="menu"]` | 无工作区触发态（`workspaceTrigger`） | 宿主 `::after` 画 1px 虚线框并读 `--dsw-radius-panel`；首页我们把该变量重绑为 18px 并隐藏实线边框；对话页隐藏 `::after` 并把虚线改到 `[data-input-scroll]` 胶囊上 |
| `[data-input-scroll]` | 输入区滚动容器/对话页胶囊 | 对话页内联布局把它当胶囊画背景/边框/圆角；`padding-right` 为内嵌发送按钮留白（52px；双主按钮时 90px） |
| `[data-composer-card] > [class*="_row"]`、`> [class*="_trailing"]`、`> [class*="_tools"]`、`> [class*="_standardControls"]`、`> [class*="_activity"]`、`button[class*="_primary"]`、`[class*="_rail"]` | 宿主输入栏 CSS Modules 类名片段（工具栏/尾部/工具/标准控件/活动槽/发送停止按钮/附件栏） | **不要把 `_row`/`_trailing` 设 `display: contents`**：宿主 `control-row-layout.ts` 与 `container-type: inline-size` 依赖 row 实测宽度（否则模型选择器文字被折叠、窄屏容器查询失效）。双 `_primary`（运行中发送确认窗口）需错开：`:has(~ button[class*="_primary"])` 右移 48px；空 `_activity` 槽用 `:has(> [data-slot]:only-child:empty)` 隐藏；附件 rail `margin-bottom` 复位 0 |
| `[class*="_add"]`、`button[class*="_primary"]`、`:is([class*="_triggerEffort"], [class*="_triggerCaption"])`（0.3/0.4） | 添加按钮、发送/停止按钮、模型选择器里的推理等级文本 | 按钮重绘为 28px / 8px 圆角；推理等级取 `--dsw-alias-link` |
| `[data-composer-dock] [data-composer-stat] [class*="_pill"]`、`[data-composer-dock] [class*="_trigger"]`、`[class*="_sep"]` | 输入框下方统计（轮/步、tok/s、缓存命中）与上下文百分比 | 文本次文色；`[data-composer-stat] svg` 与 `[class*="_trigger"] svg` 使用 `--dsh-jing-secondary-accent`（回退 link/currentColor），`_trigger` 文字使用 `--dsw-alias-link`；ContextMeter 用 `_trigger`，StatsPills 用 `_pill`；对话页 dock 为 root 子节点，空间足够时由 `installComposerMarks` 给 root 加 `data-dsh-jing-composer-dock-inline` 并用 `--dsh-jing-composer-dock-shift` 定位到 tools 与模型选择器之间，同时用 `--dsh-jing-composer-gap-px` 抵消底部间距；窄卡片自动回落卡片下方 |
| `[role="tooltip"] kbd[data-dsh-jing-keycap-repeat]` / `[data-dsh-jing-keycap-dedup]` | 宿主 tooltip 中的重复键帽（停止快捷键为双击 Esc） | `installKeycapDedup` 运行时把连续相同 kbd 折叠为第一个显示 `×N` + 其余隐藏；标记在 theme off 时清理 |
| `--dsw-radius-panel`、`--dsw-shadow-lv2`、`--dsw-shadow-lv1`、`--dsw-specific-input-major` | 卡片/胶囊圆角/阴影/底色覆盖 | 只用已有 token，不新增宿主变量 |
| `@media (pointer: coarse)` | 触屏字号保护 | 重绘字号规则须补 `max(16px, …)` 避免 iOS 聚焦缩放 |

## 过程行单列布局依赖

| 标记 | 用途 | 备注 |
| --- | --- | --- |
| `[data-step-process] > [data-step-process-body]:not([hidden])` | 展开过程组的外框（单列卡片） | 只改外观：1px border-l1、8px 圆角、`scrollbar-gutter:auto`；折叠状态（hidden）不处理 |
| `[data-step-process-content] > [data-chat-flow-kind]` | 过程组成员行 | 单列时 `margin-top:0`、`padding-inline:12px`、相邻行 `border-top:0.5px`；`data-chat-group-part="response"` 上下 8px；末行 reasoning 下 6px |
| `[data-step-process-content] [data-disclosure-row]` / `[data-variant="think"]:not([data-expanded])` / `[data-current-subcall]`（DSH 0.3/0.4 源码无匹配节点；防御性 CSS） | 行高节奏 | disclosure 行 `min-height:36px; padding-block:6px`；思考折叠行与当前子调用高度 `calc(36px + --dsh-content-font-delta)` |
| `[data-disclosure-header], [data-disclosure-row]` 后的 `div/section/pre/ul` | 展开详情 | 单列下 `padding-bottom:10px` |
| 我们的 `body[data-dsh-jing-process-column]` | 单列开关 | 仅 CSS 门控 + 设置项 `processRows`；不修改宿主 DOM 与折叠事件，不改 `[data-dsh-claude-part~="row-leading"]`（本项目未做该标记，行前图标保留宿主原生） |

## 提问卡片重绘依赖（验证：0.3.0-rc.4 实测；0.4.0-alpha.1 源码一致）

| 标记 | 用途 | 备注 |
| --- | --- | --- |
| `[data-question-key]`、其 `:scope > section` | 宿主提问卡 frame 与真实卡片 surface | 搬迁时隐藏 frame（`data-dsh-jing-question-relocated`），把 section 移到 `[data-slot="conversation.chat.flow"]` 后的 `.dsh-jing-question-flow-item`；卸载/关闭开关把 section 搬回 frame |
| `[data-conversation-content]`、`[data-composer-seat]`、`[data-slot="conversation.chat.flow"]` | 定位对话流与 composer 座位 | flow 槽延迟挂载由 MutationObserver 重试 |
| `[data-chain-overlay-fallback="conversation.composer"]` | 提问卡搬迁期间显示输入框 | 纯 CSS：`body[data-oh-my-jing][data-dsh-jing-question-card] [data-composer-seat]:has([data-question-key][data-dsh-jing-question-relocated]) … { display: contents !important }`；不写内联 style，避免审批/计划面板抢占时叠出双 composer |
| `[data-question-key] > section > header/footer`、`[data-question-scroll]`、`[data-option-row] > button[role]`、`:is([role="radiogroup"],[role="group"]) > div:has(textarea)` | 头部控件（最小化/关闭/倒计时）、选项、自定义「其他」行、footer | 头部保持可见，仅紧凑重绘；自定义行插 label 按钮（radio/checkbox role 随宿主 group/radiogroup 刷新）；单题提交按钮加 Enter 提示；多题翻页按 surface `aria-labelledby` 清理 skin 选择状态 |
| `[data-question-reply]` 内 `dl/dt/dd` | 已回答提问块 | 与提问卡同样受 `data-dsh-jing-question-card` 门控 |
| 我们的 `data-dsh-jing-question-card` / `-relocated` / `-surface` / `-custom` / `-custom-active` / `-custom-choice`；class `.dsh-jing-question-flow-item/-custom-label/-submit-shortcut/-titled/-pager-idle` | 开关与状态标记 | 全部在卸载/关闭开关时清理；不写 `scroller.scrollTop`（宿主 ResizeObserver 负责贴底）；`installRunningPin` 的 following 集合包含 `.dsh-jing-question-flow-item` |

## 运行状态行迁移到输入卡上方

| 标记 | 用途 | 备注 |
| --- | --- | --- |
| `[data-conversation-content][data-conversation-variant="main"][data-content-phase="active"] [data-composer-seat]` | 状态行挂载位置 | 使用 `conversation.input.dock` 会话槽位（order -100，早于 todo/时间线卡）；有状态行时 seat `padding-top:8px`（否则 16px）；`installFlowPanel` 以 seat 顶部收面板底边 |
| 我们的 `[data-dsh-jing-composer-status]`、`.dsh-jing-composer-status-icon/-text`、`[class*="_runningIcon"]`、`[data-dsh-jing-composer-badge]`、`[data-dsh-jing-composer-running]`（加在 content 上） | 状态行与隐藏宿主行 | 状态行由槽位组件按 `useSession(s => s.running)` 挂载；`useChat` 的 `timeline` 回合 `start.time` 提供计时起点（缺失时本地起算）；活动词来自 `[data-chat-flow]` 工具行状态，等待徽标由空闲计时触发，图标/文案/时钟均由插件自渲染（深海蓝鲸尾在状态行内用内嵌 APNG 蒙版重放宿主动画，`.dsh-jing-whale-still` 为静态线稿回退；星界紫/夜曲蓝仍用 `::before` mask）；宿主行仅在 `[data-conversation-content]:has([data-dsh-jing-composer-status])` 时 `display:none !important`，状态行卸载后宿主行自动恢复可见；`[data-chat-running]` 内的 `[class*="_runningIcon"]`/`[class*="_runningText"]` 仅作兜底样式保留，不再是数据源 |


## 主题氛围 / 玻璃 / 线绘 / 混合代码块选择器

| 选择器 / 标记 | 用途 | 备注 |
| --- | --- | --- |
| `[data-phase]:has(> [data-slot="conversation.header"])` | 会话根（浅色顶部淡彩/暗色左侧微光） | 0.4.0-alpha.2 运行态实测；依赖 `:has` |
| `[data-phase] [data-slot="conversation.header"] header[data-window-drag]`（含 `::after`） | 顶部标题栏暗色/浅色玻璃与 `::after` 模糊渐隐带（design `glass` 变量） | 需 `position:relative; z-index:6` 才能让 `::after` 在内容之上 |
| `div:has(> [data-slot="sidebar"])`、`[data-slot="sidebar"] > div`（含 `::after`） | 左侧栏外层淡彩/点阵、主题色磨砂玻璃与右下角线绘 | 线绘位于玻璃层上、内容下（由 `backdrop-filter` 堆叠上下文 + `z-index:-1` 承接） |
| `[data-conversation-content][data-conversation-variant="main"]::before` / `::after` | 主内容区微点阵 / 面板外右下角线绘 | `::after` 用 `--dsh-jing-light-art` mask；线绘 `bottom:148px` 避开全宽 `[data-composer-seat]` |
| `[data-composer-seat]`（含 `::before`） | 暗色实色底+渐隐；浅色透明底 + `blur(20px)` 与画布融合 | 宽屏下 seat 可横跨主区宽度；浅色 `::before` 置 `background:none`，避免灰带 |
| `[data-code-wrap]` 及 `[data-code-block-banner]`、`pre`/`code` | 代码块暗色/浅色混合（Dark Hybrid）样式与局部变量作用域 | 浅色在 `[data-code-wrap]` 内覆盖 `--dsw-alias-markdown-code-block(-banner)` 与 `--shiki-*`；不影响其它预览 |
| `[data-variant="think"] [data-code-wrap]` 下 `pre span[style*="--shiki-token-*"]` | 思考 compact markdown 恢复暗色模块前景与 9 类 token 色 | 宿主 `.compact pre/span { color: inherit !important }` 需以更高优先级 `!important` 覆盖 |
| `[data-variant="think"] [data-markdown-variant="compact"]` | 思考正文深墨色（覆盖宿主 tertiary） | 行内代码 `:not(pre) > code` 单独用浅色 chip + primary 墨色 |


## 手机端基础适配（`@media (max-width: 560px)`）

| 选择器 / 标记 | 用途 | 备注 |
| --- | --- | --- |
| `[data-conversation-scroll] [data-chat-flow]:not([data-step-process-content])` | 列宽抵消宿主 `.scroll` 32px 左右 padding，面板与输入卡同宽 | 依赖宿主列 `width:100%`/`max-width` 规则；宿主 scroll 无稳定 data 属性，当前用宿主 padding 16/32 的数值抵消 |
| `[data-conversation-content]...active [data-composer-seat]` | 底部 `padding-bottom: calc(8px + env(safe-area-inset-bottom, 0px))`（安全区武装时与 frame bottom padding 合计 `max(8px, env)`） | 仅 active；hero 居中布局不变 |
| `[data-dsh-jing-composer-root="conversation"] > [data-composer-dock]` | 窄屏卡与 dock 间距 `margin-top:8px` | dock 内有 `[data-composer-stat="activity"]`（轮/步·tok/s）与 `"usage"`（token/缓存） |
| `[data-composer-dock] [data-composer-stat="activity"]` | 窄屏隐藏活动统计，保留 usage + context meter | 若宿主改 stat id 需同步契约 |
| `[data-dsh-jing-composer-status]` | 窄屏与输入卡同宽（`calc(100% - 32px)` 居中） | 桌面仍由 `--dsh-composer-card-max-width` 控制 |
| `[data-composer-card][data-dsh-jing-composer]` 下 `[class*="_add"]`、`button[class*="_primary"]`、`button[class*="_trigger"]` | ≤560px 触控尺寸 32px / 32px 行高；透明热区 `::after` inset -6px 定位到按钮自身（`_add` 与 hero 变体 `_primary` 需 `position: relative`，conversation 变体 `_primary` 本身 absolute）；手机端 `_add`/`_primary` 的 `mousedown` 在编辑器未聚焦时由插件捕获吞掉，阻止宿主 `keepDraftFocus` 重新聚焦编辑器（点停止不弹键盘） | 对话胶囊 `[data-input-scroll]` 右 padding 52px（双主按钮 88px + 左移 right 48px）；hero 发送按钮缺定位会让 `::after` 相对输入卡铺满整张卡、拦下底栏全部点击；守卫 `test/mobile-dedesk.mjs` 390 hero 与停止按钮用例 |
| `[data-conversation-content][data-conversation-variant="main"]:not([data-content-phase="hero"])::after` | ≤560px 隐藏活跃会话线绘（hero/侧栏保留） | 仅在浅色主题线绘层生效 |
| `@media (orientation: landscape) and (max-height: 480px)` | 横屏短屏：header `header[data-window-drag]` min-height/padding、`[class*="_tabs"]` margin-top、列 padding、active seat padding、`[data-composer-dock]` display none | 依赖宿主 header 的 `.tabs` 类名片段 `_tabs` |
| `button[data-turn-process]`、`button[data-process-activity]`、`[data-step-process-body] [data-chat-flow-key]`、`[data-step-process-body] [data-disclosure-row]` | ≤560px 过程条目紧凑：标题 28/24 高，行高 `calc(20px + delta)`，成员 margin-top 2 | 宿主 disclosure row 固定 `height:calc(24px + delta)`；宿主 `.content > ... ~ [data-chat-flow-key]` 特异性高，手机规则用 `!important` 压 margin |
| `[data-variant="think"] [class*="_thinkBody"]`、`[data-variant="think"] [data-markdown-variant="compact"] :is(p,ul,ol,blockquote)` | 手机端思考正文 padding/段落间距收紧 | 不影响代码块/行内 chip 的独立规则 |

## 手机端视口、全屏与输入依赖（验证：0.4.0-alpha.2 运行态）

| 宿主标记 / 自有标记 | 用途 | 备注（验证版本 + 守卫测试） |
| --- | --- | --- |
| `meta[name="viewport"]`、`window.visualViewport`（`resize`/`scroll`、`height`/`offsetTop`/`scale`） | 认领 `width=device-width, initial-scale=1, viewport-fit=cover`；维护可见带变量 `--dsh-jing-vv-height`/`--dsh-jing-vv-top`/`--dsh-jing-vh-stable`（scale≠1 冻结）；调试 HUD、提问卡全屏与回答框滚动都按可见带定位 | 0.4.0-alpha.2 运行态；守卫：`test/mobile.mjs` 390 viewport（meta/模拟键盘 500+offsetTop 20/scale=2 冻结）、390 debug HUD、390 question fullscreen |
| `#root > [data-slot="root"] > div` | 主题 frame：`position:fixed; inset: var(--dsh-jing-vv-top) 0 auto 0; height: var(--dsh-jing-vv-height)`；安全区 padding 的宿主；全屏提问卡 ResizeObserver 观察该 frame，HUD 报 frame rect | 0.4.0-alpha.2 运行态；守卫：`test/mobile.mjs` 390 viewport / safe area / debug HUD |
| `[data-phase]`（`ConversationMainPanel` 根，直接包 `conversation.header` 与 `conversation.content`）+ `[data-slot="conversation.header"] header` | 会话根与顶栏；提问卡全屏在 `placement.content.closest('[data-phase]')` 内找 header 算上界，`keepAnswerVisible` 同源；顶栏玻璃/淡彩依赖 `:has(> [data-slot="conversation.header"])` | 0.4.0-alpha.2 运行态；守卫：`test/mobile.mjs` 390 viewport（`phaseHasHeader`/`phaseHasContent`）、390 question fullscreen；`question-card.mjs` |
| `[data-composer-seat]`、`[data-composer-card]`（seat 内） | active seat 承接底部安全区（frame bottom 0；seat `min(16px, env)+max(0, 8-env)`，输入框根容器按原始 env 扣减）；全屏提问卡宽度/左边界取输入卡 rect、下界取 `seat.top`；回答框可见盒底界同理（含 seat `::before` 24px 渐隐避让） | 0.4.0-alpha.2 运行态；守卫：`test/mobile.mjs` 390 safe area（CDP env 34/21）、390 question fullscreen、390 viewport（`seatHasCard`） |
| 提问卡宿主结构：`[data-question-key] > section`（surface）；`section > header`；`section > header > div:last-child` 为 host headerActions，其 `> button:last-of-type` 为 close（0.4.0-alpha.2 顺序：minimize、close；主题将 expand 插在 close 前）；`section > [data-question-scroll]`；`section > footer` | 手机端展开按钮的注入位置与 `:has` 卡头判定；全屏几何/标题右 padding 104px（3 按钮）/回答框可见盒（footer 顶）依赖 | 0.4.0-alpha.2 运行态；宿主升级需复核 headerActions 结构与按钮顺序；守卫：`test/mobile.mjs` 390 question card（`expandBeforeClose`、`headerButtonCount === 3`）、390 question fullscreen；桌面 `test/question-card.mjs` 断言无按钮 |
| 自有标记：`[data-dsh-jing-question-expand]`（24×24 按钮，`aria-expanded`/中英 label）、`[data-dsh-jing-question-full]`（挂在 `.dsh-jing-question-flow-item`）、`--dsh-jing-question-full-top/left/width/height`、`.dsh-jing-question-expand-btn`、`body[data-dsh-jing-safe-area]`、`body[data-dsh-jing-vv]` | 手动全屏开关与几何；flow item 留流占位（inline height），surface `position:fixed; z-index:10; max-height:none`，`[data-question-scroll]{flex:1 0 auto}`；收起/最小化/关闭/退出手机断点/卸载清理属性与变量 | 0.4.0-alpha.2 运行态；守卫：`test/mobile.mjs` 390 question fullscreen（展开/收起/最小化清理）；桌面无按钮 `test/question-card.mjs` |
| Lexical 输入框内部：`[data-composer-input]` 的 `__lexicalEditor`（`registerCommand`/`dispatchCommand`、`_commands` Map 中 `command.type` 为 `KEY_ENTER_COMMAND`/`INSERT_LINE_BREAK_COMMAND`）、`[data-trigger-menu]` | 手机回车换行（`mobileEnterNewline` 默认 true）：普通 Enter 前置改派换行；Ctrl/Cmd/Alt/Shift、IME 组字、候选菜单打开交回宿主；找不到命令静默退回宿主 Enter 行为 | 非公开内部形状，宿主升级需复核；守卫：`test/mobile.mjs` 390 enter 两条、`mobile-stream.mjs` / `system-monitor-mobile.mjs` 点发送按钮提交 |
| 自有 HUD 标记：`.dsh-jing-debug-hud` / `.dsh-jing-debug-hud-close` / `#oh-my-jing-debug`、prefs `debugHud` | 调试读数浮层（最宽 `min(64vw, 280px)`，top/max-height 跟随 `--dsh-jing-vv-top/height`）；关闭按钮同步 `debugHud=false` 并清 hash 标记 | 0.4.0-alpha.2 运行态；守卫：`test/mobile.mjs` 390 debug HUD 三条 |

## 图片灯箱增强（宿主 ImageLightbox，0.4.1-alpha.1 核对）

宿主 `ImageLightbox` 是 `createPortal(..., document.body)` 的 `div[role="dialog"][aria-modal="true"]`（`.backdrop` > `.stage` > `.mask[aria-hidden="true"]` + `img.image` + `button.close`），无 data 属性和缩放 API。主题用 `body > div[role="dialog"][aria-modal="true"]:not([data-dsh-jing-sheet]):not([data-shortcut-modal])` 结构探测并加 `data-dsh-jing-lightbox`，在该 dialog 上 capture 监听 pointer/wheel，在 `window` capture 拦截 mask 的 mousedown 关闭（避免与自定义单击/拖拽冲突），对 `img[class*="_image"]` 写 `transform: translate3d(...) scale(...)`（`transform-origin:center center`），放大态标 `data-dsh-jing-lightbox-zoomed`。`window` capture 的 Esc 在 `scale>1` 时 `preventDefault` 并复位（宿主检查 defaultPrevented），菜单弹层 `[data-menu-popup], [role="menu"]` 打开时不抢 Esc；关闭只点击宿主 `.close` 按钮，不直接删节点。手机档 stage/close 叠 `env(safe-area-inset-*)`，`body[data-dsh-jing-vv]` 下约束到 `--dsh-jing-vv-top/height`；宿主结构变化找不到 `stage > img` 时不启用。

## 手机端四键会话跳转（验证：DSH 0.4.1-alpha.1 运行态 e2e）

| 宿主标记 / 自有标记 | 用途 | 备注 |
| --- | --- | --- |
| `[data-conversation-content][data-conversation-variant="main"][data-conversation-session]`、`[data-conversation-scroll]`、`[data-chat-flow]`、`[data-chat-anchor-key]`、`--dsh-conversation-column-width` | 会话切换滚动还原（`installSessionScrollAnchor`） | 宿主的 `ChatReading.restore()` 在 WidthControls 的布局副作用发布列宽前用临时列宽测量锚点，段落折行变化会把落点算偏；插件在滚动稳定后记录每个 Session 的可见 `[data-chat-anchor-key]` 行与相对 `scrollTop` 偏移（跟随尾部记空），切换内容后等待 `[data-conversation-content]` 内联样式 `--dsh-conversation-column-width > 0` 的下一帧重新对齐锚点，点击侧栏会话行/新会话前同步记录离场位置；尾部状态跳过、用户滚动取消校正；守卫 `test/session-scroll.mjs`（Chromium + WebKit） |
| `[data-conversation-scroll]`、`[data-chat-flow]`、`[data-chat-flow-kind]`（`user`/`steering`/`assistant-step`/`question-reply`）、`[data-chat-anchor-key]` | 会话滚动容器、流节点与消息行锚点；跳转目标与当前可见消息口径 | 排除 `[data-turn-process-member]`、`data-chat-group-part="reasoning"`、`[data-step-process-content]`、`[hidden]`、`[data-turn-process-hidden]` 与零尺寸节点；可见带顶取 `max(scrollerRect.top, headerRect.bottom, --dsh-jing-vv-top)` 实测 |
| `[data-chat-history]`（`idle`/`loading`/`pendingConsumption`/`error`）> `button` | 历史更早页加载状态与按钮（`loadEarlier` 入口）；上一条在首行时点击它加载更早页，回顶循环点击直到 `button.disabled`（无更早历史） | 加载随后由宿主按 `preserve`/`prepend` 消费并保持锚点；主题写滚动前在 scroller 上派发 `beforematch` 触发 `onIntent → stopPreserving()`；等待窗口用行数增长与状态回落，不只看 `disabled` |
| `[data-chat-following-tail]`（根节点 `data-chat-following-tail=""` 表示跟随尾部）；flow 祖辈下一兄弟 `slot > button`（`aria-label` 回到底部） | 跟随尾部标记与宿主回底按钮（仅在 `!followingTail` 时渲染）；回底键点击它恢复跟随，bar 隐藏时该按钮保持宿主原样 | 主题不直接改宿主回底按钮样式，仅在四键条显示时用 `[data-dsh-jing-session-jump-native]` + `body[data-dsh-jing-session-jump-visible]` 隐藏；按钮缺失时回底退回写 `scrollTop` 到 floor |
| 自有标记：`[data-dsh-jing-session-jump]`、`[data-dsh-jing-jump-action]`、`data-dsh-jing-session-jump-native`、`body[data-dsh-jing-session-jump-visible]` | 手机档四键条（`role=toolbar`，4 个 44px 按钮，`--dsh-jing-jump-left/bottom` 按输入卡中心定位到输入卡上方，并经 `composerFloatingBottom` 避让状态行与 `[data-slot="conversation.input.dock"]` 可见后代（建议/提示条、时间线/任务卡等；穿过 display:contents 包装层））；仅 `body[data-dsh-jing-mobile]` 下创建，离开手机断点即移除；空白/会话切换/选区/弹层/提问卡全屏/左侧抽屉/右侧全屏面板隐藏 | 程序跳转在 scroller 派发 `beforematch`、写入 `mobileHeaderSuppressUntil = now + 900` 抑制顶栏收起；守卫：`test/mobile-session-jump.mjs`（390：显隐、44px、落点 12px、快速连点、回顶跨页、侧边栏与会话信息 sheet 隐藏、选区、回底、离开断点清理）与 `test/mobile.mjs`/`test/mobile-dedesk.mjs` 回归；新增建议条避让守卫（`jump bar lifts above a visible input-dock suggestion strip`） |

## 流程内补充信息（session-activity，验证：0.3.0-rc.4 核对）

| 宿主标记 / 自有标记 | 用途 | 备注 |
| --- | --- | --- |
| `[data-slot="conversation.chat.flow"]` 直接子级 `[data-step-process][data-chat-turn]` | 过程组所在的轮次 | 每个 Turn 取最后一个过程组；块插入其 `[data-step-process-content]` 末尾；每个 main/embedded `[data-conversation-content]` 内各自查找自己的 flow |
| `[data-slot="conversation.chat.flow"]` 直接子级 `[data-chat-turn]` 与 `[data-chat-flow-kind="assistant-step"]`（排除 `data-chat-group-part="reasoning"` 的分片） | 无过程组轮次的兜底挂载点 | 块直接插入 flow，位于该轮首条非 reasoning 的 assistant-step 前；该轮后续出现过程组时自动迁回内容末尾；优先跳过 reasoning 分片 |
| `[data-session-activity-flow]`、`data-session-activity-turn`、`data-session-activity-standalone` | 流程内补充信息块与轮次/兜底定位 | 自有标记；MutationObserver 忽略自有块增删，避免自触发 |
| `[data-session-activity-item]`、`[data-session-activity-group="<source>"]`、`.session-activity-flow-group-items` | 条目/来源分组/懒子行容器 | 模型处理期间父分组默认展开、自动滚底（未关闭过程组 `[data-shimmer]`、流尾思考 `[data-variant="think"][data-state="running"]`、最新轮运行且无回答行）；回答行（flow 顶层 `data-chat-flow-kind="assistant-step"` 且 `data-chat-group-part !== "reasoning"`）流式输出 `[data-streaming]` 时才折叠；`data-chat-flow-kind="turn-tail"` 关闭后不展开；子行懒创建默认折叠；手动收起在本组生命周期内保留，自动展开状态切换时清除手动展开；展开态按 `group|sessionId|turn|source` 与 `item|sessionId|turn|itemId` 记忆 |
| `[data-streaming]`、`[data-shimmer]`、`[data-holding]`、`[data-variant="think"][data-state="running"]`、`[data-chat-turn]`、`[data-chat-group-part]`、`[data-chat-flow-kind="turn-tail"]` | 父分组自动展开/折叠判据 | MutationObserver 监听 `data-state`（仅 `data-variant="think"` 目标）、`data-streaming`、`data-shimmer`、`data-holding`、`data-chat-running`、`data-chat-flow-kind`、`data-chat-turn`、`data-chat-group-part`；`verbose` 与 `foldedReplies=final` 下不依赖 `data-turn-process-member`（见 `docs/features/session-activity.md` 单-step 外部桥接边界） |
| `.session-activity-flow-leading[data-activity-icon="<kind>"]` | 父分组/子条目图标类型 | kind 为合法图标枚举；子条目取 item.icon（非法/缺失→bolt），父分组取来源配置的 icon（auto→首条 item.icon/bolt）；图标 SVG 固定白名单 |
| `.session-activity-flow-group` / `data-session-activity-group="<source>"` | 按 source 通用补充信息父分组 | 所有 source 各自成组（单条也成组），按来源首条时间排序；分组标签与图标由设置页「来源显示配置」按 source 配置，未配置显示 `<source>（N）` 并用首条 item.icon/bolt；运行活跃（running/attention/waiting）强制展开；处理中展开、回答流式输出折叠；子行懒创建默认折叠；详情 `来源: <source>` |
| `.session-activity-flow-group-inner`（展开态） | 来源父分组滚动区域 | 展开时 `max-height:280px` + `overflow-y:auto` + `overscroll-behavior-y:auto` + `scrollbar-gutter:stable`（与思考流裁切窗口 CAP_PX=280 同高；手机端 `min(var(--dsh-design-session-group-max,280px), min(40dvh,260px))`）；收起仍由外层 `.session-activity-flow-group-items` 的 grid 行动画处理 |
| `.session-activity-details`、`.session-activity-lines`、`data-session-activity-scroll-key` | 详情与等宽滚动输出块 | 流程内详情外层同时带 `.session-activity-collapse`（`grid-template-rows:0fr↔1fr`，`data-open`）与内层 `.session-activity-collapse-inner`；收起时 `inert`；panel 活动源已移除（基础 `.session-activity-details` 样式与 `[hidden]` 规则仅作后备）；`scrollTop` 必须在挂载到真实 DOM 后恢复（不能在离屏 fragment 上赋值）；输出块 `max-height:min(260px,35vh)`（手机端 `min(200px, min(40dvh,260px))`）、`overflow:auto`、`overscroll-behavior:auto` |
| `.session-activity-collapse`、`[data-open]`、`.session-activity-flow-group-inner`、`.session-activity-flow-leading/-icon/-chevron-down/-chevron-up` | 折叠动画与 leading 图标交互 | 网格 0fr↔1fr 过渡 180ms + 透明度 160ms，reduced-motion 关闭；收起 `inert`；图标 idle 显示，非展开 hover 显示下箭头，展开显示上箭头，与 DisclosureRow 一致 |
| `.session-activity-flow-summary[data-running]`、`[data-status]`、`.session-activity-flow-text` | 运行流光与状态语义 | 状态圆点已移除；running 的行/分组摘要加 `data-running`，`text` 叶子 span 用 `background-clip:text` + `session-activity-shimmer`；`prefers-reduced-motion` 关闭；分组展开规则在 `renderSourceGroup` 内（处理中默认展开 + 自动滚底，回答行流式输出时折叠；running/attention/waiting 强制展开；手动收起在组生命周期内保留，自动展开状态切换时清除手动展开）；子行容器右内边距 12px / 窄屏 10px |

## Embedded 子代理窗口主题化（验证：0.3.0-rc.4 核对）

| 宿主标记 / 自有标记 | 用途 | 备注 |
| --- | --- | --- |
| `[data-conversation-content][data-conversation-variant="embedded"][data-content-phase="active"]` | 右侧栏子代理聊天根 | 在 `[data-sidebar-chat]` 内，由 `ConversationSlotPanel` 渲染；有自己的 `data-conversation-session`、composer seat、`[data-chat-running]`、`[data-composer-card]` |
| `[data-dsh-jing-composer-status]` / `[data-dsh-jing-composer-badge]` / `[data-dsh-jing-composer-running]` | embedded 状态行 | 槽位组件按会话作用域实例化：每个 main/embedded 会话各有一份 `conversation.input.dock` 状态行，`useSession`/`useChat` 取各自会话状态；各自隐藏自己的宿主 `[data-chat-running]`，活动词/计时/等待徽标互不共享 |
| `[data-composer-card]` / `[data-composer-seat]` / `[data-input-scroll]` | embedded 输入卡重绘 | `installComposerMarks.kindOf` 把 embedded 视为 `conversation`（`settling` 除外）；seat 的底色/淡出/`padding-top:16px`（有状态行 8px）扩展到 main/embedded active |
| 我们的 `[data-composer-card][data-dsh-jing-composer="conversation"]`、`[data-dsh-jing-composer-root="conversation"]`、`[data-dsh-jing-composer-running]` | embedded 标记 | 与主会话同套样式；`session-activity` 流程行也按每个 `[data-conversation-content]`（main 或 embedded）自己的 `data-conversation-session` 注入，块位于各自 flow 内 |
| `.dsh-jing-mascot` 定位 | 桌面角色跟随 | 单实例：`focusin`/`pointerdown` 在任何 `[data-composer-card]` 上设活动卡；embedded 聊天卡片出现时自动设为活动卡，关闭后回退；`findCard` 优先活动卡，否则最大可见显示卡 |

## 系统监控视图与侧栏迷你条（验证：0.3.0-rc.4 核对）

| 宿主标记 / 自有标记 | 用途 | 备注 |
| --- | --- | --- |
| `conversation.view` slot（id `oh-my-jing-monitor`, order 20） | 对话/轨迹旁新增「系统监控」React tab | 无需 snapshot builder；`DefaultConversationViews` 按 viewId 渲染 slot；blank/hero 阶段宿主隐藏 tab 条；英文标签用 `Monitor` 以适配 `.tabLabel{max-width:88px}` |
| `data-dsh-jing-monitor-view=""` + 根 `.dsh-jing-mon-view` | 监控 tab 布局 | 根 `display:flex;flex-direction:column;z-index:1;flex:1 1 0;min-height:0;overflow:hidden;isolation:isolate`（DSH 0.4 不再使用已移除的 `data-conversation-composer-overlay`；不套负 `margin-block`）；独立样式 `[data-conversation-scroll]:has([data-dsh-jing-monitor-view]) > [data-composer-seat]{display:none!important}` 在监控 tab 隐藏输入卡（切回对话恢复）；内层 `.dsh-jing-mon-scroll` 独立滚动，底部仅 24px 留白；背景/字体/颜色取主题 token（`--dsh-jing-flow-bg`、`--dsh-jing-font-prose`、`--dsw-alias-label-primary`） |
| `sidebar.footer.action` slot（id `oh-my-jing-monitor-mini`） | 左侧栏不可点击迷你状态 | 纯 div（无 button/role/tabIndex/onClick），`wide=false` 不渲染；共享 snapshot store |
| `src/system-monitor/*` + `/oh-my-jing/monitor` prefix route | Node 只读监控 API | owner-only（peer.principal.kind === 'owner'，否则 403）；GET/HEAD；cache-control:no-store；`api/{snapshot,history,processes,journal}` |

## 外部插件同场检测（dsh-chat-ux，验证：DSH 0.4.0-rc.1 源码/文档；未运行态实测）

| 依赖点 | 用途 | 备注 |
| --- | --- | --- |
| `window.__DSH_BOOT__.entries[].id`（包名） | 检测外部插件 `dsh-chat-ux` 是否在本页启动图：按 `dsh-chat-ux` / `@scope/dsh-chat-ux` 等包名形态匹配 | 宿主启动时组合的客户端入口图（`dsh-client-modules` 线缆协议，页面加载期快照；非公开稳定承诺，核对版本 DSH 0.4.0-rc.1）。运行期 HMR 启停不更新该全局，刷新页面后生效；检测失败只影响让位/设置提示，不影响其它功能。不读取上游内部样式 id `#dsh-chat-ux-style`（第三方内部实现，上游无公开检测接口；DSH 文档不建议读取其它插件 DOM/样式）。 |

## 手机端去桌面化（S4a/S0/S1，验证：DSH 0.4.1-alpha.1 源码 + 运行态 e2e）

| 宿主标记 / 自有标记 | 用途 | 备注 |
| --- | --- | --- |
| `shell.overlay` slot（root list）+ `useDocumentPortal` | 手机底部 sheet 全局宿主 | 注册 id `oh-my-jing-mobile-sheet`（order 90，locale `oh-my-jing`）；宿主槽入口在 AppFrame `shell.overlay`（z-index 20），sheet 经 document portal 投到 `[data-document-portal]`（body 直属）；单例 store `createMobileSheetStore()`，手机档 + 主题启用才可开；结构锚点见 [ui-glossary.md](ui-glossary.md) |
| `conversation.input.left` slot（session scope，标准 props 含 `useProjection`、`useMediaQuery`） | 手机端「更多」入口 | 注册 id `oh-my-jing-mobile-more`（order 10，已有 occupant `agent-preset` order 0）；宿主 `InputBar.tsx` 中该槽位于 `.tools` 行内，`activity` 展开时 `.tools` 整行 `hidden={activity}`（不强行覆盖） |
| 投影键 `sessionStats` / `tokenUsage` / `contextPressure` / `contextBreakdown` | 会话信息 sheet 只读统计 | 经 `useProjection` 读取（与宿主 `StatsPills`/`ContextMeter` 同源）；字段：`turns/steps/decodeMs/decodeTokens`、`uncachedInputTokens/cacheReadTokens/cacheWriteTokens/outputTokens`、`projectedTokens/pressureTokens/contextWindow`、`systemTokens/toolsTokens/messageTokens`；实现见 `dsh-token-meter`、`dsh-session-stats` 投影类型 |
| `[data-slot="conversation.header"] header[data-window-drag]` 内 `[class*="_titleRow"]` / `[class*="_titleCluster"]` / `[class*="_headerActions"]` / `[class*="_headerUtilities"]` / `[class*="_headerCorner"]` / `[class*="_tabs"]` / `[class*="_viewTabs"]` | 手机顶栏单行化 | 类名是 CSS Modules 片段（`ConversationRoot.module.css`：`.header` grid、`.titleRow` 容器、`.tabs` 第二行）；≤560 用 `display:contents` 把 `titleRow` 子项与 `tabs` 排进同一 flex 行，tabs 超宽由宿主 `ViewsMoreMenu` 自动收纳；所有单行子规则（含 `_titleRow`、`_headerCorner` order、`_headerActions` label 紧凑态）都以 `header[data-window-drag]:has([data-conversation-tabs])` 限定，仅作用于带视图 tabs 的活跃会话；hero/blank header 保留宿主 grid（右栏按钮靠右 `margin-left:auto`，不与左侧浮动 opener 重叠） |
| `[data-conversation-scroll]`（排除 `[data-conversation-variant="embedded"]`） | 顶栏滚动收起触发源 | 手机活跃会话的 `header[data-window-drag]:has([data-conversation-tabs])` 用 `position:absolute` 覆盖在滚动容器上方，滚动容器恒定 `padding-top:48px`（顶栏收起/展开不改变滚动容器尺寸与滚动内容位置）；文档捕获 scroll 事件 + rAF；向下累计 >32px 置 `body[data-dsh-jing-mobile-header="collapsed"]`，向上累计 >16px 恢复；回顶、可滚高度 <140px、选区（`html[data-dsh-jing-selecting]`）、设置弹窗（`[data-shortcut-modal="settings"]`）或提问卡全屏（`[data-dsh-jing-question-full]`）时 CSS 保持展开；200ms 冷却防振荡 |
| `[data-session-panel-toggle]`（`data-running`、子节点 `_glyph` / `_part` / `_part _icon` / `_part _title` / `_part _count`、`.glow`） | 手机端会话面板切换按钮：空闲或面板打开时保留面板 glyph；有运行中活动源（如子智能体）且面板关闭时宿主把运行岛切入（折叠 glyph、展开 `_part`，<768px 宿主已隐藏 `_title`），主题只收紧未折叠 `_part` 的 padding/计数间距，并对折叠态 glyph/part 设 `min-width:0` + `display:none`（规避 WebKit `0fr` 折叠仍占 16px 的差异；不再隐藏已展开 `_part` 或强制 glyph 可见），按钮紧凑宽度随来源图标+计数变化；`data-running` 保留宿主运行边框流光 | 验证 DSH `0.4.1-alpha.1` 源码 `SessionPanelToggle.tsx`/`.module.css`；守卫 `test/mobile-dedesk.mjs`（空闲 28px、模拟运行岛切换与恢复） |
| `[data-composer-dock]` | 手机端隐藏统计栏 | ≤560 `display:none !important`（并发会话统计改由「更多」sheet 展示）；横屏短屏原有隐藏规则保留 |
| `[data-dsh-jing-composer-status]` | 手机端运行行压缩 | ≤560 高度 24px、行高 20px、`overflow:hidden`、margin-bottom 4px（文本省略沿用既有规则） |
| 自有标记：`body[data-dsh-jing-mobile]`、`body[data-dsh-jing-mobile-header]`、`[data-dsh-jing-mobile-more]`、`[data-dsh-jing-sheet*]`、`--dsh-jing-m-*` | 手机档门控/token/sheet 锚点 | `data-dsh-jing-mobile` 由 `MOBILE_PHONE_QUERY` matchMedia 监听维护，主题关闭/卸载移除；sheet 结构锚点见 [ui-glossary.md](ui-glossary.md)；守卫测试 [test/mobile-dedesk.mjs](../../test/mobile-dedesk.mjs) 与 [test/mobile.mjs](../../test/mobile.mjs) |

## 手机端去桌面化 S2（验证：DSH 0.4.1-alpha.1 源码 + 运行态 e2e）

| 宿主标记 / 自有标记 | 用途 | 备注 |
| --- | --- | --- |
| `[data-chat-flow-kind="turn-tail"] [data-turn-tail] > [data-clock]` | 手机档隐藏回答操作行 | 宿主 `TurnTailNodeView` 的 `.actions` 行同时挂 `data-clock="end"`（含复制/分支/插件 actions/用量/时间）；≤560 且 `data-dsh-jing-mobile` 时 `display:none !important`，其他 turnTail 卡槽（计划/交付物等）保留；同一 turn-tail flowItem 尾部由插件追加更多按钮行 |
| `[data-chat-turn]`、`[data-conversation-content]` | 更多按钮定位所属轮次的 turn-tail | 每个有 `[data-turn-tail] > [data-clock]` 按钮的 turn-tail 注入 `[data-dsh-jing-message-more-row] > button[data-dsh-jing-message-more]`（32px 视觉、`::after` 扩至 44px 命中区、`aria-label` 回答操作/Answer actions）；点击后在同 `[data-conversation-content]` 按 `data-chat-turn` 找该 turn-tail 的 `[data-turn-tail] > [data-clock]`，按钮按 `aria-label` 生成 sheet 按钮，点击调用原按钮 `.click()`；时间取 `[class*="_timeStart"], [class*="_timeEnd"]`；正文长按/contextmenu 不拦截，保留系统选字 |
| `button[data-turn-process]`、`aria-expanded`、`data-turn-process-messages/-tool-calls/-subagents` | 手机档过程折叠与摘要计数 | 宿主 `TurnProcessNodeView`，仅 Turn 关闭时渲染；手机档隐藏子级 `[class*="_label"]`、注入 `[data-dsh-jing-turn-summary]`「处理过程 · N 步」；`aria-expanded="true"` 且非用户手动展开时点击按钮折叠（保持滚动位置）；`Trusted click` 采集用户手动展开/收起（`WeakSet`）；清理时移除摘要节点 |
| `[data-dsh-jing-sheet-actions]`、`[data-dsh-jing-sheet-action]`、`[data-dsh-jing-sheet-action-info]` | 「回答操作」sheet 内容 | 自有锚点；按钮 48px 高；点击动作按钮后关闭 sheet 再触发原按钮（`mobileSheet.close('action')`） |


## 手机端去桌面化 S3a（验证：DSH 0.4.1-alpha.1 源码 + 运行态 e2e）

| 宿主标记 / 自有标记 | 用途 | 备注 |
| --- | --- | --- |
| 宿主 `SettingsRoot`：`div.overlay > div.mask[aria-hidden] + div.panel[role="dialog"][aria-modal="true"][data-shortcut-modal="settings"]`，panel 子级 `navTitle/nav/header(含 close)/options` | 设置弹窗容器（≤767px 全屏） | `SettingsRoot.module.css:267-340`；插件 section 由 `.options` 内的 `settings.section.view` 渲染；插件内部手机导航用自己的 `data-dsh-jing-mobile-page` 与 `hidden` 切换，不依赖宿主 `.options` 类名 |
| 插件详情内联页：`[data-plugin-config]` 包裹的 `.dsh-jing-settings` | 内联设置页 | 无宿主设置弹窗 wrapper；S3a 手机导航在此同样生效（`test/mobile.mjs` 覆盖） |
| 自有：`.dsh-jing-settings[data-dsh-jing-mobile-page]`、`[data-dsh-jing-settings-home]`、`[data-dsh-jing-settings-entry]`、`[data-dsh-jing-settings-subhead]`、`[data-dsh-jing-settings-back]`、`.dsh-jing-mobile-settings-*` | 手机档 grouped list + 子页钻取 | 10 组入口按 appearance/chat/extras 分节；子页只显示对应 `section[data-settings-group-id]`（`hiddenFor` 控制 `hidden`）；桌面保持原 3 tab；事件仅前端状态，S3c 再挂历史栈 |
| 自有：`[data-dsh-jing-mobile-select]`、`.dsh-jing-mobile-select-value/-chevron` | 手机档枚举控件当前值按钮 | `Segment` 组件在手机档渲染；主题启用时通过媒体查询 `(max-width:560px), (orientation:landscape) and (max-height:480px)` 隐藏 `.dsh-jing-segment` 并显示该按钮（≥40px）；`aria-label` 为「标签: 当前值」，点击调用 `activeMobileSheetStore.open` 打开 `oh-my-jing-option` sheet |
| 自有：`[data-dsh-jing-sheet-options]`、`[data-dsh-jing-sheet-option]`、`.dsh-jing-sheet-option-label/-check` | 选项单选底部 sheet | 选项 `aria-pressed`/`data-active` 标记当前值，≥48px；点击调用 `onChange` 写 prefs 后 `close('choose')`；sheet 标题为控件标签 |

## 手机端去桌面化 S3b/S3c/S4/S5/S6（验证：DSH 0.4.1-alpha.1 源码 + 运行态 e2e）

| 宿主标记 / 自有标记 | 用途 | 备注 |
| --- | --- | --- |
| `[data-model-menu]`、`[role="menu"][data-menu-material="translucent"]`、`[data-trigger-menu]`、`[role="dialog"]:not([aria-modal="true"]):not([data-shortcut-modal="settings"]):not([data-shortcut-modal="sidebar"]):not([data-dsh-jing-sheet])` | 手机档宿主菜单/非模态弹层底部弹层化（S3b） | 可见候选加 `data-dsh-jing-host-sheet`，CSS 覆盖为 `position:fixed` 底部卡片（`top: calc(var(--dsh-jing-vv-top)+var(--dsh-jing-vv-height))` + `translateY(-100%)`、宽 ≤560、顶圆角 16、`max-height:min(55dvh,440px, var(--dsh-jing-vv-height,100dvh) - 64px)`、`padding-top:46px`、`::before` grabber）；composer seat 的 `will-change:transform`/backdrop-filter 与输入卡 backdrop-filter 会成为其中 fixed 后代包含块：`+` 命令菜单随 `[data-composer-card]` 渲染，命中时以 `[data-composer-seat]:has([data-trigger-menu])` 与 `[data-composer-card]:has([data-trigger-menu][data-dsh-jing-host-sheet])` 暂态去掉 will-change/backdrop-filter；侧栏抽屉根在收起态失去 `aria-modal`，候选显式排除 `[data-shortcut-modal="sidebar"]`，避免抽屉被标成弹层并残留 body 状态；`installMobileHostSheets` 追加 `[data-dsh-jing-host-sheet-close]`（44px），普通菜单在宿主表面派发 Escape，`[data-trigger-menu]` 点击已展开的 listbox 触发按钮关闭；隐藏/非手机候选清理属性与按钮；宿主 `ModelSelect` 用 `data-model-menu`，共享 Menu 用 `data-menu-material="translucent"`，命令菜单用 `data-trigger-menu` |
| `window.history.state.dshJingMobileSheet` / `dshJingSettingsPage` | 自建层同 URL 历史栈（S3c） | `createMobileSheetStore` 打开 sheet 时 pushState（单层复用 token），关闭非 popstate 时 `history.back()` 并内部忽略下一次 popstate；`handlePopstate` 关闭栈顶；设置子页入口 pushState（token），`popstate` 且 state token 不再匹配时回 home；返回按钮走 `history.back()`；设置组件卸载时若当前 state 仍是自己的 token 则 `history.back()`；宿主 0.4.1-alpha.1 无自身 popstate/hashchange 监听；WebView 同任务 pushState 限制保留 |
| 自有 `--dsh-jing-m-*` token、`data-dsh-jing-mobile`、`data-dsh-jing-sheet-open`、`data-dsh-jing-host-sheet-open`、`[data-dsh-jing-sheet]`、`[data-dsh-jing-host-sheet]`、`[data-dsh-jing-settings-entry]`、`[data-dsh-jing-mobile-select]` | 手机档视觉/动效/交互锚点 | token 骨架定义在 `client.js` 顶部 `MOBILE_TOKENS`（不动 `theme.config.js` design / `src/themes/schema.js`）；手机档内容层（`.dsh-jing-flow-panel`、`[data-dsh-jing-question-surface]`）去 backdrop-filter/阴影，控制层保留；sheet `transform-origin` 由触发元素中心 x 计算，标题区 pointer 下滑关闭（>1/3 高或速度 >0.6）并在松手回弹，reduced-motion 关闭动画/过渡 |
| 宿主 `dist/index.html` 的 `<link rel="manifest" href="./manifest.webmanifest">`、`<link rel="apple-touch-icon">`、`mobile-web-app-capable=yes`、`apple-mobile-web-app-title=DSH`；无 `apple-mobile-web-app-capable` / status-bar-style / Service Worker | PWA 壳层（S6） | Host 插件 `src/pwa/manifest.js` 注册 `GET /manifest.webmanifest` exact 路由（`auth:'anonymous'`，`cache-control:no-cache`，`content-type:application/manifest+json`），覆盖宿主静态 fallback（`exact > prefix > fallback`）；输出 name/short_name/start_url/scope/display/icons 保持宿主字段，只替换 theme_color/background_color；`webserver/index-inject` 向 head 原始注入 `apple-mobile-web-app-capable=yes` 与 `apple-mobile-web-app-status-bar-style`（dark → `black-translucent`，其他 → `default`）；`theme-color` 仍由宿主 `theme-presenter` 运行时维护，本插件不重复注入 |
| 宿主 `settings.describe()`（`ns: 'ui-theme'` 的 `value.preference`）与 `$DSH_HOME/oh-my-jing/prefs.json` | PWA manifest/meta 的亮暗与主题色来源 | Host 读取 `ui-theme` preference（light/dark/system；system 在 Host 无法解析实际明暗，取 palette 的 light 变体）；palette 取内置 `theme.config.js` 与外部主题 store 的 `light.background`/`dark.background`；`themeEnabled=false` 或未知 palette 回落 `#ffffff`；不输出 prefs 其它字段；已安装 PWA 缓存 manifest 的平台限制保留 |
