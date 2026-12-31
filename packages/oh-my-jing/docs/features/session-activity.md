# 会话补充信息（session-activity）

> 任意生产方通过 `sessionActivity.upsert(...)` 写入条目；服务/RPC/存储/容量、按轮归属与生产方写入契约见 [session-activity-contract.md](../reference/session-activity-contract.md)。本文件描述展示行为与排障。

## 展示区域

每轮过程区下方（流程内行）是唯一 UI 入口；主会话右上角会话面板不注册「补充信息」活动源，也不统计其 running/attention；DSH 自带的「环境」「子智能体」及其他插件活动源不受影响。无 `turn` 的条目仅存储、不显示。

### 每轮过程区下方（流程内行）

- **主位置**：该轮最后一个过程组 `[data-step-process]` → `[data-step-process-body]` → `[data-step-process-content]` 的**末尾**（思考/工具/运行命令行下方、回答上方），随过程组折叠/展开自然隐藏。
- **无过程组兜底**：某轮没有 `[data-step-process]`（例如没有 reasoning/context 过程组的纯工具轮次）时，在该轮首条 `[data-chat-flow-kind="assistant-step"]` 前挂一个直接属于对话流的 `.session-activity-flow`（带 `data-session-activity-standalone`）；该轮后续出现过程组时自动迁回过程内容末尾；主会话与 embedded 各自在自己的 flow 内查找锚点。块标注 `data-session-activity-turn="<turn>"`。
- **按 source 通用分组、防刷屏与自动折叠**：同一 Turn 内**按 source 分组**——同一 source 的所有条目折成一个父分组行（单一来源只有 1 条时也成组），组按该 source 首条出现时间排序；`data-session-activity-group="<source>"`。分组文案/图标由设置页「**补充信息 → 来源显示配置**」按 source 配置（`activitySources: [{source, label, icon}]`；icon ∈ `auto|sparkle|terminal|file|memory|web|bolt`）：配置了 label 显示「`label`（N）」，否则显示「`<source>`（N）」（locale key `group.generic`）；分组 icon 非 auto 时用配置值，auto 时对首条条目按「合法 `item.icon` → 工具图标规则 → `bolt`」解析。**子行图标解析顺序**：合法 `item.icon` → 设置页「补充信息 → 工具图标规则」`activityIconRules: [{match, icon}]`（按 `item.text` 首段工具名匹配：精确名称或以 `*` 结尾的前缀，列表顺序先匹配先生效，icon 取 `sparkle|terminal|file|memory|web|bolt`）→ `bolt`；不使用分组 icon。**模型处理期间所有来源父分组默认展开**（即使该来源自己的条目已经 done）：当前轮存在未关闭过程组（header `[data-shimmer]`）、流尾思考运行中（`[data-variant="think"][data-state="running"]`）、最新轮尚未出现回答行且运行行活动（`[data-chat-running]:not([data-holding])`）时视为处理中；展开期间自动滚动到分组内部滚动区底部，保持最新子条目可见；**只有回答行（flow 顶层、`data-chat-flow-kind="assistant-step"` 且非 `data-chat-group-part="reasoning"`）正在流式输出（`[data-streaming]`）时才自动折叠**（不依赖 `data-turn-process-member`，`verbose` 与 `foldedReplies=final` 同样适用）；轮次关闭（`data-chat-flow-kind="turn-tail"`）视为非处理中；中途过渡文字输出完后继续工具/思考会重新展开；活跃子条目在回答已流式输出或轮次结束后才完成时，若此时会话仍跟随尾部（`[data-chat-following-tail]` 或距底部 ≤25px），来源组保持展开，避免收起上方内容使 `scrollHeight` 变小、会话向上滚动；离开尾部、进入下一轮或用户手动折叠后仍可收起；重绘块 DOM 时保留外层滚动位置（补偿 WebKit `replaceChildren` 期间的临时滚动夹取）；单-step 外部桥接边界：来源整轮是单个 assistant-step（如外部 ACP 桥接会话；ACP 桥接为外部协议/插件，非本项目提供、非依赖、可选），过渡文字后直接执行 ACP 内部工具且没有新思考块或开放过程组时，宿主 DOM 无法区分「过渡文字后执行工具」与「最终回答输出中」，此时仅靠该来源 running/attention/waiting 子条目强制展开（新轮运行态会立即唤醒空闲轮询并切到 1.5s）；任一条目 running/attention/waiting 时仍会强制展开该来源组（即使回合信号不可用）；用户点击分组可手动覆盖：手动收起在同一来源组生命周期内保留（处理中↔回答切换不清除），自动展开状态切换时清除手动展开覆盖；展开组后才懒创建子行，子行每条仍默认折叠；子行文本用 `item.text`（不加「补充信息 ·」前缀），组内不显示散落平铺的其他来源行。
- **无状态点、运行流光**：行/分组不绘制状态圆点；`status === 'running'` 的单条行、以及含任一 running 条目的分组行给摘要文字加 2.2s 流光（`data-running` + `session-activity-shimmer`，叶子 span 上 `background-clip:text`），`prefers-reduced-motion` 关闭流光；`attention/waiting/failed` 等状态由右侧 `statusText`/meta 表达。
- **样式与图标**：与过程行一致的紧凑全宽 disclosure 行（无卡片边框/背景；`leading 16px 图标盒 + 文本 + statusText·HH:mm`，无状态点；字号/行高跟随 `--dsh-content-font-size` 与 `--dsh-content-font-delta`；`process-column` 下单列 12px 内边距、36px 行高、行间分隔线，并补齐过程行与本块之间的首条分隔线）。**leading 图标遵循会话流 `DisclosureRow` 行为**：收起时显示图标（父分组图标取来源配置，`auto` 时取首条条目的合法 `item.icon` 否则 `bolt`；子条目只使用合法 `item.icon`，缺失/非法回退 `bolt`，不按工具名硬编码），鼠标悬停（`@media (hover:hover)`）图标淡出换成向下箭头，展开时固定显示向上箭头；`prefers-reduced-motion` 关闭 icon/chevron 透明度过渡。
- **默认折叠、详情与动画**：分组按上条自动/手动规则；所有子行默认折叠；详情首次展开时才填充（懒渲染）；展开态 key 带类型前缀（`group|…` / `item|…`）互不碰撞。分组体与详情都使用统一的 `.session-activity-collapse` 网格折叠容器：外层 `display:grid; grid-template-rows:0fr; opacity:0`，展开加 `data-open` 过渡到 `1fr/1`（高度 180ms、透明度 160ms）；内容在内层 `overflow:hidden; min-height:0`；收起时设 `inert` 防止焦点进入；`prefers-reduced-motion` 关闭过渡；自动展开/折叠（处理开始→回答开始输出）也走同一过渡（挂载后下一帧切 `data-open`）。内容保留在 DOM 中以便反向动画，重绘时按条目保存并恢复 `.session-activity-lines` 的 `scrollTop`。
- **来源父分组高度**（所有 source 共用）：展开时 `.session-activity-flow-group-items[data-open] > .session-activity-flow-group-inner` 使用与**思考流裁切窗口**一致的 `max-height: 280px`（对应 `CAP_PX = 280`；手机端取 `min(var(--dsh-design-session-group-max, 280px), var(--dsh-jing-m-content-max, min(40dvh, 260px)))`）、`overflow-y: auto`、`overscroll-behavior-y: auto`、`scrollbar-gutter: stable`，子行容器 `padding-right: 12px`（窄屏 10px）避免子条目与滚动条贴边；超出在分组内部滚动；收起仍由外层 `grid-template-rows:0fr` 动画处理。子条目详情块不受影响（仍为 `min(260px, 35vh)` / 窄屏 `min(200px, var(--dsh-jing-m-content-max, min(40dvh, 260px)))` 独立滚动）。
- **详情排版**：显示 `来源: <source>` + `description`（过滤掉与 `lines` 逐字相同的行，避免生产方重复同一行）+ `lines`。存在多行或超长行（任一行含换行或长度 >200）时，`lines` 放进 `.session-activity-lines` 等宽块（`--ds-font-family-code`/`--dsw-font-mono` 回退、`white-space:pre-wrap`、`overflow-wrap:anywhere`、`max-height:min(260px,35vh)`、`overflow:auto`、`overscroll-behavior:auto`，窄屏高度 200px）；短元信息保持普通行。`.session-activity-details` 有 `min-width:0; max-width:100%; box-sizing:border-box`，窄屏/右侧面板不横向撑爆。
- **多会话**：流程块同时作用于 `variant="main"` 的主会话与右侧栏 `variant="embedded"` 的子代理会话（生产方写入的任意 source 条目），每个 `[data-conversation-content]` 按自己的 `data-conversation-session` 独立订阅 store、独立管理块/折叠态/scrollTop/兜底锚点；embedded 只订阅子会话自己的 RPC，不会把主会话条目混进来；其他 variant 不处理。
- **交互**：点击处理 `preventDefault/stopPropagation`，不触发展开过程组；全部 `textContent` 构建防 XSS（图标为固定内联 SVG 白名单）；`prefers-reduced-motion` 关闭图标/折叠过渡；locale 变化重绘；无条目清理块与订阅；MutationObserver 忽略自有 `.session-activity-flow` 节点；会话切换/侧栏关闭时清理订阅与块。
- **性能**：store 内容变化递增 `aggregate.version()`，流程块用 `version|localeEpoch|turnKey|turnActive` 做 O(1) 重绘判定（回合/流式状态变化也会触发重绘），不每帧对全部 items 做 `JSON.stringify`；折叠详情不预生成。
- **主题关闭**：`themeEnabled=false` 时本功能仍可用：`client.js` 在主题总开关之外创建 activity store/flow；样式独立 `<style id="session-activity-panel-style">`，只有 `process-column` 增量规则挂在 `body[data-oh-my-jing]` 下。

