# 接续：oh-my-jing 收尾（M6 首版 / 图标 / 光标 / 运行行滚动）
> 更新于 2026-12-26 01:45

## 现状

- 项目：`oh-my-jing`（公开 MIT，main 已推 origin main 已推（当前见 `git log -1`）），`web` profile linked + dsh-hmr；`dsh-claude-style` 保持禁用。
- 本轮完成：
  - M6 角色包首版（`ef62c51`）：`index.js` 增加 `/oh-my-jing/mascots` 路由 + `$DSH_HOME/oh-my-jing/mascots/<id>/` 存储；客户端本地目录/ZIP（自写 ZIP、GB18030）、aboutme-pets `actions.json` 与标准 manifest/actions/mappings 双格式、大图集导入期转 160×200×10 列 WebP、设置页第 7 组「桌面角色」、桌面输入卡上方右侧 canvas 播放（idle/thinking/点击/拖拽，手机/短横屏隐藏）；`test/mascot` 11/11。发现角色/Gemini 自动下载明确不做；工坊/选段/跟随模型暂缓；许可写在 NOTICE.md「aboutme-pets / crosspet」章节与 docs/mascot-packs.md。
  - 图标（`6b1c5c9` → `322b9e0`）：`icon.webp` 512×512 完整鲸尾水花（137,766 字节，主导出）；`icon.svg` 为内嵌同款 WebP 的兼容包装（183,896 字节，供未重启进程缓存旧导出路径使用）；设置导航注册 `settings.section.icon`（id `oh-my-jing`）为 currentColor 线条鲸尾+水波+水滴（已放大）。
  - 输入框光标动画（`9c1def8`/`77aafe3`/`29bf211`）：参考 dsh-claude-style caret（MIT，源自 dsh-chat-ux）重写；设置「输入框」组：光标动画（跟随滑动默认/直接跳到）、光标形状（竖线/方块）、光标颜色（跟随原生/发送按钮色/暖金色/次文字；原生=宿主链接色，旧 `link` 归一 native）；覆盖 `[data-composer-input]`、`[data-composer-seat] textarea`、`[data-dsh-jing-question-surface] textarea`；非折叠选区/测量失败/reduced-motion/theme off/dsh-chat-ux peer 回退原生；带洛漓 Pre-flight 修正（1 Blocker+6 Major+4 Nit）；`test/caret` 23/23。
  - 运行行残影修复（2026-12-25 晚）：父 `.dsh-jing-composer-status-text` 的 background-clip:text 会重绘已验证：改子字形在未变换位置产生上下残影；渐变/流光移到叶子 span `.dsh-jing-composer-status-part` 与 `.dsh-jing-composer-status-word`，outAnim 改文本前 cancel；test/running-roll 7/7、running-color 18/18、dark-theme 25/25。
  - 运行行用时前置（2026-12-25 晚）：镜像行把 `用时 X分Y秒` 拆到活动词前面显示为「用时 4秒，活动词 ···」，时钟持续更新只改静态前缀，活动词仍在后面滚动；宿主行文本保持原样；test/running-roll 6/6、running-color 18/18、dark-theme 25/25。
  - 运行行滚动修复（`fe56a78` + `5e5926e`）：镜像运行行拆前缀/活动词/后缀，词变化时旧词上移淡出 120ms + 新词自下而上进入 150ms，时钟后缀静止，reduced-motion 直接换词；2026-12-25 追加修复：宿主行切换前写 `data-dsh-jing-status-target`，镜像 observer 监听并同帧起滚，消除旧词多滞留 120ms（短→长更明显）；`test/running-roll` 6/6。
  - ACP 父分组高度上限（2026-12-26）：`.session-activity-flow-group-items[data-open] > .session-activity-flow-group-inner` 加 `max-height:min(400px,50vh); overflow-y:auto; overscroll-behavior-y:auto; scrollbar-gutter:stable`，与宿主思考/过程组同高；子条目详情仍 260px/35vh（窄屏 200px）；embedded 测试 mock 改为每会话 20 条 ACP 并新增高度/滚动断言，14/14 通过（子行中间态等待 100ms）。若用户指的是 280px 思考流窗口需把上限改 280px。
  - 系统监控开关默认关闭（2026-12-26 第四轮）：`monitorEnabled`/`monitorJournal` 默认值改为 off（`=== true`），设置文案标默认关闭；settings 234/234、e2e 13/13（测试显式开启）。注意旧版本已通过 `writePrefs` 保存过 true 的显式值会保留，清 localStorage/手动关可回到关闭。
  - 系统监控字号对齐（2026-12-26 第三轮）：详情页所有 HTML 文字改用 `var(--dsh-content-font-size, 14px)`，Canvas 标签取正文计算字号-2px，传感器格子加宽防换行；e2e 13/13（新增字号一致断言）。
  - 系统监控开关与主题修复（2026-12-26 第二轮）：设置第 8 组「系统监控」新增 `monitorEnabled`（总开关动态注销/注册 tab+迷你条；Host 首个 API 请求才启动采集、30s 空闲暂停）与 `monitorJournal`（关闭时不请求 `/api/journal`、不渲染日志卡；文案说明 systemd-journal/adm 组权限与 user journal 回退）；监控根加 `data-dsh-jing-monitor-view` 并用 CSS 隐藏 `[data-composer-seat]`（切回对话恢复，底部留白改 24px）；监控根背景/字体/颜色显式跟随 `--dsh-jing-flow-bg`/`--dsh-jing-font-prose`/`--dsw-alias-label-primary`，Canvas 字体也读主题，mini 用 UI 字体、journal 用代码字体；测试 system-monitor 3/3 单测、12/12 e2e、settings 232/232、mascot 11/11；权限实测：组已加但 DSH 宿主进程未继承 999（systemd --user 管理器旧），需重新登录/重启用户管理器后重启宿主才能从 user scope 变 system。
  - 通用系统监控整合（2026-12-26）：Node 重写原本地只读监控后台进 Host（`src/system-monitor/*`，`/oh-my-jing/monitor` owner-only 路由、`node:sqlite` 历史、异步采集/串行定时/stop 清理、journal 权限不足降级 user scope）；React 视图注册 `conversation.view` id `oh-my-jing-monitor`（中文「系统监控」/英文 `Monitor`，order 20，主题 token/Canvas 重绘/composer overlay）；左侧栏不可点击迷你条 `sidebar.footer.action` id `oh-my-jing-monitor-mini`；不保留旧 main 面板；旧独立监控插件需在 web profile 禁用（待处理/本地已禁用）；旧 Flask systemd 服务仍在运行，待验证后停用并关 9091/UFW（B 类）；旧 history.sqlite3 未自动迁移。测试：system-monitor 单测 3/3、e2e 9/9，settings 226/226、embedded 13/13；洛漓 Pre-flight 3B/9M/4N 已落实；空白/Hero 会话无 tab 条（宿主限制），迷你条不点击。
  - 补充信息面板去重（2026-12-26）：按用户要求，流程区已展示的提权自检/ACP 不再在会话面板重复显示——移除 `sessionPanelActivities` 的 `session-activity` 活动源及 icon/content 槽；主会话右上角环境面板不再有「补充信息」分区/头部岛计数；数据与 main+embedded 流程区保留；`test/embedded` 13/13 回归；无 turn 条目仅存储无 UI 入口。
  - 补充信息折叠动画与图标（2026-12-26）：分组体/详情统一 `.session-activity-collapse` 网格 0fr↔1fr+透明度过渡（180/160ms，reduced-motion 关闭，自动开合同样走过渡，收起 inert）；leading 改为会话流 DisclosureRow 式图标（ACP 分组 sparkle；子行 terminal/file/memory/web/bolt），非展开 hover 图标→下箭头、展开上箭头；修复详情 0fr 残留 6px（底留白移到末子项 padding）；`test/embedded.mjs` 13/13（含 hover 与过渡中间高度断言）、主会话 e2e 10/10 回归；文档同步。
  - 补充信息 UI 精修（2026-12-26）：去掉所有状态点（原绿色 done 点等）；running 行/含 running 的 ACP 分组摘要加 2.2s 流光（叶子 span，reduced-motion 关闭）；ACP 分组运行中（running/attention/waiting）自动展开、全部结束自动折叠，用户手动开关在活动态切换时复位；修复子条目展开后无法折叠（`.session-activity-details[hidden]` 被 `display:flex` 压过，新增 `display:none!important`）；`test/embedded.mjs` 扩到 11/11，session-activity 单测 10/10、主会话 e2e 10/10 回归。
  - embedded 补充信息（2026-12-26）：派洛漓/Gemini 复核等子代理会话的 `gemini-acp` 日志现在也会在 embedded 子代理窗口的过程区下方显示：`createFlowDecoration` 改为按 `[data-conversation-content]` 多 root（main+embedded 各按自身 `data-conversation-session` 订阅/渲染/展开态/兜底锚点，关窗清理；`aggregate.version(sessionId)` 按会话）；`test/embedded.mjs` 6/6，session-activity 单测 10/10、主会话 e2e 10/10 回归；文档去掉「只挂 main」限制；仍待真实 ACP 侧接入后用真实子会话数据验收。
  - embedded 子代理窗口主题化（2026-12-26）：右侧栏 `variant="embedded"` 子代理聊天此前缺运行行/输入框/吉祥物——seat 规则、`installComposerMarks`、`installComposerRunningStatus`、宿主 `installRunningStatus`（活动词/等待徽标）全部改为按会话多实例；吉祥物单只跟随活动输入卡（打开即跟到 embedded 输入卡，点击/聚焦可切回）；新增 `test/embedded.mjs` 4/4；回归 running-roll 7/7、running-color 18/18、mascot 11/11、settings 226/226；限制：多 embedded 窗同时打开取首个、只读 one-shot 无输入卡不显示吉祥物。
  - session-activity 承接 ACP 单轨（2026-12-26 凌晨）：按最终 handoff 适配 oh-my-jing——容量 32KiB/500 条/1MiB、lines 64×16384 保换行、预算内截断、按 source 维度公平淘汰、单调 revision + 内存 LRU、RPC sinceRevision/RunId/TurnKey + enrich 成功才 unchanged、客户端 ACP 每轮分组「ACP 工具调用（N）」默认折叠/懒子行、详情去重+等宽滚动块、无过程组轮次兜底 flow、O(1) version 重绘/scrollTop 记忆、themeEnabled=false 保留。契约见 docs/features/session-activity.md「生产方写入契约」。测试：单测 10/10、隔离真实 DSH e2e 10/10、真实宿主 RPC 探针、settings 226/226；洛漓 Pre-flight 2B/6M/4N 与 Post-flight 4M/5N 已处理。下一步：把契约回传并改 dsh-gemini-acp（删 tool-log.js/client.js//gemini-acp-activity，动态 upsert、状态归一化、time 固定 startedAt、在途排空、节流/剥 ANSI；旧 ~59MiB 目录由用户拍板处理）。
  - session-activity 整合（2026-12-25 晚）：将独立 dsh-session-activity 整合入 oh-my-jing（Host `src/session-activity/` 服务/JSON/owner RPC + Turn 时间轴映射；Client 面板活动源 + 过程区下方补充信息行）；修复旧条目每轮重复（只显示归属当前 `data-chat-turn` 的条目）；位置改到最后一个过程组 `[data-step-process-content]` 末尾；样式改为过程行同款 disclosure 行、默认折叠、点击展开详情；`test/session-activity-unit.test.mjs` 3/3 + 隔离 e2e 8/8；旧独立插件需在 web profile 禁用（已处理/待重启生效）；旧数据路径不变。详见 docs/features/session-activity.md。
  - UI 术语表（2026-12-25 晚）：新增 `docs/ui-glossary.md`（运行行/过程区/输入框/底栏/会话面板等规范名、别名、DOM 锚点与歧义速查）与项目根 `AGENTS.md`（指向该表并要求改 UI 前先映射术语、新增锚点/别名回写）；README 文档索引加入术语表。
  - 文档：README 精简为功能索引；新增 `docs/features/{theme,chat,composer,mobile,fonts,settings}.md`，角色包见 `docs/mascot-packs.md`；docs/testing.md 至第一百二十二轮；归档 `docs/sessions/2026-12-25-m6-icon-caret.md`。
