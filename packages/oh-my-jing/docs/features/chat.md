# 聊天区动效与阅读

> 对应代码在 `client.js` 的 install* 功能组；DOM 契约见 [docs/reference/chat-dom-contract.md](../reference/chat-dom-contract.md)，测试矩阵见 [docs/guides/testing.md](../guides/testing.md)。

## 滚动与跟随

- **会话切换滚动还原**：桌面/主会话切回已访问的 Session 时，宿主在布局阶段用尚未发布的列宽测量语义锚点，宽度变化会让段落重新折行并把落点算偏；`installSessionScrollAnchor` 在滚动时按 `[data-chat-anchor-key]` 记录当前会话的可见锚点行与相对偏移（跟随尾部时记空），切换后在 `--dsh-conversation-column-width` 已发布、布局稳定的一帧后重新对齐该锚点，避免两个会话的滚动位置互相串位；点击侧栏会话行/新会话前同步记录离场位置，尾部跟随状态不覆盖宿主行为。守卫：`test/session-scroll.mjs`。

- **chat-follow**：流式整列滑入（按真实 `scrollTop` 位移补偿、到达间隔自适应）；读者上滚即接管并停止滑入（`readerHoldUntil`）；被限高过程组内部追赶；「回到底部」按钮重定位到会话列/输入卡上方并按会话列与输入卡中心居中（不按跨右栏的 `[data-conversation-scroll]` 外框中心），同时向上避让状态行及输入 dock 槽内可见的建议/提示条；`runningPin`/`followTail` 与 `[data-composer-seat]` 联动；检测到外部插件 `dsh-chat-ux`（非本项目提供、非依赖；检测契约见 [chat-dom-contract.md](../reference/chat-dom-contract.md)）启用时让位。
- **回合结束贴底**：`installFoldGlide` 在过程组折叠/收起动画中恢复滚动位置时，若读者原本在跟随尾部（`data-chat-following-tail` 存在或距底 ≤25px）就落到当前最新 floor，而不是旧的 `savedTop`；否则回合结束时 turn-tail 行或任务卡/时间线 dock 同帧生长会把旧位置恢复，拉离底部并让宿主丢掉跟随状态（手机端会露出桌面式回到底部按钮）。
- **思考流窗口（stepped）**：展开的运行中思考正文限高 280px 并滚动最新行（手机端 `min(280px, 40% 可视高度, 260px)`；已完成的展开思考正文在手机端同样按 `min(40dvh, 260px)` 块内滚动）；`prefers-reduced-motion: reduce` 时仍保留高度上限，只关闭步进动画。
- **answerAnchor（opt-in）**：`answerAnchor: true` 时回答开始生成且读者在尾部，首行锚定在对话区顶部下方 12px（避免贴着顶部栏；可用 CSS 变量 `--dsh-jing-answer-anchor-gap` 调整 0–96px）；用户滚动即释放。

## 折叠与摘要

- **chat-fold / reasoningDisplay**：思考行运行中自动展开、结束后自动收起；三档 `stepped`（两行步进）/`continuous`/`collapsed`；思考流 280px 裁切窗口（手机端 min(280px, 40% 可视高度, 260px)；2 行/步、840ms 节奏）；过程组自动折叠与摘要（计数分项 160ms 滚动，放不下转紧凑式）；长消息折叠（320px + 渐隐 + 展开全文/收起）；宿主折叠动画、FLIP 与滚动位置补偿。
- **process-column（opt-in）**：设置「过程行布局」平铺（默认）/ 单列；单列把展开过程组画成 1px 边框 + 8px 圆角卡片，行间 0.5px 分隔线；手机端保持 36px 行节奏与无缝分隔（不套用平铺模式的 20px 紧凑行/2px 成员间距）；纯 CSS + body 属性，不改宿主 DOM。
- **手机端过程条目**：≤560px 下 turn/activity 标题、思考/运行/上下文行高与间距收紧（见 [mobile.md](mobile.md)）。

