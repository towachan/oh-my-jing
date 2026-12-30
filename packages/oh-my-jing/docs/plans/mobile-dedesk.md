# 手机端视觉去桌面化实施方案

> 状态：方案定稿（2026-12-30）；第一批实现完成（2026-12-31，S4a/S0/S1/S2/S3a+S3a-2/S3b/S3c/S4b/S4c/S5/S6 已落地；真机 iOS/Android 人工项待验收）。排期摘要在 [plan.md](plan.md)「手机端排期」第一批 1–6；本文是其实施方案（切片、顺序、验收、边界与拍板记录）。核对基线：DSH `0.4.1-alpha.1`，仓库 `c095351`。

## 实施进度

- [x] **S4a 手机 token 骨架**：`MOBILE_TOKENS` + `--dsh-jing-m-*` 变量、`body[data-dsh-jing-mobile]` 标记（`client.js` 顶部 mobile 常量区；不碰 theme schema）。
- [x] **S0 底部 sheet 基座**：`createMobileSheetStore()` + `shell.overlay` 全局宿主（document portal）、单层互斥、焦点管理、Escape/遮罩/关闭按钮、safe-area/可见带、reduced-motion；`test/mobile-dedesk.mjs` 覆盖。
- [x] **S1 精简常驻栏**：≤560 顶栏单行 48px + 滚动收起/恢复（滞回/冷却/门控）、隐藏 `[data-composer-dock]`、`conversation.input.left`「更多」入口打开只读统计 sheet、镜像运行行 24px 单行；`test/mobile.mjs` dock 断言已同步，`test/mobile-dedesk.mjs` 新增 15 项检查。
- [x] **S2 消息与过程区降密度**：手机档隐藏 turn-tail 操作行；消息长按 450ms（位移 ≤8px）经点击代理打开「回答操作」底部 sheet；已完成轮次过程折叠为「处理过程 · N 步」摘要行（外层 `button[data-turn-process]`，用户手动展开后保持）；`test/mobile-dedesk.mjs` 覆盖。
- [x] **S3a 设置 grouped list + 子页钻取 / S3a-2 选项底部 sheet**：手机档 10 组入口 + 子页返回（插件详情内联页同样生效）；枚举 Segment 改行内当前值按钮 + `oh-my-jing-option` 单选底部 sheet（选中写 prefs 并关闭）；`test/mobile-dedesk.mjs` 26 项、`test/mobile.mjs` / `system-monitor-mobile.mjs` 已适配。
- [x] **S3b 宿主菜单底部弹层化**：模型菜单/共享 Menu/命令菜单/非模态 dialog 手机档改底部卡片（grabber、关闭按钮派发 Escape、锚点定位覆盖）。
- [x] **S3c 返回键历史栈**：自建 sheet 与设置子页同 URL pushState + popstate 逐层关闭/返回，显式关闭回退并忽略程序 popstate；卸载清理子页条目。
- [x] **S4b/S4c 视觉收口与字体**：手机档内容层去毛玻璃/阴影（对话流面板、提问卡 surface），控制层保留材质；`theme.config.js` 新增 `system` 字体方案（默认仍 `builtin`）。
- [x] **S5 动效与手感**：sheet 触发点 origin + 缩放淡入、标题区下滑跟手关闭与回弹、reduced-motion 降级、新控件 focus-visible/hover/press 区分。
- [x] **S6 PWA 壳层**：Host `src/pwa/manifest.js` + 匿名 `/manifest.webmanifest` 路由（主题色/亮暗 variant、no-cache）+ head 注入 `apple-mobile-web-app-capable` 与 `apple-mobile-web-app-status-bar-style`；无重复 theme-color；system 取亮色、manifest 缓存、浅色状态栏等限制已记录。真机 iOS/Android standalone 仍待人工验收。

## 目标与非目标

