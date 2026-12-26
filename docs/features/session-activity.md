# 会话补充信息（session-activity，已整合入本插件）

> 2026-12-25 从独立仓库 独立补充信息插件 整合进 `oh-my-jing`。Host 服务/RPC/存储与客户端过程区下方补充信息行都在本插件内（会话面板的「补充信息」活动源于 2026-12-26 按用户要求移除，避免与流程区重复）。条目按 `source` 通用接入，任意生产方调用 `sessionActivity.upsert(...)` 即可显示，完整契约见下文「生产方写入契约」。

## 它是什么

插件生产方在无法写入 Session 事件流时，用宿主服务记录最小展示条目：

```js
ctx.get('sessionActivity')?.upsert(sessionId, {
  id, source, status, text, time, icon?, statusText?, description?, lines?, durationMs?,
})
```

- `status`：`running | attention | waiting | done | failed | canceled | inactive`（美式 `canceled`；生产方负责归一化，如 `cancelled→canceled`）。
- 每个 `upsert` 是**整条替换**：可选字段未传就会消失；`time` 是快照归属依据，更新状态时必须继续传最初开始时间 `startedAt`，不要改成当前时间。
- 存储：`$DSH_HOME/state/session-activity/<sessionId>.json`（旧路径，旧数据直接可用）；同会话串行原子写（临时文件 + rename，0600/0700）；损坏文件 `.corrupt-*` 备份；跨进程 `runId` 把陈旧 active 条目降为 `canceled`；全局磁盘 ≤500 会话按 mtime 淘汰，内存状态 LRU ≤64（与磁盘上限解耦）。
- Host 入口：`src/session-activity/{config,store,rpc,turns,util}.js`；`index.js` 提供 `sessionActivity` 服务（`upsert/list`）并注册 **owner-only** Connection RPC `/session-activity`（只读 `list`）。若检测到已有 `sessionActivity` 服务（旧插件仍在场），整合版暂时让位并只记日志。
- 条目不写入 Session 事件、不调用 `appendPluginRecord`，不依赖 DSH 官方未承诺的 slot。

## 容量与校验上限（当前默认值）

| 项 | 上限 |
| --- | --- |
| 单条 item（`JSON.stringify` 后 UTF-8 字节，含字段名/转义） | **32 KiB** |
| 单会话条目数 / JSON 字节 | **500 条 / 1 MiB** |
| 全局磁盘会话文件 | 500（按 mtime 淘汰） |
| `id` / `source` | 200 / 64 字符，单行 |
| `icon` | 可选；1–32 字符 `[a-z0-9_-]`；非法忽略；预算不足时先删除 |
| `text` / `statusText` | 300 / 120 字符，单行（空白折叠） |
| `description` | ≤8 条 × 300 字符，单行 |
| `lines` | ≤64 条 × 16,384 字符，**保留换行与前导缩进**（仅归一化 CRLF、去尾部空白） |
| `durationMs` | 非负有限数，取整 |

- **预算内降载**：先按 UTF-8 字节截断 `lines` 末尾条目的尾部（加 `…`），仍超再处理 `description`；如仍超先删除可选 `icon`，再截短 `text`；不再因为超几十字节就整条丢弃 `run_command` 输出。
- **按 source 公平淘汰**：`trimItems` 分两阶段——超条数时按来源条数、超字节时按来源字节大小，选当前最大来源里最旧的非活跃条目淘汰；仅当所有条目都是 active 时才从最大来源里淘汰最旧 active。只有一个来源时仍可用满 500/1MiB；大来源也不会把小体量来源挤掉。
- **单调 revision**：每次落盘分配进程内单调递增 revision；缓存驱逐后重新加载或重启（`runId` 变化）不复用旧编号，避免 `unchanged` 误命中。

## 按轮归属

