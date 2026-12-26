# 手机端适配

> 媒体查询在 `client.js` 的 `@media (max-width: 560px)` 与 `@media (orientation: landscape) and (max-height: 480px)`；测试见 [test/mobile.mjs](../../test/mobile.mjs)。

## 已完成

- **列/面板对齐**：≤560px 用负边距抵消宿主滚动容器 32px 横向 padding，让会话面板与输入卡同宽；正文侧边距收紧；active seat 加底部安全区；dock 上边距 8px 并隐藏 activity 统计（保留 usage/context）；状态行与输入卡左右对齐（内部左内边距 10px、右 2px，与任务面板头部对齐；任务面板同样按输入卡宽度对齐）；390/320 实测不溢出。
- **触控**：添加/发送/停止 28→32px（圆角 9px），`_trigger` 最小高 32px；输入胶囊右侧留白与双主按钮左移同步调整。
- **线绘**：活跃会话隐藏主内容 `::after` 线绘（首屏 hero 与侧栏保留）。
- **过程条目紧凑**：turn 标题 33→28px、activity 标题 32→24px + 上距 16→8；思考/运行/上下文行高 24→20px、成员间距 4→2px；折叠思考根 `[data-variant="think"]:not([data-expanded])` 24→20px（修上窄下宽）；思考正文 padding 4/22→2/16px、compact Markdown 段距 4→2px；展开正文左侧保持 2px secondary 竖线。
- **横屏短屏**（≤480 高）：列 padding 8/14px、active seat 8/8、隐藏 `[data-composer-dock]`、标题栏 header 与 tabs 收紧（844×390 实测 header 76→68、seat 122→96、面板可见高度 133→160px）。
- **运行态面板与间距**：手机端压缩对话列底 padding/外边距与 composer seat 顶部留白（列 `padding-bottom:6px`、`margin-bottom:4px`，seat `padding-top:4px`）；面板底部按实际运行行/输入卡顶边计算（运行行上方 8px、输入卡上方 8px），仅在对话列底部距该边界 ≤120px 时延伸到边界，短内容仍保持**内容高度**，不撑出大块空面板。保留 `[data-chat-following-tail]` 的 `overflow-y: visible` 使临近延伸的面板可见。
- **设置页**：390 宽度经侧栏抽屉→账号菜单→设置可打开，无横向溢出。
- **桌面角色**：≤768px 或横屏 ≤480 高隐藏 canvas 角色并暂停播放（数据仍保留，不影响移动端布局）。
- **触屏反馈与 hover 治理**（第一批 1）：`pointer: coarse` + `hover: none` 下透明 tap highlight，`:active` 用 `filter: brightness(.92)` 按压、图标按钮用独立属性 `scale: .96`（不覆盖既有 transform），选中/禁用除外并尊重 `prefers-reduced-motion`；自有 15 条 `:hover` 收入 `@media (hover: hover)`，触屏点按不再粘滞 hover。
- **自有输入 16px 与触控热区**（第一批 2–3）：设置输入/选择器、提问卡答案框、监控过滤输入在 `pointer: coarse` 下 ≥16px（不写 `maximum-scale`）；设置 tab/分段/主题与活动按钮、输入类控件、开关热区、重置/删 chip、监控范围/开关/输入（含横屏）达到约 40px 触控面积；活动配置行允许换行。
- **消息区、选区与弹层细节**（第一批 4–5、7）：`[data-clock]` 行裁剪、时间单行省略且按钮不缩；Markdown 正文图限高 `min(40dvh, 220px)`（附件缩略图保持原尺寸）；触屏仅隐藏非 `data-pinned` 的 tooltip；顶栏/侧栏/composer seat 禁选而正文/输入域放行；对话框 footer 按钮不折行裁字；顶栏 tabs 单行横滚（清宿主 tab 负 margin 与下划线偏移）。
- **宽表与提问卡**（第一批 6、8）：宿主 0.4 `.md-table-wide` 已自带横滚与 100px 最小列宽，390 实测表头可读、不叠 `th nowrap`；提问卡手机端整卡单滚动区、footer 吸底、长文本任意断行，纯双按钮卡头悬浮到右上并扩热区，含眉标/状态时保持原 inline 流。
- **测试**：`test/mobile.mjs` 29 项（390/320/暗色/横屏/运行态/设置页/过程条目/触屏反馈/16px 输入/热区/消息区/选区/宽表/提问卡/900×700 鼠标窗口不泄漏手机样式）；`test/mobile-stream.mjs` 5 项；`test/system-monitor-mobile.mjs` 18 项（触控目标阈值 40px、过滤输入 16px）。以上在 Chromium 与 Playwright WebKit（`E2E_BROWSER=webkit`）均已通过。

## 尚未处理（边角）

排期见 [手机端适配计划](../plans/plan.md#手机端适配计划2026-12-26-调研排期)（第一批 1–8 已完成）。以下为剩余项：

- 插件详情页内联设置页手机适配
- 320 宽度设置页
- process-column 单列模式在手机下端行高
- 横屏多行输入展开：2026-12-26 用户定不做（与调研项「横屏键盘 composer 压实」一并搁置）
- PWA/standalone 与 iOS 实机未覆盖：现有 e2e 为 Playwright Chromium + WebKit 的 390/320/横屏视口模拟（`isMobile`/`hasTouch`，含 `reducedMotion`），不等同于 iOS 主屏 PWA；真实 standalone、safe-area、iOS 键盘、后台恢复滚动仍待真机验收
- 安全区实际未生效（2026-12-26 调研）：宿主 `index.html` 的 viewport 为 `width=device-width, initial-scale=1`，无 `viewport-fit=cover`，所以上面 `env(safe-area-inset-bottom)` 取 0；补安全区需同时处理 top/left/right 与全屏面板（计划第 9 项）
- 视口/键盘：面板与「回到底部」定位用 `window.innerHeight` 且只监听 `resize`/`scroll`，未接 `visualViewport`；用户真机已复现键盘弹起时输入框往上顶（2026-12-26），待按计划第 10 项处理
