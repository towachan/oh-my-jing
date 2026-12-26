# UI 术语与组件命名表

> 用途：统一用户口语与代码/文档里的叫法，避免「运行行」「过程行」「输入框」「底栏」这类说法在不同人那里指到不同位置。  
> **本文件是 UI 术语的唯一来源**；具体 DOM 选择器契约仍以 [chat-dom-contract.md](chat-dom-contract.md) 为准，功能说明见 [docs/features/](../features)。新增 UI 区域、新的自有 `data-*`/class 或用户常用别名时，同步更新本表。  
> 核对基线：DSH 0.3.0-rc.4；0.4 升级后复核 DOM 锚点。

## 1. 运行状态相关

| 规范名称 | 常见说法 / 别名 | 指什么 | DOM / 代码锚点 |
| --- | --- | --- | --- |
| **镜像运行行** | 运行行、运行状态行、输入框上面那行、输入卡上方状态行 | 主题把**本会话**的宿主运行行镜像到本会话**输入卡上方左侧**的可见一行：图标 + 用时前缀 + 活动词 + 尾部 `···` + 超时徽标。主会话与右侧栏 embedded 子代理会话各自一份、互不共享状态；**默认说「运行行」时指可见这份**，除非明确说「宿主运行行」 | `[data-dsh-jing-composer-status]`（主/嵌入会话各自 seat 首行）；文字 `.dsh-jing-composer-status-text`；图标 `.dsh-jing-composer-status-icon`；活动词 `.dsh-jing-composer-status-word`；隐藏宿主行 `[data-dsh-jing-composer-running]` |
| **运行行图标** | 运行图标、运行行图标、状态图标、鲸尾图标、星芒/星星图标、月亮/弦月图标 | 镜像运行行最左侧的 24px 图标（从宿主运行行 `[class*="_runningIcon"]` 克隆到 `.dsh-jing-composer-status-icon`）。**按配色三选一**：深海蓝=宿主鲸尾（`RunningWhaleTail`）；星界紫=四角星/星芒线条（`::before` mask，2.2s 微闪）；夜曲蓝=凸月/弦月线条（`::before` mask，2.6s 轻浮）。颜色跟随「运行状态颜色」`runningColor` 的 `--dsh-jing-running-color`（发送按钮色/链接色/暖金色/次文字）；`prefers-reduced-motion` 关闭微动。宿主行隐藏但图标节点仍会被克隆。**不是**设置导航图标/插件图标/右下角线绘 | 镜像容器 `.dsh-jing-composer-status-icon`；克隆的宿主图标 `[class*="_runningIcon"]`；宿主原图标 `[data-chat-running] [class*="_runningIcon"]`；mask 变量 `--dsh-jing-running-mask`；动画 `dsh-jing-icon-twinkle` / `dsh-jing-icon-float`；颜色 `--dsh-jing-running-color` |
| **宿主运行行** | DSH 运行行、原运行行、隐藏宿主行 | DSH 自己的 `[data-chat-running]` 节点。主题启用时它在对话流内被隐藏，但继续计时/轮换/更新，是镜像行的数据源 | `[data-chat-running]`（`[data-dsh-jing-composer-running]` 内容上隐藏）；图标 `[class*="_runningIcon"]`；文字 `[class*="_runningText"]`；活动词 span `[data-dsh-jing-status-word]`；目标词属性 `data-dsh-jing-status-target` |
| **活动词** | 行动词、当前行动、运行文案、深度求索中/正在运行命令… | 运行行里随当前动作变化的文字（`深度求索中`、`正在运行命令：…`、`正在读取…` 等）。镜像行只让**活动词**上下滚动；用时与尾部 `···` 保持静态 | `.dsh-jing-composer-status-word`（镜像）；`[data-dsh-jing-status-word]`（宿主）；目标词 `data-dsh-jing-status-target`（宿主行属性） |
| **用时前缀** | 用时、运行时间、用时多少分多少秒、X分Y秒 | 镜像运行行最前面的耗时片段，显示为 `用时 4秒，`（超过 60 秒为 `用时 1分2秒，`）。时钟持续更新，但只改静态前缀，不参与滚动。宿主原文仍在活动词后缀，仅镜像重排 | `.dsh-jing-composer-status-text` 的前导文本节点；代码 `formatMirrorParts` |
| **运行行尾部省略号** | 三个点、···、省略号 | 镜像运行行末尾的静态 `···`（宿主运行行原有） | `.dsh-jing-composer-status-text` 的后缀文本节点 |
| **等待徽标 / 超时徽标** | 暂未响应、超时徽标、等待徽标、「No response yet」 | 运行行空闲 ≥10 秒后显示的小徽标；镜像运行行内也有对应徽标 | 宿主 `[data-dsh-jing-wait-badge]`；镜像 `[data-dsh-jing-composer-badge]`；样式 `.dsh-jing-wait-badge` |

