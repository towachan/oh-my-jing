# 手机端适配

> 媒体查询在 `client.js` 的 `@media (max-width: 560px)` 与 `@media (orientation: landscape) and (max-height: 480px)`；测试见 [test/mobile.mjs](../../test/mobile.mjs)、[test/mobile-dedesk.mjs](../../test/mobile-dedesk.mjs) 与 [测试指南](../guides/testing.md)。

## 当前能力

- **去桌面化第一批（S4a/S0/S1 已落地，其余切片见 [mobile-dedesk.md](../plans/mobile-dedesk.md)）**：
  - **手机档标记与 token**：`MOBILE_PHONE_QUERY`（`(max-width: 560px), (orientation: landscape) and (max-height: 480px)`）由 JS 同步到 `body[data-dsh-jing-mobile]`（仅主题启用时）；`MOBILE_TOKENS` 输出 `--dsh-jing-m-space-xs/sm/md/lg/xl/xxl`（4/8/12/16/24/32）、`--dsh-jing-m-radius-sm/md/lg/xl`（8/12/16/20）、`--dsh-jing-m-content-blur`（0px）、`--dsh-jing-m-content-shadow`（none）、`--dsh-jing-m-control-blur`、motion（fast/base/slow 与 ease）、`--dsh-jing-m-sheet-max-height`（`min(55dvh, 440px)`）/`--dsh-jing-m-sheet-layer`（1050）。
  - **底部 sheet 基座**：单例 store + 挂在 `shell.overlay`（经 `useDocumentPortal` 投到 document body）的全局宿主组件；手机档才可打开，桌面不出现；单层互斥（重新打开替换当前层）；结构 `[data-dsh-jing-sheet-layer]` > `[data-dsh-jing-sheet-backdrop]` + `.dsh-jing-sheet-wrap` > `[data-dsh-jing-sheet][role="dialog"][aria-modal="true"]`（`data-dsh-jing-sheet-id`、`.dsh-jing-sheet-grabber`、`.dsh-jing-sheet-head/-title/-close`、`[data-dsh-jing-sheet-body]`）；`max-height: min(55dvh, 440px)`、顶部圆角 token 16、显式关闭（44px，`mobileSheetClose` 文案）、点遮罩/Escape 关闭、焦点移入与关闭后归还触发元素、Tab 焦点环、reduced-motion 下无动画；可见带跟随 `--dsh-jing-vv-top/height`，底部贴安全区。
  - **「更多」入口与会话信息 sheet**：`conversation.input.left` slot（id `oh-my-jing-mobile-more`，order 10，locale `oh-my-jing`）在手机档渲染 `[data-dsh-jing-mobile-more]`（32px 视觉 + `::after` 扩至 44px 命中区、`aria-haspopup="dialog"`、label「更多会话信息」）；点击打开 id `oh-my-jing-more` 的 sheet（标题「会话信息」），用 `useProjection` 读 `sessionStats`/`tokenUsage`/`contextPressure`/`contextBreakdown` 显示只读统计（轮次/步骤/生成速度/Token 总计/缓存命中/上下文占用/组成），`data-dsh-jing-sheet-stats` 与 `data-dsh-jing-stat` 标记行；投影变化时更新已打开的 sheet；`themeEnabled=false` 或桌面不渲染。
  - **顶栏单行与滚动收起**：≤560 活跃会话 header 改单行 flex（48px，标题省略，`_titleRow` `display: contents`、`_titleCluster` 占剩余宽度，tabs 与标题行同排，超宽时由宿主自带「更多视图」菜单收纳，tab 高 32px）；滚动捕获 `[data-conversation-scroll]`（排除 embedded 会话、rAF，仅在最近 900ms 有用户手势 `touchmove/wheel` 或滚动按键时响应，流式自动跟随滚动不改变顶栏）：向下累计 >32px 收起（`body[data-dsh-jing-mobile-header="collapsed"]`，header 高度过渡到 0、透明、不命中），向上累计 >16px 恢复，回顶/可滚高度 <140px/选区/有设置弹窗或提问卡全屏时保持展开，200ms 冷却防振荡；reduced-motion 下无过渡。
  - **底部只留输入卡**：≤560 隐藏 `[data-composer-dock]`（全部统计不常驻，改从「更多」sheet 查）；镜像运行行压缩为单行 24px（`height:24px`、`line-height:20px`、`overflow:hidden`、margin-bottom 4px）。
