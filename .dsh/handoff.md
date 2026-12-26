# 接续：DSH 0.4.0-alpha.2 适配（worktree 分支）
> 更新于 2026-12-26 19:40

## 现状

- 项目：`oh-my-jing`（公开 MIT，main 跟踪 origin/main，工作区干净）；`web` profile linked + dsh-hmr；`dsh-claude-style` 保持禁用。
- 本轮已完成并推送：
  - **用户设置 Host 持久化**：`src/prefs/{schema,store,route}.js` + owner-only `/oh-my-jing/prefs` GET/PATCH/PUT；`$DSH_HOME/oh-my-jing/prefs.json` 主存，localStorage `oh-my-jing:prefs` 首屏缓存/离线回退/首次迁移，未确认写 `oh-my-jing:prefs:pending`；29 键 schema 与 client `normalizePrefs` 对齐；损坏隔离、symlink 500、串行队列、0600/0700、PUT onlyIfAbsent 409；客户端 leading flush、GET 叠 pending、focus/visible/online 回读、设置页 12s 轮询、pagehide keepalive；既有 e2e 改走 `test/prefs-helper.mjs`；`prefs-unit` 6/6、`prefs-host` 11/11。提交 `b874b79` + Post-flight 修正 `800afa4`（修复迁移 PUT 在途编辑、keepalive 陈旧 pending、字体换行校验、未知 palette 切回默认、数组未知键/onlyIfAbsent/413 等）。
  - **重启与真实设备验证**：用户于 2026-12-26 重启 DSH 宿主，`$DSH_HOME/oh-my-jing/prefs.json` 已生成（mode 600）；用户确认改完配置后手机端能同步，系统监控显示正常。
  - **session-activity 自动展开滚底**：`renderSourceGroup` 对活跃自动展开父分组在挂载/重绘后滚动 `.session-activity-flow-group-inner` 到底部；`embedded` 15/15（提交 `c8a5311`）。
  - **主题 B1（2026-12-26，Post-flight 1 Blocker/4 Major/5 Nit 已修）**：Host 外部主题 `$DSH_HOME/oh-my-jing/themes/<id>.json` envelope + owner-only `/oh-my-jing/themes`（GET/POST import/PUT/DELETE，内置/`import` 保留、409/404/413/路径穿越/symlink）；共享 `src/themes/schema.js` 与构建校验；设置页外部主题卡片 + JSON 导入（文件/粘贴）/导出/复制为自定义/文本编辑/删除、错误本地化；客户端外部注册表按内容签名重应用（`data-dsh-jing-theme-rev`）、单主题缓存 `oh-my-jing:theme-cache`、启动/聚焦/可见/online/设置页 12s 同步、合法未知 palette 保留 + 缺失提示 + 显式使用默认、删除当前外部主题回退默认；`customCss` B1 明确拒绝。测试 `themes-unit` 4/4、`themes-b1` 15/15。
  - **session-activity 父分组行为（2026-12-26）**：模型处理期间默认展开+自动滚底；回答开始输出（assistant 行有内容或 streaming）即折叠；running/attention/waiting 条目仍强制展开对应组；子行容器右内边距 12px（窄屏 10px）；`session-activity-groups` 10/10、`embedded` 15/15。
  - **主题 B2（2026-12-26）**：B2a external `customCss`（共享词法校验：禁止反斜杠/HTML/外链/@keyframes/@property，at-rule 白名单，64KiB UTF-8，`invalid-custom-css`/`custom-css-too-large`；Host/客户端统一；客户端运行时只剥离非法 customCss；`<style id="oh-my-jing-custom-style">` 使用 `@scope (body[data-oh-my-jing][data-dsh-jing-palette="<id>"]) to (.dsh-jing-settings)`，`@scope` 探针不支持时跳过+warn+提示；生命周期清理）；B2b 可视化编辑器（表单/JSON 双视图；名称/6 seed/darkFilled/明暗 8 基础色/全部 10 组 design 局部覆盖/dock 数组联动/customCss；styles 留 JSON，字体不做 C；独立 `previewTheme` 90ms 防抖，不写 Host/prefs/cache；`buildThemeTokens` 支持草稿对象；取消/关闭/卸载恢复，保存零闪交接，400/413 清预览）；`themes-unit` 8/8、`themes-b1` 16/16、`themes-css` 10/10、`themes-b2` 18/18；`settings` 248/248、`mobile` 17/17、`mobile-stream` 5/5 通过。
  - **composer 卡片清点/对齐（2026-12-26）**：`conversation.input.dock` 还有 Goal（`[data-goal-bar]`，同任务卡位置/同 native 窄 32px）、QueueDock（`[data-queue-dock]`，附卡队列条，保留原生）、可选 timeline `.timeline-dock` / forge worktree；`todo` + `goal` + `.timeline-dock` 已纳入与输入卡同宽规则（goal 实测 x/w 与 card 一致）；下方 composer.dock pill 与卡内 overlay 不属于卡片。
  - **运行行对齐任务面板（2026-12-26）**：`[data-testid="todo-panel"]` 覆盖为与输入卡同宽（calc 100%-32px/cap 取小）；运行行同宽、左内边距 10px，与任务面板头部图标/标题对齐（1400/390 实测 ≤2px）；`test/running-align.mjs` **7/7**；`mobile` 16/16、`running-roll` 7/7、`caret` 23/23。
  - **跟主题走的设置审计（2026-12-26）**：`chatReveal` 流式高亮颜色缓存改为随 `themeSig` 重建（`withTheme`）；核对运行行/图标/光标/底栏/Monitor/气泡/代码块/字体等取色路径（Dock/Monitor 监听 theme-rev，caret 组含 themeSig，其余 CSS 变量）；`runningColor`/`caretColor` 语义写入 docs/reference/palettes.md（brand=secondary、link 暗色=accent、secondary 选项=secondaryText、Dock=design.dock）；回归 themes-b1 16/16 与 running-color/caret/dock-colors/dark-theme/light-theme/bubble。
  - **外部主题暗色 brand 修复（2026-12-26）**：`buildThemeTokens()` 的暗色 `dBrand` 改从顶层 `secondary` 种子派生（原取 `dark.primaryButton`，外部复制主题只改 secondary 时运行行/品牌光标不变）；内置 token 哈希不变；`themes-b1` 新增暗色回归（16/16）；`docs/reference/palettes.md` 说明 `primaryButton/secondaryButton` 为兼容字段。
  - **系统监控移动端适配**：≤980 网格 `minmax(0,1fr)` + tables 子项 `min-width:0` 修 390/320 表格撑破；≤560 触控目标 ≥32px、表格列宽/padding 收紧；横屏 ≤480 高紧凑图表/传感器/日志/表格；新增 `test/system-monitor-mobile.mjs` 18/18（390 浅/深、320、844×390 横屏、设置扩展 tab；窄屏经「更多会话视图」菜单进入），回归 `system-monitor` 16/16、`mobile` 16/16（提交 `9586592`）。
  - **文档重组（2026-12-26）**：docs 按默认布局整理为 `features/`、`reference/`、`guides/`、`plans/`、`sessions/`、`archive/`；`docs/testing.md` 拆为 `docs/guides/testing.md`（设施/用法/当前基线）+ `docs/archive/testing/2026-12.md`（历史轮次）；`theme-b-plan`/`prefs-host-plan` 与旧计划归档到 `docs/archive/`；README 精简为前门；全部入站链接重算，`doc-check` 通过。
  - 前序能力保留：主题 A 阶段（`theme.config.js`/`themes/*.js` + `scripts/build-client.mjs`；B2 已实现并见上）；设置页 3 个分类 tab（外观/聊天与输入/扩展，9 组）；桌面角色包（不内置素材）；补充信息按 source 通用分组与 `activitySources`/`activityIconRules` 配置；系统监控 Node 采集/通用 hwmon/配置化参数/两个开关默认关；输入框/光标/运行行/过程列/问题卡/字体/主题等。