- RPC `list` 返回前按 Session `turn/start` 时间轴为条目计算 **`turn`**（`turnForTime` 取 `item.time` 之前最近已开始的 Turn；显式 `item.turn` 优先）。`turn/end` 不改变归属。
- 早于首个 Turn 或无 `turn` 的条目没有流程归属，不会出现在流程行（数据仍持久化在 `sessionActivity`，但当前没有面板入口展示）；无 `sessions` 服务/读取失败时流程行不显示。
- 时间轴按 Session `readEvents(from, to)` 增量缓存。`turnKey` 为 `turn:start` 列表签名，用于 RPC 条件轮询校验。
- 客户端流程行只显示 `item.turn === data-chat-turn` 的条目，一轮一份，不重复旧条目。

## 两个展示位置

### 1. 每轮过程区下方（流程内行）

- **主位置**：该轮最后一个过程组 `[data-step-process]` → `[data-step-process-body]` → `[data-step-process-content]` 的**末尾**（思考/工具/运行命令行下方、回答上方），随过程组折叠/展开自然隐藏。
- **无过程组兜底**：某轮没有 `[data-step-process]`（例如没有 reasoning/context 过程组的纯工具轮次）时，在该轮首条 `[data-chat-flow-kind="assistant-step"]` 前挂一个直接属于对话流的 `.session-activity-flow`（带 `data-session-activity-standalone`）；该轮后续出现过程组时自动迁回过程内容末尾；主会话与 embedded 各自在自己的 flow 内查找锚点。块标注 `data-session-activity-turn="<turn>"`。
- **历史子会话归属**：活动条目由 Host 按时间戳归到 Session 日志中的 turn；已关闭的子会话不在内存 `sessions` 里时，`createTurnEnricher` 回退读取 `sessionPersistence` 的历史日志（read-only）重建 turn 时间线，避免重开旧子会话时因条目缺少 `turn` 而整块不显示；turn 结果按 session 缓存在 Host。
- **按 source 通用分组、防刷屏与自动折叠**：同一 Turn 内**按 source 分组**——同一 source 的所有条目折成一个父分组行（单一来源只有 1 条时也成组），组按该 source 首条出现时间排序；`data-session-activity-group="<source>"`。分组文案/图标由设置页「**补充信息 → 来源显示配置**」按 source 配置（`activitySources: [{source, label, icon}]`；icon ∈ `auto|sparkle|terminal|file|memory|web|bolt`）：配置了 label 显示「`label`（N）」，否则显示「`<source>`（N）」（locale key `group.generic`）；分组 icon 非 auto 时用配置值，auto 时对首条条目按「合法 `item.icon` → 工具图标规则 → `bolt`」解析。**子行图标解析顺序**：合法 `item.icon` → 设置页「补充信息 → 工具图标规则」`activityIconRules: [{match, icon}]`（按 `item.text` 首段工具名匹配：精确名称或以 `*` 结尾的前缀，列表顺序先匹配先生效，icon 取 `sparkle|terminal|file|memory|web|bolt`）→ `bolt`；不使用分组 icon。**模型处理期间（尚未开始输出回答）所有来源父分组默认展开**（即使该来源自己的条目已经 done）；展开期间自动滚动到分组内部滚动区底部，保持最新子条目可见；**回答开始输出（assistant 回答行出现内容/流式标记）即自动折叠**；任一条目 running/attention/waiting 时仍会强制展开该来源组（即使回合信号不可用）；用户点击分组可手动覆盖（回合内手动收起/展开），回合/自动展开状态切换时清除手动覆盖并回到自动规则；展开组后才懒创建子行，子行每条仍默认折叠；子行文本用 `item.text`（不再加「补充信息 ·」前缀），组内不再有散落平铺的其他来源行。
- **无状态点、运行流光**：行/分组不再绘制状态圆点（原绿色 `done` 点等全部移除）；`status === 'running'` 的单条行、以及含任一 running 条目的分组行给摘要文字加 2.2s 流光（`data-running` + `session-activity-shimmer`，叶子 span 上 `background-clip:text`），`prefers-reduced-motion` 关闭流光；`attention/waiting/failed` 等状态由右侧 `statusText`/meta 表达。
- **样式与图标**：与过程行一致的紧凑全宽 disclosure 行（无卡片边框/背景；`leading 16px 图标盒 + 文本 + statusText·HH:mm`，无状态点；字号/行高跟随 `--dsh-content-font-size` 与 `--dsh-content-font-delta`；`process-column` 下单列 12px 内边距、36px 行高、行间分隔线，并补齐过程行与本块之间的首条分隔线）。**leading 图标遵循会话流 `DisclosureRow` 行为**：收起时显示图标（父分组图标取来源配置，`auto` 时取首条条目的合法 `item.icon` 否则 `bolt`；子条目只使用合法 `item.icon`，缺失/非法回退 `bolt`，不再按工具名硬编码），鼠标悬停（`@media (hover:hover)`）图标淡出换成向下箭头，展开时固定显示向上箭头；`prefers-reduced-motion` 关闭 icon/chevron 透明度过渡。
- **默认折叠、详情与动画**：分组按上条自动/手动规则；所有子行默认折叠；详情首次展开时才填充（懒渲染）；展开态 key 带类型前缀（`group|…` / `item|…`）互不碰撞。分组体与详情都使用统一的 `.session-activity-collapse` 网格折叠容器：外层 `display:grid; grid-template-rows:0fr; opacity:0`，展开加 `data-open` 过渡到 `1fr/1`（高度 180ms、透明度 160ms）；内容在内层 `overflow:hidden; min-height:0`；收起时设 `inert` 防止焦点进入；`prefers-reduced-motion` 关闭过渡；自动展开/折叠（处理开始→回答开始输出）也走同一过渡（挂载后下一帧切 `data-open`）。内容保留在 DOM 中以便反向动画，重绘时按条目保存并恢复 `.session-activity-lines` 的 `scrollTop`。
- **来源父分组高度**（当前所有 source 共用）：展开时 `.session-activity-flow-group-items[data-open] > .session-activity-flow-group-inner` 使用与**思考流裁切窗口**一致的 `max-height: 280px`（对应 `CAP_PX = 280`）、`overflow-y: auto`、`overscroll-behavior-y: auto`、`scrollbar-gutter: stable`，子行容器 `padding-right: 12px`（窄屏 10px）避免子条目与滚动条贴边；超出在分组内部滚动；收起仍由外层 `grid-template-rows:0fr` 动画处理。子条目详情块不受影响（仍为 `min(260px, 35vh)` / 窄屏 200px 独立滚动）。
- **详情排版**：显示 `来源: <source>` + `description`（过滤掉与 `lines` 逐字相同的行，避免生产方重复同一行）+ `lines`。存在多行或超长行（任一行含换行或长度 >200）时，`lines` 放进 `.session-activity-lines` 等宽块（`--ds-font-family-code`/`--dsw-font-mono` 回退、`white-space:pre-wrap`、`overflow-wrap:anywhere`、`max-height:min(260px,35vh)`、`overflow:auto`、`overscroll-behavior:auto`，窄屏高度 200px）；短元信息保持普通行。`.session-activity-details` 有 `min-width:0; max-width:100%; box-sizing:border-box`，窄屏/右侧面板不横向撑爆。
- **多会话**：流程块同时作用于 `variant="main"` 的主会话与右侧栏 `variant="embedded"` 的子代理会话（生产方写入的任意 source 条目），每个 `[data-conversation-content]` 按自己的 `data-conversation-session` 独立订阅 store、独立管理块/折叠态/scrollTop/兜底锚点；embedded 只订阅子会话自己的 RPC，不会把主会话条目混进来；其他 variant 不处理。
- **交互**：点击处理 `preventDefault/stopPropagation`，不触发展开过程组；全部 `textContent` 构建防 XSS（图标为固定内联 SVG 白名单）；`prefers-reduced-motion` 关闭图标/折叠过渡；locale 变化重绘；无条目清理块与订阅；MutationObserver 忽略自有 `.session-activity-flow` 节点；会话切换/侧栏关闭时清理订阅与块。
- **性能**：store 内容变化递增 `aggregate.version()`，流程块用 `version|localeEpoch|turnKey|turnActive` 做 O(1) 重绘判定（回合/流式状态变化也会触发重绘），不再每帧对全部 items 做 `JSON.stringify`；折叠详情不预生成。

