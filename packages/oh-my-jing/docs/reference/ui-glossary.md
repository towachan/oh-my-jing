# UI 术语与组件命名表

> 用途：统一用户口语与代码/文档里的叫法，避免「运行行」「过程行」「输入框」「底栏」这类说法在不同人那里指到不同位置。
>
> **本文件是 UI 术语的唯一来源**；具体 DOM 选择器契约仍以 [chat-dom-contract.md](chat-dom-contract.md) 为准，功能说明见 [docs/features/](../features/)。新增 UI 区域、新的自有 `data-*`/class 或用户常用别名时，同步更新本表。
>
> 核对基线：DSH 0.4.0-alpha.2 运行态（关键 DOM 锚点；0.3.0-rc.4 仅历史对照、不在支持范围）；当前安装 0.4.1-alpha.1 的复核状态见 [chat-dom-contract.md](chat-dom-contract.md) 与 [测试指南](../guides/testing.md)。

## 1. 运行状态相关

| 规范名称 | 常见说法 / 别名 | 指什么 | DOM / 代码锚点 |
| --- | --- | --- | --- |
| **运行行**（旧称镜像运行行） | 运行行、镜像运行行（旧称）、运行状态行、输入框上面那行、输入卡上方状态行 | 主题在**本会话输入卡上方左侧**渲染的可见一行：图标 + 用时前缀 + 活动词 + 尾部 `···` + 超时徽标；数据直接来自会话状态（`useSession` 的 `running`）与聊天快照（`useChat` 的 `timeline` 回合开始时间），不再镜像宿主运行行。主会话与右侧栏 embedded 子代理会话各自一份、互不共享状态；**默认说「运行行」时指可见这份**，除非明确说「宿主运行行」 | `[data-dsh-jing-composer-status]`（主/嵌入会话各自 `conversation.input.dock` 槽位首项，order -100）；文字 `.dsh-jing-composer-status-text`；图标 `.dsh-jing-composer-status-icon`；活动词 `.dsh-jing-composer-status-word`；隐藏宿主行 `[data-dsh-jing-composer-running]`（content 标记） |
| **运行行图标** | 运行图标、运行行图标、状态图标、鲸尾图标、星芒/星星图标、月亮/弦月图标 | 运行行最左侧的 24px 图标（插件自渲染，不再克隆宿主节点）。**按配色三选一**：深海蓝=鲸尾动画（内嵌宿主 APNG 蒙版帧，`currentColor` 着色；不支持蒙版或 `prefers-reduced-motion` 时回退内嵌 SVG 线稿）；星界紫=四角星/星芒线条（`::before` mask，2.2s 微闪）；夜曲蓝=凸月/弦月线条（`::before` mask，2.6s 轻浮）。颜色跟随「运行状态颜色」`runningColor` 的 `--dsh-jing-running-color`（发送按钮色/链接色/暖金色/次文字）；`prefers-reduced-motion` 关闭微动。**不是**设置导航图标/插件图标/右下角线绘 | 图标容器 `.dsh-jing-composer-status-icon`；内层图标 `[class*="_runningIcon"]`（`dsh-jing__runningIcon`）；鲸尾动画层 `.dsh-jing-whale-animated` / 线稿回退 `.dsh-jing-whale-still`；mask 变量 `--dsh-jing-running-mask`；动画 `dsh-jing-icon-twinkle` / `dsh-jing-icon-float`；颜色 `--dsh-jing-running-color` |
| **宿主运行行** | DSH 运行行、原运行行、隐藏宿主行 | DSH 自己的 `[data-chat-running]` 节点。主题启用且本会话运行行挂载时它在对话流内被 CSS 隐藏，仅作兜底；不再驱动插件运行行的文案/图标/计时 | `[data-chat-running]`（`[data-conversation-content]:has([data-dsh-jing-composer-status])` 内隐藏）；图标 `[class*="_runningIcon"]`；文字 `[class*="_runningText"]` |
| **活动词** | 行动词、当前行动、运行文案、深度求索中/正在运行命令… | 运行行里随当前动作变化的文字（`深度求索中`、`正在运行命令：…`、`正在读取…` 等），由插件读取 `[data-chat-flow]` 工具行状态计算。运行行只让**活动词**上下滚动；用时与尾部 `···` 保持静态 | `.dsh-jing-composer-status-word`；`[data-dsh-jing-composer-word]` |
| **用时前缀** | 用时、运行时间、用时多少分多少秒、X分Y秒 | 运行行最前面的耗时片段，显示为 `用时 4秒，`（超过 60 秒为 `用时 1分2秒，`；英文为 `for 4s · `）。时钟持续更新，但只改静态前缀，不参与滚动；起点取 `useChat` 当前 open 回合的 `start.time`，缺失时本地起算 | `.dsh-jing-composer-status-part` 前导 span；代码 `runningStatusDurationText` |
| **运行行尾部省略号** | 三个点、···、省略号 | 运行行末尾的静态 `···` | `.dsh-jing-composer-status-part` 后缀 span |
| **等待徽标 / 超时徽标** | 暂未响应、超时徽标、等待徽标、「No response yet」 | 运行行空闲 ≥10 秒后显示的小徽标，紧跟可见运行文本之后（不 grow 占满剩余宽度、不贴行右端）；由插件基于活动词为空且无运行中思考/流式回答计时 | `[data-dsh-jing-composer-badge]`；样式 `.dsh-jing-wait-badge` |

