# 主题与视觉

> 对应代码：中央配置源 `theme.config.js` + `themes/<id>.js` → `node scripts/build-client.mjs` 内联进 `client.js`；运行时由 `buildThemeTokens()` 生成 DSH alias token、由 `buildPaletteStyleCss()` 生成当前主题的 palette 样式；通用结构样式在 `client.js` 的 `CHAT_STYLE`。精确色值/对比度见 [docs/reference/palettes.md](../reference/palettes.md)。

## 配色方案

三套可切换配色（深海蓝 / 星界紫 / 夜曲蓝），每套含主色 / 次色 / 强调 / 暖金与明暗两套派生 token；完整色值、token 映射与对比度修正见 [palettes.md](../reference/palettes.md)。

- 通过 `ctx.theme.overrideTokens` 映射 DSH alias token；亮/暗各自保证文本对比度（`ensureContrast`）。
- `--dsh-jing-secondary-accent`：固定取调色板 secondary 并做 4.5:1 修正；用于思考正文 2px 左竖线、思考行内 chip、推理等级 `High`、底栏图标、侧栏激活左竖条、顶部对话/轨迹激活标签、输入卡聚焦边框/顶部高光。浅色下与 link 接近，深色下与 accent 区分。
- 语义状态色、宿主代码高亮、错误/成功等继续跟随 DSH 原生约定。

## 配置化与新增主题（A 阶段）

- **唯一配置源**：`theme.config.js`（ESM default export）+ `themes/<id>.js`（每套主题一个文件，`theme.config.js` 显式 import 并按顺序放进 `themes` 数组）：
  - `theme.config.js` 顶层：`schemaVersion`、`defaultTheme`、`legacyThemeIds`、`fonts`（`defaultScheme`、`schemes`、`fallbacks`）、`themes` 数组（import 的主题对象，顺序即设置页展示顺序）。
  - 每个 `themes/<id>.js`：`id`、`name: { zh, en, ... }`、`swatch`、`primary/secondary/accent/warm/darkSurface/darkText/darkFilled`、明暗基础色 `light`/`dark`、以及 `styles`：
    - `light` / `dark`：主题相关的自定义 CSS 变量（浅色 wash、线绘、玻璃、面板；深色微光、shiki token、hero 线绘）；
    - `lightCode`：浅色 Dark Hybrid 代码块在 `[data-code-wrap]` 内的局部变量覆盖；
    - `bubble.light` / `bubble.dark`：用户气泡变量；
    - `runningIcon`：`{ kind: 'host' }`（内嵌宿主鲸尾 APNG 动画，减少动态/不支持蒙版时回退 SVG 线稿）或 `{ kind: 'mask', mask, animation }`（隐藏子节点 + `::before` 蒙版/动画）。
  - 字体：`fonts.schemes` 每项 `{ id, name, prose, isHostDefault? }`；默认方案 `builtin`（`'OhMyJing Sarasa Mono SC', 'Sarasa Mono SC', var(--dsw-font-family)`）、`host`、`serif`、`kai` 与 fallback 均集中在 `theme.config.js`；`fonts.defaults`（`ui: 'Noto Sans SC'`、`code: 'Fira Code'`）为界面/代码默认值；用户 prefs `fontProse/fontUi/fontCode` 仍优先覆盖，设置页字体选项由配置生成（详见 [fonts.md](fonts.md)）。