- **目标**：手机档（现有手机断点）把 oh-my-jing 界面从「桌面端缩小」改为手机原生范式；**桌面（细指针、非手机断点）零变化**。
- **交付物**：`packages/oh-my-jing/client.js`（样式/交互）、`theme.config.js`（仅字体方案 `system`）、locale 文案、e2e/单测补充、同步文档（`docs/reference/ui-glossary.md`、`docs/reference/chat-dom-contract.md`、`docs/features/mobile.md`、`docs/features/settings.md`、`docs/features/theme.md`、`docs/guides/testing.md`、`docs/plans/plan.md`）。
- **验收条件**：
  - 390×844、320 竖屏、844×390 横屏三档满足各切片判据；900×700 细指针桌面反证（`test/mobile.mjs` 末节）不变；
  - oh-my-jing 全套 e2e（`node test/run-e2e.mjs --jobs 4`）+ 单测 + `build-client --check` + `doc-check` 通过；
  - WebKit 移动子集（`E2E_BROWSER=webkit node test/mobile.mjs|mobile-stream.mjs|system-monitor-mobile.mjs`）通过；
  - 真机人工项（iOS/Android 键盘安全区、PWA standalone、手势、返回键）列出清单人工验收。
- **未完整态口径**：切片独立交付；未完成切片以「blocked（宿主依赖/真机未测）」或「budget-limited」单独报告，不与成功混报。
- **非目标**：
  - Accessibility 相关项（2026-12-30 决定本轮不做）；
  - 平板 ≥768 专项、横屏键盘 composer 压实；
  - 第二批 HIG 小项（44px 热区扩边、echo-jing 提示、键盘类型、图片灯箱 16、四键跳转 13、长会话性能 18）不混入；本批新增控件自身命中区 ≥44px；
  - 不替换宿主 single/chain 槽（`conversation.composer.bar`、`sidebar.settings`、整页 `conversation.header`、`settings.launcher`——single 且已被 AccountMenu 占用）；
  - 不为「更多」sheet 复制宿主模型/权限/Plan 控件；不新增 prefs 键；不改主题配色自动跟随系统明暗；
  - 不改 echo-jing、不改宿主包源码。
- **范围**：`packages/oh-my-jing` 客户端样式/交互/设置/字体方案/手机 e2e/文档；Host 侧仅限 PWA 壳层的 `webserver/index-inject` 与 manifest 路由。不含桌面视觉改动。

## 约束

硬约束：

- 主题唯一配置源 `theme.config.js` + `themes/*.js`，改后必须 `node scripts/build-client.mjs`（`--check` 防漂移）。
- `src/prefs/schema.js` 31 键白名单保持，不新增 prefs 键；`src/themes/schema.js` 的 `DESIGN_SHAPE` 严格键白名单不动（mobile token 放 `client.js` 顶部 mobile 常量区 + CSS 变量）。
- `themeEnabled=false` 时回宿主界面（新手机档行为随现有功能开关/主题启用约定同步撤销）。
- 宿主硬契约常量（只读，不改）：`SettingsRoot.module.css:271` 767px 全屏阈值、`columns.ts:21-24` 768/1024 抽屉断点、`InputBar.tsx:512` `activity` 态隐藏 `.tools`、`conversation.input.left` 为 session scope 且已有 `agent-preset` occupant（`order` 避开占用）、滚动收起等阈值集中在 `client.js` 顶部常量区。
- 宿主私有 DOM 依赖先登记 `docs/reference/chat-dom-contract.md` 并补结构门断言（e2e 先断言锚点存在）。
- 公开仓库边界：文档/示例/文案不放本机路径、个人标识或私有环境；新文案走现有 `SETTINGS_TEXT`/locale 机制，中英文补齐。

可协商项：手机档与宿主 767 断点的衔接方式；是否给新行为加手机端总开关（默认不加）；断点数值。

## 现状事实（核对自 DSH 0.4.1-alpha.1 源码）

