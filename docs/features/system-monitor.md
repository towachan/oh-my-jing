# 系统监控（通用 System Monitor）

> 只读主机监控：Node 采集器内置在 `oh-my-jing` Host，React 视图作为 `对话 / 轨迹` 旁的「系统监控」tab，左侧栏底部有不可点击的迷你状态条。界面/代码使用通用命名（不依赖主机名或内部项目代号），样式统一走 DSH 与主题 token。

## 界面组成

### 1. 对话视图 tab：系统监控 / Monitor

- 注册 `conversation.view` slot：id `oh-my-jing-monitor`，order 20（位于 `对话` 0、`轨迹` 10 之后），locale 命名空间 `systemMonitor`；中文标签「系统监控」（52px，宿主 `.tabLabel` 上限 88px 内），英文标签 `Monitor`（49px，避免 `System Monitor` 98px 被截断）；页面标题中文「系统监控」/英文 `System Monitor`。
- 纯 React 视图（无 iframe）：复用原 Flask 页面功能并以 React/Canvas 重写——主机信息、1h/6h/24h 历史范围、温度/风扇、CPU 当前/每核/历史、内存/交换/磁盘/历史、网络实时/历史、systemd 服务（系统/用户、过滤、显示全部开关）、进程 Top、journal 30 行、容器表。
- 布局与主题：
  - 根 `.dsh-jing-mon-view` 带 `data-conversation-composer-overlay=""` 与 `data-dsh-jing-monitor-view=""`；`height:100%; min-height:0; isolation:isolate`。`data-conversation-composer-overlay` 让宿主把 `.viewArea` 变成满高独立区域并隐藏 Chat 宽度手柄；`data-dsh-jing-monitor-view` 配合独立样式 `[data-conversation-scroll]:has([data-dsh-jing-monitor-view]) > [data-composer-seat] { display:none !important; }` **在系统监控 tab 下完全隐藏底部输入卡**（切回对话立即恢复）；内层 `.dsh-jing-mon-scroll` 独立滚动，`padding-bottom:24px`（不再为输入卡预留大块留白），表头 sticky 不越过 tab 激活线。
  - 颜色/字体显式跟随主题：根背景取 `--dsh-jing-flow-bg`（回退到宿主 document preview/base），正文颜色 `--dsw-alias-label-primary`，内容字体 `--dsh-jing-font-prose`（回退 `--dsw-font-family`），侧栏 mini 用 UI 字体 `--dsh-jing-font-ui`/`--dsw-font-family`，日志用 `--dsh-jing-font-code`；**详情页所有文字（标题、卡片、表格、传感器、日志、按钮、输入框）字号统一为会话正文的 `var(--dsh-content-font-size, 14px)`**；卡片/边框/状态色全部用 `--dsw-alias-*`、`--dsw-specific-input-major`、`--dsh-jing-secondary-accent` 等 token，与主题扁平风格一致（1px 边框、12px 圆角、零投影）；暗/亮/三套配色与自定义字体（含衬线/楷体、正文/UI/代码字体）自动跟随；`themeEnabled=false` 时基础样式仍工作（独立 `<style id="oh-my-jing-monitor-style">`，不挂 `body[data-oh-my-jing]`）。
  - Canvas 颜色与字体通过临时探针/计算样式读取主题 token（不再写死 `sans-serif`，标签字号取正文计算字号减 2px），并在主题/配色/字体变化（MutationObserver `data-ds-dark-theme`/`data-dsh-jing-palette`/`data-oh-my-jing`/class/style）时重绘；DPR + ResizeObserver 适配窗口变化。
  - 轮询：共享 store 每 2.5s 拉 snapshot（后台页暂停、恢复立即刷新、AbortController 取消在途），历史 15s、进程 5s、日志 15s；tab 关闭后额外轮询停止，snapshot 仍由侧栏 mini 共享订阅；日志滚动保留在底部。`journalctl` 开关关闭时不发起 `/api/journal` 请求、不渲染日志卡片，进程卡片改为单列。
