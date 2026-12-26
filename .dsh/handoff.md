# 接续：oh-my-jing 当前状态（手机端两批 + 内置字体与默认值完成）
> 更新于 2026-12-27 01:02

## 现状

- 项目：`oh-my-jing`（公开 MIT，main 跟踪 origin/main，工作区干净、无未推送提交）；当前 DSH **0.4.0-alpha.2**；`web` profile linked + dsh-hmr（改 `client.js` 刷新即可；改 `index.js` / `src/**` 需重启 DSH 宿主）。
- 手机端计划（`docs/plans/plan.md` 20 项）已完成：
  - 第一批 1–8（纯 CSS，`f3a8292`）：触屏反馈/`hover` 门控、coarse 输入 16px、40px 触控热区、消息区/弹层/tabs、选区 `user-select`、宽表回归、提问卡移动重排。
  - 第二批 9/10/14（`d3c2320`–`20eec78`）：`installMobileViewport`（viewport-fit、frame 安全区、`--dsh-jing-vv-*` 可见带、pinch 冻结、frame fixed 跟随可见带、html/body 锁滚动；底部安全区移入 active composer seat：frame padB=0、seat `min(16px,env)+max(0,8-env)`、root 按原始 env 扣减，总底距浏览器 env=0 为 8+间距、PWA env=34 封顶 16px，浅色不再露 frame 色线）；`installSelectionChrome`（选区顶栏/leading 退出命中）。
  - 第二批 11（`d46f213`）：`mobileEnterNewline` 默认 true（31 键 schema），`installMobileEnterNewline` 在 Lexical 命令层拦截普通 Enter 换行；移动测试 helper 改点发送按钮。
  - 第二批 12（`be1118d`）：`installQuestionCard` 手机断点注入 `[data-dsh-jing-question-expand]`；展开时 flow item 留占位，surface fixed 于顶栏底→输入卡座位顶（`--dsh-jing-question-full-*`，z-index 10，`max-height:none`），`measureFull` + ResizeObserver（frame/seat/header/card），`installChatFollow` 全屏时停滑；`keepAnswerVisible` 在 focusin/视口变化/输入时滚回可见盒；最小化/关闭/退出断点/卸载清理。
  - 第二批 19 小步（`47b7382`）：`docs/reference/chat-dom-contract.md` 更新 0.4.0-alpha.2 运行态验证版本并新增手机端第二批宿主依赖节；`test/mobile.mjs` 补结构门断言（`[data-phase]`、frame、seat→card、expand 在 close 前/3 按钮、全屏 z-index/max-height）并做变异自检；`docs/guides/testing.md` 新增「结构门与验收矩阵」。
  - 第二批 20（`76614ec`）：设置行手机换行（文案 100px 保底、宽控件下沉、≤360px 分段收窄）覆盖 320 设置弹窗与插件详情内联设置页；`process-column` 手机端 36px 行节奏与无缝分隔。
  - 收尾微调：调试 HUD 收窄并同步设置开关/跟随 `--dsh-jing-vv-*`（`bd8d143`、`6a9ed07`）；发送按钮 32px 在单行胶囊内上下各 5px 居中（手机 `bottom: row-h + 11px`）、dock 上边距 8→4px（`875171d`）；运行行文本改 flex，长活动词自身 shrink+ellipsis（`2d1c948`）。
- 字体默认值（2026-12-27）：`theme.config.js` `fonts.defaultScheme = builtin`（新方案「内置默认」= `OhMyJing Sarasa Mono SC` + 原名 + 宿主回退），`fonts.defaults = { ui: 'Noto Sans SC', code: 'Fira Code' }`；`normalizePrefs` 把空的 `fontUi`/`fontCode` 归一化为内置默认，正文 `fontProse` 空仍跟随字体方案；`host/serif/kai` 方案保持可用；`tests/settings.mjs` 与 `theme-config-unit` 同步（`mascot.mjs` 设置组计数 9→10，`system-monitor` 字体断言改为跟随 `--dsh-jing-font-prose`）。当前用户 Host prefs 仍是 `fontUi=MiSans`，不受默认值影响。
- 内置字体（2026-12-27）：打包三款 OFL 字体子集 WOFF2——`Sarasa Mono SC` Regular/Bold（1.60/1.63MB，GB2312+拉丁标点）、`Noto Sans SC` 可变字体 100–900（2.08MB，GB2312+符号）、`Fira Code` 官方可变字体 300–700（113KB）放 `assets/fonts/`；Host 新路由 `GET /oh-my-jing/fonts/<白名单>.woff2`（`src/fonts/route.js`，用户已于 2026-12-27 重启 DSH 宿主，已生效；以后改此路由/资产仍需重启）；客户端主题开启时注入 `@font-face` 别名 `OhMyJing <family>`，自定义栈写原名自动排别名在前（后接原名与系统回退）；正文/界面/代码三栈均适用，设置里 `fontUi` 若仍为 MiSans 需改成 `Noto Sans SC` 才会用内置 Noto。
- 测试基线（详见 `docs/guides/testing.md`）：`mobile` Chromium **55/55**、WebKit **52/52**（CDP 安全区 3 项仅 Chromium）；`mobile-stream` 5、`system-monitor-mobile` 18、`process-column` 8、`settings` 248、`question-card` 20、`composer` 45、`fonts` 22、`running-align` 7、`running-color` 28、`running-roll` 7；单测 42/42（prefs-unit 6，31 键防漂移）；`doc-check`、`build-client --check` 通过。
- 文档：README/NOTICE 已增补 `dsh-web-mobile`（MIT，© 2026 mexiaosqwq）鸣谢；字体默认值与内置字体见 `docs/features/fonts.md`；归档见 `docs/sessions/2026-12-26-mobile-adaptation.md` 与 `docs/sessions/2026-12-27-fonts.md`；近期决策在 `.dsh/DECISIONS.md`（手机端两批、PWA 底距、HUD、第 19 小步/第 20 项、发送按钮/dock、运行行长活动词、内置字体与默认值）。
- 全量回归备注：默认字体变更后全量 Chromium 首轮 28/31，修正过时断言（`mascot` 设置组 9→10、`system-monitor` 根字体跟随 `--dsh-jing-font-prose`）并单跑通过；`running-align` 并发超时（已知偶发）单跑通过。
- 未完成 / 暂缓（2026-12-27 用户定后续再做）：手机端 13 四键会话跳转、15 底部弹层化、16 图片灯箱缩放、17 返回键历史栈、18 长会话性能评估；19 剩余全量历史依赖补登/全量变异自检按需。
- 真机待验收：iOS/Android 键盘与安全区、PWA standalone 键盘/Home Indicator 观感、选区手柄、提问卡键盘动画期间可见带、设置行换行观感。