- **手机档判定**：插件现有 `@media (max-width:560px)`（`client.js:4075`）、短横屏 `(orientation: landscape) and (max-height:480px)`（`4201`）、`(pointer: coarse) and (hover: none)` 按压/隐藏 hover tooltip（`4224`）、`(pointer: coarse)` 选区/安全区（`4251`/`4477`）；设置控件 `4915`、监控 `13637/13643`。另有 `768px`（`4685` 隐藏角色）与宿主 767 设置全屏阈值，口径不统一。
- **顶栏**：宿主 `ConversationHeader.tsx` 渲染；`ConversationRoot.module.css:40-48` `.header{display:grid;flex:none;min-height:76px;padding:10px 28px 0 20px}`；插件只做玻璃绘制（`client.js:3540-3565`、`3777-3802`、顶部光条 `4026-4042`）与手机 tabs 单行横滚（`4304-4338`）；横屏短屏才压实（`4212-4216`）。
- **输入卡与 dock**：宿主 `InputBar.tsx:490-610`：工具行 `+`、权限/plan、模型选择器、发送/停止；`activity` 展开时 `.tools` 整行 `hidden={activity}`（`InputBar.tsx:512`）。dock = `conversation.composer.dock`（`ui-chat` 的 `StatsPills` activity/usage）+ 内联 `ContextMeter`（非 slot，`InputBar.tsx:605`）。插件手机档目前只隐藏 `stat=activity`（`client.js:4091-4093`），横屏短屏整个 dock 隐藏（`4209-4211`）。
- **模型/权限/Plan 控件**：`ModelSelect.tsx:155-167` document 级 outside-close、`:251-260` 聚焦 trigger、`:354-360` onBlur 关闭，`ModelSelect.module.css:10`/`99-111` CSS Anchor Positioning，窄屏有模型图标紧凑态（`--dsh-composer-model-icon-display`，`:62-66`）；`PermissionSelect.tsx:130-154` + `Menu.tsx:361-379` 遇 `[hidden]/[inert]` 同帧自关；`PlanModeControl.tsx:26-49` 仅在 plan 激活时渲染且只做退出。因此这些控件不能隐藏后搬进自建 sheet。
- **消息操作行**：`TurnTailNodeView.tsx:27-79` + `MessageIconActions.module.css:41-61`：仅 `@media (hover:hover)` 才 hover 隐藏；手机无 hover，常显；插件当前无手机端隐藏。
- **过程组**：`ChatGroupSeat.tsx:137-212` `useDisclosure()` 默认折叠 + detailed 策略使最新完成轮保持展开；`data-group-expanded-mode` 节点点组头折不起来（`ChatGroupSeat.tsx:165-180`，`client.js:12416` 显式跳过）；可折叠它的是外层 `TurnProcessNodeView.tsx:38-55` 的 `button[data-turn-process]`（`turnProcess.setOpen`）。插件有 `installProcessAutoFold`（`client.js:12391-12430`）、`installReasoningAutoFold`（`2435-2474`），不分断点；手机端只压尺寸（`4136-4197`）。
- **毛玻璃**：`client.js` 中 `backdrop-filter` 共 38 处（18 对 / 36 条声明 + 2 条 `@supports not` 降级，`3512-3903`、`3704-3709`、`3905+`），无手机降级。
- **字体**：`theme.config.js:18-58` `fonts.schemes` = builtin（默认）/host/serif/kai；`defaultScheme: builtin`；`client.js:902-927` 按 scheme 写 `--dsh-jing-font-prose`；无「跟随系统」；`fontScheme` 为桌面/手机共享单一 Host 字段。
- **设置**：宿主 `SettingsRoot.tsx:58-107` + `SettingsRoot.module.css:267-289` ≤767 全屏；插件 `settings.section`（`client.js:15075-15088`）内自有 3 tab（`6858-6873`）+ 10 组卡片（`6874+`）、`hidden` 切换；无子页/返回栈；同时渲染在设置弹窗与插件详情内联页。
- **宿主公开扩展点**：`useMediaQuery/useMobile`（`docs/subsystems/slots.zh.md:174`）；`conversation.input.left` session scope 带 `useProjection`（slot-catalog `2007+`）；`shell.overlay` root list（`6537+`）；`sidebar.footer.action` list；`conversation.chat.selection-actions` owner props 仅 `readText/clearSelection/dismiss`、无消息标识（catalog `800+`/`820`）；`conversation.chat.turnTail`（`924+`）。
- **滚动/包含块**：流式期间 `installChatFollow` 对 `[data-chat-flow]` 施加 `transform`，祖先 transform/backdrop-filter 会劫持 `position: fixed` 包含块。
- **路由/返回键**：宿主无 URL 路由、无 popstate/hashchange 监听；静态服务非 SPA 回退（刷新任意 pathname 404）；pushState 只能用同 URL state/hash；宿主设置弹窗整体注册 `useModalLayer(panel, true, onClose)`（`SettingsRoot.tsx:59`），Escape 冒泡会关闭整个设置弹窗。
- **PWA**：宿主 `dist/index.html` 已有 `<link rel="manifest" href="./manifest.webmanifest">`、apple-touch-icon、`mobile-web-app-capable`、`apple-mobile-web-app-title`；无 `apple-mobile-web-app-status-bar-style`；manifest 静态（standalone、theme/background `#ffffff`）；`theme-color` 由 `dsh-client-ui-layout` 运行时创建并随 body 背景更新（`theme-presenter.ts:48-49, 97-100`）；Host 插件可用 `webserver/index-inject`（head html）与 `webServer.register` 路由（`exact > prefix > fallback`，`dsh-host-webserver/src/index.ts:785-816`；默认 `auth: 'required'`，`:116`）；`prefs.json` 不存宿主明暗模式；已安装 PWA 缓存安装期 manifest。