- 更早已完成：三套配色/扁平玻璃/画布微光/浅色 Dark Hybrid/手机端三批/输入框 v1.1/字体/过程单列/提问卡/运行行镜像/主题总开关与设置热更。当前状态以 `docs/features/`、`docs/palettes.md`、`docs/chat-dom-contract.md` 为准。
- 当前测试基线（本轮已跑）：`settings` 226、`system-monitor` 13、`embedded` 13、`composer` 45、`question-card` 20、`dark-theme` 25、`running-color` 18、`mobile` 16、`mascot` 11、`caret` 23、`running-roll` 7；其余历史基线：`process-column` 7、`dark-code` 8、`light-theme` 9、`light-code` 7、`bubble` 18、`dock-colors` 32、`fonts` 17、`follow` 7、`steer` 6。
- **卡点/待处理**：`index.js`/`src/session-activity/*` 改动需重启 DSH 宿主才生效（`dsh-hmr` 只刷新 `client.js`）；当前实时会话尚未重启验证新宿主与 ACP 生产方写入。下一步是回传契约并在 `dsh-gemini-acp` 接入（删本地 toolLog/独立面板，改动态 upsert、状态归一化、time 固定 startedAt、in-flight 排空、节流/剥 ANSI；旧 ~59MiB 目录由用户 C 类拍板处理）。
- 未完成/暂缓：M6 工坊（场景勾选/裁剪）、跟随模型路由；M4 chat-files / row-skip / message-actions；`composer-markdown` 评估；手机端遗留（插件详情行内设置页、320 设置页、横屏多行输入、process-column 手机行高）；0.4 运行态未复核；QueueDock textarea 未单独 e2e；真实长 IME、Firefox/Safari 未测。

