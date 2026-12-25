# 会话补充信息（session-activity，已整合入本插件）

> 2026-12-25 从独立仓库 `dsh-session-activity` 整合进 `oh-my-jing`：Host 服务/RPC/存储与客户端的会话面板活动源、流程内补充信息行都在本插件内，不再需要单独启用旧插件。旧仓库保留作历史参考。

## 它是什么

插件生产方（如 `dsh-escalation-review` 的提权自检）在无法写入 Session 事件流时，用宿主服务记录展示所需最小条目：

```js
ctx.get('sessionActivity')?.upsert(sessionId, {
  id, source, status, text, time, statusText?, description?, lines?, durationMs?,
})
```

- `status`：`running | attention | waiting | done | failed | canceled | inactive`。
- id 在同一会话内稳定；`time` 为进入当前状态的 Unix 毫秒；`lines`/`description` 是展开详情；不写敏感参数或原始异常。
- 存储：`$DSH_HOME/state/session-activity/<sessionId>.json`（沿用旧插件路径，原数据直接可用）；同会话串行原子写（临时文件 + rename，0600/0700）、单条 ≤8KiB、会话 ≤200 条且 ≤256KiB、全局 ≤500 会话按 mtime 淘汰、损坏文件 `.corrupt-*` 备份、跨进程 `runId` 将陈旧 active 条目降为 `canceled`。
- Host 入口：`src/session-activity/{config,store,rpc,turns,util}.js`；`index.js` 提供 `sessionActivity` 服务（`upsert/list`）并注册 **owner-only** Connection RPC `/session-activity`（只读 `list`；handler 首先校验 `peer.principal.kind === 'owner'`）。若检测到已有 `sessionActivity` 服务（旧插件仍在场），整合版暂时让位并只记日志，重启/禁用旧插件后生效。
- 条目不会写入 Session 事件、不调用 `appendPluginRecord`（官方仅保留给 DSH 实验包）。

## 按轮归属（修复旧条目在每轮重复出现）

- RPC `list` 在返回前按 Session 的 `turn/start` / `turn/end` 事件时间轴，为每条条目计算 **`turn`**（`src/session-activity/turns.js`）：
  - 取 `item.time` 之前最近一个已开始的 Turn；Turn 刚结束、下一轮尚未开始的条目仍归属上一轮；
  - 早于首个 Turn 的条目没有 `turn`，只在右侧会话面板显示，不进流程行；
  - 时间轴按 Session `readEvents(from, to)` 增量缓存（session 对象/seq 变化时重建），避免每次轮询全量扫事件；
  - 旧数据文件无需迁移，读取时动态附加 `turn`；无 `sessions` 服务或读取失败时原样返回（流程行自然不显示，面板不受影响）。
- 客户端流程内行只显示 `item.turn === data-chat-turn` 的条目：每轮只出现属于该轮的补充信息；一轮有多个过程组时，在该轮**最后一个过程组**内容底部挂一份；无条目则该轮不显示。

## 两个展示位置

1. **右侧会话面板活动源（原有，保留）**：`sessionPanelActivities.register({ id: 'session-activity', order: 210, title: '补充信息', observe })`；`conversation.session.panel.activity.icon` 图标与 `...item.content` 展开详情（`source + lines/description`），面板显示该会话全部条目（含无 `turn` 的条目）。
2. **每轮过程区下方的补充信息行（新增）**：
   - 位置：过程组 `[data-step-process]` → `[data-step-process-body]` → `[data-step-process-content]` 的**末尾**（`content.lastElementChild`），在思考/工具/运行命令行下方、回答上方；
   - 因为插在过程内容内，过程组内/外层折叠时随 `hidden="until-found"` 自动隐藏，不另写属性观察器，也不破坏折叠/滚动动画；
   - 样式与过程行一致：无卡片边框/背景，紧凑全宽 disclosure 行（行高/字号跟随 `--dsh-content-font-size` 与 `--dsh-content-font-delta`；`chevron + 状态点 + 文本 + 右侧 statusText · HH:mm`；hover/focus 转主文字色；`process-column` 单列模式下同步 12px 左右内边距、36px 行高与行间分隔线）；**默认折叠**，点击行展开 `source + lines/description` 详情（展开态按 `sessionId|turn|itemId` 记忆，不跨轮共享）；
   - 点击处理 `preventDefault/stopPropagation`，不触发展开过程组；全用 `textContent` 构建，避免 XSS；`prefers-reduced-motion` 关闭 chevron 过渡；
   - 只作用于 `[data-conversation-content][data-conversation-variant="main"]` 及其 `data-conversation-session`，不触碰右侧栏 embedded 子代理会话；session 切换/无会话时清理块与订阅；locale 变化重绘；无条目移除行块；MutationObserver 忽略自有 `.session-activity-flow` 节点避免自触发循环；切回缓存会话同步读取 `store.aggregate` 当前快照。

## 轮询与连接

- 仅在有订阅时调用 `ctx.connection.rpc.call('/session-activity', 'list', { sessionId })`：有 active 条目 1.5s、其余 8s、失败 15s、单次超时 10s；页面隐藏暂停并 abort；无人订阅停止；`forbidden`/HTTP 401/403 暂停并在 `connection/reset` 后恢复。
- 整合后的客户端在 `apply` 中注入 `connection`；面板 slot 仍可选（`ctx.inject(['sessionPanelActivities'])`），流程行不依赖面板服务；样式独立注入 `<style id="session-activity-panel-style">`，不随主题总开关关闭（主题关闭时补充信息功能仍可用）。

## 测试与限制

- 单测：`node --test test/session-activity-unit.test.mjs`（3 项：时间→Turn 映射含 legacy、增量 Session 事件读取、RPC `enrich`/owner-only/失败回退）；旧插件原 20 项 store/plugin 单测在旧仓库保留。
- 端到端：隔离真实 DSH + mock LLM + Playwright（`.dsh/tmp/session-activity-integrated-e2e.mjs`，本地验证不随仓库）：8 项通过——块在过程内容末尾、过程行结构、默认折叠、点击展开、Turn 1 只显示 turn1 条目/Turn 2 只显示 turn2 条目、无 turn 条目不进流程、历史折叠隐藏、真实宿主 `/session-activity/list` RPC 可用；旧独立插件版 9 项同样通过（历史）。
- 未验证：4 档过程展示模式（compact/standard/detailed/verbose）全组合、历史分页 loadOlder、真实 `running→attention→done` 生产方长流程；右侧栏 embedded 打开时的实机隔离（代码只选 main + data-conversation-session）；旧 `dsh-session-activity` 插件需在 web profile 中禁用后整合版才提供服务和 RPC。

## 排障与迁移

- 旧独立插件 `dsh-session-activity` 与本插件同时启用会让整合版日志提示 `sessionActivity already provided; skipping integrated session-activity`；在插件管理里禁用旧插件并重启/重载宿主即可。
- 原数据在 `$DSH_HOME/state/session-activity/`，无需迁移；改 `index.js` 后需要 DSH 宿主进程重启（`dsh-hmr` 只覆盖客户端）。
- 用户口语「补充信息 / 附加信息 / 提权自检那几个」按 [ui-glossary.md](../ui-glossary.md) 映射到「补充信息行（流程内）」或「补充信息面板活动源」。
