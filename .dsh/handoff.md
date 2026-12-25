# 接续：oh-my-jing 主题配色/设置/运行图标收尾
> 更新于 2026-12-25 16:30

## 现状

- 已完成（2026-12-25 收尾）：
  - 项目 `oh-my-jing`（公开 MIT，main 已推 origin），linked 包在 `web` profile；插件行 `ui-skin-oh-my-jing`，`dsh-claude-style` 禁用。
  - M3 会话区动画：chat-fold / chat-follow / chat-reveal / chat-send / chat-anchor / chat-wait / 过程摘要数字滚动 / 新行入场等已补齐并清理好 disposer。
  - M2 设置页：四组（主题外观 / 配色方案 / 聊天区动效 / 阅读与滚动）；**「应用主题」总开关 `themeEnabled`**（关闭撤全部 token、样式钩子与功能，回 DSH 默认；设置页样式已拆出 `SETTINGS_STYLE` 仍可用；重开重建）；配色三套（深海蓝默认 / 星界紫 / 夜曲蓝）；配置热生效、保存 `localStorage['oh-my-jing:prefs']`（含 palette/themeEnabled/chatAnimations/reasoningDisplay/chatReveal/chatSend/messageEnter/answerAnchor）。
  - 主题细调（2026-12-25 收尾值，详见 docs/palettes.md）：暗色主画布 #07080B/#08060C/#07080C、侧栏 `mix(bg,primary,.30)` #0D111E/#0F0A19/#0E1020、对话面板/右侧预览 `mix(bg,surface,.45)` #0F1115/#0F0C15/#0E1017、主文字 #B6BECC/#C1BBD2/#BBC2D2、次文 #98A1AF/#9F97B6/#9BA3B7、代码块 `mix(dFlow,secondary,.12)` #131B26/#191428/#1B1C2A；浅色种子 background #DDE3EE/#E1DCEC/#E0E2EC、surface #ECF0F7/#EEECF6/#EDEEF7、画布=background、面板/预览 `mix(bg,surface,.40)` #E3E8F2/#E6E2F0/#E5E7F0、侧栏 `mix(bg,secondary,.12)` #C9D4E5/#D2CBE5/#D4D5E6、代码块 `mix(bg,secondary,.10)` #CCD6E7/#D5CEE6/#D6D7E7；浅色过程行文字取 secondary；边框 alpha 浅 .07/.13/.18/.24、暗 .11/.17/.23/.29。
  - 对话列面板改列外兄弟层 `.dsh-jing-flow-panel`（`installFlowPanel`，不再把背景画在列上；修流式思考未封顶时底边随列滑入反复弹出）；右侧文件预览背景映射到 flow；代码块/行动体淡染 + 1px 描边；运行行缝隙遮罩加 `data-dsh-jing-tail` 限定（修插话气泡顶部被盖）；运行图标按主题（深海蓝宿主鲸尾 / 星界紫空心四角星 / 夜曲蓝空心凸月，统一 link 色 + 1 单位线宽，`body[data-dsh-jing-palette]`）；chat-follow 上滚 450ms 暂停滑入。
  - 字体功能（2026-12-25 第五版新增）：设置页「字体」组（字体风格 host/serif/kai + 正文/界面/代码自定义字体栈输入 + 预览），偏好 `fontScheme/fontProse/fontUi/fontCode`，`applyTypography` 纯客户端覆盖字体变量（正文走宿主 markdown token 重绑、UI/code 宿主两段式 fallback、解析支持中英文逗号/系统关键字、IME 保护），`themeEnabled` 关闭/卸载回退；已按洛漓 Pre-flight 修正（notes：`.dsh/review-notes/font-preflight.md`）；详见 docs/palettes.md「字体与排版」与 docs/testing.md 第四十七至四十八轮。
  - 测试：`node test/settings.mjs` 218/218；`node test/composer.mjs` 45/45；`node test/process-column.mjs` 7/7；`node test/question-card.mjs` 20/20；`node test/dark-theme.mjs` 25/25；`node test/dark-code.mjs` 7/7；`node test/light-theme.mjs` 9/9；`node test/light-code.mjs` 6/6；`node test/fonts.mjs` 17/17；`node test/follow.mjs` 7/7；`node test/steer.mjs` 6/6；`node test/run.mjs thinking-long` 通过；check-running-icon / check-theme-off / check-font 探针通过；docs/testing.md 记录至第五十六轮；DECISIONS 已记录本轮全部取舍；项目记忆已压缩重写。