- **共享设计参数（`design`）**：`theme.config.js` 的 `design.defaults` 集中跨主题共享的视觉参数；每个 `themes/<id>.js` 可选 `design` 只覆盖想改的字段（运行时深合并，数组整体替换），优先级 **主题 `design` → `design.defaults`**，无需改 `client.js`。当前分组：
  - `codeBlock`：圆角/边框宽/内边距/banner 分隔线/阴影；`thinking`：非代码文字主次墨色比例、左竖线宽/比例/内缩、内联 chip 底色/边框比例；`bubble`：最大宽/padding/圆角/角标宽/尺寸/圆角；
  - `glass`：标题栏下缘渐隐高度/模糊/饱和度、浅/暗面板透明度与模糊、浅/暗玻璃滤镜、暗侧栏滤镜、粘性行浅/暗滤镜、输入区座位模糊；
  - `shape`：面板/卡片圆角、边框宽、顶部光条高；`runningRow`：行高/min-height/流光秒数；`sessionActivity`：父分组高度、行高/padding/圆角、子行高度/padding、流光秒数；
  - `dock`：上下文百分比色阶、缓存/速度色阶与阈值；`settings`：设置卡片的 padding/边框/圆角/行间距/字号/禁用透明度；`motion`：跟随滑入/思考步进/折叠/揭示/行入场/发送飞入/运行行词切换/等待徽标/光标滑动闪烁/过程组摘要数字滚动/超时等时长与缓动。
  - 运行时在 `:root` 注入默认 `--dsh-design-*` 变量（`<style id="oh-my-jing-design-style">`；主题关闭时仍保留供设置/补充信息等共享 UI 使用，仅插件卸载移除），当前主题的覆盖与主题样式一起写入 `palette-style`；dock 色阶与 JS 动效常量经 `getActiveDesign()` 读取，主题切换时按设计签名重装相关功能组，因此覆盖实时生效。
