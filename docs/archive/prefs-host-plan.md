# Host 设置持久化 + 配置 UI 分类 tab 设计
> 冻结归档：2026-12-26 文档整理时从 docs 根移入 archive；内容保留实现时的设计与决策记录。当前状态见 [docs/plans/plan.md](../plans/plan.md) 与 [.dsh/handoff.md](../../.dsh/handoff.md)。


> 状态：**Host prefs 已实现**（2026-12-26；Host `src/prefs/*` + 客户端同步 + e2e helper + 回归测试）；设置页分类 tab 也已实现。主题 B（外部主题/JSON、customCss、可视化编辑器）已实现，见 [docs/archive/theme-b-plan.md](theme-b-plan.md)。
> 本文记录 Host 设置持久化实现与设置页分类 tab。

## 拍板结论

- 用户设置主存储从浏览器 localStorage 迁到 **Host**：`$DSH_HOME/oh-my-jing/prefs.json`。**已实现**。
- localStorage 保留为**首屏缓存 + 失败回退 + 首次迁移来源**，不再作为唯一来源；未确认补丁另存 `oh-my-jing:prefs:pending`。
- 设置页 9 组拆成 **tab 分类**（已实现，Host 持久化也已实现）：
  - **外观**：主题外观、配色方案、字体
  - **聊天与输入**：输入框、聊天区动效、阅读与滚动
  - **扩展**：桌面角色、系统监控、补充信息
- Host 持久化与 tab 分类已落地；tab 分类只改前端设置页，不依赖 Host API。

## 当前存储现状（2026-12-26 核对）

| 数据 | 当前存放 | 说明 |
| --- | --- | --- |
| 全部用户设置/偏好 | Host `$DSH_HOME/oh-my-jing/prefs.json`，浏览器 `localStorage['oh-my-jing:prefs']` 为缓存 | 主题开关、配色、字体、动效、输入框、角色包选择、监控开关/关注前缀、补充信息来源/工具图标规则等（29 个字段）；Host 为主，localStorage 首屏缓存/离线回退；旧键 `dsh-cetacean-ui:prefs` 首次读取迁移到新键。未确认补丁在 `oh-my-jing:prefs:pending`。 |
| 内置主题定义 | 仓库 `theme.config.js` + `themes/<id>.js`，构建内联进 `client.js` | 开发配置；不随 UI 变化，不属于用户 prefs。 |
| 角色包 | Host `$DSH_HOME/oh-my-jing/mascots/<id>/` | prefs 只存选中的 pack id/开关。 |
| 系统监控历史 | Host `$DSH_HOME/oh-my-jing/monitor/history.sqlite3` | 运行数据，不是设置。 |
| 补充信息条目 | Host `$DSH_HOME/state/session-activity/` | 运行数据，不是设置。 |
| Host 运行参数 | env / DSH plugin config（`monitor.*`、`sessionActivity`） | 部署级配置，不随浏览器 UI 变化；不搬入 prefs。 |
| 外部主题 | 尚无（主题 B 设计） | `$DSH_HOME/oh-my-jing/themes/<id>.json`，见主题 B 文档。 |

## Host 设置迁移（已实现）

### 目标

- Host 成为用户设置的主存储；同一 DSH 实例不同浏览器/设备打开同一 profile 时以 Host 为准（刷新/聚焦时同步）。
- 现有用户升级不丢设置：旧 localStorage prefs 自动迁移一次。
- Host 路由不可用（旧 Host/重启中）时继续 localStorage-only，恢复后补同步，不阻塞 UI。

### 存储与 API

- 文件：`$DSH_HOME/oh-my-jing/prefs.json`，原子写（临时文件 + rename），目录/文件权限收紧（0700/0600），单文件上限约 128 KiB。
- 结构：
  ```json
  {
    "schemaVersion": 1,
    "revision": 12,
    "updatedAt": "2026-12-26T12:30:00+08:00",
    "prefs": { "...": "与 normalizePrefs 同结构的对象" }
  }
  ```
- owner-only 路由（严格 `peer.principal.kind === 'owner'`，不接受无 `peer` 的 loopback 回退；响应统一 `cache-control: no-store` + `x-content-type-options: nosniff`）：
  - `GET /oh-my-jing/prefs` → `{ schemaVersion, revision, updatedAt, prefs }`；文件不存在时返回 HTTP 200 `{ schemaVersion: 1, revision: 0, updatedAt: null, prefs: null }`。
  - `PATCH /oh-my-jing/prefs` → body `{ baseRevision, patch }`；Host 校验 patch 为普通对象/类型合法，合并进当前 prefs，`revision + 1`，返回完整快照；`baseRevision` 过旧时仍按键合并但返回最新 revision（同一 key 最后写入生效，其它 key 不丢）。
  - `PUT /oh-my-jing/prefs` 仅用于首次迁移/导入整包（同样校验、单次 revision 递增）；实现时可与 PATCH 合并成一个写接口。