## 核心设计原则

- **手机档判定统一**：`(max-width:560px), (orientation: landscape) and (max-height:480px)` 作为手机档（= `client.js:11410 mobileMedia` 现有口径），新增 JS 共享判定与 `body[data-dsh-jing-mobile]` 标记（matchMedia 监听）；`(pointer: coarse)` 只在既有触屏细化处使用。宿主 767 全屏只说明宿主设置画布形态，不扩展手机档。桌面 900×700 细指针零变化。
- **默认自动生效、不新增总开关**；`themeEnabled=false` 撤销。
- **公开 slot 优先，私有 DOM 集中**：新增界面优先用公开 slot（`conversation.input.left`、`shell.overlay`、`sidebar.footer.action`）；只能改宿主私有 DOM 的（header、dock、turn-tail、宿主菜单）集中到 `mobile shell` 模块 + `data-dsh-jing-*` 状态标记，并在 `chat-dom-contract.md` 登记锚点、e2e 加结构门。
- **变化点与泛化**：现有断点/手机样式统一与 token 是真实变化点；间距/圆角/材质/动效参数统一 CSS 变量 + JS 常量；字体方案走 `theme.config.js` schemes 注册表（新增 `system` 自动被设置 UI/校验/渲染识别）。

### 可变参数与默认值

| 参数 | 默认值 | 范围/位置 |
| --- | --- | --- |
| 手机断点 | 560px / 横屏 max-height 480px | 全手机档；`client.js` media query + JS 判定 |
| 触屏细化 | `pointer: coarse` | 既有触屏细化处 |
| 间距节奏 | 4/8/12/16/24/32 | 手机档；mobile token 常量区 |
| 圆角层级 | 8/12/16/20（sm/md/lg/xl；sheet 顶部 16） | 手机档 |
| 顶栏单行高度 / 收起阈值 | ≤48px；向下 >32px 收起、向上 >16px 展开、冷却 200ms、最小可滚高度门控 | 手机档顶栏脚本 |
| 运行行压缩 | 单行 ≤24px | 手机档 |
| 底部 sheet | `max-height: min(55dvh, 440px)`、grabber、下滑关闭（位移 >1/3 高度或速度阈值）、单层互斥 | S0 基座 |
| 长按 / 边缘保护 | 450ms、位移 <8px；系统边缘手势保护区 20px | S2/S5 |
| 动效 | 时长/曲线统一 motion token；Pointer Events + rAF + CSS transition（不用 scroll-driven，WebKit 兼容） | S4a token + S5 |
| 字体 `system` | `system-ui, -apple-system, 'PingFang SC', 'Noto Sans SC', Roboto, 'Microsoft YaHei', sans-serif` | `theme.config.js` fonts.schemes |

## 切片

执行顺序见下节；每片带自己的 e2e 断言与文档更新。

### S4a 手机 token 骨架（前置）

- 在 `client.js` 顶部 mobile 常量区定义并输出 CSS 变量：间距、圆角、材质/阴影开关、motion 时长曲线；桌面默认值不变；只定义 + 接入现有手机规则，不铺开重排；不碰 `theme.config.js` design / `src/themes/schema.js`。
- 验收：token 取值断言；桌面 900×700 不变。

### S0 底部 sheet 基座（前置）

- 通用手机底部 sheet（React 组件 + 全局 store）：统一由单个 root scope 的 `shell.overlay` 公开槽承载全局宿主组件 + 单例 store（不混用第二条 portal 路径；S2 纯 DOM 长按触发走同一 store，便于单层互斥；避免 `[data-chat-flow]` transform 劫持 fixed）。
- 规格：遮罩、顶部圆角 16、grabber、显式关闭按钮、`max-height: min(55dvh, 440px)`、内部滚动细条、单层互斥（新层开前先关旧层）、层级栈钩子（S3c 用）、`aria-modal`/`role="dialog"`/焦点管理、`prefers-reduced-motion` 降级、可见带/安全区贴合（复用 `--dsh-jing-vv-*`）。
- 验收：390/320 底部弹出、不出屏、可滚动、显式关闭与遮罩关闭可用；同时只存在一个自建 sheet；关闭后焦点回触发元素；桌面不出现；e2e 结构门断言 `[data-dsh-jing-sheet]` 等锚点。
- 风险：与宿主 portal/层叠 z-index；键盘/可见带时贴合安全区。