## 下一步

1. **本轮无强制待办**：手机端已完成部分已推送并收尾；下一次手机端工作从 `docs/plans/plan.md` 的 13/15/16/17/18 按需继续（顺序建议 15→16→13→17→18，18 先量后决定）。
2. 可选后续（未拍板）：M6 工坊/跟随模型；M4 chat-files / row-skip / message-actions；`composer-markdown` 评估；QueueDock textarea / 真实长 IME / Firefox / Safari；Podman/nerdctl 实机字段；旧监控 `history.sqlite3` 迁移。
3. 继续任何新手机端项时：先 `docs/plans/plan.md` 读条目、`docs/reference/chat-dom-contract.md` 登记新宿主依赖并补结构门断言；涉及设计先派洛漓 Pre-flight。

## 关键约束

- 本插件在 `web` profile 为 linked + dsh-hmr：改 `client.js` 刷新即可；改 `index.js`/`src/**`（含内置字体路由 `src/fonts/` 与 `assets/fonts/`）必须重启 DSH 宿主；不要每轮 install/重载。
- 用户设置主存是 Host `$DSH_HOME/oh-my-jing/prefs.json`（`src/prefs/schema.js` **31 键**白名单，含 `debugHud`、`mobileEnterNewline`）；改 prefs 字段必须同步 schema + client `normalizePrefs` + `prefsEqual`，并跑 `node --test test/prefs-unit.test.mjs`；e2e 种子/改动用 `test/prefs-helper.mjs`。
- 设置页 3 tab（`data-settings-tab`：appearance / chat / extras）保留隐藏分组状态；改设置 UI 需同步 `test/settings.mjs` 与 `test/mobile.mjs`（390 设置实页行、320 三 tab、插件详情内联设置）。
- 手机端测试：`test/mobile.mjs` 发送一律点发送按钮（`mobileEnterNewline` 默认开）；`mobile.mjs` 结构门断言（`phaseHasHeader`/`phaseHasContent`/`frameExists`/`seatHasCard`、`expandBeforeClose`/`headerButtonCount`、全屏 z-index/max-height、发送按钮居中、运行行长活动词）不要随意删；改宿主选择器需更新契约表并做一次变异自检。
- 手机端安全区/可见带均依赖 `installMobileViewport` 的 `--dsh-jing-vv-height`/`--dsh-jing-vv-top` 与 `data-dsh-jing-safe-area`/`data-dsh-jing-vv`；底部安全区由 active composer seat 承接（frame padB=0），全屏提问卡用 `data-dsh-jing-question-full` + `--dsh-jing-question-full-*`，不要改回 flow item 直接 fixed。
- 系统监控默认关闭；`monitorFocusServices` 空=全部系统服务；`src/system-monitor/config.js` 按 `env > plugin config.monitor > defaults`；监控测试 `test/system-monitor-mobile.mjs`。
- 外部主题：Host `$DSH_HOME/oh-my-jing/themes/<id>.json` envelope；B2 `customCss` 走 `validateCustomCss`；内置主题仍拒绝 customCss；编辑器预览不写 Host/prefs/cache；内置 id 来自 `theme.config.js`，额外保留 `import`；`src/themes/schema.js` 是构建/Host 共享校验源。
- 补充信息来源 `activitySources` / 工具图标规则 `activityIconRules` 控制 label/icon/规则；父分组自动展开滚底；`source` 通用，不做单来源特例。
- 主题：`theme.config.js` + `themes/<id>.js` 是唯一主题源；改后必须 `node scripts/build-client.mjs`（`--check` 防漂移）；`themeEnabled=false` 清 token/style/功能组；`dsh-chat-ux` 同场让位。
- 文档地图：功能 `docs/features/`、参考/契约 `docs/reference/`、指南 `docs/guides/`、活跃计划 `docs/plans/`、归档 `docs/archive/`、会话摘要 `docs/sessions/`；`doc-check` 检查相对链接/索引覆盖。
- 公开仓库文档/提交不写本机绝对路径、用户名、hostname、私有仓库名；A 类操作做完报告，commit 后同轮 push；决策记 `.dsh/DECISIONS.md`；旧 handoff 覆盖前先读，已知约束必须带过来。