### 2. 右侧会话面板：不再重复显示（2026-12-26 用户拍板）

- 流程区已经按 Turn 显示全部有 `turn` 的来源条目；用户要求不再在主会话右上角会话面板的「补充信息」分区重复显示。
- 因此客户端**移除**了 `sessionPanelActivities` 的 `session-activity` 活动源注册、`conversation.session.panel.activity.icon` 与 `...item.content` 槽；主会话会话面板不再出现「补充信息」分区，头部岛也不再统计 `session-activity` 的 running/attention。DSH 自带的「环境」「子智能体」及其他插件活动源不受影响。
- 数据仍保留在 `$DSH_HOME/state/session-activity/<sessionId>.json`，流程区（main + embedded 子代理窗口）是唯一 UI 入口；无 `turn` 的条目目前仅存储、不显示。旧独立补充信息面板/活动源已移除。
- `themeEnabled=false` 时本功能仍可用：`client.js` 在主题总开关之外创建 activity store/flow；样式独立 `<style id="session-activity-panel-style">`，只有 `process-column` 增量规则挂在 `body[data-oh-my-jing]` 下。

## 轮询、增量短包与连接

- `list` 请求：`{ sessionId }` 初始全量；客户端拿到完整基线后发送 `{ sessionId, sinceRevision, sinceRunId, sinceTurnKey }`（三项同传，缺一/类型非法返回 `session-activity/bad-request`）。
- 服务端仅当 `sinceRunId === runId && sinceRevision === store.revision && sinceTurnKey === turnKey` 且 turn 时间轴可用时，返回 `{ sessionId, revision, runId, turnKey, unchanged: true }`（不 clone/序列化 items）；否则返回完整 `{ sessionId, revision, runId, turnKey, items }`。`turnKey` 变化（新 Turn/会话切换/重载）会强制全量；turn 不可用或 enrich 抛错时不返回 `turnKey`，客户端不缓存基线、下次继续全量，避免条目永久无 `turn`。
- 客户端收到 `unchanged` 但本地无基线/版本不匹配时清除基线并立即重拉；正常命中按 active 1.5s / idle 8s 继续。失败 15s 退避、单次超时 10s；页面隐藏暂停并 abort；无人订阅停止；`forbidden`/HTTP 401/403 暂停并在 `connection/reset` 后恢复。
- 客户端 `apply` 注入 `connection`；流程行不依赖 `sessionPanelActivities` 服务（该面板活动源已移除）。

