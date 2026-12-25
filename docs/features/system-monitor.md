# 系统监控（通用 System Monitor）

> 只读主机监控：Node 采集器内置在 `oh-my-jing` Host，React 视图作为 `对话 / 轨迹` 旁的「系统监控」tab，左侧栏底部有不可点击的迷你状态条。界面/代码使用通用命名（不依赖主机名或内部项目代号），样式统一走 DSH 与主题 token。

## 界面组成

### 1. 对话视图 tab：系统监控 / Monitor

- 注册 `conversation.view` slot：id `oh-my-jing-monitor`，order 20（位于 `对话` 0、`轨迹` 10 之后），locale 命名空间 `systemMonitor`；中文标签「系统监控」（52px，宿主 `.tabLabel` 上限 88px 内），英文标签 `Monitor`（49px，避免 `System Monitor` 98px 被截断）；页面标题中文「系统监控」/英文 `System Monitor`。
- 纯 React 视图（无 iframe）：复用原 Flask 页面功能并以 React/Canvas 重写——主机信息、1h/6h/24h 历史范围、温度/风扇、CPU 当前/每核/历史、内存/交换/磁盘/历史、网络实时/历史、systemd 服务（系统/用户、过滤、显示全部开关）、进程 Top、journal 30 行、容器表。
- 布局与主题：
  - 根 `.dsh-jing-mon-view` 带 `data-conversation-composer-overlay=""`（让宿主将输入卡改为 overlay 定位，不保留 Chat 的宽度手柄/滚动占位）、`height:100%; min-height:0; isolation:isolate`；内层 `.dsh-jing-mon-scroll` 独立滚动并预留 `padding-bottom: calc(var(--dsh-composer-height, 152px) + 44px)`，内容不被底部输入卡遮挡、表头 sticky 不越过 tab 激活线。
  - 所有颜色/边框/背景使用 `--dsw-alias-*`、`--dsw-specific-input-major`、`--dsh-jing-secondary-accent` 等 token；卡片与主题扁平风格一致（1px 边框、12px 圆角、零投影）；暗/亮/三套配色自动跟随；`themeEnabled=false` 时基础样式仍工作（独立 `<style id="oh-my-jing-monitor-style">`，不挂 `body[data-oh-my-jing]`）。
  - Canvas 颜色通过临时探针解析 CSS 变量并在主题/配色变化（MutationObserver `data-ds-dark-theme`/`data-dsh-jing-palette`/`data-oh-my-jing`/class/style）时重绘；DPR + ResizeObserver 适配窗口变化。
  - 轮询：共享 store 每 2.5s 拉 snapshot（后台页暂停、恢复立即刷新、AbortController 取消在途），历史 15s、进程 5s、日志 15s；tab 关闭后额外轮询停止，snapshot 仍由侧栏 mini 共享订阅；日志滚动保留在底部。
- 空白/Hero 会话约束：DSH 在 blank/hero 阶段隐藏 tab 条（`ConversationHeader.tsx` `hideChrome: blank`、`ConversationSession.tsx` `showTabs`），且没有可点击的侧栏入口（用户选择迷你条不点击），所以**新建空白会话时只能先进入任意已有会话，再从顶部 tab 打开系统监控**。

### 2. 左侧栏底部迷你状态

- 搬运原左侧栏插件：`sidebar.footer.action` slot id `oh-my-jing-monitor-mini`，与 React tab 共用同一个 snapshot store。
- **不可点击**：纯 `div`，无 `button`/`role`/`tabIndex`/`onClick`/pointer 光标；不依赖 `layout.selectPanel`；窄侧栏（`wide=false`）不渲染。
- 显示 CPU / TEMP（CPU 温度）/ MEM / DISK（首个挂载点）/ NET（rx / tx 速率）五行，进度条与数值使用主题 token 和运行状态色；无快照时隐藏。

## Node Host 后端

- 目录：`src/system-monitor/{exec,system,sensors,services,containers,history,processes,journal,service}.js`，无第三方依赖（Node 24 内置 `node:sqlite`）。
- 路由：`index.js` 注册 `webServer` prefix `/oh-my-jing/monitor`，owner-only（`peer.principal.kind === 'owner'` 否则 403），仅 `GET`/`HEAD`，JSON `cache-control: no-store`：
  - `GET /oh-my-jing/monitor/api/snapshot`：缓存快照（2s 串行后台刷新，首次请求单飞构建；`containers_ready` 表示容器缓存已首次完成）；
  - `GET /oh-my-jing/monitor/api/history?range=1h|6h|24h`：SQLite 采样 `[{ts,cpu,mem,swap,rx,tx}]`，非法 range 回退 1h；
  - `GET /oh-my-jing/monitor/api/processes`：Top 10（`/proc/<pid>/stat` 差值 CPU、`statm` RSS 百分比、命令行；2.5s 缓存，首次 CPU 为 0）；
  - `GET /oh-my-jing/monitor/api/journal?lines=30[&unit=x]`：`{lines, scope}`；`lines` 1–200，`unit` 仅允许 `[A-Za-z0-9@._:-]{1,128}` 且不能以 `-` 开头；scope 由运行用户是否在 `systemd-journal`/`adm` 组决定。