> 不要用「运行行」指过程行里的「运行命令」行；那是下文的**过程成员行**（命令行）。「用时」在运行行前缀，位于活动词之前。

## 2. 过程区（思考 / 工具 / 运行命令行）

| 规范名称 | 常见说法 / 别名 | 指什么 | DOM / 代码锚点 |
| --- | --- | --- | --- |
| **过程组** | 过程区、过程块、过程折叠块、思考/运行命令那一块、过程行区域 | 一轮中承载过程内容的整组：过程组标题 + 可折叠过程体 + 内容行。可整组折叠；一轮可能有一个或多个过程组，也可能没有 | `[data-step-process]`（`ChatGroupSeat` 根）；`data-chat-turn` 标轮次；`data-chat-group-key` |
| **过程组标题** | 过程标题、过程头、「执行了命令 / 正在运行命令 · …」那行 | 过程组自己的可点击折叠标题（`ProcessGroupHeader`）：活动图标 + 标题 + 箭头；`aria-expanded` 表示内容是否展开。非分组/最新轮次时该标题可能被宿主隐藏 | `[data-step-process] > div > button[aria-expanded]`；标题按钮带 `data-process-activity` |
| **过程体** | 过程内容区、可折叠体 | 过程组标题下方由宿主用 `hidden="until-found"` 折叠/展开的区域，含过程内容 | `[data-step-process-body]` |
| **过程成员区 / 过程内容** | 过程内容、成员容器、思考/运行命令列表 | 过程体内实际列出成员行的容器；主题 `process-column` 的作用范围 | `[data-step-process-content]`（同时带 `data-chat-flow=""`，选择器需用 `:not([data-step-process-content])` 排除） |
| **过程成员行 / 过程行** | 思考行、思考块、命令行、运行命令行、工具行、上下文行 | 过程区里的单个成员行：思考（reasoning）、工具调用、命令/运行命令、上下文注入等；可单独折叠/展开 | 成员行本身 `[data-chat-flow-kind]`（如 `assistant-step`/`tool-call`/`context` 等）与 `[data-variant="think"]`、`[data-variant="bash"]`/`[data-variant="others"]`、`[data-disclosure-row]`；外层带 `data-turn-process-member`、`data-turn-process-hidden` |
| **思考行** | 思考、reasoning、思考折叠行、思考标题、思考流 | 过程组里的思考成员行：折叠标题 + 展开正文；主题对思考流做窗口裁切与字号/竖线强调 | `[data-variant="think"]`；展开状态 `[data-expanded]`、`[data-open]`；正文 `[data-disclosure-header]` 后续、`[data-markdown-variant]` |
| **命令行 / 运行命令行** | 运行命令、bash 行、终端输出、命令块 | 过程组里执行命令的成员行/命令体；**不是**顶部运行行 | `[data-variant="bash"]` / `[data-variant="others"]` 及 `pre`；过程组内 `[data-chat-flow-kind]` 行 |
| **外层 Turn 过程标题** | 「已完成，用时 6秒」那行、Turn 过程行 | 阶段/轮次结束后位于过程组**上方**的 Turn 级过程折叠标题（`TurnProcessNodeView`）；Turn 未关闭时不渲染；与过程组自己的标题不是同一节点；手机档默认折叠并把宿主 label 换成注入的「处理过程 · N 步」摘要（`installMobileProcessFold`，用户手动展开后不再自动折叠） | `[data-chat-flow-kind="turn-process"]`；内部 `data-turn-process`、`button[aria-expanded]`；手机端 `[data-dsh-jing-turn-summary]`、属性 `data-turn-process-messages/-tool-calls/-subagents` |
| **过程组计数摘要** | 过程摘要、计数条、「X 次思考 / Y 次工具」 | 过程组标题里按类别统计的摘要与数字滚动（计数替换/滚动动画） | `.dsh-jing-process-summary`、`.dsh-jing-process-summary-roll` 等（由 `installProcessSummary` 注入） |
| **补充信息行（流程内）** | 补充信息、附加信息、session-activity、来源分组、过程行下方的信息、过程区下方那行 | 每轮过程区下方的补充信息 disclosure 行（位于该轮最后一个过程组的 `[data-step-process-content]` 末尾；无过程组时挂在该轮首条 assistant-step 前）；分组、折叠、图标与详情行为见 [session-activity.md](../features/session-activity.md) | 行块 `.session-activity-flow`（`[data-session-activity-flow]`、`data-session-activity-turn`；兜底独立块 `data-session-activity-standalone`）；单条 `.session-activity-flow-item`（`[data-session-activity-item]`）；摘要 `.session-activity-flow-summary`；详情 `.session-activity-details`（流程内带 `.session-activity-collapse` + `data-open` + 内层 `.session-activity-collapse-inner`）；等宽块 `.session-activity-lines`；leading `.session-activity-flow-leading/-icon/-chevron-down/-chevron-up`；`[data-running]` 流光 |
| **补充信息来源配置** | 来源配置、source 配置、来源显示配置 | 设置页第 9 组「补充信息」：为某个 source 配置分组标签与图标（auto/sparkle/terminal/file/memory/web/bolt），最多 16 条、source 去重；未配置按默认显示；见 [settings.md](../features/settings.md) | `.dsh-jing-activity-config`；`.dsh-jing-activity-row`；`.dsh-jing-activity-add`；prefs `activitySources` |
| **工具图标规则** | 子条目图标、工具名图标、图标规则 | 设置页第 9 组「补充信息 → 工具图标规则」：按条目 text 首段工具名匹配图标（精确或用尾 `*` 前缀；先匹配先生效；最多 32 条、去重）；优先级合法 `item.icon` > 规则 > `bolt` | `.dsh-jing-activity-rules`；`.dsh-jing-activity-rule-add`；prefs `activityIconRules: [{match,icon}]` |
| **来源父分组** | 来源分组、补充信息分组 | 同一 Turn 内按 `source` 通用分组（单条也成组，组按首条时间排序）；标签/图标由设置页「补充信息 → 来源显示配置」按 source 配置；运行活跃时强制展开，模型处理期间默认展开并滚底、回答流式输出时折叠；展开高度上限 280px 内部滚动（手机端按 `min(280px, 40dvh, 260px)` 限高）；行为细节与边界见 [session-activity.md](../features/session-activity.md) | `.session-activity-flow-group`（`data-session-activity-group="<source>"`）；分组摘要 `[data-running]`/`[data-status]`；子行容器 `.session-activity-flow-group-items`（折叠 `.session-activity-collapse`，`data-open`；内层 `.session-activity-flow-group-inner` 展开 `max-height:280px;overflow-y:auto`）；locale key `group.generic`；prefs `activitySources: [{source,label,icon}]` |
| **单列过程布局** | 过程单列、单列过程卡片、过程列 | 设置「过程行布局 → 单列」时把过程组内容画成带边框/分隔线的卡片；纯 CSS，不改宿主折叠逻辑 | `body[data-dsh-jing-process-column]`；设置项 `processRows: 'column'` |

