# 主题 B 阶段设计（外部主题 + Host 设置迁移）
> 冻结归档：2026-12-26 文档整理时从 docs 根移入 archive；内容保留实现时的设计与决策记录。当前状态见 [docs/plans/plan.md](../plans/plan.md) 与 [.dsh/handoff.md](../../.dsh/handoff.md)。


> 状态：**B1 与 B2 均已实现并经用户重启验证**（2026-12-26）。字体方案 **C**：不做主题字体编辑（继续用现有「字体」设置组）；可视化编辑器覆盖**颜色 + 全部 10 组 design + customCss**，`styles.*` 仍走 JSON。B2 已按 B2a customCss + B2b 可视化编辑器落地。A 阶段（内置主题中央配置 + 主题级 design 覆盖）已完成；B1 的 Host 外部主题 JSON + 设置页导入/导出/复制/文本编辑/删除已落地，用户设置 Host 持久化见 [docs/archive/prefs-host-plan.md](prefs-host-plan.md)（已实现，与主题 B 分开）。
> 相关：A 阶段见 [docs/features/theme.md](../features/theme.md)；当前设置说明见 [docs/features/settings.md](../features/settings.md)。

## 拍板结论

- 外部主题存 **Host**：`$DSH_HOME/oh-my-jing/themes/<id>.json`，不放浏览器 localStorage。
- 设置页 **可视化主题编辑器放到 B2**；B1 只做 JSON 导入/导出/复制/文本编辑/删除。
- 主题 `customCss` 放到 **B2**；B1 只开放与内置主题相同的结构化 `styles` / `design` 覆盖。
- 用户设置从 localStorage 迁移到 Host 持久化已拆到 [docs/archive/prefs-host-plan.md](prefs-host-plan.md)（已实现）；不依赖主题 B。
- B1 已按 Pre-flight（3 Blocker/8 Major/5 Nit）修正后落地；B2 实现前需单独 Pre-flight。

## 当前存储现状（2026-12-26 核对）

| 数据 | 当前存放 | 说明 |
| --- | --- | --- |
| 全部用户设置/偏好 | Host `$DSH_HOME/oh-my-jing/prefs.json`，浏览器 `localStorage['oh-my-jing:prefs']` 为首屏缓存/回退 | 29 个字段；Host 主存与 localStorage 缓存/迁移见 [docs/archive/prefs-host-plan.md](prefs-host-plan.md)。 |
| 内置主题定义 | 仓库 `theme.config.js` + `themes/<id>.js`，构建内联进 `client.js` | 开发配置；运行时不从 Host 读取。 |
| 外部主题定义 | **已实现（B1/B2）** | 存 `$DSH_HOME/oh-my-jing/themes/<id>.json`（envelope）；外部主题可选 `customCss`。 |
| 用户设置 Host 持久化 | 已实现（独立） | 见 [docs/archive/prefs-host-plan.md](prefs-host-plan.md)；与主题 B 分开。 |
| 角色包 | Host `$DSH_HOME/oh-my-jing/mascots/<id>/` | 已由 `/oh-my-jing/mascots` owner-only 路由管理；prefs 只保存选中的 pack id/开关。 |
| 系统监控历史 | Host `$DSH_HOME/oh-my-jing/monitor/history.sqlite3` | 运行数据，不是设置。 |
| 补充信息条目 | Host `$DSH_HOME/state/session-activity/` | 运行数据，不是设置。 |
| Host 运行参数 | env / DSH plugin config（`monitor.*`、`sessionActivity`） | 部署级配置，不随浏览器 UI 变化；与用户 prefs 分开。 |

## B1：Host 外部主题 + 导入/导出 UI（JSON，不含 customCss）

### Host 存储与 API

- 目录：`$DSH_HOME/oh-my-jing/themes/<id>.json`；单文件上限 256 KiB；原子写 + 文件锁/重命名；拒绝路径穿越和符号链接；只允许外部 id。
- 校验：把当前 `scripts/build-client.mjs` 的主题/设计校验抽为共享 Node 模块（如 `src/theme/schema.js`），构建脚本与 Host 共用；Host 写前校验，客户端读后再做轻量防御检查。
- 路由（owner-only）：
  - `GET /oh-my-jing/themes` → `{ schemaVersion, themes: [...], errors: [{ file, message }] }`（只返回通过校验的外部主题；坏文件进 errors 不阻断列表）。
  - `POST /oh-my-jing/themes/import` → JSON 主题（或 `{ theme }`），校验、检查 id 不与内置冲突、原子落盘，返回保存后的主题。
  - `PUT /oh-my-jing/themes/<id>` → 更新已有外部主题（id 必须匹配路径，不能改内置）。
  - `DELETE /oh-my-jing/themes/<id>` → 仅删外部文件；不存在返回 404。