- 未完成 / 进行中：
  - 其它非动画功能：process-column 单列布局、chat-files 同文件操作合并、question-card 重绘、message-actions、row-skip；chat-wait 等待词轮换（可选）。
  - 字体进阶（可选）：系统字体枚举选择器（Local Font Access）、自带 webfont（需宿主半边路由，注意许可）、字号/行高调节（与宿主字体设置合并策略）。
  - 0.4 运行态复核未做；`docs/chat-dom-contract.md` 新增选择器（右侧栏/预览、`[data-code-wrap]`、运行图标 `[class*="_runningIcon"]` 等）只按 0.3.0-rc.4 源码登记，0.4 未逐一核对。
  - 未验证：英文界面设置页、插件详情行内设置页渲染（设置弹窗已验证）、真实用户页面的浅色/暗色观感。
- 卡在：无。

## 下一步

1. 输入框重绘 v1.1（对话页内联布局：胶囊 + 内嵌发送 + 工具栏外移）已完成并通过两轮洛漓 Pre-flight 修正（settings 210、composer 39、fonts 17、follow 7、steer 6）；暗色氛围调整（2026-12-25）已完成：顶部微光、卡片顶光、hero 点阵+三套线稿、暗色毛玻璃输入/菜单、focus 强调光；仅暗色生效，浅色不变；`test/dark-theme.mjs`。M4 其余评估已记入 docs/plan.md §六点一（暂缓）。M4 进行中：process-column 已完成（`processRows` flat/column）；question-card 已完成（`questionCard` 默认开，搬迁提问卡到对话流末尾并重绘，过洛漓 Pre-flight 2 Blocker+7 Major 修正）；M4 剩余：chat-files（依赖宿主 primitives/slots，大）、row-skip（性能时序敏感，大）、message-actions（需宿主服务端路由，暂缓）；composer-markdown 与 0.4 运行态复核仍待评估。
2. 0.4 运行态复核（升级 DSH 后按 `dsh-upgrade-plugin`）；把 new selectors 在 0.4 上核对后补 `docs/chat-dom-contract.md`。
3. 其它非动画：process-column、chat-files、question-card、message-actions、row-skip。
4. 可选项：chat-wait 等待词轮换；英文设置页/插件详情行内设置页验证。

验证入口：`node test/settings.mjs`（218 项）；`node test/composer.mjs`（45 项）；`node test/process-column.mjs`（7 项）；`node test/question-card.mjs`（20 项）；`node test/dark-theme.mjs`（25 项）；`node test/dark-code.mjs`（7 项）；`node test/light-theme.mjs`（9 项）；`node test/light-code.mjs`（6 项）；`node test/fonts.mjs`（25 项）；`node test/follow.mjs`（7 项）；`node test/steer.mjs`（6 项）；`node test/run.mjs <scenario>`（thinking-long / spanner-session / tool-bash 等）；宽列 `E2E_VIEWPORT_WIDTH=2400 E2E_CONTENT_WIDTH=1900 E2E_VIEWPORT_HEIGHT=700`。

## 关键约束

