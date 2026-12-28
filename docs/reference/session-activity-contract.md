# 会话补充信息契约（session-activity）

> 生产方、Host 与客户端之间的写入/读取契约；展示行为与排障见 [session-activity.md](../features/session-activity.md)。

## 服务与存储

插件生产方在无法写入 Session 事件流时，用宿主服务记录最小展示条目：

```js
ctx.get('sessionActivity')?.upsert(sessionId, {
  id, source, status, text, time, icon?, statusText?, description?, lines?, durationMs?,
})
```

- `status`：`running | attention | waiting | done | failed | canceled | inactive`（美式 `canceled`；生产方负责归一化，如 `cancelled→canceled`）。
- 每个 `upsert` 是**整条替换**：可选字段未传就会消失；`time` 是快照归属依据，更新状态时必须继续传最初开始时间 `startedAt`，不要改成当前时间。
- 存储：`$DSH_HOME/state/session-activity/<sessionId>.json`；同会话串行原子写（临时文件 + rename，0600/0700）；损坏文件 `.corrupt-*` 备份；跨进程 `runId` 把陈旧 active 条目降为 `canceled`；全局磁盘 ≤500 会话按 mtime 淘汰，内存状态 LRU ≤64（与磁盘上限解耦）。
- Host 入口：`src/session-activity/{config,store,rpc,turns,util}.js`；`index.js` 提供 `sessionActivity` 服务（`upsert/list`）并注册 **owner-only** Connection RPC `/session-activity`（只读 `list`）。若检测到已有 `sessionActivity` 服务（外部插件，非本项目提供、非依赖），整合版暂时让位并只记日志。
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

- **预算内降载**：先按 UTF-8 字节截断 `lines` 末尾条目的尾部（加 `…`），仍超再处理 `description`；如仍超先删除可选 `icon`，再截短 `text`；不因超几十字节就整条丢弃 `run_command` 输出。
- **按 source 公平淘汰**：`trimItems` 分两阶段——超条数时按来源条数、超字节时按来源字节大小，选当前最大来源里最旧的非活跃条目淘汰；仅当所有条目都是 active 时才从最大来源里淘汰最旧 active。只有一个来源时仍可用满 500/1MiB；大来源不会把小体量来源挤掉。
- **单调 revision**：每次落盘分配进程内单调递增 revision；缓存驱逐后重新加载或重启（`runId` 变化）不复用旧编号，避免 `unchanged` 误命中。

## 按轮归属

- RPC `list` 返回前按 Session `turn/start` 时间轴为条目计算 **`turn`**（`turnForTime` 取 `item.time` 之前最近已开始的 Turn；显式 `item.turn` 优先）。`turn/end` 不改变归属。
- 早于首个 Turn 或无 `turn` 的条目没有流程归属，不会出现在流程行（数据仍持久化在 `sessionActivity`，但没有面板入口展示）；无 `sessions` 服务/读取失败时流程行不显示。
- 时间轴按 Session `readEvents(from, to)` 增量缓存。`turnKey` 为 `turn:start` 列表签名，用于 RPC 条件轮询校验。
- 客户端流程行只显示 `item.turn === data-chat-turn` 的条目，一轮一份，不重复旧条目。
- 历史子会话：已关闭的子会话不在内存 `sessions` 中时，`createTurnEnricher` 回退读取 `sessionPersistence` 的历史日志（只读）重建 turn 时间线；turn 结果按 session 缓存在 Host。

## 轮询、增量短包与连接

- `list` 请求：`{ sessionId }` 初始全量；客户端拿到完整基线后发送 `{ sessionId, sinceRevision, sinceRunId, sinceTurnKey }`（三项同传，缺一/类型非法返回 `session-activity/bad-request`）。
- 服务端仅当 `sinceRunId === runId && sinceRevision === store.revision && sinceTurnKey === turnKey` 且 turn 时间轴可用时，返回 `{ sessionId, revision, runId, turnKey, unchanged: true }`（不 clone/序列化 items）；否则返回完整 `{ sessionId, revision, runId, turnKey, items }`。`turnKey` 变化（新 Turn/会话切换/重载）会强制全量；turn 不可用或 enrich 抛错时不返回 `turnKey`，客户端不缓存基线、下次继续全量，避免条目永久无 `turn`。
- 客户端收到 `unchanged` 但本地无基线/版本不匹配时清除基线并立即重拉；正常命中按 active 1.5s / idle 8s 继续。失败 15s 退避、单次超时 10s；页面隐藏暂停并 abort；无人订阅停止；`forbidden`/HTTP 401/403 暂停并在 `connection/reset` 后恢复。
- 客户端 `apply` 注入 `connection`；流程行不依赖 `sessionPanelActivities` 服务。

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
7. **展示入口**：流程区（主会话 + embedded 子代理窗口）按 Turn 显示各来源父分组与条目，是唯一展示入口。