- **列/面板对齐**：≤560px 用负边距抵消宿主滚动容器 32px 横向 padding，让会话面板与输入卡同宽；正文侧边距收紧；active seat 加底部安全区；状态行与输入卡左右对齐（内部左内边距 10px、右 2px，与任务面板头部对齐；任务面板同样按输入卡宽度对齐）；390/320 不溢出。
- **触控**：添加/发送/停止 28→32px（圆角 9px），`_trigger` 最小高 32px；输入胶囊右侧留白与双主按钮左移同步调整。
- **线绘**：活跃会话隐藏主内容 `::after` 线绘（首屏 hero 与侧栏保留）。
- **过程条目紧凑**：turn 标题 33→28px、activity 标题 32→24px + 上距 16→8；思考/运行/上下文行高 24→20px、成员间距 4→2px；折叠思考根 `[data-variant="think"]:not([data-expanded])` 24→20px；思考正文 padding 4/22→2/16px、compact Markdown 段距 4→2px；展开正文左侧保持 2px secondary 竖线。
- **横屏短屏**（≤480 高）：列 padding 8/14px、active seat 8/8、隐藏 `[data-composer-dock]`、标题栏 header 与 tabs 收紧（844×390 下 header 68、seat 96、面板可见高度 160px）。
- **运行态面板与间距**：手机端压缩对话列底 padding/外边距与 composer seat 顶部留白（列 `padding-bottom:6px`、`margin-bottom:4px`，seat `padding-top:4px`）；面板底部按实际运行行/输入卡顶边计算（运行行上方 8px、输入卡上方 8px），仅在对话列底部距该边界 ≤120px 时延伸到边界，短内容仍保持**内容高度**，不撑出大块空面板。保留 `[data-chat-following-tail]` 的 `overflow-y: visible` 使临近延伸的面板可见。
- **设置页**：390 宽度经侧栏抽屉→账号菜单→设置可打开，无横向溢出。
- **桌面角色**：≤768px 或横屏 ≤480 高隐藏 canvas 角色并暂停播放（数据仍保留，不影响移动端布局）。
- **触屏反馈与 hover 治理**：`pointer: coarse` + `hover: none` 下透明 tap highlight，`:active` 用 `filter: brightness(.92)` 按压、图标按钮用独立属性 `scale: .96`（不覆盖既有 transform），选中/禁用除外并尊重 `prefers-reduced-motion`；自有 15 条 `:hover` 收入 `@media (hover: hover)`，触屏点按不粘滞 hover。
- **自有输入 16px 与触控热区**：设置输入/选择器、提问卡答案框、监控过滤输入在 `pointer: coarse` 下 ≥16px（不写 `maximum-scale`）；设置 tab/分段/主题与活动按钮、输入类控件、开关热区、重置/删 chip、监控范围/开关/输入（含横屏）达到约 40px 触控面积；活动配置行允许换行。
- **消息区、选区与弹层细节**：`[data-clock]` 行裁剪、时间单行省略且按钮不缩；Markdown 正文图限高 `min(40dvh, 220px)`（附件缩略图保持原尺寸）；触屏仅隐藏非 `data-pinned` 的 tooltip；顶栏/侧栏/composer seat 禁选而正文/输入域放行；对话框 footer 按钮不折行裁字；顶栏 tabs 并入单行顶栏内可横向滚动（清宿主 tab 负 margin 与下划线偏移），超宽时收进宿主「更多视图」菜单。
- **宽表与提问卡**：宿主 0.4 `.md-table-wide` 自带横滚与 100px 最小列宽，不叠 `th nowrap`；提问卡手机端整卡单滚动区、footer 吸底、长文本任意断行，纯双按钮卡头悬浮到右上并扩热区，含眉标/状态时保持原 inline 流。
- **视口与安全区**：`pointer: coarse` 下认领 viewport meta（`viewport-fit=cover`，主题关闭/卸载还原）；frame 四边 safe-area padding，抽屉侧栏/leading seat/右侧 fullscreen 面板/窄屏设置全屏 overlay/普通 modal 补安全区，`--dsh-frame-overlay-top` 为 `calc(env(top)+12px)`；底部安全区位于 active composer seat（frame `padding-bottom:0`）：seat `padding-bottom = min(16px, env) + max(0, 8px - env)`，输入框根容器 `max(0, 8 + 底部间距(0/4/16px) - max(8, env))`；总底距为浏览器 env=0 时 8+间距（12/24px）、standalone env=34 封顶 16px，该 16px 条带位于 seat 的浅色透明+毛玻璃/会话渐变之内。`visualViewport` 可见带模型维护 `--dsh-jing-vv-height` / `--dsh-jing-vv-top` / `--dsh-jing-vh-stable`（事件驱动有限 rAF、写前比较、两帧确认、pinch-zoom 冻结），frame 按 `position: fixed` 跟随可见带、`html/body` 锁滚动；flow panel 与 follow-tail 订阅 `visualViewport`，follow-tail 基准高度使用 `clientHeight`。
- **选区顶栏退出命中**：非折叠选区在 `[data-chat-flow]` 内（排除输入域、搬迁提问卡、flow panel）时 `html[data-dsh-jing-selecting]` 让顶栏 header 与 leading seat `pointer-events:none`，清除选区恢复。
- **手机回车换行**：触屏 `pointer: coarse` 下普通 Enter 插入换行、不发送，发送走发送按钮；Ctrl/Cmd/Alt/Shift+Enter、IME 组字、候选菜单打开时交回宿主；设置「输入框 → 手机回车换行」开关 `mobileEnterNewline` 默认开，桌面键盘不受影响。
- **提问卡手动全屏与回答框可见区**：手机断点下卡头 close 前有一个 24×24 展开/收起按钮（`[data-dsh-jing-question-expand]`，标题化/最小化/桌面不出现）；展开后 flow item 保留占位高度，卡片 surface 固定在顶栏底 → 输入卡座位顶之间（`--dsh-jing-question-full-*`，z-index 10，宽度对齐输入卡，`[data-question-scroll]` 撑满使 footer 沉底），「收起回答」复位；回答框聚焦、键盘弹起/视口变化或输入时 `keepAnswerVisible` 把它滚回可见区（交集 `header.bottom`/`seat.top`/`footer.top`，先滚卡内滚动区，非全屏再增量滚会话滚动容器；pinch-zoom 冻结；点击展开不触发列滑动动画）。标题右 padding 在带展开按钮的悬浮卡头为 104px，其余保持 72px。
- **设置页窄屏与单列过程行**：手机断点下设置行可换行（文案保底 `100px`，宽控件/分段自动落到下一行并右对齐，≤360px 分段选项收窄横向 padding），320/390 下设置弹窗与插件详情「配置 Oh My Jing」内联设置页三 tab 均不挤文案、不溢出；`process-column` 单列卡片在手机端保持 36px 行节奏（disclosure `padding-block:6px`，disclosure/think/subcall `calc(36px + delta)`，成员 `margin-top:0`），与行间分隔线齐平，不与平铺紧凑 20px 行混用。
- **输入卡与底栏微调**：手机 32px 发送按钮在 42px 单行输入胶囊内上下各 5px 居中（`bottom: calc(var(--dsh-jing-composer-row-h) + 11px)`；桌面 28px 按钮保持原 13px 偏移）；手机端 `[data-composer-dock]` 隐藏，统计改从「更多」sheet 查看；横屏短屏同样不显示 dock。
- **运行行长活动词**：镜像运行行文本 `.dsh-jing-composer-status-text` 为 flex 行（`flex:1 1 auto`），前缀/后缀固定、活动词 `flex:0 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis`；长活动词（如「正在运行命令：…」）在剩余宽度内收缩并自带省略号。
- **测试**：覆盖见 [测试指南](../guides/testing.md)（mobile / mobile-stream / system-monitor-mobile / process-column 等）；真机读数可用设置「调试 → 显示调试读数」或地址后加 `#oh-my-jing-debug` 的页面内 HUD。

## 已知限制与暂缓

- 横屏多行输入展开：不做（并入 [plan.md](../plans/plan.md) 的非目标「横屏键盘 composer 压实」）。
- PWA/standalone 与 iOS 真机未覆盖：现有 e2e 为 Playwright Chromium + WebKit 的视口模拟（`isMobile`/`hasTouch`，含 `reducedMotion`），不等同于 iOS 主屏 PWA；真实 standalone、safe-area 刘海/Home Indicator、iOS/Android 键盘与地址栏伸缩、后台恢复滚动仍待真机验收（见 [测试指南](../guides/testing.md#手机真机验收)）。
- 去桌面化第一批剩余切片（S2 消息/过程降密度、S3 设置与弹层原生范式/宿主菜单底部弹层化/返回键历史栈、S4b/S4c 视觉收口与字体方案、S5 动效、S6 PWA 壳层）尚未开工，切分与验收见 [mobile-dedesk.md](../plans/mobile-dedesk.md)；第二批 HIG 小项（四键会话跳转、图片灯箱缩放、长会话性能评估等）暂缓；历史排期与实现记录见 [手机端适配计划归档](../archive/plan-2026-12-mobile.md)。
