# 接续：oh-my-jing（系统监控 + 通用补充信息 + 泛化配置化收尾）
> 更新于 2026-12-26 03:15

## 现状

- 项目：`oh-my-jing`（公开 MIT，main 已推 origin main；当前 HEAD `f6bdc9d`），`web` profile linked + dsh-hmr；`dsh-claude-style` 保持禁用。
- 本轮已完成并推送：
  - **系统监控**（`src/system-monitor/*`，`/oh-my-jing/monitor` owner-only 只读路由）：Node 采集（system/journal/containers/processes/history，异步 `execFile`+超时/abort、串行定时、空闲暂停）、`node:sqlite` 历史；React `conversation.view` id `oh-my-jing-monitor`（中文「系统监控」/英文 `Monitor`，order 20，主题 token/Canvas 重绘/隐藏输入卡/字号=正文）；侧栏不可点迷你条 `oh-my-jing-monitor-mini`；设置第 8 组「系统监控」两开关默认关（`monitorEnabled`/`monitorJournal`）+「关注的服务前缀」（`monitorFocusServices`，默认空=全部 active/failed 系统服务并隐藏全选）；通用 hwmon 扫描 `sensors.items`（无硬件白名单、唯一 id、自然排序、过滤、重复标签消歧、卡片限高滚动）；`config.js` 统一 `env > plugin config.monitor > defaults`（采样/空闲/保留/容器/进程/top/containerRuntime，非法 warn 回退，idle 钳制，runtime 可 off/ENOENT 60s 退避）；`apply(ctx, pluginConfig)` 透传 `monitor`/`sessionActivity`。
  - **补充信息 session-activity**（`src/session-activity/*`）：Host 服务/RPC/JSON + Turn 映射；按 `source` 通用分组（单条也成组、运行活跃自动展开/结束折叠、子行懒创建、父分组 280px 内部滚动）；设置第 9 组「补充信息」——「来源显示配置」`activitySources`（≤16，label/icon）与「工具图标规则」`activityIconRules`（≤32，精确或尾 `*` 前缀，先匹配先生效）；子行图标解析 `item.icon` → 规则 → `bolt`；分组 icon 取来源配置，auto 用首条同链路解析；`item.icon` host/client 校验与预算回退；旧独立插件和旧来源特指已清（历史 docs/testing 旧轮次与旧 DECISIONS 保留）。
  - **泛化/配置化/清理**：按 `AGENTS.md` 新增设计原则，移除服务白名单、硬件传感器白名单、工具名图标硬编码、旧错误前缀 `dsh-session-activity:`（现 `session-activity:`）；当前 handoff/plan/功能文档/测试无 ACP/escalation 特指；私有仓库名已从全部跟踪文件移除（NOTICE 删节）。
  - **主题中央配置（2026-12-26 A 阶段）**：`theme.config.js` + `themes/<id>.js` 为唯一主题源（三套主题拆文件、`theme.config.js` import/排序 name/swatch/明暗基础色/字体 schemes+fallbacks/`styles.{light,dark,lightCode,bubble,runningIcon}`）；`scripts/build-client.mjs` 零依赖内联（`--check` 防漂移）；`buildThemeTokens()` 保留（77 token/主题，快照冻结）+ `buildPaletteStyleCss()` 生成当前主题 `<style id="oh-my-jing-palette-style">`（无按 palette id 的 CSS，明暗随 `data-ds-dark-theme` 响应，浅色 Dark Hybrid 仅 `[data-code-wrap]` 局部，运行图标 host/mask）；设置页主题/字体名由配置生成；共享 `design.defaults` + 主题级覆盖也已接入；B 阶段仅设计文档：主题外部 JSON/Host 见 `docs/theme-b-plan.md`（未实现 B1/B2）；用户 prefs 迁 Host 已独立实现（`docs/prefs-host-plan.md`）；设置页已拆 3 个分类 tab（外观/聊天与输入/扩展）并保留隐藏分组状态。
  - **共享设计参数 + 主题级覆盖（2026-12-26）**：`theme.config.js` 新增 `design.defaults`（codeBlock/thinking/bubble/glass/shape/runningRow/sessionActivity/dock/settings/motion），`themes/<id>.js` 可选 `design` 局部覆盖（深合并）；`:root` 注入 `--dsh-design-*` 默认与当前主题覆盖；静态 CSS 对应数值变量化，底栏色阶与 JS 动效常量用 `getActiveDesign()`，主题切换按 `designSig` 重装相关功能组；新增 `test/theme-config-unit` 覆盖合并/校验；A 仍不支持任意 CSS/外部主题；响应式断点按用户要求不配置化。
  - **Host prefs 持久化（2026-12-26）**：Host `src/prefs/{schema,store,route}.js` + `/oh-my-jing/prefs` owner-only GET/PATCH/PUT；客户端 localStorage 首屏缓存 + pending 补丁 + 首次迁移 PUT onlyIfAbsent + focus/visible/online 回读 + 设置页 12s 轮询 + pagehide keepalive；29 键 schema 与 client 对齐；损坏隔离/symlink 500/串行队列/0600/0700；既有 e2e 改走 `test/prefs-helper.mjs`，新增 prefs-unit 6/6、prefs-host 11/11；设置页 3 个分类 tab（外观/聊天与输入/扩展）已落地。
  - **session-activity 自动展开滚底修复（2026-12-26）**：`renderSourceGroup` 对自动展开（活跃来源组、无手动 override）的分组在挂载/每次重绘后把 `.session-activity-flow-group-inner` 滚到底部，`embedded` 新增断言并改末条子项交互，`embedded` 15/15。
  - **系统监控移动端（2026-12-26）**：≤980 网格 `minmax(0,1fr)` + tables 子项 min-width:0 修表格撑破；≤560 触控 ≥32px/卡片/表格列宽收紧；横屏紧凑；新增 `test/system-monitor-mobile.mjs` 18/18（390/390-dark/320/844x390 + 设置扩展 tab）；回归 system-monitor 16/16、mobile 16/16。
  - **其它既有功能**：主题三套配色/扁平玻璃/微光/线绘/字体/输入框 v1.1/光标滑动/问题卡/过程单列/运行行镜像与滚动/嵌入式子代理主题/角色包首版（本地目录/ZIP 导入、canvas 播放、不内置素材）均保留；docs/features 已拆分索引。