### S1 精简常驻栏（对应排期第 1 项）

- 顶栏：≤560 覆盖宿主 `.header` 为单行（标题省略 + 现有 actions/utilities；视图 tabs 与标题同一行或收进宿主已有「…」溢出菜单；高度 ≤48px）；新增 JS 监听 `[data-conversation-scroll]`（rAF），按滞回阈值置 `data-dsh-jing-mobile-header="collapsed"` 收起/恢复；设置弹窗与提问卡全屏时强制展开（`measureFull` 几何重算）；保留安全区顶部 padding。若原型仍振荡，回退为「只压 tabs 行/压实不收起」。
- 底部：手机档隐藏 `[data-composer-dock]`（统计不常驻）；工具行保留 `+`、宿主紧凑图标态模型/权限控件与激活时的 Plan 退出 chip、发送/停止；在 `conversation.input.left` 注册「更多」按钮（≥44px 命中区，`order` 避开 `agent-preset`；`activity` 态整行 `hidden` 属宿主观感，不强行覆盖），打开 S0 sheet，内容为只读统计：用该 slot 的 `useProjection` 读 `sessionStats`/`tokenUsage`/`contextPressure`/`contextBreakdown`（与宿主 `StatsPills`/`ContextMeter` 同源）。
- 镜像运行行：单行不换行、≤24px、活动词省略、保留用时前缀与徽标。
- 依赖：S4a、S0。
- 验收：390/320 无横向溢出；header 单行且高度 ≤48px（<12% 视口）；向下滚动收起、向上恢复、回顶常显且不振荡；dock 不可见；「更多」sheet 可打开并显示轮/步/tok/s、总计、缓存命中、上下文百分比；模型/权限/Plan 退出在工具行照常可用；运行行单行；提问卡全屏/设置/选区不破；桌面 900×700 不变。
- 风险：header 私有 DOM；滚动收起与 flow panel 底部 clamp、提问卡全屏测量冲突。

### S2 消息与过程区降密度（对应排期第 2 项）

- 操作行：手机档 CSS 隐藏 turn-tail actions（无 hover 也不再常显）；长按消息行（pointerdown 450ms、位移 <8px、跳过文本选区/链接/图片）打开 S0 sheet，内容通过 click 代理触发原按钮（保留宿主按钮逻辑；不把原操作行在 `[data-chat-flow]` 内 fixed 定位；若需展示原容器，经 portal 安全 reparent 并在关闭/卸载归位）。文本选中保留系统菜单；`conversation.chat.selection-actions` 无消息标识，定论不做选中入口。
- 过程区：手机档完成即折叠每轮过程：最新完成轮（`data-group-expanded-mode`/detailed）走外层 `button[data-turn-process][aria-expanded="true"]` 点击（宿主 `turnProcess.setOpen(false)`），按钮内按需附加 `.dsh-jing-process-summary` 步数计数（「处理过程 · N 步」）；其余已分组过程组继续用 `installProcessAutoFold`/`installReasoningAutoFold` 的宿主 disclosure 点击路径；运行中保持展开；用户手动展开后本轮保持展开直至轮次变化；上下文注入折成单行摘要。
- 依赖：S4a、S0。
- 验收：390 每轮完成后过程区默认只显示摘要行（高度 ≤32px），点开可见全部成员；运行中过程展开；新消息/流式更新不把用户展开的过程弹回；操作行默认不可见，长按后 sheet 出现且按钮可点（复制可用）；桌面 detailed 行为不变；e2e 结构门断言 `[data-chat-flow-kind="turn-tail"]`、`[data-step-process]`、`button[data-turn-process]`、摘要节点。
- 风险：宿主 React open state 重渲染；iOS 长按与系统文本选择冲突；长按后滚动取消。

### S3 设置与弹层原生范式（对应排期第 3 项 + 暂缓 15/17 + 原排期 9）