- 内置 id（当前 `deepseek/gemini/kimi`，即 `theme.config.js` 的 `themes` 顺序）保留，外部 id 冲突直接拒绝并提示改名；外部主题默认排在内置之后，按导入顺序或名称排序在实现时固定一种并写文档。
- `theme.config.js` 的默认主题概念仍只指内置；用户当前选中主题仍用 prefs `palette` 保存外部 id。

### 客户端加载与切换

- 注册表 = 内置主题 + Host 外部主题；启动流程与 Host prefs 设计对齐（见 [docs/archive/prefs-host-plan.md](prefs-host-plan.md)）：
  - 先读本地 prefs；内置主题/外部已缓存主题可先应用；未知但格式合法的 `palette` id **不能回退写回 localStorage**，保留为待解析；
  - `GET /oh-my-jing/themes` 后合并、校验、重建设置页主题列表；若当前 prefs 命中外部主题则应用；找不到再回退默认并提示（是否写回默认由实现时确定，避免误删用户选择可先保留待解析标记）。
- 首屏防闪：缓存当前选中外部主题的 JSON 快照到 localStorage（带版本/校验摘要）；启动先用缓存渲染，Host 返回后以 Host 为准；缓存缺失/失效才短暂显示默认。删除主题时清理对应缓存。
- 主题更新/同 id 替换：主题注册表加 revision/内容签名，`applyPalette` 不能只比较 id；同一 id 内容变化时重建 palette 样式、design 变量和 JS 功能组（复用 A 阶段 `designSig`/重装机制）。
- 删除当前选中主题：回退默认主题，清理自定义样式（B2）和缓存；不删除 Host 中其它主题。

### B1 设置页 UI

- 「配色方案」组合并列出内置 + 自定义主题卡片（swatch/名称来自主题配置；外部卡片有「自定义」标记）；选中仍写 prefs `palette`。
- 操作按钮（B1 范围，不做可视化编辑器）：
  - **导入 JSON**：文件选择或粘贴文本；解析→校验→显示错误或保存；
  - **导出 JSON**：当前主题（内置/外部都可）导出，便于复制改；
  - **复制为自定义**：以内置或外部主题为模板，生成新 id（用户可改）并保存；
  - **编辑主题**：表单/JSON 双视图编辑已有外部主题，保存前校验；
  - **删除**：仅外部主题，删除当前项时回退默认。
- 所有错误用当前语言提示；导入/保存成功立即刷新列表并应用；不改动内置主题文件。
- B1 **不实现**可视化颜色/字段编辑器、不实现 `customCss`；`customCss` 字段在 B1 校验中拒绝或忽略（实现时选一种并写明，建议 schema 预留但明确提示仅 B2 支持）。

### 测试计划（实现时）

- Host：导入合法/非法 JSON、id 冲突/路径穿越/超限、更新/删除/列表坏文件隔离、原子写、owner 鉴权。
- 客户端：内置+外部合并、未知 palette 待解析不写回、缓存快启动、同 id 更新重应用、删除回退默认、导入/导出/复制/编辑/删除 UI、错误提示。
- e2e：外部主题生效（token/CSS/design 覆盖）、主题切换/删除/重载、屏蔽非法主题不影响内置。

## B1 已实现契约（2026-12-26）

- **磁盘**：`$DSH_HOME/oh-my-jing/themes/<id>.json` 为 `{ schemaVersion: 1, updatedAt, theme }` envelope（`theme` 与 `themes/<id>.js` 同构裸对象）；目录 0700/文件 0600；单文件 ≤256 KiB；外部主题最多 64 套；按 id 字典序；坏文件进列表 `errors` 不阻断其它主题；目录/文件拒绝 symlink/非普通文件。
- **API**（`index.js` 注册 `kind:'prefix'` `/oh-my-jing/themes`，严格 owner-only，application/json）：
  - `GET /oh-my-jing/themes` → `{ schemaVersion: 1, themes: [裸主题...], errors: [{ file, code, message }] }`
  - `POST /oh-my-jing/themes/import` 接收裸主题或 `{ schemaVersion: 1, theme }`，仅新建外部 id（内置/保留 `import` 拒绝；已存在 409）
  - `PUT /oh-my-jing/themes/<id>` 仅更新已有外部主题（id 不匹配 400、不存在 404）
  - `DELETE /oh-my-jing/themes/<id>` 仅删外部主题（不存在 404）
  - 错误 `{ ok:false, error:<code>, field? }`；客户端按 code 走当前语言提示，不暴露磁盘路径。