> 「过程行区域上下」在 DSH 里**没有官方 slot**；过程组是一个整体容器。补充信息当前挂在最后一个过程组的 `[data-step-process-content]` **末尾**（无过程组轮次兜底挂在该轮 assistant-step 前），不是 header 之前；不要改回首子节点。

## 3. 会话与消息区域

| 规范名称 | 常见说法 / 别名 | 指什么 | DOM / 代码锚点 |
| --- | --- | --- | --- |
| **主会话内容区** | 对话页、主会话、主视图、当前聊天 | 主界面当前打开的会话区域（不是右侧栏）；`hero` 为首页/空白态，`active` 为对话页 | `[data-conversation-content][data-conversation-variant="main"]`；`data-content-phase="hero"｜"active"`；会话 ID 在 `data-conversation-session` |
| **首页 / hero** | 新会话页、空白首页、探索未至之境页 | 尚未进入对话或新会话的首页区域，含品牌标题、首页输入卡 | `[data-content-phase="hero"]`；hero 输入卡 `[data-composer-card]` 在 hero 位置 |
| **对话滚动容器** | 滚动区、对话滚动层、scroll 容器 | 主会话实际滚动的内容容器（`chat-follow` 的 owner） | `[data-conversation-scroll]` |
| **会话列 / 对话列** | 对话列、聊天列、消息列 | 主会话的消息列容器；主题在列外画视觉面板，不要把背景搬回列 | 顶层 `[data-chat-flow]`（**注意过程内容 `[data-step-process-content]` 也带 `data-chat-flow`，选择器加 `:not([data-step-process-content])`**） |
| **对话流面板** | 面板、对话面板、视觉面板、玻璃面板 | 主题在会话列外画的背景/边框/圆角/玻璃层（与消息列同高、bottom clamp 到输入卡座位上方）；纯视觉层 | `.dsh-jing-flow-panel`（`installFlowPanel` 注入的列外兄弟层） |
| **右侧栏** | 右栏、右侧面板、文件预览栏、右侧边栏 | DSH 右侧整块侧栏容器；可显示文件预览或会话信息面板 | `[data-sidebar-right-panel]`；文件预览根 `[data-document-preview]` |
| **右侧会话面板 / session panel** | 会话面板、信息面板、右栏里的「环境/上下文/统计」面板 | 右侧栏内的会话信息面板（含环境、上下文、会话统计、Token 用量、子智能体等插件活动源）；**不要简称「会话面板」**以免和对话流面板混淆；当前没有「补充信息」分区 | DSH `conversation.session.panel.*` 槽；活动源由 `sessionPanelActivities` 注册（oh-my-jing 的 `session-activity` 活动源已移除） |
| **嵌入式子代理聊天** | 子agent那里、右侧子代理会话、子会话、embedded chat | 右侧栏中嵌入的子代理/子会话聊天视图，使用单独会话 ID，与主会话隔离。**主题会为它渲染自己的运行行、输入框重绘与桌面角色跟随**（与主会话独立实例）；流程内补充信息行（session-activity）也按它自己的 `data-conversation-session` 订阅并显示（任意生产方条目，与主会话互不串台）；会话面板不再有补充信息分区 | `[data-conversation-content][data-conversation-variant="embedded"][data-content-phase="active"]`；`[data-sidebar-chat]`；带自己的 `data-conversation-session` |
| **用户气泡 / 用户消息** | 用户消息、我的消息、发送的灰色气泡、提问气泡 | 用户发出的消息行里的气泡（78% 右对齐、主题配色平涂、左上暖金 L 角标）；不是助手回答 | `[data-message-bubble]`（用户消息行内）；样式变量 `--dsh-jing-bubble-*` |
| **助手回答 / 正文** | 回复、回答、正文、Markdown 正文、流式回答 | 模型输出正文（Markdown）；流式期间带 `[data-streaming]`，`chat-reveal` 对其中新文字做淡入；不是思考正文 | 助手消息 row 内的 Markdown 正文；流式根 `[data-streaming]` |
| **消息操作行 / 回合尾部** | 复制/重试那一排、回答下面的按钮、回合操作 | 助手回答/回合结束后的操作按钮或尾部卡片；手机档默认隐藏操作行（`[data-turn-tail] > [data-clock]`），改由回合尾部右侧的「⋯」更多按钮打开底部「回答操作」sheet（`oh-my-jing-message-actions`，按钮点击代理原按钮） | `[data-chat-flow-kind="turn-tail"]`；`conversation.chat.turnTail` / `conversation.chat.assistant-actions` 槽；手机端 `[data-dsh-jing-message-more]`、`[data-dsh-jing-sheet-actions]`、`[data-dsh-jing-sheet-action]` |
| **消息更多按钮（回答操作入口）** | ⋯按钮、更多、回答操作入口 | 手机档每个已完成回合尾部右侧的 32px「⋯」按钮（`::after` 扩至 44px 命中区），点击打开「回答操作」sheet；正文长按不再触发操作弹层，交给系统文本选中与系统菜单 | `[data-dsh-jing-message-more-row]`、`[data-dsh-jing-message-more]`（`aria-label` 回答操作/Answer actions、`aria-haspopup=dialog`）；代码 `installMobileMessageActions` |
| **提问卡片** | 问题卡、提问卡、选择卡、其他输入框 | DSH 的模型提问卡片（单选/多选/其他/提交）；主题默认搬到对话流末尾并重绘；手机卡头有手动展开/收起回答按钮（全屏态） | 原 frame `[data-question-key]`；主题搬迁项 `.dsh-jing-question-flow-item`；卡片 surface `[data-dsh-jing-question-surface]`；展开按钮 `[data-dsh-jing-question-expand]`（`aria-expanded`）；全屏态 `.dsh-jing-question-flow-item[data-dsh-jing-question-full]` + `--dsh-jing-question-full-top/left/width/height`；开关 `body[data-dsh-jing-question-card]` |
| **回到底部按钮** | 回到底部、滚动底部、to bottom | 会话滚动后出现的回到底部按钮；宿主无稳定 data 属性（插件定位后自写 `data-dsh-jing-follow-tail`）；`installFollowTail` 按结构路径定位（`flow.parentElement.parentElement.nextElementSibling.querySelector('button')`），结构脆弱需随宿主复核 | `installFollowTail` 负责定位避让；守卫测试见 `test/composer.mjs` 与 [chat-dom-contract.md](chat-dom-contract.md) |