- 插件设置开关（设置页第 8 组「系统监控」）：
  - **启用系统监控**（`monitorEnabled`，默认关）：动态注册/注销 `conversation.view` 与 `sidebar.footer.action` 两个 slot；关闭后 tab 入口、侧栏迷你条同时消失，共享 store 因无订阅停止轮询；Host 后台采集在首个授权 API 请求才激活，空闲 30s 自动暂停，重新打开后下一次请求恢复（不依赖重启）。
  - **启用 journalctl 日志**（`monitorJournal`，默认关，受总开关禁用）：控制是否查询/展示 journalctl 最近 30 行。说明文案写明权限：运行 DSH 的系统用户必须在 `systemd-journal` 或 `adm` 组才能读取完整系统日志；未加入时只显示当前用户日志（`journalctl --user`）。关闭后不查询、不显示日志卡片。
  - **关注的服务前缀**（`monitorFocusServices`，默认空）：设置页第 8 组内的列表，可添加/移除服务名前缀（最多 32 个、去重、≤64 字符）；配置后系统服务默认只显示匹配前缀的 active/failed 项，并出现「显示全部系统服务」复选框；留空时显示全部 active/failed 系统服务并隐藏该复选框（避免死控件）。用户服务不受关注前缀影响。
- 偏好保存在 `oh-my-jing:prefs`（`monitorEnabled`、`monitorJournal`、`monitorFocusServices`），开关默认都关闭；改动即时生效并跨刷新保存（已显式保存过的旧值保留）。
- 空白/Hero 会话约束：DSH 在 blank/hero 阶段隐藏 tab 条（`ConversationHeader.tsx` `hideChrome: blank`、`ConversationSession.tsx` `showTabs`），且没有可点击的侧栏入口（用户选择迷你条不点击），所以**新建空白会话时只能先进入任意已有会话，再从顶部 tab 打开系统监控**。

### 2. 左侧栏底部迷你状态

- 搬运原左侧栏插件：`sidebar.footer.action` slot id `oh-my-jing-monitor-mini`，与 React tab 共用同一个 snapshot store。
- **不可点击**：纯 `div`，无 `button`/`role`/`tabIndex`/`onClick`/pointer 光标；不依赖 `layout.selectPanel`；窄侧栏（`wide=false`）不渲染。
- 显示 CPU / TEMP（主温度：优先匹配 Tctl/Package/Core/CPU/Tdie 等标签，否则首条温度）/ MEM / DISK（首个挂载点）/ NET（rx / tx 速率）五行，进度条与数值使用主题 token 和运行状态色；无快照时隐藏。

## Node Host 后端

- 目录：`src/system-monitor/{config,exec,system,sensors,services,containers,history,processes,journal,service}.js`，无第三方依赖（Node 24 内置 `node:sqlite`）。
- 路由：`index.js` 注册 `webServer` prefix `/oh-my-jing/monitor`，owner-only（`peer.principal.kind === 'owner'` 否则 403），仅 `GET`/`HEAD`，JSON `cache-control: no-store`：
  - `GET /oh-my-jing/monitor/api/snapshot`：缓存快照（2s 串行后台刷新，首次请求单飞构建；`containers_ready` 表示容器缓存已首次完成）；
  - `GET /oh-my-jing/monitor/api/history?range=1h|6h|24h`：SQLite 采样 `[{ts,cpu,mem,swap,rx,tx}]`，非法 range 回退 1h；
  - `GET /oh-my-jing/monitor/api/processes`：Top N（默认 10，`OH_MY_JING_MONITOR_PROCESS_TOP`；`/proc/<pid>/stat` 差值 CPU、`statm` RSS 百分比、命令行；2.5s 缓存，首次 CPU 为 0）；
  - `GET /oh-my-jing/monitor/api/journal?lines=30[&unit=x]`：`{lines, scope}`；`lines` 1–200，`unit` 仅允许 `[A-Za-z0-9@._:-]{1,128}` 且不能以 `-` 开头；scope 由运行用户是否在 `systemd-journal`/`adm` 组决定。