- **共享校验**：`src/themes/schema.js` 供 `scripts/build-client.mjs` 与 Host 共用；对外部主题做顶层/样式键白名单、危险原型键拒绝、严格 `url(...)` 解析与 SVG data URL 扫描、资源上限、`customCss` 明确拒绝（`custom-css-unsupported`）；客户端缓存/Host 返回值再做轻量防御校验。
- **客户端**：内置 + Host 外部主题动态合并（内置顺序不变，外部按 id 排序）；`localStorage['oh-my-jing:theme-cache']` 只缓存当前选中的**单个外部主题**（`{ schemaVersion:1, sig, theme }`）；启动先读缓存后 GET，聚焦/可见/online/设置页 12s 轮询回读；`applyPalette` 按内容签名去重，同 id 更新重应用 palette CSS/design/功能组；`data-dsh-jing-theme-rev` 变化驱动 Monitor/Dock/Caret 刷新；合法未知 palette 保留在 prefs 不自动写回，运行时回退默认并提示，用户主动点「使用默认主题」才写回；用户主动删除当前外部主题才写回默认并清缓存。
- **设置页**：配色方案卡片列内置 + 外部（外部徽章/编辑主题/删除）；工具栏导入 JSON（文件或粘贴文本）、复制为自定义（自动新 id）、导出当前主题（下载裸 JSON）；JSON 编辑保存走 Host 校验；错误/提示使用当前语言；布局保持 390px 移动端不横向溢出。
- **测试**：`test/themes-unit.test.mjs` 覆盖共享 schema 绕过/原型键/上限、envelope/列表隔离/排序/symlink/限额/路由 owner/409/404/405/413；`test/themes-b1.mjs` 覆盖 UI 导入/导出/复制/同 id 编辑重应用/非法 customCss/删除当前回退/未知 palette 提示/390 布局/跨浏览器 context 加载与聚焦同步；见 `docs/archive/testing/2026-12.md` 第一百三十八轮。

## B2：自定义 CSS + 可视化编辑器

### customCss

- 仅外部主题可带 `customCss`；随主题 JSON 保存，单主题上限约 64 KiB。
- 运行时只在当前激活主题且主题启用时注入 `<style id="oh-my-jing-custom-style" data-plugin="oh-my-jing">`；切成内置/其它主题、主题关闭、卸载、删除主题时清空并移除。
- 作用域与安全：
  - 规则包裹在 `@scope (body[data-oh-my-jing][data-dsh-jing-palette="<id>"]) { ... }`（实现前在目标浏览器实测 `@scope` 支持；不支持时明确禁用/提示，不可裸注入全局）；
  - 校验拒绝 `@import`、外链 `http(s)://`、`javascript:`、`<script`、`expression()`、`-moz-binding`、`behavior` 等，只允许安全的 `data:image/svg+xml`；
  - `body`/`:root`/`html` 等越界选择器由 scope 阻挡；仍声明为本地高级功能，可能覆盖布局，提供删主题/清空即可恢复。
- 客户端防御：非法/超长 `customCss` 整段忽略并 warn，不阻断主题其余部分；样式注入失败不影响主题 token/设计。

### 可视化编辑器

- 在 B1 的 JSON 编辑/复制能力之上，再提供颜色（明/暗 seed/基础色）、全部 10 组 design 与 customCss 的表单/预览；**不做主题字体编辑**（用户 2026-12-26 选 C：字体继续用现有设置页「字体」组；外部主题 schema 不新增 `fonts`）；`styles.*`（线绘 SVG/气泡变量等）保持 JSON 编辑；保存仍走同一 schema 校验和 Host 写接口。
- 实时预览：在设置页临时应用草稿（仅当前页面），取消/关闭恢复已保存主题；失败回滚。
- 后续可选：主题包 zip/分享导入导出、`extends` 模板继承；明确不纳入 B2 除非后续另拍板。

## B2 实施契约（2026-12-26 拍板）

### B2a：customCss（已实现 2026-12-26）