- **S3a 设置 grouped list + 子页钻取**：`SettingsSection` 手机档隐藏 3 tab 行，首页按原 tab 分节列出 10 组入口行（标题 + 说明 + 当前值摘要 + chevron）；点组 push 子页（该组原卡片/控件，顶部返回按钮）；首页/子页共用现有 DOM 结构（`hidden` 切换），桌面保持原 3 tab；插件详情内联设置页（无 SettingsPanel 弹窗外壳）同样生效并定义返回表现。
- **S3a-2 选项底部 sheet**：手机档枚举/分段控件（配色方案、字体方案、过程行布局、运行行颜色、光标等）改为「行显示当前值 + 点击打开 S0 底部单选 sheet，选中即写 prefs 并关闭」；文本输入与主题编辑器（表单/JSON）保留整套子页，不做 sheet。
- **S3b 宿主全屏菜单底部弹层化（暂缓 15）**：枚举手机档宿主全屏/弹出菜单（模型选择 pane、权限、+ 命令菜单、ContextMeter dialog、StatsPills dialog 等，先在 `chat-dom-contract.md` 登记锚点）；统一改为底部卡片（S0 视觉规范 + 显式关闭按钮 + 下滑关闭 + 单层互斥 + 未保存输入关闭前确认）；实现前补读 `InputBar`/`control-row-layout` 与各弹层源码，原型验证 CSS Anchor Positioning 在底部定位下的落点。
- **S3c 返回键历史栈（暂缓 17）**：自建层（设置首页/子页、选项 sheet、更多 sheet、消息操作 sheet）逐层预挂 history entry（同 URL `pushState` + state，不用新 pathname；WebView 同任务 pushState 限制按归档说明：关闭前预推）；`popstate` 到达时自建层直接调自身栈顶 `close()`，**只对宿主顶层弹窗/菜单派发 Escape**（避免被 `useModalLayer` 关掉整个设置弹窗）；`popstate` 与显式关闭双路径；显式关闭用「忽略程序触发 popstate」计数 + `history.go(-n)` 清理 owned entries 并处理竞态；不拦截屏幕边缘手势；关闭设置弹窗时清理 owned entries。
- **原排期 9 设置入口评估**：`settings.launcher` 是已占用 single 槽，不用；改用公开 list 槽 `sidebar.footer.action` 评估「主题设置」快捷入口（与监控迷你条同槽，注意窄侧栏隐藏行为），不可用或超出范围则记录评估结论为不做并写明原因。
- 依赖：S4a、S0。
- 验收：390/320 设置首页分组列表 → 子页 push/pop、返回按钮、滑动返回、返回键逐层关闭；选项 sheet 单选即生效；关闭设置后浏览器历史不残留；宿主全屏菜单手机档变底部 sheet、不出屏、可滚动、可下滑关闭、有显式关闭；未保存确认；桌面设置原 3 tab 布局不变；插件详情内联设置页可用；WebKit 移动子集通过。
- 风险（最高）：宿主菜单 DOM 私有且多；历史栈与宿主 modal/Escape 冲突、WebView pushState 丢失。

### S4 视觉 token 收敛（对应排期第 4 项）

- **S4a** 见上（前置）。
- **S4b 收口**：按 8pt 节奏重排手机档消息/过程/设置/卡片/sheet 间距；统一圆角层级（新组件一律用 token，现有宿主 `--dsw-radius-*` 保持动态引用）；内容层去毛玻璃/重阴影（对话流面板、用户气泡、内容卡片、过程卡片），导航/控制层（顶栏、输入卡 seat、抽屉侧栏、底部 sheet）保留材质；如后续需要主题级覆盖，另开 schema 扩展示意（本轮不做）。
- **S4c 字体「跟随系统」**：`theme.config.js fonts.schemes` 增加 `id:"system"`（prose 用系统字体栈）；设置页字体方案项自动出现；**默认仍 `builtin`，不改共享 prefs 语义，保留现有手机三字体断言**（2026-12-30 拍板）。
- **顶栏/大标题滚动缩小**：随 S1 的整栏收起（高度→0）实现，不再单独缩小标题字号。
- 依赖：S4a 最先；S4b/S4c 可在 S1–S3 后收口。
- 验收：手机档内容层计算样式 `backdrop-filter:none` 且控制层保留；token 取值断言；字体方案新增「跟随系统」可选、选中后 `--dsh-jing-font-prose` 含 `system-ui/-apple-system` 且正文生效；桌面样式数值不变（既有 e2e 全过）。
- 风险：去毛玻璃后对比度/可读性；字体方案新增项对字体加载测试的影响。

### S5 动效与手感（对应排期第 5 项）