- 采集口径（与原 Python/psutil 面板对齐）：
  - CPU：`/proc/stat` overall + per-core 差值，idle+iowait 计空闲；实时 2s 与历史 10s 使用**独立 SystemSampler**；
  - 内存/swap：`/proc/meminfo`，used = total − available（与 psutil 一致），percent 保留 1 位；
  - 磁盘：`/proc/filesystems` 非 nodev 白名单（+zfs）过滤 `/proc/self/mounts`（解码八进制转义、排除 squashfs/tmpfs/devtmpfs），`statfs` 计算 `used/(used+bavail*frsize)*100`；
  - 网络：`/proc/net/dev` 全接口汇总（含 lo），按单调时钟差分计算速率；
  - 主机：hostname、`/etc/os-release` PRETTY_NAME、kernel、`btime` uptime、loadavg；
  - 传感器：通用扫描 `/sys/class/hwmon/hwmon*` 的全部 `tempN_input`/`fanN_input`（读 `name` 与 `tempN_label`/`fanN_label`，不维护硬件白名单）；返回 `sensors.items: [{id, hwmon, kind, chip, channel, label, value, unit}]`（`id=hwmonX:channel` 唯一；温度 1 位小数并按 -50..150°C 物理范围过滤；风扇仅保留 >0 且 <50000 RPM；跳过不可读/非法通道）；
  - 服务：异步 `systemctl [--user] list-units --type=service --all --no-pager --plain --no-legend`（5s 超时，解析 unit/load/active/sub/description）；
  - 容器：运行时由 `OH_MY_JING_MONITOR_CONTAINER_RUNTIME`（或 plugin config `monitor.containerRuntime`，默认 `docker`；`off`/`none`/`disabled` 可禁用）指定，执行 `<runtime> ps --format '{{json .}}'`（5s）+ `stats --no-stream --format '{{json .}}'`（6s），5s 串行后台缓存；未安装（ENOENT）时跳过 stats 并退避 60s；兼容 `Names` 数组/`Ports` 非字符串；
  - 进程：异步读 `/proc`，`lastIndexOf(')')` 解析 comm，`starttime` 防 PID 复用，`getconf CLK_TCK`；不阻塞事件循环；
  - 日志：异步 `journalctl -q ... -o short-iso`；无 `systemd-journal`/`adm` 组时降级为 `journalctl --user` 并在响应 `scope:'user'`，UI 提示仅当前用户日志。
- 配置：`src/system-monitor/config.js` 统一解析，优先级 `env > plugin config.monitor > 默认值`；非法值/非法 env 只 warn 并回退默认（`apply(ctx, pluginConfig)` 透传 `pluginConfig.monitor` 与 `pluginConfig.sessionActivity`；monitor 单字段非法 warn 回退默认，sessionActivity 配置整体非法会被捕获并 warn、仅禁用该子服务而不阻断插件）：`OH_MY_JING_MONITOR_SNAPSHOT_MS`（默认 2000，500..60000）、`...IDLE_MS`（默认 30000，≥max(snapshotMs×2,5000)）、`...HISTORY_MS`（10000，1000..300000）、`...RETENTION_HOURS`（24，1..720）、`...CONTAINERS_MS`（5000，1000..300000）、`...PROCESS_CACHE_MS`（2500，500..60000）、`...PROCESS_TOP`（10，1..100）、`...CONTAINER_RUNTIME`（docker/off）；`OH_MY_JING_MONITOR_DISABLE_BG=1` 仍用于测试/隔离关闭后台定时器。
- 异步与生命周期：全部子进程用异步 `execFile`（`timeout`/`maxBuffer`/`SIGKILL`/AbortSignal）；后台循环为串行 `setTimeout`（非 `setInterval`），`stop()` 清定时器、abort 在途、关闭 SQLite、清缓存；路由注册失败（如其它插件占用同名 prefix）时只 warn 不留后台定时器。后台在首个授权 API 请求才启动（`start()` 本身不跑采集），每次请求重置空闲计时器（默认 30s，可由 env/plugin config 调整）；空闲后暂停 snapshot/history/containers 定时器（DB 保持打开但不采样），下一次请求恢复，便于「系统监控」总开关关闭后宿主真正空闲。客户端轮询为 2.5s，`IDLE_MS` 会被钳制为不小于 max(snapshotMs×2, 5s) 以避免请求间反复重启采集。
- 存储：`$DSH_HOME/oh-my-jing/monitor/history.sqlite3`（`node:sqlite`，WAL、`busy_timeout=5000`、`samples(ts PRIMARY KEY,cpu,mem,swap,rx,tx)`、10s 采样、24h 保留，均可由配置覆盖）；旧 Flask 面板的历史库不会自动导入，如需保留历史可在停旧服务后把旧 `history.sqlite3` 复制到该路径（单向，公开插件代码不硬编码旧仓路径）。测试/隔离可设 `OH_MY_JING_MONITOR_DISABLE_BG=1` 关闭后台定时器/采样器。
- 迁移/安全：新后端只通过 DSH 同源 owner 路由访问，不再监听 `0.0.0.0:9091`；旧 Flask/gunicorn 服务仅作过渡对照，验证完成后再停用并关闭 9091 端口/防火墙规则（B 类操作，会先告知）；旧独立监控插件在 profile 禁用，避免侧栏出现两个迷你条；其旧路由与新 `/oh-my-jing/monitor` 无冲突。