- 已完成确认（2026-12-26）：用户已刷新验证补充信息来源/工具图标规则与系统监控设置；运维仓 已完成旧 Flask 监控服务收尾（`旧监控服务.service` inactive/disabled、9091 无监听、UFW 已清理由用户确认）；本仓代码不依赖旧服务。
- 当前未完成/待处理：无阻塞。旧历史 `history.sqlite3` 未迁移；Podman/nerdctl 字段、DSH 0.4 运行态、手机窄屏传感器/规则编辑器未实机验证；M6 工坊/跟随模型、M4 chat-files/row-skip/message-actions、`composer-markdown`、手机端遗留仍暂缓。
- 本轮测试基线：`theme-config-unit` 10、`settings` 248、`system-monitor` 16、`system-monitor-mobile` 18、`embedded` 15、`session-activity-groups` 7、`session-activity-unit` 12、`system-monitor-unit` 5、`mascot` 11、`composer` 45、`question-card` 20、`dark-theme` 25、`running-color` 28、`light-code` 10、`dark-code` 8、`bubble` 18、`light-theme` 9、`fonts` 17、`mobile` 16、`caret` 23、`running-roll` 7、`dock-colors` 32、`composer` 45、`follow` 7；其余历史基线见 `docs/testing.md`。
- 关键提交：主题 A 阶段 `84101ee` + Post-flight 修正提交（`theme.config.js`/`scripts/build-client.mjs` 新增）；前序 `f6bdc9d`（私有名清理）、`0a82c27`（工具图标规则）、`b7027b0`（Post-flight 修正）、`7764d5c`（泛化收尾）、`f83165a`（AGENTS 原则）、`071783c`/`a73f00f`/`1fd9d66`/`db34474`（监控整合与后续）。

## 下一步