- 本插件在 `web` profile 为 linked 包 + dsh-hmr：改完保存刷新页面即可，**不要每轮 install/重载**；仅首次安装走 `install_bundle`；`dsh-claude-style` 保持禁用。
- 面板：列外兄弟层 `.dsh-jing-flow-panel` 由 `installFlowPanel` 维护（RO 同帧跟高、`rect.top - translateY` 布局定位、父级临时 `position:relative`）；列只留 padding 16/28/20 + margin-bottom 24 + 透明 1px 边框；选择器必须排除 `[data-step-process-content]`。不要把背景/边框搬回列上。
- 设置页：样式拆分在 `SETTINGS_STYLE`（不依赖 body 属性）；`applyFeatures` 在 `themeEnabled=false` 时走“完全回退 DSH”分支（清 token 层/功能组/body attrs）；新增样式若属主题必须继续挂在 `body[data-oh-my-jing]` 下。
- 运行行：`::after` 17px 缝隙遮罩只在 `data-dsh-jing-tail` 时画；插话/后续行检测见 `installRunningPin`；chat-follow 上滚 450ms 暂停滑入；运行状态替换需 MutationObserver 微任务内完成（宿主每秒重渲染）。
- 偏好键：`themeEnabled`、`palette`、`fontScheme`、`fontProse`、`fontUi`、`fontCode`、`composerScope`、`composerBottomGap`、`chatAnimations`、`reasoningDisplay`、`chatReveal`、`chatSend`、`messageEnter`、`answerAnchor`；设置改动按分组签名差量重建（core 9 项 / reasoning / chatSend / chatReveal / answerAnchor / runningStatus / flowPanel 始终 on）。
- 配色/字体改动必须跑 `node test/settings.mjs`（200 项）与 `node test/fonts.mjs`（17 项，真实聊天 DOM 字体）；流程/交互改动跑对应 `test/run.mjs` 场景，插话相关跑 `test/steer.mjs`。
- 输入框重绘要点（v1.1）：`installComposerMarks` 只标 main 会话 hero/active；对话页为内联布局（胶囊 `[data-input-scroll]` + 发送/停止按钮绝对定位 + 工具栏保留宿主 row 在胶囊下方），**不要给 row/trailing 设 `display:contents`**（破坏宿主 `control-row-layout` 测量与 container 查询）；row 高度用 `ResizeObserver(border-box)` 写 `--dsh-jing-composer-row-h`；双 `_primary` 左移避让（44px）+ 胶囊右留白 82px；按钮 28px/8px 圆角；推理等级与 dock 统计/百分比配色；tooltip 重复键帽折叠为 Esc×2（keycapDedup 组）；对话页空间足够时统计栏与模型选择器同行（`data-dsh-jing-composer-dock-inline` + shift 变量，窄时回落）；空 `_activity` 隐藏；focus 环挂胶囊 `:focus-within`；卡片标记 `data-dsh-jing-composer`，root 标记 `data-dsh-jing-composer-root="conversation"` 用于底部间距（compact 0/roomy 16）；workspaceTrigger 用 `aria-haspopup=menu` 隐藏实线边框并保 `--dsw-radius-panel:18px`；v1 不改占位文案/编辑器/IME；followTail/runningPin 已观察 `[data-composer-seat]`。
- question-card 要点：偏好 `questionCard`（默认开）；body 属性 `data-dsh-jing-question-card` 门控全部 CSS；安装器把 `[data-question-key] > section` 搬到 `[data-slot="conversation.chat.flow"]` 后的 `.dsh-jing-question-flow-item`，frame 打 `data-dsh-jing-question-relocated` 隐藏；composer fallback 用纯 CSS :has 显示；观察器必须覆盖已搬迁 surface/flow 槽，禁监听 aria-checked（会自激）；不写滚动；`installRunningPin` following 含提问卡；设置「阅读与滚动 → 重绘提问卡片」；test/question-card.mjs。
- process-column 要点：偏好 `processRows: flat|column`，body 属性 `data-dsh-jing-process-column`，CSS 只加卡片/分隔线/36px 行高节奏；不改宿主折叠 DOM；测试 `test/process-column.mjs`。
- 字体实现要点：正文用 `[data-conversation-scroll]` 重绑 8 个 `--dsw-font-markdown-*` 简写 token（用宿主 *-font-weight/size/line-height 子变量），不要用 `[data-markdown-variant]` 或 markdown 类名；UI/code 自定义栈尾保持宿主两段式 fallback；字体输入解析用 `/[,，]/`、白名单、规范化回写；关闭主题时字体控件禁用。
- 0.4 兼容：只用 0.3.0-rc.4 与 0.4.0-alpha.1 共有 API/DOM，未实测前不宣称 0.4 通过。
- A 类操作（改代码、跑检查、本地 commit）做完报告；commit 后同一轮 push；公开仓库文档/提交注意脱敏（勿写本地绝对路径/用户名）；决策落 `.dsh/DECISIONS.md`。