> 不要用「运行行」指过程行里的「运行命令」行；那是下文的**过程成员行**（命令行）。「用时」在镜像运行行前缀，不再跟在活动词后面。

## 2. 过程区（思考 / 工具 / 运行命令行）

| 规范名称 | 常见说法 / 别名 | 指什么 | DOM / 代码锚点 |
| --- | --- | --- | --- |
| **过程组** | 过程区、过程块、过程折叠块、思考/运行命令那一块、过程行区域 | 一轮中承载过程内容的整组：过程组标题 + 可折叠过程体 + 内容行。可整组折叠；一轮可能有一个或多个过程组，也可能没有 | `[data-step-process]`（`ChatGroupSeat` 根）；`data-chat-turn` 标轮次；`data-chat-group-key` |
| **过程组标题** | 过程标题、过程头、「执行了命令 / 正在运行命令 · …」那行 | 过程组自己的可点击折叠标题（`ProcessGroupHeader`）：活动图标 + 标题 + 箭头；`aria-expanded` 表示内容是否展开。非分组/最新轮次时该标题可能被宿主隐藏 | `[data-step-process] > div > button[aria-expanded]`；标题按钮带 `data-process-activity` |
| **过程体** | 过程内容区、可折叠体 | 过程组标题下方由宿主用 `hidden="until-found"` 折叠/展开的区域，含过程内容 | `[data-step-process-body]` |
| **过程成员区 / 过程内容** | 过程内容、成员容器、思考/运行命令列表 | 过程体内实际列出成员行的容器；主题 `process-column` 的作用范围 | `[data-step-process-content]`（同时带 `data-chat-flow=""`，选择器需用 `:not([data-step-process-content])` 排除） |
| **过程成员行 / 过程行** | 思考行、思考块、命令行、运行命令行、工具行、上下文行 | 过程区里的单个成员行：思考（reasoning）、工具调用、命令/运行命令、上下文注入等；可单独折叠/展开 | 成员行本身 `[data-chat-flow-kind]`（如 `assistant-step`/`tool-call`/`context` 等）与 `[data-variant="think"]`、`[data-variant="bash"]`/`[data-variant="others"]`、`[data-disclosure-row]`；外层带 `data-turn-process-member`、`data-turn-process-hidden` |
| **思考行** | 思考、reasoning、思考折叠行、思考标题、思考流 | 过程组里的思考成员行：折叠标题 + 展开正文；主题对思考流做窗口裁切与字号/竖线强调 | `[data-variant="think"]`；展开状态 `[data-expanded]`、`[data-open]`；正文 `[data-disclosure-header]` 后续、`[data-markdown-variant]` |
| **命令行 / 运行命令行** | 运行命令、bash 行、终端输出、命令块 | 过程组里执行命令的成员行/命令体；**不是**顶部镜像运行行 | `[data-variant="bash"]` / `[data-variant="others"]` 及 `pre`；过程组内 `[data-chat-flow-kind]` 行 |
| **外层 Turn 过程标题** | 「已完成，用时 6秒」那行、Turn 过程行 | 阶段/轮次结束后位于过程组**上方**的 Turn 级过程折叠标题（`TurnProcessNodeView`）；Turn 未关闭时不渲染；与过程组自己的标题不是同一节点 | `[data-chat-flow-kind="turn-process"]`；内部 `data-turn-process`、`button[aria-expanded]` |
| **过程组计数摘要** | 过程摘要、计数条、「X 次思考 / Y 次工具」 | 过程组标题里按类别统计的摘要与数字滚动（计数替换/滚动动画） | `.dsh-jing-process-summary`、`.dsh-jing-process-summary-roll` 等（由 `installProcessSummary` 注入） |
| **补充信息行（流程内）** | 补充信息、附加信息、session-activity、来源分组、过程行下方的信息、过程区下方那行 | 每轮过程区**下方**的补充信息 disclosure 行（整合自 独立补充信息插件）：位于该轮最后一个过程组的 `[data-step-process-content]` 末尾（思考/运行命令行下方、回答上方）；无过程组的轮次兜底挂在对话流该轮首条 assistant-step 前；样式同过程行（无卡片底/边框、紧凑 disclosure 行、leading 图标+文本+statusText·时间，**无状态点**，悬停图标变向下箭头/展开显示向上箭头；running 摘要文字带流光）；默认折叠，点击展开来源与详情（description 与 lines 去重；多行/长输出用等宽滚动块）；分组体/详情使用 `.session-activity-collapse` 网格 0fr↔1fr + 透明度过渡，收起 `inert`；只显示归属该 `turn` 的条目（旧条目不重复）；随过程组折叠隐藏；主会话右上角会话面板不再显示补充信息分区（避免重复） | 行块 `.session-activity-flow`（`[data-session-activity-flow]`、`data-session-activity-turn`；兜底独立块 `data-session-activity-standalone`）；单条 `.session-activity-flow-item`（`[data-session-activity-item]`）；摘要 `.session-activity-flow-summary`；详情 `.session-activity-details`（流程内带 `.session-activity-collapse` + `data-open` + 内层 `.session-activity-collapse-inner`）；等宽块 `.session-activity-lines`；leading `.session-activity-flow-leading/-icon/-chevron-down/-chevron-up`；`[data-running]` 流光；无状态点 |
| **补充信息来源配置** | 来源配置、source 配置、来源显示配置 | 设置页第 9 组「补充信息」：为某个 source 设置分组显示标签与图标（auto/sparkle/terminal/file/memory/web/bolt），也可移除；最多 16 条、source 不重复。未配置的 source 按默认显示 | `.dsh-jing-activity-config`；`.dsh-jing-activity-row`；`.dsh-jing-activity-add`；prefs `activitySources` |
| **工具图标规则** | 子条目图标、工具名图标、图标规则 | 设置页第 9 组「补充信息 → 工具图标规则」：按条目 text 首段工具名匹配图标（精确或用尾 `*` 前缀；先匹配先生效；最多 32 条、去重）；优先级合法 `item.icon` > 规则 > `bolt` | `.dsh-jing-activity-rules`；`.dsh-jing-activity-rule-add`；prefs `activityIconRules: [{match,icon}]` |
| **来源父分组** | 来源分组、补充信息分组 | 同一 Turn 内**按 `source` 通用分组**：同一来源的条目折成一个分组行（即使 1 条也成组），组按该 source 首条时间排序；标签/图标来自设置页「补充信息 → 来源显示配置」（按 source 配置 label/icon），未配置显示「`<source>`（N）」，图标按首条「item.icon→工具图标规则→bolt」解析；**运行中（含任一 running/attention/waiting 子条目）自动展开，全部结束后自动折叠**；用户可手动开关，活动状态切换时恢复自动规则；分组无状态点，含 running 子条目时摘要文字显示流光；**模型处理期间父分组默认展开并自动滚动到底部，回答开始输出即自动折叠**；子行懒生成且默认折叠；展开高度上限 280px（与思考流窗口一致）内部滚动，子行右侧留 12px（窄屏 10px）内边距避免贴滚动条；主会话右上角会话面板不再重复显示 | `.session-activity-flow-group`（`data-session-activity-group="<source>"`）；分组摘要 `[data-running]`/`[data-status]`；子行容器 `.session-activity-flow-group-items`（折叠 `.session-activity-collapse`，`data-open`；内层 `.session-activity-flow-group-inner` 展开 `max-height:280px;overflow-y:auto`）；locale key `group.generic`；prefs `activitySources: [{source,label,icon}]` |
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
| **嵌入式子代理聊天** | 子agent那里、右侧子代理会话、子会话、embedded chat | 右侧栏中嵌入的子代理/子会话聊天视图，使用单独会话 ID，与主会话隔离。**主题会为它应用自己的运行行镜像、输入框重绘与桌面角色跟随**（与主会话独立实例）；流程内补充信息行（session-activity）也按它自己的 `data-conversation-session` 订阅并显示（任意生产方条目，与主会话互不串台）；会话面板不再有补充信息分区 | `[data-conversation-content][data-conversation-variant="embedded"][data-content-phase="active"]`；`[data-sidebar-chat]`；带自己的 `data-conversation-session` |
| **用户气泡 / 用户消息** | 用户消息、我的消息、发送的灰色气泡、提问气泡 | 用户发出的消息行里的气泡（78% 右对齐、主题配色平涂、左上暖金 L 角标）；不是助手回答 | `[data-message-bubble]`（用户消息行内）；样式变量 `--dsh-jing-bubble-*` |
| **助手回答 / 正文** | 回复、回答、正文、Markdown 正文、流式回答 | 模型输出正文（Markdown）；流式期间带 `[data-streaming]`，`chat-reveal` 对其中新文字做淡入；不是思考正文 | 助手消息 row 内的 Markdown 正文；流式根 `[data-streaming]` |
| **消息操作行 / 回合尾部** | 复制/重试那一排、回答下面的按钮、回合操作 | 助手回答/回合结束后的操作按钮或尾部卡片 | `[data-chat-flow-kind="turn-tail"]`；`conversation.chat.turnTail` / `conversation.chat.assistant-actions` 槽 |
| **提问卡片** | 问题卡、提问卡、选择卡、其他输入框 | DSH 的模型提问卡片（单选/多选/其他/提交）；主题默认搬到对话流末尾并重绘；手机卡头有手动展开/收起回答按钮（全屏态） | 原 frame `[data-question-key]`；主题搬迁项 `.dsh-jing-question-flow-item`；卡片 surface `[data-dsh-jing-question-surface]`；展开按钮 `[data-dsh-jing-question-expand]`（`aria-expanded`）；全屏态 `.dsh-jing-question-flow-item[data-dsh-jing-question-full]` + `--dsh-jing-question-full-top/left/width/height`；开关 `body[data-dsh-jing-question-card]` |
| **回到底部按钮** | 回到底部、滚动底部、to bottom | 会话滚动后出现的回到底部按钮；无稳定 data 属性，多语言下靠 aria-label 定位 | `aria-label`「回到底部」/「Back to bottom」；主题 `installFollowTail` 负责定位避让 |