- **Schema/Host**：外部主题可选 `customCss`（UTF-8 字节 ≤64 KiB；仅 external；内置 `themeConfig` 校验仍拒绝）；共享 `src/themes/schema.js` 增加 CSS 安全校验（词法级两遍：先剥离注释/字符串，再校验骨架与原串 URL；禁反斜杠/控制符/HTML；平衡括号；at-rule 白名单；拒绝 `@import`/`@font-face`/`@namespace`/外部 url/未加引号 `url()`/`javascript:`/`<script`/`</style`/`expression()`/`-moz-binding`/`behavior`；data:image/svg+xml 走现有解码安全扫描；`:scope`/`&` 在 `@scope body` 内合法；注入前用 `CSSStyleSheet.replaceSync` 纵深验证只产生单个 `CSSScopeRule`，并递归只放行 `CSSStyleRule`/`CSSMediaRule`/`CSSSupportsRule`/`CSSContainerRule`/`CSSLayerBlockRule`/`CSSLayerStatementRule`/`CSSNestedDeclarations`）；Host 文件 256 KiB 总限保持不变；错误码结构化并补客户端翻译。客户端轻量校验 mirror（缓存也过校验）；B1 的 `custom-css-unsupported` 拒绝逻辑/测试更新为 B2 接受。
- **运行时**：仅当前外部主题且 `themeEnabled` 时注入 `<style id="oh-my-jing-custom-style" data-plugin="oh-my-jing">`；内容 `@scope (body[data-oh-my-jing][data-dsh-jing-palette="<id>"]) to (.dsh-jing-settings) { ... }`（Donut Scope 排除 `.dsh-jing-settings` 子树；注意它不能阻止 `*`/祖先选择器隐藏或影响设置页外层容器，仍是本地高级功能，清除/删除主题可恢复；`:scope`/`&` 允许用于锚定主题 body；`@keyframes`/`@property` 禁止避免全局动画名/自定义属性泄漏，仅允许 `@media`/`@supports`/`@container`/`@layer`；`url()` 必须加引号且仅允许安全 `data:image/svg+xml,`）；`@scope` 支持检测（`CSSScopeRule` + `replaceSync` 探针；实测目标 Playwright Chromium 153 支持；不支持时跳过注入 + 只 warn 一次 + UI 提示，绝不裸注入）；切换/关闭/删除/同 ID 更新/编辑器草稿预览时同步更新或清空移除；非法/超长 CSS 在 Host 保存时拒绝，客户端运行时/缓存仅剥离非法 `customCss` + warn（保留主题其余部分），注入前复检；样式注入失败不影响主题。
- **UI**：JSON 编辑器允许/校验 `customCss`；可视化编辑器的 customCss 文本区（B2b 共用）。

### B2b：可视化编辑器（已实现 2026-12-26）

- **入口/布局**：B1 主题编辑器增加「表单 / JSON」双视图（同一草稿）；JSON 视图保留完整裸主题对象；表单视图字段：`name.zh/en`、id（编辑模式锁定，copy/import 可改）、`swatch`、6 个 seed 色 + `darkFilled`、`light`/`dark` 各 8 个基础色、全部 10 组 `design`、`customCss`。`styles.*` 不在表单中，提示用 JSON 编辑；**不含字体字段**。
- **Design 表单**：按 `DESIGN_SHAPE` 类型生成控件（数字/单行文本/颜色/文本域/时间函数）；`thinking.textMix` 两项百分比和 100；`dock` 的 `contextStops`（at/color 行）、`statToneColors`、`cacheHitStops`/`speedStops` 用可增删列表；主题 `design` 保持**局部覆盖**：表单显示生效值，只有修改/显式设置才写入 `design` override，提供单字段/组「恢复默认」；表单校验与 JSON 校验同源（客户端轻量 + Host 共享 schema）。
- **实时预览（已实现语义）**：表单/JSON 草稿在设置页临时应用为当前页面主题（独立 `previewTheme` 槽，不写 Host/prefs/cache、不进正式 registry）；取消/关闭/卸载恢复已保存主题；Host themes 刷新期间预览不被覆盖；预览 90ms 防抖；`themeEnabled=false` 时暂停预览并提示但可编辑保存；保存成功按 `refreshNow → 新 id writePrefs → 清预览 → 关编辑器` 零闪交接；保存失败保留草稿与错误：内容校验失败（400/413）清预览回退已保存主题，409 重名/网络错误保持当前有效预览；主题 off 时禁用预览；点击其它主题卡片会先关闭编辑器/清预览。
- **测试**：B2a `themes-unit`（customCss 接受/拒绝、scope 越界、HTML/URL 绕过、字节上限、错误码）；e2e customCss 注入/清理/切主题/同 ID 更新/主题关闭/删除/不支持 @scope 模拟/非法 CSS；B2b e2e 表单编辑字段、设计覆盖局部写入、恢复默认、预览取消回滚、JSON/表单同步、保存失败、390 移动端、无 console error；回归 themes-b1 16/16、settings 248、mobile 16 等。

## 实施顺序与风险

1. 配置 Host 持久化独立推进（[docs/archive/prefs-host-plan.md](prefs-host-plan.md)）；主题 B 按 B1（外部主题 JSON + UI）→ B2（customCss + 可视化编辑器）推进。
2. 主要风险：启动异步/首屏闪主题、prefs 迁移覆盖、并发写入 revision、Host 与构建校验漂移、外部主题删除时当前选中回退、B2 `@scope` 兼容与 CSS 注入面、DSH 0.4 API 未实测。
3. 主题 B1/B2 实现前需按项目规则做 Pre-flight 复核；完成后做 Post-flight 验收与全量主题/设置回归。

## 已确认（B2 实现前已拍板；实现完成）

- B1 已按推荐拒绝 `customCss`（明确错误码 `custom-css-unsupported`，不静默忽略）；B2 范围已定（C 字体不做；颜色+全部 design+customCss 表单；styles JSON），实现前做 Pre-flight。