- **Host prefs 重启待办：已完成（2026-12-26 用户已重启）**：`/oh-my-jing/prefs` 路由已加载；实测 `$DSH_HOME/oh-my-jing/prefs.json` 已生成（mode 600，mtime 13:49），说明迁移/写入链路已跑通；后续可继续刷新页面核对 revision 与跨浏览器聚焦回读。此前重启前客户端会 localStorage-only 回退，不丢设置。
1. 已完成（用户确认）：设置页补充信息来源/工具图标规则与系统监控已刷新验证；运维仓 已停旧 Flask systemd、清 9091/UFW（旧监控服务 inactive/disabled、9091 无监听）。
2. 用户设置 Host 持久化已实现并推送：`$DSH_HOME/oh-my-jing/prefs.json` + owner-only `/oh-my-jing/prefs` GET/PATCH/PUT + localStorage 缓存/pending/迁移/聚焦回读；测试 helper `test/prefs-helper.mjs`（既有 e2e 已全量迁移）。主题 B 仍仅设计文档：`docs/theme-b-plan.md`（B1 外部主题 JSON Host/UI；B2 customCss/可视化编辑器），实现前按 Pre-flight。
3. 可选后续：M6 工坊/跟随模型；M4 chat-files / row-skip / message-actions；`composer-markdown` 评估；手机端遗留（插件详情行内设置页、320 设置页、横屏多行输入、process-column 手机行高）；QueueDock textarea/真实长 IME/Firefox/Safari。
4. 升级 DSH 后做 0.4 运行态复核（含 `apply(ctx, pluginConfig)`、DOM 契约、插件声明）；补 Podman/nerdctl JSON 实机验证和手机窄屏验证；如需保留旧监控历史可单独规划旧 `history.sqlite3` 迁移。

## 关键约束

- 本插件在 `web` profile 为 linked + dsh-hmr：改 `client.js` 刷新即可，改 `index.js`/`src/**` 必须重启 DSH 宿主；不要每轮 install/重载。
- `AGENTS.md` 设计原则：功能优先泛化、通用、配置化，不做只服务单一来源/场景的专属硬编码；特例说明边界并尽量配置化。
- 所有设置存浏览器 `localStorage['oh-my-jing:prefs']`，新增 prefs 字段必须同步 `normalizePrefs` 与手写 `prefsEqual`；设置页当前 9 组（主题/配色/字体/输入框/动效/阅读与滚动/桌面角色/系统监控/补充信息）；改字体/主题/监控/来源配置实时生效。
- 系统监控默认关闭（`monitorEnabled`/`monitorJournal` false）；`monitorFocusServices` 空=显示全部系统服务；Host 配置 `src/system-monitor/config.js` 优先级 env > plugin config.monitor > 默认，非法只 warn 回退；旧 Flask 服务不应再被新代码依赖。
- 补充信息来源配置 `activitySources` 控制父分组 label/icon；`activityIconRules` 控制子行/auto 回退；子行 `item.icon` 优先级最高；父分组展开高度 280px 内部滚动；`source` 数据层通用，无 ACP/escalation 特例（历史文档记录除外）。
- 主题：`theme.config.js` 是唯一主题源，修改后必须 `node scripts/build-client.mjs`（`--check` 防漂移）；`buildThemeTokens()` 只负责 DSH alias token，`buildPaletteStyleCss()` 只生成当前主题样式；样式挂 `body[data-oh-my-jing]`，浅色用 `:not([data-ds-dark-theme])`，面板是列外兄弟层 `.dsh-jing-flow-panel`；`themeEnabled=false` 清理 token/style/功能组；`dsh-chat-ux` 同场让位（聊天动效/运行行/光标按 `!peer`）。
- 运行行/光标/角色包等既有实现约束见 `docs/features/` 与 `docs/chat-dom-contract.md`；角色包不内置素材（aboutme-pets/crosspet 许可要求仅本地导入，不自分发）。
- 公开仓库文档/提交不写本机绝对路径、用户名、hostname、私有仓库名；NOTICE 只保留公开第三方署名；A 类操作做完报告，commit 后同轮 push；决策记 `.dsh/DECISIONS.md`。