## 4. 输入框（composer）与底栏

| 规范名称 | 常见说法 / 别名 | 指什么 | DOM / 代码锚点 |
| --- | --- | --- | --- |
| **输入卡** | 输入框、输入框卡片、composer 卡片、底部输入框 | 整个输入组件卡片（含编辑区、按钮、工具栏/底栏、附件等）；说「输入框」有歧义时优先用输入卡 | `[data-composer-card]`；直接父级 InputBar `.root`；主题对话页根标记 `data-dsh-jing-composer-root="conversation"` |
| **输入区 / 编辑区** | 输入框、输入区域、编辑器、草稿区、Lexical 编辑器 | 可打字的内容编辑区域（`contenteditable`），不含按钮/工具栏 | `[data-composer-input]`；输入壳 `[data-input-scroll]`；光标动画的目标 |
| **输入胶囊 / 输入壳** | 胶囊、输入胶囊、对话页胶囊、输入框圆角框 | 对话页输入重绘后的胶囊外壳（画背景/边框/聚焦环），包着编辑区和内嵌发送/停止按钮 | `[data-input-scroll]`（位于 `[data-composer-card]` 内；首页 hero 不套此胶囊） |
| **输入卡座位 / 座位** | seat、composer seat、底部座位区 | 包住「镜像运行行 + 输入卡 + dock」的底部区域；有状态行时 padding-top 8px；面板底边 clamp 到 seat.top-1 | `[data-composer-seat]`；主题 `data-dsh-jing-composer-scope` 影响其内样式 |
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
| **主题设置页 / Oh My Jing 设置** | 设置页、主题设置、插件设置、Oh My Jing 设置 | DSH 设置弹窗里 `settings.section` id `oh-my-jing` 的整页内容（也在插件详情页内联显示）；包含主题外观/配色方案/字体/输入框/聊天区动效/阅读与滚动/桌面角色/系统监控/补充信息/调试 10 组 | `.dsh-jing-settings`；分组 `.dsh-jing-settings-group`；导航图标 `.dsh-jing-settings-nav-icon`；详见 docs/features/settings.md |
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
| **手机调试读数 HUD** | 调试徽章、读数浮层、debug HUD | 地址带 `#oh-my-jing-debug` 或设置页「调试 → 显示调试读数」（`debugHud`）开启时显示的页面内只读诊断浮层（meta/env/visual/css/rects），点「关闭」会同步关闭设置开关并清 hash（关设置开关也移除）；不常驻 UI，宽度上限 `min(64vw, 280px)` 不遮设置右上关闭按钮；top/max-height 跟随 `--dsh-jing-vv-top/height`，键盘弹起仍在可见带内可滚动 | `.dsh-jing-debug-hud`（`data-dsh-jing-debug`）、`.dsh-jing-debug-hud-text`、`.dsh-jing-debug-hud-close`；prefs `debugHud` |
| **玻璃 / 扁平化** | 毛玻璃、玻璃、玻璃面板、扁平、零阴影 | 主题视觉约束：侧栏/面板保留玻璃模糊，面板/卡片/输入卡零模糊投影、1px 实线边框，focus 仅边框+顶部 1px 高光 | 见 docs/features/theme.md；样式在 `client.js` `CHAT_STYLE` |