- 不把运行参数（monitor env/pluginConfig）搬入 prefs；它们是部署配置。

### 客户端读写流程

1. **启动**：同步读 localStorage 缓存并立即应用（避免首屏抖动）；随后异步 `GET /oh-my-jing/prefs`。
2. **首次迁移**：Host 文件不存在且 localStorage 有旧 prefs → 客户端 `PUT` 当前规范化 prefs，Host 建文件；之后以 Host 为准。Host 已有文件时以 Host 覆盖本地缓存（不反向覆盖 Host）。
3. **写入**：`writePrefs(patch)` 立即写 localStorage 与 `oh-my-jing:prefs:pending` 并通知当前 UI；对 Host 做 leading flush 串行队列 PATCH（in-flight 期间新编辑合并到下一批）；收到快照后按未变键清理 pending、更新缓存/prefs；失败保留 local/pending 并退避重试，不阻塞操作。
4. **回读同步**：同浏览器标签页继续用 `storage` 事件；跨浏览器在窗口聚焦/可见性变化时重新 GET，并可在设置页打开时低频轮询；不要求毫秒级实时。
5. **回退/兼容**：Host 路由不可用（旧 Host/重启中）时继续 localStorage-only；恢复后补同步。旧 `dsh-cetacean-ui:prefs` 先按现有逻辑归一化到新键，再参与迁移。文件损坏/非法时保留缓存并 warn，不覆盖原文件（或写入 `.corrupt-*` 备份后按默认启动）。

### 测试与实现落点

- 实现落点：Host `src/prefs/schema.js`（29 键白名单/类型/安全校验）、`src/prefs/store.js`（串行队列、磁盘读取、原子写/0600/0700、损坏隔离、PUT onlyIfAbsent）、`src/prefs/route.js`（严格 owner-only、GET/PATCH/PUT、请求体上限、反原型键）；`index.js` 挂载 `/oh-my-jing/prefs`；客户端 `createPrefsHostSync`（缓存/迁移/pending/leading flush/请求串行/聚焦与可见回读/设置页 12s 轮询/pagehide keepalive）；测试 helper `test/prefs-helper.mjs`。
- Host 单测 `test/prefs-unit.test.mjs` **6/6**：schema 与 client `normalizePrefs` 29 键一致；patch 合并/revision/权限/非法键/原型键；并发串行；PUT onlyIfAbsent 409；损坏隔离；symlink 拒绝；路由 owner/content-type/大小/冲突。
- 客户端 e2e `test/prefs-host.mjs` **11/11**：空本地不建 Host 文件；旧 localStorage 迁移（历史枚举归一、未知 palette/fontScheme 保留、冗余键丢弃）；Host 覆盖旧 local 缓存；另一浏览器 context 读取 Host；聚焦回读远端改动；离线失败保留 local+pending，恢复后补同步；themeEnabled=false 跨 reload 持久化；显式点内置 palette 清掉未知外部 palette ID。
- 既有 19 个直接写 localStorage 的 e2e 全部改走 `test/prefs-helper.mjs` 的真实 Host 路由/seed，并回归通过（设置 248、caret 23、mascot 11、mobile 16、monitor 16 等，见 docs/testing 第一百三十四轮）；`run.mjs` 的 `E2E_PREFS` 也会 seed Host。

## 设置页分类 tab（已实现）

- 现状：`client.js` 的 `SettingsSection` 已把 9 个分组拆成 3 个 tab：
  - 外观：主题外观 / 配色方案 / 字体
  - 聊天与输入：输入框 / 聊天区动效 / 阅读与滚动
  - 扩展：桌面角色 / 系统监控 / 补充信息
- 交互：根节点写 `data-settings-tab`；tab 按钮 `role="tab"` + `data-settings-tab="appearance|chat|extras"` + `aria-selected`；分组保留在 DOM 并带 `data-settings-group` 与 `hidden`（切回保留输入状态，测试仍可统计 9 组）。
- 测试：`test/settings.mjs` 适配 tab 切换（原 245 项 + 3 项 tab 断言 = **248/248**）；`caret.mjs`、`mascot.mjs`、`mobile.mjs` 的模拟点击/390 布局回归通过。
- Host 持久化与 tab 已一起落地；tab 只改可见分组，不改变 prefs 读写来源。

## 实现取舍（按推荐执行）

- 跨浏览器同步：窗口聚焦/可见 + 设置页 12s 轮询，不做 SSE/WebSocket。
- 写冲突：按键 patch 合并、同 key 最后写入生效；并发双 PATCH 在 Host 串行队列内处理。
- e2e：共享 `test/prefs-helper.mjs` 走真实 Host API/文件种子；未给生产客户端增加 localStorage 覆盖后门。