## 4. 输入框（composer）与底栏

| 规范名称 | 常见说法 / 别名 | 指什么 | DOM / 代码锚点 |
| --- | --- | --- | --- |
| **输入卡** | 输入框、输入框卡片、composer 卡片、底部输入框 | 整个输入组件卡片（含编辑区、按钮、工具栏/底栏、附件等）；说「输入框」有歧义时优先用输入卡 | `[data-composer-card]`；直接父级 InputBar `.root`；主题对话页根标记 `data-dsh-jing-composer-root="conversation"` |
| **输入区 / 编辑区** | 输入框、输入区域、编辑器、草稿区、Lexical 编辑器 | 可打字的内容编辑区域（`contenteditable`），不含按钮/工具栏 | `[data-composer-input]`；输入壳 `[data-input-scroll]`；光标动画的目标 |
| **输入胶囊 / 输入壳** | 胶囊、输入胶囊、对话页胶囊、输入框圆角框 | 对话页输入重绘后的胶囊外壳（画背景/边框/聚焦环），包着编辑区和内嵌发送/停止按钮 | `[data-input-scroll]`（位于 `[data-composer-card]` 内；首页 hero 不套此胶囊） |
| **输入卡座位 / 座位** | seat、composer seat、底部座位区 | 包住「输入 dock（运行行 + 任务/时间线卡）+ 输入卡」的底部区域；有状态行时 padding-top 8px；面板底边 clamp 到 seat.top-1 | `[data-composer-seat]`；主题 `data-dsh-jing-composer-scope` 影响其内样式 |
| **输入卡工具行 / 卡片底栏** | 底栏、工具栏、按钮行、发送按钮那行、输入卡底栏 | 输入卡内部「+ / 权限 / 模型选择器 / 发送·停止」那一行；主题会把统计与模型选择器在空间足够时合并到同一行 | `[data-composer-card] > [class*="_row"]`，内部 `[class*="_tools"]`、`[class*="_trailing"]`、`[class*="_standardControls"]`、`[class*="_add"]`、`button[class*="_primary"]` |
| **dock 统计栏** | 底栏、统计栏、轮/步·tok/s 那行、底栏统计、dock | 输入卡下方（对话页）的统计胶囊与上下文百分比区域：轮/步、tok/s、缓存命中、上下文百分比；**与工具行不同**，不要混称「底栏」 | `[data-composer-dock]`；统计项 `[data-composer-dock] [data-composer-stat]`；上下文百分比 `[class*="_trigger"]`；模型选择器可能合并到此处/工具行 |
| **发送 / 停止按钮** | 发送按钮、停止按钮、主按钮、箭头/方块按钮 | 输入卡右下角的主按钮；运行中变为停止；双主按钮并存时左移避让 | `button[class*="_primary"]`；样式片段 `_primary`；颜色设置 `runningColor` 用于运行行而非此按钮（发送按钮色是 token 引用） |
| **输入卡占位提示** | 占位、placeholder、提示文字、输入提示 | 输入区为空且无附件时显示在编辑区里的提示文字（宿主自带） | `[data-composer-placeholder]` |
| **输入光标 / 光标层** | 光标、caret、光标动画、方块光标、竖线光标、输入光标 | 根据设置绘制的输入光标：竖线（默认 2px）或方块（覆盖当前字符宽度、半透明）；不是鼠标指针，也不是桌面角色 | 输入标记 `[data-dsh-jing-caret]`；层 `[data-dsh-jing-caret-layer]`；父容器 `[data-dsh-jing-caret-host]`；形状 `data-dsh-jing-caret-shape="line|block"`；颜色 tone `body[data-dsh-jing-caret-tone]` |
| **附件栏** | 附件、附件条、附件 rail | 输入卡上方的已添加附件行/缩略图区域 | `[class*="_rail"]` / `conversation.chat.attachments` 相关槽（见 docs/reference/chat-dom-contract.md） |