## 生产方写入契约

```js
const sessionActivity = ctx.get('sessionActivity') // 每次动态获取；禁止在 apply 时缓存引用
// fire-and-forget；如需处理结果，在插件 dispose 时 Promise.allSettled 排空 in-flight
sessionActivity?.upsert(dshSessionId, {
  id: `source-${sessionShortId}-${entryId}`, // 稳定、跨会话不冲突、≤200
  source: 'your-source',
  status, // running | attention | waiting | done | failed | canceled | inactive
  text, // 单行摘要 ≤300，如 "read_file · src/foo.js" / "run_command · npm test"
  icon?, // 可选图标：sparkle | terminal | file | memory | web | bolt（≤32 仅 [a-z0-9_-]，非法忽略）
  time, // 固定为工具调用 startedAt（Unix ms），更新状态时不要改
  statusText?, // 如 "等待审批" / "自动放行" / "推断取消"（≤120 单行）
  description?, // 短元信息数组（≤8×300）：权限来源/行号范围/错误摘要
  lines?, // run_command 放命令 + 单份去重输出（保留换行）；file/memory 类一般省略
  durationMs?, // 终态耗时（ms）
})
```

约束与约定：

1. **服务与生命周期**：每次调用动态 `ctx.get('sessionActivity')`（或 `ctx.inject(['sessionActivity'])` 响应重绑）；`upsert` 返回永不 reject 的 `Promise<boolean>`，热路径 fail-open 不阻塞流，但要追踪 in-flight Promise，在 `dispose()` 中 `Promise.allSettled` 排空，防止终态丢失。
2. **整条替换**：每次 upsert 尽量发送该条目的完整当前快照（未传的可选字段会被删除）；`time` 始终是 `startedAt`；`id` 一旦生成不复用。
3. **状态归一化**：`cancelled→canceled`、`in_progress→running`、`pending→waiting/attention`、`completed→done`；`attention` 优先于 `running`；权限等待与决定（allow/deny/mode/via）放 `statusText`/`description`。
4. **精简口径**（延续五条）：`file` 类只留操作 + 路径（可选行号范围，进 `description`）；`memory-*` 只留工具名 + topic/query/section；`run_command` 只留命令 + **单份去重输出**（放 `lines`，如 `['$ npm test', output]`）；其他工具仅简短摘要；不存敏感参数/凭据，入库前剥离 ANSI 转义并确保整个 item JSON ≤32 KiB（超限自行保头/尾截断，不依赖服务端兜底）。
5. **写入频率**：新建、状态变化、权限变化、终态立即 upsert；流式 `tool_call_update` 的中间输出节流/合并 ≥250–500ms，避免整会话 JSON 写放大与阻塞列表请求；同一内容重复 upsert 会被 store 判定 no-op。
6. **容量行为**：单会话最多 500 条 / 1MiB，超出按 source 公平淘汰最旧非活跃条目；生产方应接受超过上限的旧条目会被淘汰，不要把 session-activity 当作持久化备份。
7. **展示入口**：主会话面板的「补充信息」分区已移除；流程区（主会话 + embedded 子代理窗口）按 Turn 显示各来源父分组与条目，是唯一展示入口。

