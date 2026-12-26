# 规划：oh-my-jing

> 活跃计划（2026-12-26）。已完成的里程碑与历史决策细节见 [历史计划归档](../archive/plan-2026-12.md)、[主题 B 记录](../archive/theme-b-plan.md)、[Host 设置记录](../archive/prefs-host-plan.md) 与 [.dsh/DECISIONS.md](../../.dsh/DECISIONS.md)；当前测试基线见 [测试指南](../guides/testing.md#当前测试基线)；接续上下文见 [.dsh/handoff.md](../../.dsh/handoff.md)。

## 当前状态

- 主题：A 阶段内置主题中央配置（`theme.config.js` + `themes/*.js` + 共享 `design.defaults`）与主题级 design 覆盖；B1 Host 外部主题 JSON 导入/导出/复制/文本编辑/删除；B2 scoped `customCss`（`@scope ... to (.dsh-jing-settings)`，词法校验与 `@scope` 降级）与可视化编辑器（颜色 + 全部 10 组 design 局部覆盖 + customCss 表单，JSON/表单双视图，独立防抖预览；字体不进入主题编辑）。
- 设置：10 组按「外观 / 聊天与输入 / 扩展」3 个 tab 展示；用户 prefs Host 持久化（`$DSH_HOME/oh-my-jing/prefs.json`，owner-only `/oh-my-jing/prefs`），localStorage 缓存/回退/迁移。
- 聊天与补充信息：chat-follow / chat-fold / chat-reveal / chat-send / chat-anchor（首行锚定留 12px 顶部间距，可用 `--dsh-jing-answer-anchor-gap` 调整）/ 思考流窗口（仅顶部渐隐）/ 过程组 / 问题卡；session-activity Host 服务 + owner RPC + JSON 存储，按 source 父分组，处理中自动展开滚底、回答开始输出即折叠，历史子会话用持久化 Session 日志回退 turn 归属。
- 输入框：重绘范围/底部间距、内联胶囊、工具栏与统计合并、底栏动态着色、光标动画。
- 其他：桌面角色包（本地目录/ZIP，不内置素材）；系统监控 Node 采集 + 系统监控 tab + 移动端适配；手机端适配；暗色/浅色主题与字体排版。
- 当前测试基线统一维护在 [测试指南](../guides/testing.md#当前测试基线)，本文件不重复抄写数字；e2e 并发 runner 与推荐并发数（Chromium 4 + WebKit 2 稳定档；6+4 速度档需重跑时序抖动用例）见同一指南。

## 未完成 / 进行中

- 手机端适配按下方「手机端适配计划」排期推进（2026-12-26 调研后用户拍板）。
- 其余最近交付均已由用户重启宿主后验收（主题 B2 `customCss`、历史子会话 session-activity）。

## 手机端适配计划（2026-12-26 调研排期）

> 来源：[dsh-web-mobile](https://github.com/mexiaosqwq/dsh-web-mobile) 调研（外部仓库只支持宿主 `<0.4.0`，只借机制不借代码；本机宿主 0.4 已有 `<768px` 原生抽屉，本插件不接管抽屉/手势）。按「简单低风险 → 需要少量 JS/真机验证 → 高风险」排序；每项先做设计/真机验证再落地。

### 第一批：纯 CSS / 低风险（已完成 2026-12-26）

1. **触屏按压反馈与 `:hover` 粘滞治理**（已完成）：`(pointer: coarse) and (hover: none)` 下关闭 `-webkit-tap-highlight-color`，用 `:active { filter: brightness(.92) }` + 图标按钮独立属性 `scale: .96` 提供按压反馈（排除选中/禁用控件，`prefers-reduced-motion` 下关闭缩放）；自有 15 条 `:hover` 规则全部收进 `@media (hover: hover)`（含 `:hover, :focus-visible` 拆分）。验收：390 手机按压有反馈、hover 不粘滞，900×700 鼠标窗口 hover 正常。
2. **iOS 文本输入 ≥16px 聚焦缩放守卫**（已完成）：自有文本控件（`.dsh-jing-theme-input`、`.dsh-jing-theme-editor textarea`、`.dsh-jing-activity-input`、`.dsh-jing-activity-select`、`.dsh-jing-font-input`、`.dsh-jing-mon-input`）与提问卡 `[class*="_field"] > *` 在 `pointer: coarse` 下抬到 `max(16px, var(--dsh-content-font-size, 14px))`，保留 pinch-zoom、不写 `maximum-scale`。
3. **自有控件触控热区**（已完成）：手机/横屏短屏下设置 tab、分段、主题/活动按钮、输入类控件抬到 40px；开关（`::after` 扩到约 44×40）、重置、删 chip 用伪元素扩热区（补 `position: relative`）；活动配置行允许换行；监控范围/开关/过滤输入（含横屏）统一 40px。
4. **消息区移动端细节**（已完成）：`[data-chat-flow] [data-clock]` 裁剪 + 按钮不缩 + `_timeStart`/`_timeEnd` 单行省略（不误伤 `_endInfo` 与 `_visuallyHidden`）；只对 Markdown 正文图片限高 `min(40dvh, 220px)`（附件缩略图不受影响）；触屏只隐藏非 `data-pinned` 的 `[role="tooltip"]`。
5. **选区边界 `user-select` clamp**（已完成）：顶栏、侧栏、composer seat 禁选，`-webkit-user-select` 成对；正文、输入域、`[data-question-key]` 与提问卡 surface 放行。
6. **Markdown 宽表**（已完成，宿主 0.4 已覆盖）：宿主 `.md-table-wide` 已有横滚、`width:auto`、`th/td min-width:100px` 与 `max-width:min(30vw,320px)`；实测 390 宽表可横滑、表头不被压成一字一行，**不再叠加 `th nowrap`/`4.5em`**（会与宿主 `max-width` 冲突并反而收紧下限），只保留回归断言。
7. **弹层与标签页移动端样式**（已完成）：对话框 footer 按钮 `white-space: nowrap` + `flex-shrink:0` + footer 换行；顶栏 tabs 单行横滚（同步清掉宿主 tab 负 margin/改 `--dsh-tab-hit-inline:0`/下划线 `bottom:0`），`touch-action: pan-x` + `overscroll-behavior-x: contain` + `scroll-snap` + 隐藏滚动条。
8. **提问卡移动端样式重排**（已完成）：整卡作为唯一滚动区、body 不内滚、footer 吸底带底色、长文本 `overflow-wrap:anywhere`、`overflow-x:hidden`；选项/自定义行 padding 收紧；卡头只在「纯双按钮动作区」（无标题、无 span 状态、无眉标）时绝对定位到右上并扩按钮热区，标题右 padding 提到 72px（第二批 12 加入展开按钮的卡片为 104px），其余形态保持 inline flow；规则覆盖竖屏手机与横屏短屏。

### 第二批：需要少量 JS / 真机测量

9. **`viewport-fit=cover` 与安全区完整处理**（已完成 2026-12-26）：`installMobileViewport` 在 `pointer: coarse` 下认领 viewport meta 为 `width=device-width, initial-scale=1, viewport-fit=cover`（MutationObserver 重申、仅还原自己写入的内容，主题关闭/卸载还原），并加固 `data-dsh-jing-safe-area`：frame 四边 safe-area padding（`box-sizing:border-box`）；抽屉侧栏/`[data-shell-leading]` 补 top/left；右侧 `fullscreen` 面板宽扣左右 inset；`--dsh-frame-overlay-top: calc(env(safe-area-inset-top)+12px)`；窄屏设置全屏 overlay 四边 safe padding、≥768 设置面板宽扣左右 inset；普通 modal overlay 四边 safe padding；`<560px` active seat 承接底部安全区（frame bottom 0；seat `min(16px, env)+max(0, 8-env)`、root `max(0, 8+gap-max(8,env))`）：浏览器 env=0 合计 8+间距（12/24px），standalone env=34（横屏 env=21）合计封顶 16px 且不叠加间距；条带在 seat 毛玻璃/会话渐变内，浅色主题不露 frame 纯色底；原 `env` 规则保留作回退；顶行 `body::before` 下移。验收：Chromium CDP `setSafeAreaInsetsOverride` 竖屏 47/34 与横屏 44/21 实测、meta/主题关闭还原、900×700 鼠标窗口不泄漏；真机 iOS PWA 待验收。
10. **`visualViewport` 键盘/可见带模型**（已完成 2026-12-26，真机验收待做）：同一 effect 订阅 `window.resize` + `visualViewport.resize/scroll` + `orientationchange`，事件驱动有限 rAF（静止后首变立即发布、随后连续两帧确认、写前比较），维护 `--dsh-jing-vv-height` / `--dsh-jing-vv-top`（`body[data-dsh-jing-vv]`），`--dsh-jing-vh-stable` 只在高度变大或宽度变化时更新；`scale ≠ 1`（pinch-zoom）冻结可见带变量；frame 改 `position:fixed; inset: var(--dsh-jing-vv-top) 0 auto 0; height: var(--dsh-jing-vv-height)`，`html/body` 锁滚动；窄屏设置 overlay 同步 top/height；`flow panel` 与 `follow-tail` 订阅 `visualViewport` 事件，`follow-tail` 基准高度改用 `documentElement.clientHeight`。验收：模拟键盘（vv 500/offsetTop 20）frame 缩到 500/顶 20、输入卡底 ≤ 可视底；pinch 冻结；WebKit + Chromium 通过，真实 iOS/Android 键盘待真机验收。
11. **手机回车换行**（已完成 2026-12-26）：新增 prefs `mobileEnterNewline`（默认 true，设置「输入框 → 手机回车换行」开关，31 键 schema）；`installMobileEnterNewline` 仅在 `(pointer: coarse)` 武装，按 Lexical `_commands` 找回 `KEY_ENTER_COMMAND`/`INSERT_LINE_BREAK_COMMAND`，在临界优先级前插处理器：普通回车改派换行，Ctrl/Cmd/Alt/Shift、IME 组字、`[data-trigger-menu]` 候选菜单打开时交回宿主；每次 keydown/focusin/beforeinput 捕获期按当前编辑器幂等补挂。发送走发送按钮；桌面端 Enter 行为不变。验收：Chromium/WebKit 手机端 Enter 插入换行不发消息、发送按钮提交多行；移动测试 helper 改为点发送按钮。
12. **提问卡手动全屏 + 回答框可见区滚动**（已完成 2026-12-26）：`installQuestionCard` 在手机断点（`(max-width:560px), (orientation:landscape) and (max-height:480px)`，与 CSS 同一 `matchMedia`）下向卡头操作区 close 按钮前注入 24×24 展开/收起按钮（`[data-dsh-jing-question-expand]`，仅未标题化且有 `[data-question-scroll]` 时；`aria-expanded`/`aria-label` 中英切换；桌面不注入）；展开时 flow item 留流中并按展开前高度占位（`mount[data-dsh-jing-question-full]`），surface `position: fixed` 进入顶栏底 → composer 顶之间（`--dsh-jing-question-full-top/left/width/height`，z-index 10，`max-height:none`，`[data-question-scroll]` `flex:1 0 auto`），宽度对齐输入卡，`measureFull` 在 `content.closest('[data-phase]')` 内找 header、按 `visualViewport` 可见带/pinch 冻结计算并以 ResizeObserver 观察 frame/seat/header/输入卡；`installChatFollow` 遇到全屏卡时停止列滑动；`keepAnswerVisible` 不依赖全屏，在 `focusin`/视口变化/键入时把 `textarea`/contenteditable 滚回可见盒（`header.bottom`/`seat.top`/`footer.top` 交集，先滚卡内 scroller，非全屏再增量滚 `[data-conversation-scroll]`，高字段顶对齐）；最小化/关闭/退出手机断点/卸载均复位并清理。验收：Chromium mobile 48/48、WebKit 45/45（长提问卡展开几何与占位、模拟键盘 420 仍留在可见带且回答框滚入、收起复位、最小化清理），question-card 20/20（桌面无展开按钮）。
13. **四键会话跳转**：上一条/下一条/回顶/回底，落点按可见带顶对齐，顶部先 `loadOlder`；仅在用户手动滚动/手势后显示；验收：长会话跨页跳转落在选中提问上、`reduced-motion` 下不强制平滑。
14. **选区时顶栏退出命中**（已完成 2026-12-26）：`installSelectionChrome` 监听 `selectionchange`/`pointerup`/`blur`（rAF 合并），非折叠选区且任一端点位于 `[data-chat-flow]` 内（排除 `input/textarea/contenteditable`、搬迁提问卡与 flow panel）时给 `html` 加 `data-dsh-jing-selecting`；CSS 让顶栏 header 与 `[data-shell-leading]` `pointer-events:none`，选区折叠/离开即恢复。验收：Chromium/WebKit 选中聊天文本时顶栏/leading 退出命中、跨顶边仍生效、可编辑区不触发、清除后恢复；真机选区手柄待验收。
15. **底部弹层化**：手机上的全屏下拉菜单（如模式选择）改居中底部卡片（圆角 16、顶部 grabber、`max-height: min(55dvh, 440px)`、细滚动条）；验收：390/320 菜单不出屏、选项可滚动可点。
16. **图片灯箱缩放**：聊天图片点击打开灯箱，支持 1–4x 缩放、双击 2.5x、平移边界夹取，并修正宿主灯箱铺满全屏；验收：390/320 竖屏与横屏图片不出视口、单击关闭。
17. **返回键历史栈**：为抽屉/弹层/菜单/面板逐层预挂 history entry，返回键逐层关闭（优先派发 Escape 走宿主关闭路径）；注意 WebView 会丢弃同任务 `pushState`，只在关闭前预推；风险最高，排在交互项最后；验收：Android 返回键逐层关闭、不退出应用，iOS PWA 行为不回退。
18. **长会话性能评估**：先量长会话滚动与打开面板的 longtask/帧耗时，再评估聊天区子块 `content-visibility: auto` + `contain-intrinsic-size`，以及手机档降低/关闭 `backdrop-filter` 毛玻璃（当前 38 处）；需回归滚动跟随、面板延伸与高度估算。
19. **工程与验收方法（贯穿全程）**（2026-12-26 已完成小步，其余按需）：手机端调试读数 HUD 已完成（`#oh-my-jing-debug` / 设置 `debugHud`）；`docs/reference/chat-dom-contract.md` 已同步 0.4.0-alpha.2 运行态验证版本，并新增「手机端第二批新增依赖（9/10/11/12）」节（viewport/visualViewport、frame、`[data-phase]`+header、seat/card、提问卡 headerActions 结构、自有全屏标记、Lexical 回车命令层、HUD 标记，各附守卫测试）；关键结构门断言补在 `test/mobile.mjs`（`[data-phase]` 包含 header/content、frame 存在、seat 含 card、expand 在 close 前且卡头 3 按钮、全屏 `z-index:10`/`max-height:none`），变异自检（临时把 close 选择器改为 `null` 让按钮追加到 close 之后 → `390 question card` 的 `expandBeforeClose` 断言变红）已做并还原；`docs/guides/testing.md` 新增「结构门与验收矩阵」节。未做：全量补登历史 @patch 四要素、全量变异自检（仅结构门按需做）、真机验收仍按节人工。
20. **同批既有手机端遗留**（已完成 2026-12-26）：① 设置页行在手机断点允许换行（`.dsh-jing-settings-row` / `.dsh-jing-settings-card-top` `flex-wrap:wrap`，文案 `flex:1 1 100px; min-width:100px`，控件 `flex:0 1 auto; min-width:0; max-width:100%; margin-left:auto`，分段控件 `max-width:100%` 且 ≤360px 选项 `padding-inline:8px`）：修复 320/390 下宽控件（重绘范围/运行状态颜色/光标颜色/字体风格/本地角色包）把文案挤成竖排或撑出卡片的问题，设置弹窗与插件详情内联设置页共用；② 插件详情页内联设置页手机端经 390 实测：三 tab 正常切换、无横向溢出、行不塌陷；③ `process-column` 单列卡片在手机端保持 36px 行节奏：覆盖手机平铺紧凑规则导致的 20px disclosure + 6px padding 挤压、`[data-chat-flow-key]` 2px margin 断行间分隔线，统一 disclosure/think/subcall 为 `calc(36px + delta)`、`padding-block:6px`、成员 `margin-top:0 !important`。验收：`test/mobile.mjs` 390 settings 实页行 + 320 settings 三 tab + 390 插件详情内联设置 + 发送按钮胶囊居中 + dock 上边距 + 运行行长活动词收缩（Chromium 53/53、WebKit 50/50）；`test/process-column.mjs` 8/8（新增 390 单列行高/无缝分隔）；`test/settings.mjs` 248/248。手机输入卡微调：32px 发送按钮在 42px 单行胶囊内上下各 5px 居中（`bottom: row-h + 11px`，桌面 28px 按钮保持 13px），dock 上边距 8→4px（模型选择器行下方合计 8px）。

**后续（2026-12-27 用户定）**：13 四键会话跳转、15 底部弹层化、16 图片灯箱缩放、17 返回键历史栈、18 长会话性能评估暂缓，后续再做；19 剩余全量历史依赖补登/全量变异自检按需；真实 iOS/Android 键盘与安全区仍待真机验收。

**非目标（2026-12-26 用户定）**：
- 横屏键盘 composer 压实：不做；原「横屏多行输入展开」并入此项。
- 平板（≥768px 触屏）专项适配：暂不需要，不引入平板档。

## 未验证与风险

- DSH 0.4.0-alpha.2 已上线并完成运行态全量回归（Chromium 31/31、WebKit 移动 3/3；G6 + 输入框 effort 兼容已修）；Podman/nerdctl 真实 JSON 字段；旧监控历史库未自动迁移；真实长 IME / Firefox / Safari（`@scope` 等）未实测。
- 系统监控多个 embedded 子代理同时打开的资源占用未实机验证。
- 文档检查脚本不校验标题锚点、外部链接、非 Markdown 引用；外链/真实页面观感仍需人工验收。

## 可选后续（未拍板）

- M6 工坊 / 跟随模型；M4 chat-files、row-skip、message-actions；`composer-markdown` 草稿 Markdown/公式原位渲染评估；QueueDock textarea。
- 0.4 运行态复核已完成；后续升级 DSH 时继续按 DOM 契约复核 `apply(ctx, pluginConfig)`、插件声明与新迁移指南。

## 文档地图

- 功能说明：[docs/features/](../features/)；参考与契约：[docs/reference/](../reference/)；测试指南：[docs/guides/testing.md](../guides/testing.md)；归档：[docs/archive/](../archive/)；会话里程碑：[docs/sessions/](../sessions/)。
- 决策历史：[.dsh/DECISIONS.md](../../.dsh/DECISIONS.md)；交接：[.dsh/handoff.md](../../.dsh/handoff.md)；总索引：[docs/README.md](../README.md)。