> 单独说「底栏」时歧义最大：本表约定 **「输入卡工具行」= 卡片内按钮/模型行**，**「dock 统计栏」= 卡片下方的统计/上下文行**；写需求或排查时请直接写规范名。

## 5. 页面框架、设置与主题装饰

| 规范名称 | 常见说法 / 别名 | 指什么 | DOM / 代码锚点 |
| --- | --- | --- | --- |
| **左侧栏 / 侧栏** | 侧边栏、sidebar、左边栏 | 左侧导航/工作区/会话列表区域；主题做磨砂玻璃、激活左竖条、底部线绘 | `[data-slot="sidebar"]`；主题选择器见 docs/reference/chat-dom-contract.md 手机/主题节 |
| **标题栏 / 顶栏** | header、顶部栏、会话标题栏、窗口顶栏 | 主会话顶部标题/标签栏；主题做顶部接触模糊、1px 底线、扁平淡染；窗口顶部还有 2px 线性光条（`body::before`） | `[data-slot="conversation.header"] header[data-window-drag]`；窗口顶线 `body::before` |
| **主题设置页 / Oh My Jing 设置** | 设置页、主题设置、插件设置、Oh My Jing 设置 | DSH 设置弹窗里 `settings.section` id `oh-my-jing` 的整页内容（也在插件详情页内联显示）；包含主题外观/配色方案/字体/输入框/聊天区动效/阅读与滚动/桌面角色/系统监控/补充信息/调试 10 组；桌面 3 tab，手机档改为按分类分组的 10 组入口列表 + 子页钻取（根 `data-dsh-jing-mobile-page`，返回按钮 `[data-dsh-jing-settings-back]`）；主题启用时手机档枚举控件为行内当前值按钮 `[data-dsh-jing-mobile-select]`，点击开 `oh-my-jing-option` 单选底部 sheet | `.dsh-jing-settings`；分组 `.dsh-jing-settings-group`（`data-settings-group-id`）；入口 `[data-dsh-jing-settings-entry]`；导航图标 `.dsh-jing-settings-nav-icon`；详见 docs/features/settings.md |
| **自定义主题卡片 / 主题编辑器（表单/JSON + 预览）** | 自定义主题、导入主题、配色 JSON、主题可视化编辑 | 设置页「配色方案」中的 Host 外部主题卡片；工具栏导入/复制/导出；编辑器表单视图覆盖名称/id/swatch/6 seed/darkFilled/明暗 8 基础色 + 10 组 design + customCss（`styles.*` 与字体不在表单）；JSON 视图保留完整裸主题；`design` 为局部覆盖并可逐字段恢复默认；草稿实时预览不写 Host，取消恢复；`themeEnabled=false` 停预览；保存走 Host API | `.dsh-jing-palette-card[data-theme-id]`；`.dsh-jing-theme-editor[data-theme-editor][data-theme-editor-view]`；`.dsh-jing-theme-editor-tab[data-theme-editor-tab]`；`.dsh-jing-theme-form`；`.dsh-jing-theme-design-group[data-design-group]`；`.dsh-jing-theme-custom-css`；`.dsh-jing-theme-json`；`.dsh-jing-theme-error`；`input[data-theme-file]`；prefs `palette`；缓存 `oh-my-jing:theme-cache`；运行时 `#oh-my-jing-custom-style` |
| **设置导航图标** | 设置里的小图标、导航图标、鲸尾图标 | Oh My Jing 在设置左侧导航里的鲸尾/水波/水滴线条图标（自定义 `settings.section.icon` 槽） | `.dsh-jing-settings-nav-icon`；`settings.section.icon` id `oh-my-jing` |
| **插件图标 / 包图标** | 插件页图标、包图标、鲸尾水花图、icon | 插件列表/详情页的包图标（`exports["./icon"]`）；当前主文件 `icon.webp`，`icon.svg` 只是旧进程兼容包装；**不是**设置导航图标 | `icon.webp`（主导出）、`icon.svg`（兼容包装）；`package.json` `exports["./icon"]` |
| **桌面角色 / 吉祥物** | 角色、宠物、宠物角色、mascot、桌面宠物、小人 | 活动输入卡上方右侧的 canvas 角色播放器（idle/thinking/点击/拖拽）；单实例跟随当前活动输入卡（打开 embedded 子代理窗口时自动跟到其输入卡，点击/聚焦主或子输入卡可切换，关闭后回退可见输入卡）；加载自用户导入的角色包；手机/短横屏隐藏 | 容器 `.dsh-jing-mascot` / `[data-dsh-jing-mascot-root]`；canvas `.dsh-jing-mascot-canvas`；body 显示标记 `data-dsh-jing-mascot`；设置第 7 组「桌面角色」 |
| **角色包** | 包、pack、角色素材包、aboutme 包、宠物包 | 用户本地导入的素材包（aboutme-pets 目录/ZIP 或标准 manifest/actions 包）；存储在宿主 `$DSH_HOME/oh-my-jing/mascots/<id>/`；**不是**代码包 `oh-my-jing` | 设置页 `.dsh-jing-mascot-panel`、`.dsh-jing-mascot-item`；详见 docs/features/mascot-packs.md |
| **线绘** | 右下角线绘、插画、鲸尾水波、星轨星芒、弦月五线谱 | 浅色内容区右下角/侧栏右下角/暗色内容区的主题线稿装饰（三套配色各一）；纯 CSS mask/SVG，非语义内容 | 主内容 `[data-conversation-content][data-conversation-variant="main"]::after`；侧栏 `[data-slot="sidebar"] > div::after`；`--dsh-jing-light-art` 等 |
| **点阵** | 微点阵、dots、20px 点阵、网格点 | 画布上的 20px 点阵纹理背景（浅色蚀刻微点，暗色低对比点） | 画布/内容背景渐变与点阵层；见 docs/features/theme.md / palettes.md |
| **顶部接触模糊** | 顶部模糊、header 模糊、滚过标题栏的模糊渐隐 | 标题栏下缘 24px 的 blur12 渐隐带，内容滚过时柔化（扁平化后 header 本身无阴影/无径向） | header/内容 `::after` 模糊层；见 docs/features/theme.md |
| **窗口顶部光条 / 顶部光条** | 顶部 2px 线、顶线、光条 | 窗口最顶部固定 2px 线性高光条，不是 header 内的条 | `body::before` |
| **手机安全区与可见带** | 安全区、刘海、Home Indicator、可见带、visualViewport、键盘顶起 | `pointer: coarse` 下主题认领 viewport meta（`viewport-fit=cover`）并维护可见带；`body[data-dsh-jing-safe-area]`（安全区 padding）与 `body[data-dsh-jing-vv]`（可见带）同开同关 | frame `[data-slot="root"] > div` 四边 safe-area padding；`--dsh-jing-vv-height` / `--dsh-jing-vv-top` / `--dsh-jing-vh-stable`；抽屉侧栏、`[data-shell-leading]`、fullscreen 面板、设置 overlay 安全区 |
| **选区退让** | 选字时顶栏点不到、选区手柄拖到顶栏 | 聊天正文存在非折叠选区时顶栏与 leading seat 退出命中（防止选区手柄拖到顶栏导致视口跳顶），清除选区恢复 | `html[data-dsh-jing-selecting]` |
| **手机调试读数 HUD** | 调试徽章、读数浮层、debug HUD | 地址带 `#oh-my-jing-debug` 或设置页「调试 → 显示调试读数」（`debugHud`）时显示的页面内只读诊断浮层；关闭同步 `debugHud=false` 并清 hash；宽度上限 `min(64vw, 280px)`，细节见 [settings.md](../features/settings.md) 与 [测试指南](../guides/testing.md) | `.dsh-jing-debug-hud`（`data-dsh-jing-debug`）、`.dsh-jing-debug-hud-text`、`.dsh-jing-debug-hud-close`；prefs `debugHud` |
| **玻璃 / 扁平化** | 毛玻璃、玻璃、玻璃面板、扁平、零阴影 | 主题视觉约束：侧栏/面板保留玻璃模糊，面板/卡片/输入卡零模糊投影、1px 实线边框，focus 仅边框+顶部 1px 高光；手机档内容层（对话流面板、提问卡 surface）去毛玻璃与阴影，导航/控制层（顶栏、侧栏、seat、底部 sheet）保留材质 | 见 docs/features/theme.md、docs/features/mobile.md；样式在 `client.js` `CHAT_STYLE` / `MOBILE_SHEET_STYLE` |
| **手机档标记** | 手机断点、mobile 标记 | `MOBILE_PHONE_QUERY`（`(max-width:560px), (orientation:landscape) and (max-height:480px)`）匹配时由 JS 写到 body 的标记（仅主题启用时）；手机端新增样式/交互以它为统一门控，桌面 900×700 细指针不匹配 | `body[data-dsh-jing-mobile]`；`MOBILE_TOKENS` 输出 `--dsh-jing-m-*` 变量 |
| **更多入口** | 更多按钮、会话信息入口 | 手机端输入卡工具行左侧（`conversation.input.left` slot id `oh-my-jing-mobile-more`，order 10）的 `⋯` 按钮，32px 视觉 + `::after` 44px 命中区；点击打开「会话信息」底部 sheet；桌面/主题关闭不渲染；`activity` 展开时随宿主 `.tools` 行隐藏 | `[data-dsh-jing-mobile-more]`；快捷键无；文案 key `mobileMoreAria`/`mobileStatsTitle` |
| **手机端底部 sheet（底部弹层）** | 底部弹层、底部面板、bottom sheet、会话信息 sheet、回答操作 sheet、选项 sheet | 手机端通用底部弹出层基座（S0）：`shell.overlay` 全局宿主经 document portal 渲染，单层互斥；遮罩、顶部圆角 16、grabber、显式关闭（44px）、`max-height: min(55dvh,440px)`、内部滚动；Escape/遮罩/关闭按钮/从标题区下滑均可关，关闭后焦点归还触发元素；`transform-origin` 对齐触发元素；可见带/安全区跟随；桌面不出现；宿主菜单底部弹层化（S3b）复用同一视觉规范但由 `installMobileHostSheets` 加 `data-dsh-jing-host-sheet` 与 `[data-dsh-jing-host-sheet-close]` | `[data-dsh-jing-sheet-layer]`、`[data-dsh-jing-sheet-backdrop]`、`[data-dsh-jing-sheet]`（`role=dialog`、`aria-modal=true`、`data-dsh-jing-sheet-id`、`style.transformOrigin`）、`.dsh-jing-sheet-grabber`、`.dsh-jing-sheet-head/-title`、`[data-dsh-jing-sheet-close]`、`[data-dsh-jing-sheet-body]`；「会话信息」`[data-dsh-jing-sheet-stats]`；「回答操作」`[data-dsh-jing-sheet-actions]`/`[data-dsh-jing-sheet-action]`；选项 `[data-dsh-jing-sheet-option]`；宿主菜单 `[data-dsh-jing-host-sheet]`/`[data-dsh-jing-host-sheet-close]`；store `createMobileSheetStore()` |
| **图片灯箱（缩放增强）** | 灯箱、大图预览、图片缩放 | 宿主 `ImageLightbox` 的 body portal；主题外挂增强 1–4x 缩放/平移/双击 2.5x/单击关闭与安全区，不改宿主子节点 | `body > div[role="dialog"][aria-modal="true"]`（`data-dsh-jing-lightbox`、`data-dsh-jing-lightbox-zoomed`）；`img[class*="_image"]` 内联 transform；宿主 `[data-dsh-jing-lightbox] [class*="_stage"] > button[class*="_close"]`；测试 `test/lightbox.mjs` |
| **四键会话跳转（四键条）** | 四键条、消息跳转条、上一条/下一条、回顶/回底 | 手机档输入卡上方的 4 键浮动工具条：上一条消息、下一条消息、回到顶部、回到底部；手动离开尾部后显示并持续，选区/弹层/空态隐藏；显示时替换宿主回底按钮，回顶会加载更早页直到会话起点 | `[data-dsh-jing-session-jump]`（`role=toolbar`）、`[data-dsh-jing-jump-action="prev|next|top|bottom"]`（44px）、`body[data-dsh-jing-session-jump-visible]`、宿主回底按钮 `[data-dsh-jing-session-jump-native]`；`installMobileSessionJump()`；测试 `test/mobile-session-jump.mjs` |
| **手机端顶栏收起** | 顶栏收起、滚动隐藏顶栏 | ≤560 活跃会话顶栏单行 48px（tabs 同排/溢出进宿主更多视图菜单）；`[data-conversation-scroll]` 向下累计 >32px 收起、向上 >16px 恢复，回顶/选区/设置弹窗/提问卡全屏时展开，200ms 冷却；reduced-motion 无过渡 | `body[data-dsh-jing-mobile-header="collapsed"]`；header 选择器 `[data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs])`；`installMobileHeaderCollapse()` |