- 采集口径（与原 Python/psutil 面板对齐）：
  - CPU：`/proc/stat` overall + per-core 差值，idle+iowait 计空闲；实时 2s 与历史 10s 使用**独立 SystemSampler**；
  - 内存/swap：`/proc/meminfo`，used = total − available（与 psutil 一致），percent 保留 1 位；
  - 磁盘：`/proc/filesystems` 非 nodev 白名单（+zfs）过滤 `/proc/self/mounts`（解码八进制转义、排除 squashfs/tmpfs/devtmpfs），`statfs` 计算 `used/(used+bavail*frsize)*100`；
  - 网络：`/proc/net/dev` 全接口汇总（含 lo），按单调时钟差分计算速率；
  - 主机：hostname、`/etc/os-release` PRETTY_NAME、kernel、`btime` uptime、loadavg；
  - 传感器：`/sys/class/hwmon`（跟随符号链接）按 `name` 识别 k10temp/amdgpu/nct6687/spd5118/nvme，温度 1 位小数、nct6687 fan1..10 RPM；
  - 服务：异步 `systemctl [--user] list-units --type=service --all --no-pager --plain --no-legend`（5s 超时，解析 unit/load/active/sub/description）；
  - 容器：异步 `docker ps --format '{{json .}}'`（5s）+ `docker stats --no-stream --format '{{json .}}'`（6s），5s 串行后台缓存；
  - 进程：异步读 `/proc`，`lastIndexOf(')')` 解析 comm，`starttime` 防 PID 复用，`getconf CLK_TCK`；不阻塞事件循环；
  - 日志：异步 `journalctl -q ... -o short-iso`；无 `systemd-journal`/`adm` 组时降级为 `journalctl --user` 并在响应 `scope:'user'`，UI 提示仅当前用户日志。
- 异步与生命周期：全部子进程用异步 `execFile`（`timeout`/`maxBuffer`/`SIGKILL`/AbortSignal）；后台循环为串行 `setTimeout`（非 `setInterval`），`stop()` 清定时器、abort 在途、关闭 SQLite、清缓存；路由注册失败（如其它插件占用同名 prefix）时只 warn 不留后台定时器。
- 存储：`$DSH_HOME/oh-my-jing/monitor/history.sqlite3`（`node:sqlite`，WAL、`busy_timeout=5000`、`samples(ts PRIMARY KEY,cpu,mem,swap,rx,tx)`、10s 采样、24h 保留）；旧 Flask 面板的历史库不会自动导入，如需保留历史可在停旧服务后把旧 `history.sqlite3` 复制到该路径（单向，公开插件代码不硬编码旧仓路径）。测试/隔离可设 `OH_MY_JING_MONITOR_DISABLE_BG=1` 关闭后台定时器/采样器。
- 迁移/安全：新后端只通过 DSH 同源 owner 路由访问，不再监听 `0.0.0.0:9091`；旧 Flask/gunicorn 服务仅作过渡对照，验证完成后再停用并关闭 9091 端口/防火墙规则（B 类操作，会先告知）；旧 `dsh-shorekeeper` 插件在 profile 禁用，避免侧栏出现两个迷你条；它原 `/shorekeeper` 路由与新 `/oh-my-jing/monitor` 无冲突。

## 权限与已知限制

- 系统 journal：当前 DSH 运行用户不在 `systemd-journal`/`adm` 组，后端自动降级为 `journalctl --user`（`scope:'user'`），UI 标注「仅当前用户日志」；如需完整系统日志，需要把运行用户加入 `systemd-journal` 组并重启 user systemd/重新登录（系统权限变更，C 类，由用户决定）。
- 服务白名单（顶栏默认显示的活动系统服务）为通用列表：`docker`、`containerd`、`ssh`、`sshd`、`tailscaled`、`ufw`、`systemd-networkd`、`NetworkManager`、`dsh-web`；完整列表可勾选「显示系统服务」查看，过滤框同时匹配名称与描述；不再硬编码个人服务名。
- 历史：旧 Flask 数据不自动迁移；新库从零采样（10s 一条，24h 约 8640 条上限）。
- 空白/Hero 会话没有 tab（宿主布局决定）；侧栏迷你条不可点击。
- 窄屏/手机上的 monitor tab、多个 embedded 子代理同时打开时的资源占用未实机验证；旧 Flask 服务尚未停用，可能仍在写旧历史库。

## 测试

- 单测：`node --test test/system-monitor-unit.test.mjs`（3/3：snapshot 路由契约/owner 鉴权/HEAD/405/404、history/processes/journal 数据形状与参数校验、后台启停幂等且不阻塞）。
- e2e：`node test/system-monitor.mjs`（9/9：侧栏迷你条存在且不可点击、tab 顺序「对话/轨迹/系统监控」、React 视图 8 卡片/5 Canvas/4 表格、卡片用主题 token、composer overlay 底部留白与独立滚动、4 条 API 200、snapshot 字段、切回对话、`themeEnabled=false` 下视图与迷你条仍可用）。
- 对照：开发期用运行中的旧 Flask `/api/snapshot` 核对 host/memory/disks/services/containers/sensors；`services` 系统 130/user 11、磁盘与传感器数值一致；容器/历史/日志/进程形状验证。
- 回归：`test/settings.mjs` 226/226、`test/embedded.mjs` 13/13 通过。