| 规范名称 | 常见口语/别名 | 指代 | 锚点 |
| --- | --- | --- | --- |
| **系统监控（tab）** | 监控、系统监控、System Monitor、Monitor | 对话视图标签栏中的只读主机监控页（React 原生，无 iframe）；位于「对话」「轨迹」之后（order 20）；含主机/传感器/CPU/内存/磁盘/网络/systemd 服务/进程 Top/journal/容器；tab 激活时隐藏输入卡；字体/配色/背景跟随主题与自定义字体；`themeEnabled=false` 仍可用；空白/Hero 会话不显示 tab 条；设置页总开关关闭后入口消失 | `conversation.view` slot id `oh-my-jing-monitor`；根 `.dsh-jing-mon-view`（`data-dsh-jing-monitor-view`，0.4 起不再使用 `data-conversation-composer-overlay`），内层 `.dsh-jing-mon-scroll`；locale ns `systemMonitor` |
| **监控侧栏迷你条** | 侧栏监控、迷你状态、sidebar mini | 左侧栏底部不可点击的监控状态行（CPU/TEMP/MEM/DISK/NET），与监控 tab 共用 snapshot 轮询；窄侧栏不显示；设置页「启用系统监控」关闭后隐藏 | `sidebar.footer.action` slot id `oh-my-jing-monitor-mini`；`.dsh-jing-mon-mini`（无 button/role/tabIndex） |
| **系统监控设置** | 系统监控开关、journalctl 开关、journal 权限、关注服务前缀 | 设置页第 8 组「系统监控」（两个开关默认关闭）：启用系统监控（隐藏/恢复 tab+迷你条，停止轮询，后台空闲 30s 暂停）；启用 journalctl 日志（控制查询与日志卡片；说明运行用户需在 systemd-journal 或 adm 组，否则 journalctl --user 仅当前用户日志）；关注的服务前缀（默认空=全部活动系统服务并隐藏全选复选框；配置前缀后默认筛选并显示「显示全部系统服务」） | `.dsh-jing-settings-group` 第 8 组；`.dsh-jing-focus-editor`；prefs `monitorEnabled`/`monitorJournal`/`monitorFocusServices` |
| **系统监控后端** | monitor API、只读监控服务、host monitor | Node Host 内置采集器与 owner-only 只读 API；不监听独立端口；历史 SQLite 在 `$DSH_HOME/oh-my-jing/monitor/history.sqlite3`；journal 权限不足时降级为 `scope:'user'` | Host `src/system-monitor/*`；路由前缀 `/oh-my-jing/monitor`（`api/snapshot|history|processes|journal`） |

## 6. 常见歧义速查

| 用户说 | 首选规范名称 | 备注 |
| --- | --- | --- |
| 运行行 / 运行状态行 / 输入框上面那行 | 镜像运行行 | 若指会话流里被隐藏的原生节点，说「宿主运行行」 |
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
| 用时 | 用时前缀 | 镜像运行行开头的 `用时 X分Y秒，`；不带动画 |
| 光标 | 输入光标 / 光标层 | 不是鼠标指针；设置里的「光标动画 / 光标形状 / 光标颜色」指它 |

## 7. 维护约定

1. 新增用户可见区域、自有 `data-dsh-jing-*` / `dsh-jing-*` 类名或新的常用口语别名时，在对应表格加一行（规范名 + 别名 + 锚点）。
2. 规范名称一旦被 `AGENTS.md`/docs/测试引用，优先改说明而不是改名；确需改名则同步更新本文件、相关 docs 与测试选择器。
3. 精确 DOM 契约（宿主选择器、0.3/0.4 核对状态）写在 [chat-dom-contract.md](chat-dom-contract.md)，本文件只做术语映射与快速定位，避免两处大段重复。
4. 用户使用新口头称呼时，先按本表映射；映射不到且意图不明时问一句确认，再把新称呼补进本表。