### 5.1 系统监控（页面扩展）

| 规范名称 | 常见说法 / 别名 | 指什么 | DOM / 代码锚点 |
| --- | --- | --- | --- |
| **系统监控（tab）** | 监控、系统监控、System Monitor、Monitor | 对话视图标签栏中的只读主机监控页（React 原生，无 iframe）；位于「对话」「轨迹」之后（order 20）；含主机/传感器/CPU/内存/磁盘/网络/systemd 服务/进程 Top/journal/容器；tab 激活时隐藏输入卡；字体/配色/背景跟随主题与自定义字体；`themeEnabled=false` 仍可用；空白/Hero 会话不显示 tab 条；设置页总开关关闭后入口消失 | `conversation.view` slot id `oh-my-jing-monitor`；根 `.dsh-jing-mon-view`（`data-dsh-jing-monitor-view`，0.4 起不再使用 `data-conversation-composer-overlay`），内层 `.dsh-jing-mon-scroll`；locale ns `systemMonitor` |
| **监控侧栏迷你条** | 侧栏监控、迷你状态、sidebar mini | 左侧栏底部不可点击的监控状态行（CPU/TEMP/MEM/DISK/NET），与监控 tab 共用 snapshot 轮询；窄侧栏不显示；设置页「启用系统监控」关闭后隐藏 | `sidebar.footer.action` slot id `oh-my-jing-monitor-mini`；`.dsh-jing-mon-mini`（无 button/role/tabIndex） |
| **系统监控设置** | 系统监控开关、journalctl 开关、journal 权限、关注服务前缀 | 设置页第 8 组「系统监控」（两个开关默认关闭）：启用系统监控（隐藏/恢复 tab+迷你条，停止轮询，后台空闲 30s 暂停）；启用 journalctl 日志（控制查询与日志卡片；说明运行用户需在 systemd-journal 或 adm 组，否则 journalctl --user 仅当前用户日志）；关注的服务前缀（默认空=全部活动系统服务并隐藏全选复选框；配置前缀后默认筛选并显示「显示全部系统服务」） | `.dsh-jing-settings-group` 第 8 组；`.dsh-jing-focus-editor`；prefs `monitorEnabled`/`monitorJournal`/`monitorFocusServices` |
| **系统监控后端** | monitor API、只读监控服务、host monitor | Node Host 内置采集器与 owner-only 只读 API；不监听独立端口；历史 SQLite 在 `$DSH_HOME/oh-my-jing/monitor/history.sqlite3`；journal 权限不足时降级为 `scope:'user'` | Host `src/system-monitor/*`；路由前缀 `/oh-my-jing/monitor`（`api/snapshot|history|processes|journal`） |