## 运行状态与输入反馈

- **chat-wait**：运行行计时、活动词轮换与等待徽标；空闲 ≥10s 显示「暂未响应」（运行行中紧跟可见运行文本、不贴行右端）；主会话与右侧栏 embedded 子代理会话各自独立实例（各自在 `conversation.input.dock` 槽位渲染自己的运行行，数据取本会话 `useSession(s => s.running)` 与 `useChat` 的回合时间线，活动词/等待徽标/计时按 `[data-conversation-content]` 隔离），主会话与子会话同时运行时互不抢占；宿主 `[data-chat-running]` 只在我们运行行存在时用 `:has([data-dsh-jing-composer-status])` 隐藏，不再作为数据源。主题把 composer 上方的全宽卡片——任务卡 `[data-testid="todo-panel"]`、目标卡 `[data-goal-bar]`、时间线任务卡 `.timeline-dock`——调到与输入卡同宽（`calc(100% - 32px)` 与 `--dsh-composer-card-max-width` 取小，居中）；目标卡内层条 `[data-goal-bar] > [class*="_bar"]` 与时间线内层条 `.timeline-dock > .timeline-dock-bar` 也设 `width:100%; max-width:none`，否则宽屏下外层到达卡片上限后内层仍减 `4×dock-inset` 而比输入卡缩进 16px；运行行容器与输入卡同宽，左内边距 10px，使图标/文字与任务面板头部图标/标题对齐（1400/390 实测偏移 ≤1px；`test/running-align.mjs` 覆盖任务卡对齐，`test/mobile-stream.mjs` 覆盖 1922 宽屏下目标卡/时间线卡含内层条的对齐）。`QueueDock`（`[data-queue-dock]`，贴在输入卡上沿的排队面板）仍沿用 DSH 原生附着样式，不带入同宽覆盖；`conversation.composer.dock`（Activity/Usage pill）在输入卡下方，overlay 槽（slash menu/command popup/feedback/read-aloud/drop）是卡内浮层，均不在这一组卡片里。运行行由活动词拆成静态前缀/后缀 + 可动画词段（活动词变化时旧词上移淡出 120ms、新词从下方进入 150ms，计时前缀与尾部 `···` 保持静止）；活动词来自 `[data-chat-flow]` 内运行/准备中的工具行状态，等待徽标与计时均由插件维护；**文字流光渐变必须挂在各叶子片段（用时/活动词/尾部）而不是父容器**：父容器 `background-clip:text` 会把透明子 span 的字形按未变换位置再画一遍，活动词 translateY 时出现「旧词/上层残影」，所以父容器只负责裁剪，叶子各自 `background-clip:text` + shimmer；outAnim 在切换文本前先 `cancel()` 移除旧填充层；时钟每秒更新不触发动画；`prefers-reduced-motion` 时直接换词不滚动。
- **chat-send**：发送后用户气泡入场：`flight`（默认，从输入框飞到目标位）或 `grow`。
- **chat-reveal**：流式新文字 CSS Custom Highlight 淡入（240ms/8 步/错峰 ≤24ms，不改写流式 DOM）。
- **运行行**：`createRunningStatusRow` 在 `conversation.input.dock` 槽位渲染到输入卡上方左侧，由会话状态驱动（不依赖宿主运行行）；图标按配色切换（鲸尾动画 / 空四角星 / 空凸月）；运行颜色见 [theme.md](theme.md#运行状态行与底栏动态配色)。

## 提问卡片

- **question-card**（默认开）：把模型提问卡片搬到对话流末尾并重绘（标题带、选项/单选/多选、自定义「其他」、跳过/提交、已回答状态）；保留最小化/关闭/倒计时；不抢读者滚动位置；关闭开关恢复宿主卡片；纯 CSS `:has()` 处理 fallback 输入框显示。