## 下一步

1. 用户在方便时重启 DSH 宿主进程（会短暂中断当前 Web 会话，设置与 `$DSH_HOME/oh-my-jing/mascots` 文件保留），刷新页面后确认：`/oh-my-jing/mascots` 不再 404、插件页图标为完整 WebP、设置→桌面角色可导入本地角色包（aboutme-pets 选单个 `pets/<name>` 目录或单包 ZIP；100 个动作约 1 分钟，转换期保持标签页打开）。
2. 若继续 M6：先做真实 aboutme-pets 包导入验收，再按用户意愿评估工坊/裁剪/跟随模型；发现角色不做。
3. 若继续 M4：从 chat-files / row-skip / message-actions 中评估；`composer-markdown` 单独立项 Pre-flight。
4. 升级 DSH 后做 0.4 运行态复核并更新 `docs/chat-dom-contract.md`；补齐 mobile 遗留。

## 关键约束

- 本插件在 `web` profile 为 linked + dsh-hmr：改 `client.js` 保存刷新即可，**不要每轮 install/重载**；改 `index.js`（host 路由/包元信息/导出）必须重启 DSH 宿主进程才生效。`dsh-claude-style` 保持禁用。
- 图标：DSH 包元信息图标上限 256 KiB（支持 svg/png/jpeg/webp）；`package.json` `exports["./icon"]` 指向 `icon.webp`，`icon.svg` 仅为旧进程兼容包装，改图标需同时重建两者且保持 <256KiB（当前 137KB/184KB）。
- 角色包许可：不内置任何素材；aboutme-pets 无根 LICENSE（README：`pets/dsh` 禁商用+公开二创署名上游；其余 crosspet 立绘 CC BY-NC-SA 4.0）；仅用户本地导入自用，测试夹具必须自绘合成，不提交其素材。
- 主题：样式挂 `body[data-oh-my-jing]`，浅色用 `:not([data-ds-dark-theme])`；`themeEnabled=false` 清 token/功能组/body attrs；面板是列外兄弟层 `.dsh-jing-flow-panel`（不要把背景搬回列）；浅色 seat 透明+blur20 不加 tint，线绘在 content::after（right 28/bottom 148/340px）；扁平化约束见 docs/features/theme.md。
- 运行行：`installComposerRunningStatus` 镜像到 `[data-dsh-jing-composer-status]`，宿主行隐藏但继续更新；镜像行拆 `.dsh-jing-composer-status-word` + 前后缀，保持 120ms 上移/150ms 下进与时钟静止。
- 光标动画：prefs `caretMotion`（typing 默认/off）、`caretShape`（line/block）、`caretColor`（native/brand/warm/secondary）；布局关键点：只给成功定位的 input 打 `data-dsh-jing-caret`，layer 插 input.parentElement 并重置 grid/padding/padding-box，问题卡 `.field > *` 需完整重置；`data-composer-chip-selected` 不画；reduced-motion 还原原生；`themeEnabled=false`/peer 清理所有 `data-dsh-jing-caret*` 与 tone 属性。
- 局部设置/偏好：`themeEnabled`、`palette`、`fontScheme`、`fontProse`、`fontUi`、`fontCode`、`composerScope`、`composerBottomGap`、`runningColor`、`processRows`、`questionCard`、`chatAnimations`、`reasoningDisplay`、`chatReveal`、`chatSend`、`messageEnter`、`answerAnchor`、`mascotEnabled`、`mascotPack`、`mascotHeight`、`mascotSound`、`caretMotion`、`caretShape`、`caretColor`；手写 `prefsEqual` 新增字段必须同步。
- 所有功能遵循 `dsh-chat-ux` 同场让位（聊天动效、运行行、光标动画均按 `!peer` 门控）。
- 公开仓库文档/提交不写本地绝对路径/用户名；A 类操作（改代码/跑检查/commit）做完报告，commit 后同轮 push；决策记 `.dsh/DECISIONS.md`。