- **构建**：`node scripts/build-client.mjs` 用 `// @theme-config:start/end` 行锚点把配置序列化内联进 `client.js`（零第三方依赖）；`node scripts/build-client.mjs --check` 只校验不写入，测试/提交前可跑。`theme.config.js` 修改后必须重新构建并刷新页面；改 `client.js` 运行时逻辑仍需按宿主热更/重启规则处理。
- **运行时**：`applyPalette(id)` 把当前主题 id 写入 `data-dsh-jing-palette`（供 dock/monitor 观察者与测试使用），同步更新 `<style id="oh-my-jing-palette-style">`（规则作用在 `body[data-oh-my-jing]` / `[data-ds-dark-theme]` / `[data-code-wrap]`，不含任何 `[data-dsh-jing-palette="id"]` 选择器），并调用 `ctx.theme.overrideTokens('oh-my-jing', buildThemeTokens(id))`；明暗切换由宿主属性和 CSS 变量自动响应，不需要重跑 JS；`themeEnabled=false`/卸载清空该 style 并释放 override。
- **新增主题**：新建 `themes/<id>.js`（名称/种子/明暗基础色/样式变量，字体沿用公共方案）→ 在 `theme.config.js` import 并加入 `themes` 数组 → 运行构建 → 刷新。设置页配色列表、卡片名称与 swatch 自动出现，无需改 locale/CSS/设置组件；不需要为每个主题写 CSS。`--check` 与 `test/theme-config-unit.test.mjs` 会校验配置完整性、安全性、构建同步与派生 token 冻结。
- **内置主题 id 与旧 id 迁移**：内置 id 与英文配色名一致（`sapphire` / `violet` / `nocturne`）；旧内置 id 的映射集中在 `theme.config.js` 的 `legacyThemeIds`，仅迁移期保留：读取、迁移与回写 prefs 时一次性映射到新 id；Host `prefs.json` 懒迁移（首次打开不主动改写，下一次写偏好时才写入新 id）。迁移期内旧 id 仍作为保留 id 拒绝用于新建外部主题，移除映射时一并放开。
- **外部主题（Host）**：外部主题与内置主题一起合并为 registry；外部主题存储于 `$DSH_HOME/oh-my-jing/themes/<id>.json`（`{ schemaVersion: 1, updatedAt, theme }`），目录 0700 / 文件 0600、单文件 ≤256 KiB、最多 64 套、按 id 字典序，拒绝路径穿越/符号链接/非普通文件，坏文件进入 `errors` 列表不阻断其他主题；外部 id 不得与内置主题或保留字 `import` 冲突。owner-only API（`kind:'prefix'` `/oh-my-jing/themes`，`application/json`）：`GET /oh-my-jing/themes` 返回 `{ schemaVersion, themes, errors }`；`POST /oh-my-jing/themes/import` 仅新建（已存在 409）；`PUT /oh-my-jing/themes/<id>` 仅更新已有外部主题（id 不匹配 400、不存在 404）；`DELETE /oh-my-jing/themes/<id>` 仅删外部（不存在 404）；错误 `{ ok:false, error:<code>, field? }`，不暴露磁盘路径。校验与构建共享 `src/themes/schema.js`（键白名单、危险原型键拒绝、严格 `url(...)` 与 SVG data URL 扫描、资源上限、`customCss` 规则）；客户端缓存/Host 返回值再做轻量防御校验。客户端启动先读 `localStorage['oh-my-jing:theme-cache']`（仅当前选中的单个外部主题 `{ schemaVersion:1, sig, theme }`），再 GET 并合并、校验；聚焦/可见/online/设置页 12s 轮询回读；`applyPalette` 按内容签名去重，同 id 更新重应用 palette CSS/design/功能组；`data-dsh-jing-theme-rev` 变化驱动 Monitor/Dock/Caret 刷新；合法未知 `palette` 保留在 prefs 不自动写回，运行时回退默认并提示，只有用户主动选择默认/删除当前外部主题才写回默认并清缓存。
- **`customCss`（仅外部主题）**：UTF-8 ≤64 KiB；共享校验词法两遍（剥离注释/字符串后校验骨架与原串 URL；禁反斜杠/控制符/HTML，平衡括号，at-rule 白名单，拒绝 `@import`/`@font-face`/`@namespace`/外部 url/未加引号 `url()`/`javascript:`/`<script`/`</style`/`expression()`/`-moz-binding`/`behavior`；只允许安全 `data:image/svg+xml,`）；注入 `<style id="oh-my-jing-custom-style" data-plugin="oh-my-jing">`，内容包裹 `@scope (body[data-oh-my-jing][data-dsh-jing-palette="<id>"]) to (.dsh-jing-settings)`；`@scope` 不支持时跳过注入并提示（不裸注入）；禁止 `@keyframes`/`@property`，仅允许 `@media`/`@supports`/`@container`/`@layer`；`replaceSync` 纵深验证后只放行 `CSSStyleRule`/`CSSMediaRule`/`CSSSupportsRule`/`CSSContainerRule`/`CSSLayerBlockRule`/`CSSLayerStatementRule`/`CSSNestedDeclarations`；仅当前主题且 `themeEnabled` 时注入，切换/关闭/删除/同 ID 更新/预览时同步更新或清空；非法/超长 CSS 在 Host 保存时拒绝，客户端运行时/缓存仅剥离 `customCss` 并 warn（保留主题其余部分）。
- **可视化编辑器**：B1 导出的 JSON 编辑能力之外，提供「表单 / JSON」双视图：`name.zh/en`、id（编辑锁定，copy/import 可改）、`swatch`、6 个 seed 色 + `darkFilled`、`light`/`dark` 各 8 个基础色、全部 10 组 `design`、`customCss`；`styles.*` 与字体在 JSON/设置「字体」组处理。`design` 为局部覆盖，表单显示生效值，只写修改/显式设置的 override，支持单字段/组恢复默认；`thinking.textMix` 两项和为 100；`dock` 列表可增删。实时预览：当前页面临时应用草稿（不写 Host/prefs/cache、不进正式 registry），取消/关闭/卸载恢复已保存主题，Host 刷新不覆盖预览；预览 90ms 防抖；`themeEnabled=false` 暂停预览并提示但可编辑保存；保存成功按 `refreshNow → 新 id writePrefs → 清预览 → 关编辑器` 交接；失败保留草稿：400/413 清预览回退已保存主题，409/网络错误保持当前预览。
- **A/B 边界**：结构化 `styles`/`design` 覆盖是 B1 基础，`customCss` 与可视化编辑器为 B2。

## 背景与层次