- 用户确认（iOS PWA 真机）：修复 `prefers-reduced-motion: reduce` 下思考高度上限后，思考展开高度限制恢复，流式回答自动跟随到底部也随之正常（之前同一条 reduce-motion 分支连带导致）；手机端收紧 composer 上方固定留白、面板临近尾部延伸后，用户确认“好多了”。
- 用户确认：设置改完手机端能同步；系统监控显示正常；旧 Flask/9091/UFW 已完成收尾（旧服务 inactive/disabled、9091 无监听）；**主题 B2 已重启 DSH 宿主加载新 Host 校验并实测 `customCss` 示例通过**；**session-activity 历史子会话 turn 回退已重启并确认重新可见**；**Playwright WebKit lane 已安装并跑通移动测试（含 iOS 减弱动态效果下思考高度上限修复 e4215a0）**。
- 未完成/待处理：无强制待办（`src/session-activity/turns.js` 历史子会话 turn 回退已由用户重启并确认可见）；旧历史 `history.sqlite3` 未迁移；Podman/nerdctl 字段、DSH 0.4 运行态、真实长 IME/Firefox/Safari 未实测。
- e2e 并发（`test/run-e2e.mjs`）：每个用例独立 `E2E_LANE` 的 `home`/`run`/`shots`（`.dsh/tmp/e2e/lanes/<lane>/`）；pnpm store 与 Playwright 浏览器缓存共享。实测 31 用例：Chromium 单跑 `--jobs 6` 约 93–105s（串行约 515s，8–9 分钟）；WebKit 全量 `--jobs 2` 261s（31/31）；双开 6+4 约 105s/151s 但高并发偶发时序敏感用例超时（单跑复验通过）；推荐稳定并发 Chromium 4 + WebKit 2（速度优先 6+4，失败重跑）；WebKit 移动子集 47s（jobs 3）。旧共享 `.dsh/tmp/e2e/shots` 仅用于未设置 `E2E_LANE` 的单测手动运行。
- 当前测试基线：[docs/guides/testing.md#当前测试基线](docs/guides/testing.md#当前测试基线)（含 WebKit lane：mobile 17、system-monitor-mobile 18、mobile-stream 5 通过；WebKit 全量 31/31 261s）；历史轮次归档：[docs/archive/testing/2026-12.md](docs/archive/testing/2026-12.md)。
- 关键提交：`d22a97a`（主题 B2 初版）→ `90cc090`（B2 Post-flight 修复）→ `7806b70`（紧邻 URL 修复）→ `53e422d`（CSSNestedDeclarations 修复）→ `5f0e532`（终验文档）→ `a521fe8`（颜色字段空白点击修复）→ `04f250e`（首行锚定下移 12px）→ `37f1192`（思考窗口底部清晰）→ `c59e2c8`（父分组回答开始输出即折叠）→ `e0ae469`（历史子会话 turn 回退）；`b874b79`（Host prefs）→ `800afa4`（Post-flight 修正）→ `c8a5311`（父分组滚底 + 重启待办）→ `9586592`（监控移动端）→ `db5c21f`（重启待办完成）→ `024efd8`（主题 B1）→ Post-flight 修正提交（目录 symlink/客户端校验/错误码/storage 同步）。

## 下一步

1. **DSH 0.4**：`dsh-0.4-alpha2` 分支已完成 G6 + 双版本验证；等停服窗口按 dev-server-setup 执行步骤合入 main / 部署，期间不要提前改生产 checkout。文档已完成完整整理：入口见 [docs/README.md](docs/README.md)，当前计划见 [docs/plans/plan.md](docs/plans/plan.md)，当前测试基线见 [docs/guides/testing.md](docs/guides/testing.md)，历史见 [docs/archive/](docs/archive/)。
2. 可选后续（未拍板，详见 [docs/plans/plan.md](docs/plans/plan.md)）：M6 工坊/跟随模型；M4 chat-files / row-skip / message-actions；`composer-markdown` 评估；手机端其它遗留（插件详情行内设置页、320 设置页、横屏多行输入、process-column 手机行高）；QueueDock textarea / 真实长 IME / Firefox / Safari。
3. 升级 DSH 后做 0.4 运行态复核（`apply(ctx, pluginConfig)`、DOM 契约、插件声明）；补 Podman/nerdctl JSON 实机验证；如需保留旧监控历史单独规划 `history.sqlite3` 迁移。

## 关键约束

- 本插件在 `web` profile 为 linked + dsh-hmr：改 `client.js` 刷新即可；改 `index.js`/`src/**` 必须重启 DSH 宿主；不要每轮 install/重载。
- 用户设置主存是 Host `$DSH_HOME/oh-my-jing/prefs.json`（`src/prefs/schema.js` 29 键白名单）；改 prefs 字段必须同步 schema + client `normalizePrefs` + 手写 `prefsEqual`，并跑 `node --test test/prefs-unit.test.mjs` 的 29 键防漂移测试；localStorage 只是缓存/回退，不要绕过 Host 写生产后门；e2e 种子/改动用 `test/prefs-helper.mjs`。
- 设置页 3 tab（`data-settings-tab`：appearance / chat / extras）保留隐藏分组状态；改设置 UI 需同步 `test/settings.mjs` 与 `test/mobile.mjs`。
- 系统监控默认关闭；`monitorFocusServices` 空=全部系统服务；`src/system-monitor/config.js` 按 `env > plugin config.monitor > defaults`；窄屏监控 tab 由 DSH 收进「更多会话视图」菜单；移动端回归看 `test/system-monitor-mobile.mjs`。
- 外部主题：Host `$DSH_HOME/oh-my-jing/themes/<id>.json` 为 `{schemaVersion, updatedAt, theme}` envelope；B2 外部 `customCss` 只经 `validateCustomCss`（at-rule 白名单/禁反斜杠/禁 @keyframes/@property/禁外链/要求引号 URL；Donut Scope 排除 `.dsh-jing-settings`）；编辑器草稿 `previewTheme` 不写 Host/prefs/cache；字体明确不做主题编辑（C），`styles.*` 只走 JSON；内置 id 来自 `theme.config.js`，额外保留 `import`；外部主题允许可选 `customCss`（内置主题仍拒绝）；客户端 `oh-my-jing:theme-cache` 只缓存当前单主题；未知合法 palette 不自动写回，用户主动删除当前主题才写回默认；`src/themes/schema.js` 是构建/Host 共享校验源，改 schema 需同步 `test/theme-config-unit` 的构建复制逻辑与 `test/themes-unit`。
- 补充信息来源 `activitySources` / 工具图标规则 `activityIconRules` 控制 label/icon/规则；父分组自动展开滚底（活跃且无手动 override），手动展开与完成折叠不变；`source` 通用，无单来源特例。
- 文档地图：功能 `docs/features/`、参考/契约 `docs/reference/`、指南 `docs/guides/`、活跃计划 `docs/plans/`、归档 `docs/archive/`、会话摘要 `docs/sessions/`；`docs/README.md` 为总索引；`doc-check` 检查相对链接/索引覆盖。
- 主题：`theme.config.js` + `themes/<id>.js` 是唯一主题源；改后必须 `node scripts/build-client.mjs`，`--check` 防漂移；`themeEnabled=false` 清 token/style/功能组；`dsh-chat-ux` 同场让位。
- 公开仓库文档/提交不写本机绝对路径、用户名、hostname、私有仓库名；A 类操作做完报告，commit 后同轮 push；决策记 `.dsh/DECISIONS.md`。