## 测试与限制

- 单测：`node --test test/session-activity-unit.test.mjs`（13 项：时间→Turn 映射/增量事件与瞬时失败传播、RPC enrich/owner-only/失败回退、32KiB 容量与预算内截断保留输出、转义密集/代理对截断、按 source/按维度公平淘汰、单调 revision/缓存驱逐/unchanged、LRU 保活+规范化 id no-op+落盘字节上限、RPC since 游标与 turnKey 失效、enrich 抛错不返回 turnKey；icon 校验/预算回退；config 错误前缀校验；关闭子会话的持久化日志 turn 回退）。
- 端到端：`test/embedded.mjs`（**15 项通过**：embedded 运行行/composer/吉祥物、embedded 子会话补充信息按子会话 ID 隔离、处理中自动展开+流光+无状态点、子行默认折叠、子行展开/收回动画、回合内保持展开、手动展开、父/子 leading 图标与 hover 箭头、20 子项父分组 280px 高度上限与内部滚动/自动滚底）；`test/session-activity-groups.mjs`（**10 项通过**：任意 source 按来源分组、`activitySources` 配置标签/图标与未知来源回退、处理中默认展开与自动滚底、子行默认折叠与懒创建、子行右内边距、`item.icon` 优先/source 图标仅用于分组/非法 icon 安全回退、详情 source/去重/短行非代码块、回答开始输出时自动折叠）；`test/settings.mjs` 覆盖设置页「补充信息」来源配置与工具图标规则的增/改/删、重复拒绝与持久化。
- 未验证：4 档过程展示模式全组合、历史分页 `loadOlder`、真实生产方长流程 `running→attention→done`、手机 320–390px 触控滚动实机观感。

## 排障与迁移

- 旧独立 独立补充信息插件 若与本插件同时启用，整合版日志会提示 `sessionActivity already provided; skipping integrated session-activity`；在插件管理禁用旧插件并重启宿主即可。
- 原数据在 `$DSH_HOME/state/session-activity/`，无需迁移；改 `index.js` 或 `src/session-activity/*` 后需重启 DSH 宿主（`dsh-hmr` 只覆盖客户端）。
- 用户口语「补充信息 / 附加信息 / 来源分组 / 某个来源那一组」按 [ui-glossary.md](../reference/ui-glossary.md) 映射到「补充信息行（流程内）」或「来源父分组」；主会话右上角会话面板不再有「补充信息」分区。