- 弹层从触发点展开（记录触发元素 rect，设 `transform-origin` 对齐触发角）；sheet/滑动返回跟手（Pointer Events + rAF 位移追踪，松手阈值/速度决定关闭或回弹，不用 scroll-driven）；统一 motion easing/时长 token；press/hover/focus 区分补齐新控件（focus-visible 环、hover 仅 `(hover:hover)`、`:active` 反馈沿用 `client.js:4230` 逻辑）；`prefers-reduced-motion` 下所有新增位移/缩放/过渡关闭或即时切换。
- 依赖：S0/S3 的 sheet/drill-down 组件、S4a motion token。
- 验收：390 下 sheet 展开 origin 与触发点一致（计算样式/动画属性断言）；下滑 >阈值关闭、未达阈值回弹；reduced-motion 下无位移动画（`emulateMedia reducedMotion`）；屏幕边缘 20px 手势不拦截；桌面 hover 正常、触屏不粘滞；WebKit 子集通过。
- 风险：手势与浏览器滚动/边缘返回冲突；性能（长列表下动画）。

### S6 PWA 壳层（对应排期第 6 项，需宿主配合）

本期必须完成项（2026-12-30 拍板，含动态 manifest 与状态栏样式；受阻按 blocked 报告并记录证据/需宿主开放点，不静默降级）：

- **硬验收**：`color-scheme`/页面内 safe-area/状态栏区域背景随主题一致；不重复注入 `theme-color`（宿主 `theme-presenter` 运行时已按 body 背景维护）；`themeEnabled=false` 回退宿主默认。
- **动态 manifest**：`webServer.register({ kind:'exact', path:'/manifest.webmanifest', auth:'anonymous', ... })`（必须匿名，只输出公开色值、不泄露其他 prefs；`themeEnabled=false` 回退 `#ffffff`）；优先级已证实高于静态 fallback；需实测路由缓存/`<base href="./">` 影响。已知限制：`prefs.json` 不存宿主明暗模式、manifest 仅单色、已安装 PWA 缓存安装期 manifest → 实现时实测并记录实际可达范围，不能随主题自动变色时按 blocked/平台限制报告。
- **状态栏样式**：经 `webserver/index-inject` 注入 `apple-mobile-web-app-status-bar-style`（值需真机实测；`black-translucent` 在浅色主题下强制白字状态栏、对比不足）；需真机 iOS standalone 实测后定值，必要时按主题无法两全时记录限制或由宿主配合。
- **宿主配合项**：若需随主题动态 manifest/状态栏样式而宿主/平台不支持，记录为 blocked 并写明需宿主开放点；`prefers-color-scheme` 仅做壳层/首屏一致，不做主题配色自动跟随明暗。
- 验收：Chrome DevTools PWA / 真机 iOS standalone：状态栏与安全区背景贴合主题、无闪白、safe-area 正确；动态 manifest 与状态栏样式按实测结果验收或列 blocked（附证据）。
- 风险：真机 iOS PWA 无法自动测试；manifest 缓存；head 注入与宿主 theme-presenter 双 meta（已规避重复注入）。

## 依赖与配置边界

- **外部依赖**：无新增第三方库；依赖宿主公开 slot/standard props/`--dsw-*` token（随 DSH 0.4.1-alpha.1 核验）；私有 DOM 锚点登记 `chat-dom-contract.md` 并配结构门 e2e。
- **配置/兼容**：不新增 prefs 键、不改 prefs/themes schema；`fontScheme` 新增 ID 由 `theme.config.js` schemes 驱动，旧 prefs 兼容；`themeEnabled=false` 还原宿主界面；`engines.dsh` 不变。
- **项目边界**：公开 MIT 仓库；文档/示例/UI 默认值不放本机/个人/内部标识；新文案中英都走 `SETTINGS_TEXT`/locale。

## 执行顺序与模式

- **顺序**：S4a（token 骨架）→ S0（sheet 基座）→ S1 → S2 → S3a/S3a-2 → S3b → S3c → S4b/S4c 收口 → S5 → S6（Host 侧注入可与早期并行，真机验证排最后）。
- **并行**：S6 的 Host 注入实验与前端切片无文件冲突；其余切片都改 `client.js` 同一文件，不并行写。
- **单切片规模**：S3 拆 S3a/3a-2/3b/3c 四片，其余各一片；每片带自己的 e2e 断言与文档更新。
- **执行模式**：常规模式（默认）。全部切片落在 `client.js` 同一大文件且与宿主私有 DOM/React 状态强耦合、需多轮 e2e/原型试错，不满足小蜜蜂模式的写范围互斥条件。
- **里程碑**：M0=S4a+S0；M1=S1；M2=S2；M3=S3（a/a-2/b/c）；M4=S4 收口+S5；M5=S6。