## 测试与限制

- 测试：`test/session-activity-unit.test.mjs`、`test/session-activity-groups.mjs`、`test/session-activity-autofold.mjs`、`test/session-activity-scroll.mjs`、`test/embedded.mjs`、`test/settings.mjs`（覆盖来源配置与工具图标规则的增/改/删、重复拒绝与持久化）；基线见 [测试指南](../guides/testing.md)。
- 未验证：4 档过程展示模式全组合、历史分页 `loadOlder`、真实生产方长流程 `running→attention→done`、手机 320–390px 触控滚动实机观感。

## 排障与迁移

- 若另有插件已提供同名 `sessionActivity` 服务（外部插件，非本项目提供、非依赖），整合版会让位并在日志提示 `sessionActivity already provided; skipping integrated session-activity`；在插件管理停用其中一个并重启宿主即可。
- 数据无需迁移（存储位置、容量与 RPC 见 [session-activity-contract.md](../reference/session-activity-contract.md)）；改 `index.js` 或 `src/session-activity/*` 后需重启 DSH 宿主（`dsh-hmr` 只覆盖客户端）。
- 用户口语「补充信息 / 附加信息 / 来源分组 / 某个来源那一组」按 [ui-glossary.md](../reference/ui-glossary.md) 映射到「补充信息行（流程内）」或「来源父分组」。