- **暗色**：真黑主画布；左侧微光 + 内容层顶部三团主题径向微光 + 20px 点阵（hero 遮罩 `78% 58% at 50% 34%`；非 hero `80% 42% at 50% 68%`；点色 alpha `.15`、半径 1.2px）+ 三套线绘（鲸尾水波 / 星轨星芒 / 弦月五线谱）。
- **浅色**：平直主题轻染 + 内容层四层淡彩 wash（顶部/右上/右下/左下）+ 20px 点阵 + 面板外右下角线绘（`right 28px bottom 148px`、340px、opacity 0.24）。
- **顶部栏**：浅/暗均为扁平玻璃 + 1px 实线底边 + 纯平 link 3%→2% 淡染，无径向光晕/无模糊投影；全局 `body::before` 2px 横向线性顶线；标题栏下方 24px `::after` 做 blur12 顶部模糊渐隐（内容滚过时柔化）。
- **扁平化约束**：面板/问题卡/输入卡/代码块/气泡均零模糊投影，以 1px 实线边框 + 纯色/玻璃底区分；局部强调用 2px 竖线/1px 顶线/角标；侧栏与面板保留玻璃模糊。

## 组件

- **侧栏**：平涂主题玻璃 + 1px 右侧分割线；激活会话/导航项 2px 左竖条使用 secondary accent；保留右下角线绘。
- **会话面板**：浅色 `rgba(255,255,255,.48)` / 暗色 `bg-layer-2 58%` + blur24；1px 边框，无阴影。
- **输入卡**：静态 1px 边框 + 玻璃底；focus 仅边框 secondary accent + 顶部 1px 线性高光（无光晕）。
- **菜单/弹层**：暗色菜单 material 使用 `--dsh-jing-top-highlight` 顶光；粘性运行行/思考表头使用透明背景 + backdrop-filter（见 [palettes.md](../reference/palettes.md)）。
- **用户气泡**：三套配色 × 明暗各自的平涂底色/边框/文字/行内码底色；78% 右对齐、`10px 10px 2px 10px` 圆角、零阴影；**左上角 12×12px 2px 暖金 L 角标**（贴 10px 圆角，避免长消息右下折叠遮挡）；暗色文字压到主题主文字亮度。
- **代码块**：暗/浅均主题色暗模块（Dark Hybrid，浅色下也是暗底）；8px 圆角、1px 主题色实线边框、无阴影/顶部 glow；浅色思考区代码块用 `!important` 恢复冷白前景与 9 类 token 色；思考行内代码浅色 chip（primary 字色 + secondary 9%/26% 底/边），思考非代码正文深墨。
- **等待徽标**：warm 暖金 1px 边框 + 16% 底色 + 4px 圆角。
- **顶部 2px 线 / 焦点**：见上；扁平化后不再使用大范围模糊投影。

## 运行状态行与底栏动态配色

- 运行行（输入卡上方左侧）字号 `--dsh-content-font-size`（默认 14px）、行高 22px、min-height 28px，文字带 2.2s 流光扫光；图标 + 文字共用 `--dsh-jing-running-color`，可在设置里选 **发送按钮色（默认）/ 链接色 / 暖金色 / 次文字**；星轨/弦月蒙版同步；`prefers-reduced-motion` 关闭流光。
- 底栏推理等级、上下文百分比/环（文字与 SVG 环 `_fill` 同色）、缓存命中率与 tok/s 的色标与阈值统一维护在 [palettes.md](../reference/palettes.md)「输入卡底栏动态配色」；缓存命中率与 tok/s 只染第二段文本，不改宿主 DOM；手机端「会话信息」sheet 沿用同一组色阶，模型选择器菜单的推理等级 `cellValue` 也按同一 effort 档位着色。

## 插件图标
- 根目录 `icon.webp`（512×512 透明 WebP，约 138KB）经 `exports["./icon"]` 提供；设置导航使用同主题 currentColor 线条图标。DSH 包元信息限制图标 ≤256 KiB；另保留约 184KB 的 `icon.svg`（内嵌同款 WebP 兼容包装，兼容旧宿主进程已缓存的 `./icon → icon.svg` 解析结果）。