## 备选与代价（含维持现状）

- **A 完整版（推荐并拍板）**：按上述切片分批落地。代价：约 7 个切片、多轮 e2e 与真机人工验收、持续维护宿主私有 DOM 结构门；失败风险主要来自宿主内部 UI 变动、手势/返回键冲突与 PWA 真机平台限制。回滚：每切片独立提交可回退；新增行为集中在 `data-dsh-jing-*` 与 mobile 模块，回退不伤桌面。
- **B 省事版（CSS 低侵入）**：只做 token 收敛 + 内容层去毛玻璃 + 隐藏 dock 统计 + 过程折叠 + 字体跟随系统选项，不做统计 sheet、长按操作、设置钻取、历史栈、PWA。代价：1–2 切片、风险低；但常驻栏信息架构与设置层级仍是桌面缩小。
- **C 手机专属外壳版**：替换 `conversation.composer.bar`/`sidebar.settings` 等 single 槽做移动专属 UI。代价：侵入宿主功能、升级易碎、超出主题插件定位；不选。
- **D 维持现状**：先做第二批 HIG 小项。代价：不解决「桌面端缩小」的诉求。
- 内部子选择：底部「更多」sheet 采用「只读统计（`useProjection`）+ 工具行保留宿主紧凑图标控件」；备选「不收 sheet、仅隐藏 dock」未选。

## 逆向证伪

1. **私有 DOM 操作不成立**：header 收起/过程折叠/turn-tail 隐藏与复原在宿主重渲染或切会话后失效、闪烁或按钮不可用 → 停止该子项全量推进，做最小原型验证；2 次修复不收敛则退回可核验子集（header 只压实不收起；操作行保留）。顶栏收起若在滞回阈值下仍振荡，回退为只压 tabs 行。
2. **过程折叠宿主状态反制**：点击 `button[data-turn-process]`/组头后宿主重渲染把展开状态弹回或摘要被覆盖 → 改用插件自管折叠状态（`data-dsh-jing-mobile-folded` + CSS）并明确与 `chat-fold`/`chat-follow` 边界。
3. **历史栈冲突**：popstate 与宿主 Escape/useModalLayer 抢占、WebView 丢 history entry、`history.go(-n)` 与用户返回竞态 → 只保留显式返回/关闭按钮与自建层 `close()`，砍掉 S3c 历史栈部分（记为受限/未做）。
4. **材质/token 收敛破坏可读性或既有主题**：去毛玻璃后对比不足、token 与宿主视觉冲突 → 保留半透明实色底而不是无材质；以 e2e 计算样式与人工截图复核。
5. **PWA 壳层受宿主/平台限制**：动态 manifest 鉴权/缓存/明暗未知、status-bar-style 浅色可读性 → 按 blocked 报告并记录实测结论与需宿主开放点。

## 原排期 9 设置入口评估（2026-12-31）

- 宿主 `sidebar.footer.action` 是 root list 槽，手机抽屉侧栏 `wide=true` 时可见；宿主提供公开客户端服务 `settingsNavigation.open({section:'oh-my-jing'})`，技术上可放「主题设置」快捷入口。
- 结论：本轮不做。原因：侧栏底部已有监控迷你条与账号菜单设置入口，再加快捷入口会在窄侧栏争空间；且需处理抽屉开关状态、`remoteAccess` 服务可用性和快捷入口与设置弹窗关闭的联动，超出本轮「视觉去桌面化」范围，留作后续可选。

## 拍板记录（2026-12-30）

1. 字体「跟随系统」：只新增 `system` 选项，默认仍内置 `builtin`（不改共享 `prefs.json` 跨端语义，保留现有手机三字体断言）。
2. 执行顺序：接受「S4a token 骨架 + S0 sheet 基座前置，S6 最后」。
3. 底部「更多」入口：只读统计 sheet + 工具行保留宿主紧凑控件（不把宿主模型/权限/Plan 控件搬进 sheet）。
4. PWA 项：`prefers-color-scheme`/壳层做主题一致硬验收；动态 manifest 与状态栏样式也列为本期必须完成项，依赖宿主/真机实测，受阻按 blocked 报告。