## 6. 常见歧义速查

| 用户说 | 首选规范名称 | 备注 |
| --- | --- | --- |
| 运行行 / 运行状态行 / 输入框上面那行 | 运行行 | 若指会话流里被隐藏的原生节点，说「宿主运行行」 |
| 运行行那个图标 / 运行图标 | 运行行图标 | 三套配色分别是鲸尾（深海蓝）/四角星（星界紫）/凸月（夜曲蓝），不是插件图标也不是设置导航图标 |
| 补充信息 / 附加信息 / 来源分组那几个 | 补充信息行（流程内） | 每轮过程区下方、过程行样式、默认折叠；主会话右上角会话面板不再重复显示补充信息（含旧条目也不在面板显示） |
| 某个来源那一组 / 来源分组 | 来源父分组 | 每轮过程区下方按 source 分组；标签/图标在设置页「来源显示配置」按 source 配置，未配置为 `<source>（N）`；子行展开后才出现 |
| 桌面角色 / 吉祥物在子agent窗口 | 桌面角色跟随活动输入卡（embedded） | 单只角色自动跟到新打开的 embedded 子代理输入卡，点击主输入卡后切回；不会同时出现两只 |
| 图标 | 需按位置说全：运行行图标 / 设置导航图标 / 插件图标 / 桌面角色 | 术语表 / README / 文档里的「图标」经常指不同对象；写需求或排查时请带限定词 |
| 思考/运行命令那一块 | 过程组 | 整个可折叠组；单个行说「过程成员行」/「思考行」/「命令行」 |
| 过程行 | 过程成员行 或 过程组？（需结合上下文） | 建议直接说「过程组（整块）」或「过程成员行」；「过程区上方」= 过程组内容首部 |
| 输入框 | 输入卡（整张）/ 输入区（编辑区）/ 输入胶囊（外壳） | 见第 4 节；提光标动画时目标通常是输入区 |
| 底栏 | 输入卡工具行 或 dock 统计栏 | 卡片内按钮行 vs 卡片下一行统计；不要混用 |
| 对话面板 / 会话面板 | 对话流面板（视觉层）或 右侧会话面板（DSH 信息面板） | 前者是主题画的容器外观，后者在右侧栏；当前「补充信息」只在流程区，不在会话面板；说「右侧栏」指整个右侧区域 |
| 子agent那里 | 嵌入式子代理聊天（右侧栏） | 与主会话 `variant="main"` 隔离；运行行/输入框/吉祥物/流程内补充信息均按该会话独立实例主题化 |
| 角色 / 宠物 | 桌面角色（mascot） | 「角色包」是导入素材包；「角色」不要与人格/会话角色混用 |
| 用时 | 用时前缀 | 运行行开头的 `用时 X分Y秒，`；不带动画 |
| 光标 | 输入光标 / 光标层 | 不是鼠标指针；设置里的「光标动画 / 光标形状 / 光标颜色」指它 |

## 7. 维护约定

1. 新增用户可见区域、自有 `data-dsh-jing-*` / `dsh-jing-*` 类名或新的常用口语别名时，在对应表格加一行（规范名 + 别名 + 锚点）。
2. 规范名称一旦被 `AGENTS.md`/docs/测试引用，优先改说明而不是改名；确需改名则同步更新本文件、相关 docs 与测试选择器。
3. 精确 DOM 契约（宿主选择器、各版本核对状态）写在 [chat-dom-contract.md](chat-dom-contract.md)，本文件只做术语映射与快速定位，避免两处大段重复。
4. 用户使用新口头称呼时，先按本表映射；映射不到且意图不明时问一句确认，再把新称呼补进本表。