## 权限与已知限制

- 系统 journal：运行用户需属于 `systemd-journal`（或 `adm`）组，后端才用系统 journal（响应 `scope:'system'`）；否则自动降级为 `journalctl --user`（`scope:'user'`），UI 标注「仅当前用户日志」。注意：仅把用户加入组并重启 DSH 宿主 不足以生效——`systemd --user` 管理器本身在登录时继承 supplementary groups，必须重新登录/重启用户 systemd manager（或整机重启）后再重启 DSH 宿主；实测本机 `/etc/group` 已含用户但 DSH 宿主进程的 `Groups:` 仍无 `999` 时，监控保持 user scope。
- 系统服务默认关注前缀不再硬编码：由设置页「系统监控 → 关注的服务前缀」配置（prefs `monitorFocusServices`，默认空=显示全部 active/failed 系统服务）；配置前缀后可勾选「显示全部系统服务」临时展开，过滤框同时匹配名称与描述；窄屏/长列表可滚动。
- 历史：旧 Flask 数据不自动迁移；新库从零采样（10s 一条，24h 约 8640 条上限）。
- 空白/Hero 会话没有 tab（宿主布局决定）；侧栏迷你条不可点击。
- 传感器全量展示所有 hwmon 通道（多芯片/多通道时条目会明显增多），传感器卡片限高 190px 内部滚动，重复 chip+label 会自动补 channel/hwmon 区分；异常/未接线温度仅按物理范围过滤，极端但合法读数仍可能显示。
- 移动端适配（2026-12-26）：≤980px 三/双列网格与表格网格收敛为单列（`minmax(0,1fr)`）；≤560px 收窄滚动区/卡片 padding、范围按钮和过滤输入 32px 高、开关标签 min-height 32px、表格单元格 max-width 180px 且只在 `.dsh-jing-mon-table-wrap` 内横向/纵向滚动；横屏 ≤480 高进一步压缩 padding/卡片/图表/传感器/日志高度。窄屏会话 tab 条会把「系统监控」收进「更多会话视图」菜单（DSH 宿主布局），已用 `test/system-monitor-mobile.mjs` 覆盖。
- 多个 embedded 子代理同时打开时的资源占用仍未实机验证；旧 Flask 服务尚未停用，可能仍在写旧历史库。

## 测试

- 单测：`node --test test/system-monitor-unit.test.mjs`（5/5：snapshot 路由契约/owner 鉴权/HEAD/405/404、history/processes/journal 数据形状与参数校验、后台启停幂等且不阻塞；通用 hwmon 合成目录覆盖重复芯片/通道/异常值/自然排序；config env/plugin/非法/空闲钳制/runtime off）。
- 移动端 e2e：`node test/system-monitor-mobile.mjs`（**18/18**：390 浅色/深色、320、844×390 横屏打开监控；无水平页面溢出/根独立滚动/卡片单列/表格内部滚动/范围按钮+输入+开关 ≥32px；390 设置页「扩展」tab 系统监控关注前缀编辑器不溢出；通过 DSH「更多会话视图」菜单打开窄屏监控 tab）。
- e2e：`node test/system-monitor.mjs`（16/16（测试上下文显式开启总开关/日志开关）：侧栏迷你条存在且不可点击、tab 顺序「对话/轨迹/系统监控」、React 视图 8 卡片/5 Canvas/4 表格、卡片用主题 token、监控 tab 隐藏输入卡且切回对话恢复、根背景/文字色/字体跟随当前主题、根独立滚动、4 条 API 200、snapshot 字段、切回对话、详情页 10 类元素字号均等于会话正文、`themeEnabled=false` 下视图与迷你条仍可用；主题浅色+自定义字体+`monitorJournal:false` 下字体/颜色生效、日志卡片与请求消失、卡片数 7、进程仍显示；空关注列表隐藏全选控件、配置不匹配前缀时筛选为空并显示全选控件；迷你条 TEMP 在存在温度传感器时显示真实数值）。
- 回归：`test/mobile.mjs` 16/16、`test/settings.mjs` 248/248（9 组 + 3 tab）、`test/mascot.mjs` 11/11、`test/embedded.mjs` 15/15、`test/session-activity-groups.mjs` 7/7 通过。
- 对照：开发期用运行中的旧 Flask `/api/snapshot` 核对 host/memory/disks/services/containers/sensors；`services` 系统 130/user 11、磁盘与传感器数值一致；容器/历史/日志/进程形状验证。
