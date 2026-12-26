# 规划：oh-my-jing

> 状态（2026-12-26 主题 A 阶段完成；主题 B1 + B2（Host 外部主题 JSON、`@scope` customCss、可视化编辑/预览）均已落地）：主题/设置（9 组）/桌面角色/补充信息（按 source 通用分组、来源显示与工具图标规则配置）/系统监控（Node Host、通用 hwmon、关注服务前缀与配置化参数，两个开关默认关）已完成并推送；主题配色/明暗/字体/主题样式已集中到 `theme.config.js`（零依赖 `node scripts/build-client.mjs` 内联，新主题只改配置并构建）；用户设置已迁到 Host `$DSH_HOME/oh-my-jing/prefs.json`（owner-only `/oh-my-jing/prefs`，localStorage 缓存/pending/迁移/聚焦回读；已重启并由用户确认手机端可同步）；系统监控移动端已适配并补 e2e（390/320/横屏）；测试与验收见 `docs/testing.md` 至第一百五十六轮；交接见 `.dsh/handoff.md`。
> 2026-12-24 初稿已经洛漓 Pre-flight 复核并按复核结论修正；复核笔记见 `.dsh/review-notes/preflight-plan-and-license.md`；拍板记录见 `.dsh/DECISIONS.md`。
> 背景调研见 `docs/dsh-claude-style-reference.md`。

## 一、目标与约束

参照 `dsh-claude-style` 做一个属于自己的 DSH Web GUI 主题插件（工作区名 `oh-my-jing`，暂定包名 `oh-my-jing`）。

- 不复用参考仓库中非 MIT 的代码与素材：Sodium 引擎、Anthropic 字体、Clawd 像素蟹（含 `draw-crab.py`）、Deepy 素材、鲸娘表情、Gemini 预览图与索引、`brand/` 与 `icons/` 根目录的品牌/厂商图形（详见调研文档第三节）。
- 当前运行环境：DSH 0.3.0-rc.4，profile `web`，`DSH_HOME` 已配置；当前会话无 `cordis_inspect` 与浏览器控制工具。
- 许可默认立场：代码原创或只复用 MIT 部分（保留声明）；美术素材自绘或取得明确授权。

## 二、两条正交的决策轴

### 轴 1：技术形态

| 层 | 做法 | 收益 | 代价 / 风险 |
| --- | --- | --- | --- |
| **层 1：原生主题与挂件**（推荐起步） | `ctx.theme.overrideTokens(source, { '--dsw-alias-*': { light, dark } })` 改配色令牌；`ThemeDefinition.icons` 换图标；`ctx.slots` 挂 React 挂件；设置用宿主 `Config`（volatile 自动同步到浏览器）或 `localStorage` | 遵循 DSH 现行规范，抗升级；明暗自动跟随系统；不改宿主 DOM | 只能改配色/图标/挂载新组件，做不了整页重排与细粒度改造 |
| **层 2：CSS/DOM 外观覆盖**（按需叠加） | 参考仓库的做法：附加自己的 `<style>` 改写宿主 DOM 外观、`data-*` 根属性开关、选择器契约表、同行插件让位机制 | 能做到整页重排、像素级改造（参考仓库 50 个功能大多依赖它） | 依赖宿主 DOM 选择器，升级会碎；与同场主题插件冲突；规范（`practices.md`）不鼓励操作外部 DOM，需自担维护成本 |

推荐：**层 1 起步**，先做一个用原生 API 就能成立的鲸豚主题；确实需要层 2 效果时，再按单个功能叠加并带开关。层 1 做不出来的东西（如参考仓库的首页重排、消息回退、吉祥物动画）再逐一评估。

### 轴 2：工程起步路线

| 路线 | 做法 | 代价 | 风险 |
| --- | --- | --- | --- |
| **A. 自建精简骨架**（推荐） | 从零写最小 bundle：`package.json`（顶层 `engines.dsh`、`dsh.bundle.patch`、`dsh.client`、`exports`）+ `cordis.patch.yml` + 空 host 入口壳 `index.js` + `client.js` + locale + 原创 icon + README；按阶段长出功能 | 每个功能自己实现；要自己摸清宿主 DOM/API；要搭最小构建与验证 | 后期若要大面积整页覆盖，需补选择器契约与冲突处理 |
| B. 裁剪式 fork 参考仓库 | 复制 MIT 部分，剔除全部非 MIT 内容，重命名包/id/根属性 | 逐文件许可审计；544 文件/50 功能/多层引擎学习成本；构建与测试强耦合（硬编码 `claude-mark-clay.svg`、`/dsh-claude-style/assets/` 路由、Sodium 测试）；15 处直接导入 `@deepseek-ai/dsh-client-ui-primitives` 违反现行规范需改写；私有路由前缀、`--dsh-claude-*` 变量、缓存目录都要重写否则与已装插件冲突；上游同步或脱钩两难 | 漏删非 MIT 文件（含内联进 `lib/` 的产物）；改到半截难以与上游合并 |
| C. 单点先行 | 先只做某一个可见功能（例如吉祥物挂件或配色） | 后续扩展可能要重构骨架；早写代码可能返工 | 单点技术路径与整页主题不通用 |
| D. 维持现状 | 只保留调研文档，不开发 | 无产出 | 无 |

推荐 A；C 可作为 A 的 M1 里程碑而非独立路线；不推荐 B（许可审计 + 维护成本 + 若干现行规范冲突）。

## 三、分阶段计划（推荐路线 A + 层 1 起步）

- **M0 对齐**（已完成）：拍板见第四节；`plugin_manager list_bundles` 已核对 `web` profile——`dsh-claude-style` 已启用，为免两套主题互斥，安装本插件前已将它禁用（`set_bundle enabled: false`，可随时恢复）。
- **M1 最小可装载骨架**（已完成，待用户页面确认）：`git init`；`package.json`（`"private": true`、顶层 `"engines": { "dsh": "^0.3.0-rc.4" }`、`dsh.bundle.patch`、`dsh.client.platform: "web"`、`exports` 含 `.`/`./client`/`./locale/*.json`/`./icon`、`files`）；`cordis.patch.yml` 插入 `ui-skin-oh-my-jing` 一行；`index.js` 空 `export function apply() {}`；`client.js`（`window.__ModuleLoader__.load({ id: '<包名>', factory })`，用 `ctx.effect` 清理，先放占位配色令牌覆盖）；`locale/zh.json`+`en.json`（`meta.title`/`meta.description`，省略 `meta.detail`，详情自动回退 README）；原创 `icon.svg`；`README.md`。用 `plugin_manager install_bundle`（绝对路径）安装，返回 `application: applied`、`warnings: []`。
  - 验收（Agent 自证）：JS 语法与 manifest/locale/icon 静态核验通过；`install_bundle` 返回 `application: applied`；profile `package.json` 的 `dsh.profile.bundles` 已含 `oh-my-jing`。
  - 验收（用户浏览器确认）：用户已确认页面效果生效（2026-12-24）。Console 里唯一一条 `Manifest: Line: 1, column: 1, Syntax error.` 已定位为 front-door 对无凭据 `/manifest.webmanifest` 请求返回登录页 HTML 所致（与插件无关），用户决定暂不处理。
- **M2 主题令牌与设置**：**配色已完成（2026-12-25）**——三套配色（deepseek 深海蓝 / gemini 星界紫 / kimi 夜曲蓝，默认 deepseek）替代此前四候选，种子来自用户提供的角色配色参考，经 `buildThemeTokens()` 映射到 DSH alias token（明暗对）并用 `ensureContrast` 修正对比度，详见 `docs/palettes.md`；**设置界面已完成（2026-12-25）**：注册 `settings.section`（id `oh-my-jing`, order 35, locale `oh-my-jing`），页面含「应用主题」总开关（`themeEnabled`，关闭后撤 token/样式钩子/功能回到 DSH 默认，设置页独立样式仍可用）、配色方案、聊天区动效总开关、思考内容显示、新文字淡入、消息气泡动画/入场方式、回答首行定位；偏好继续存 `localStorage['oh-my-jing:prefs']`（按浏览器保存），设置变化按签名分组差量重建对应功能组，即时生效；聊天气泡/偏好未导入宿主 `configForms`（跨浏览器同步留作后续可选项）。品牌沿用 DSH 原生（不换 logo/名称）。项目名 `oh-my-jing`（2026-12-25 拍板）。后续主题细调（2026-12-25）：暗色侧栏 `mix(bg,primary,.30)`、对话面板 `mix(bg,surface,.45)` 由列外兄弟层绘制、浅色种子 `background #DDE3EE/#E1DCEC/#E0E2EC` / `surface #ECF0F7/#EEECF6/#EDEEF7`、右侧预览同 flow、运行图标按主题切换；**2026-12-25 晚主题收尾**：暗色左侧微光+点阵+线绘、毛玻璃侧栏/标题栏/输入、主题色代码块；运行状态行镜像到输入卡左上方（宿主行隐藏但继续更新计时/文案/等待徽标）；浅色淡彩画布+微点阵+主题色+面板外右下角线绘、白瓷磨砂面板/标题栏/侧栏/输入卡、浅色混合深色代码块、思考区高对比行内代码与深墨正文。当前值/边界见 docs/palettes.md 与 docs/testing.md 第六十一至七十八轮。
- **M3 首个层 2 功能：聊天区滚动动画（`chat-follow`，已完成第一版与剩余项）**：源自 `dsh-chat-ux`（MIT，© 2026 Alm）/ 参考仓库 `chat-follow`，为独立改写（未拷贝代码）。第一版已实现流式整列滑入（`translateY` WAAPI 替换动画、到达间隔自适应时长、密集到达退让、读者接管/减弱动效停滑、不写滚动位置），使用 0.3.0-rc.4 与 0.4.0-alpha.1 共有的宿主 DOM 属性：`[data-conversation-scroll]`、`[data-chat-flow]`、`[data-chat-following-tail]`、`[data-streaming]`、`[data-shimmer]`、`[data-chat-running]`。已补齐：被限高过程组内部追赶（读者意图暂停 / 末端 4px 解除；合成 DOM 验证 scrollTop 到末端）、回到底部按钮重定位（结构定位 + `[data-composer-card]` 最低可见卡片）、装载时与 `dsh-chat-ux` 同场让位。设置开关已接入（2026-12-25，随 M2 设置页）。行为与选择器事实见 `docs/chat-dom-contract.md` 与参考仓库 `features/chat-follow`。
- **M3 第二项（chat-fold，已落地两版）**：`client.js` 内思考行自动展开/收起（`running` 时点开宿主折叠控件、`ok` 后自动收起，只收自己展开的）；思考流窗口（正文外套 280px 上限裁切窗口，2 行一步、840ms 节奏、500ms 过渡，超限上下渐隐）；折叠高度动画（展开 0→高度，收起先滚到 0 再重放宿主点击，仅鼠标点击）。已补齐：过程组自动折叠（运行展开、结束收起、未回答轮最后一组保留、读者切换过的组不干预）、过程组摘要（计数文字 + 放不下转紧凑式）、长消息折叠（320px + 渐隐 + 展开全文/收起）、过程组折叠高度动画、`reasoningDisplay` 三档（localStorage `oh-my-jing:prefs`，默认 stepped；`collapsed` 不自动展开，`continuous` 无窗口）。设置界面与偏好热更新已完成（2026-12-25，见 M2）。
- **M4 其余核心外观与交互增强**：按需逐项做（输入区、侧栏、首页等；消息操作/搜索/会话面板等），每项独立开关、独立设置行、自己的样式表（带唯一 id / `data-plugin`，装在 `ctx.effect` 里）。**输入框重绘（composer，2026-12-25 v1.1 已完成）**：设置项「输入框重绘」范围（关闭默认 / 仅首页 / 仅对话 / 全部）+ 底部间距（紧凑 / 默认 / 宽松，仅对话页生效）。首页保持卡片式（18px 圆角 + 1px 边框 + 主题阴影、字号 +1、输入框 86px、focus 主题环）；**对话页内联布局**：输入区独立胶囊（14px 圆角 + 1px 边框 + focus 环）、发送/停止按钮绝对定位内嵌胶囊右下（双主按钮并存时左移避让 + 胶囊右留白 90px）、工具栏（+ / 权限 / 模型选择器等）保留宿主 row 在胶囊下方画布上、无工作区触发态虚线框移到胶囊、附件栏间距复位、空 activity 槽隐藏；添加/发送/停止按钮 28px 圆角方形、推理等级与 dock 统计/上下文百分比配色、停止提示重复 Esc 折叠为 Esc ×2；对话页宽度足够时统计栏与模型选择器合并到工具条同一行（ResizeObserver 判定空间、不足自动回落）；卡片/row 均保持宿主测量与 container 查询，不改占位提示文案、编辑器/粘贴/IME/草稿 Markdown；`followTail`/`runningPin` 同步监听 `[data-composer-seat]`；`ResizeObserver(border-box)` 跟踪 row 高度更新按钮偏移；偏好 `composerScope`/`composerBottomGap` 存本地 prefs，`themeEnabled` 关闭时禁用/回退；已过两轮洛漓 Pre-flight（v1 5 Major、v1.1 1 Blocker+4 Major 修正）；后续补 stop 提示 Esc ×2、推理等级/统计配色、统计栏与模型选择器同行（窄卡片自动回落）；`test/composer.mjs` 45 项、`test/settings.mjs` 210 项。**process-column（过程行单列布局，2026-12-25 已完成）**：设置页「阅读与滚动」新增「过程行布局」平铺（默认）/ 单列；单列时展开的 `[data-step-process]` 组变为带 1px 边框 + 8px 圆角卡片，内容行 `padding-inline:12px`、行间 0.5px 分隔线、disclosure 行 min-height 36px，思考折叠行/当前子调用高度跟随 `--dsh-content-font-delta`；只写 body 属性 `data-dsh-jing-process-column` + 纯 CSS，不改宿主 DOM/折叠逻辑，跟随主题总开关，热切换生效；新增 `test/process-column.mjs` 7 项，`test/settings.mjs` 214 项。**question-card（提问卡片重绘，2026-12-25 已完成）**：偏好 `questionCard`（默认开）；设置「阅读与滚动 → 重绘提问卡片」；把宿主 `[data-question-key] > section` 搬到对话流末尾 `.dsh-jing-question-flow-item`（原 frame 隐藏），纯 CSS（body `data-dsh-jing-question-card` 门控）重绘 surface/选项/自定义「其他」/footer/回复块；用纯 CSS `:has()` 让 `[data-chain-overlay-fallback="conversation.composer"]` 在搬迁期间显示输入框（无内联 style 抢占）；保留头部最小化/关闭/倒计时控件；观察已搬迁 surface 与 flow 挂载、多题翻页清理自定义选择与刷新 label role；不写滚动位置（交给宿主 follow-tail）；卡片宽度 100% 对齐对话面板；已过洛漓 Pre-flight（2 Blocker + 7 Major 修正），`test/question-card.mjs` 19 项、`test/settings.mjs` 218 项。**主题氛围/运行状态行/浅色玻璃与线绘（2026-12-25 晚已完成）**：暗色左侧微光/点阵/线绘、毛玻璃侧栏/标题栏/输入/主题色代码块；运行状态行从面板底部移到输入卡上方左侧（`installComposerRunningStatus`；宿主行隐藏但继续更新，面板在状态行上方收边）；浅色淡彩画布/微点阵/面板外右下角线绘、白瓷玻璃面板（`rgba(255,255,255,.48)`+`blur(24px)`）、标题栏/侧栏/输入卡/问题卡磨砂、主题色弥散阴影；浅色混合深色代码块（Dark Hybrid）与思考区 compact markdown 冷白 token/行内代码浅色 chip/非代码正文深墨；新增 `test/light-theme.mjs` 9 项、`test/light-code.mjs` 6 项与 `thinking-code-slow` mock 场景；详见 docs/palettes.md 与 docs/testing.md 第六十一至七十八轮。**composer-markdown（草稿 Markdown/公式原位渲染，独立待评估）**：涉及宿主 Lexical 草稿结构、paste/块拆分与依赖许可（marked/KaTeX/DOMPurify 等），不并入 v1，另做 Pre-flight。**字体（2026-12-25 已完成）**：设置页「字体」组——字体风格（跟随 DSH / 衬线正文 / 楷体正文）+ 正文/界面/代码自定义字体栈输入（`fontScheme/fontProse/fontUi/fontCode`），纯客户端 CSS 变量覆盖、白名单归一化、`themeEnabled` 关闭/卸载回退宿主字体；经洛漓 Pre-flight 复核后正文改走宿主 markdown 简写 token 重绑、UI/code 两段式 fallback、中英文逗号与 IME 修正；详见 docs/palettes.md「字体与排版」与 docs/testing.md 第四十七至四十八轮；测试 `test/settings.mjs` 200 项、`test/fonts.mjs` 17 项、`test/follow.mjs` 7 项（多步工具自动跟随）。
- **composer-caret（输入框光标动画，2026-12-25 已完成）**：设置「输入框 → 光标动画」两档（跟随滑动默认 / 直接跳到=原生光标）；自绘 2px 光标滑动覆盖主输入框（Lexical contenteditable，collapsed Range + BR/空行探针）与输入座位/问题卡 textarea（隐藏 mirror + 字段裁剪）；经洛漓 Pre-flight 复核（1 Blocker：dsh-chat-ux 让位门控；6 Major：chip-selected 守卫、问题卡 `.field > *` grid/padding 重置、reduced-motion 还原原生光标、主题/字体缓存刷新、首帧禁 transition/闪烁当前时间重置/composition 两帧 settle/focus 120ms/endKeyed、managed BR br-after）后实现；**2026-12-25 追加**：光标形状（竖线/方块，字符宽度实测）与光标颜色（跟随原生/发送按钮色/暖金色/次文字；原生=宿主链接色不单列，off 时原生 caret 也可上色）；`test/caret.mjs` 21 项、`test/settings.mjs` 226 项、`question-card` 20 项、`composer` 45 项、`mobile` 16 项通过；NOTICE 补双归属（dsh-claude-style / dsh-chat-ux）。
- **M5 宿主半边能力**：只在需要读文件/私有路由时加（角色包路由等）；复用参考仓库「每条路由前同一道校验」的做法。**2026-12-25 M6 落地时启用**：`index.js` 增加 `/oh-my-jing/mascots` 路由（owner peer 鉴权、multipart 限长、路径/媒体白名单、`$DSH_HOME/oh-my-jing/mascots/<id>/` 原子落盘、GET 目录/包/媒体、DELETE 移除）；未引入额外依赖。
- **M6 角色包（不内置角色）：最小闭环已完成（2026-12-25）**：本地目录/ZIP 导入（aboutme-pets 原生 `manifest.json + actions.json` 与标准 manifest/actions/mappings 双格式；ZIP 浏览器自写解析支持 stored/deflate、UTF-8/GB18030 文件名；限 448 MiB/12 MiB/1100 条目）、大尺寸精灵图导入期转 160×200×10 列紧凑图集、宿主 `$DSH_HOME/oh-my-jing/mascots` 存储与 `/oh-my-jing/mascots` 路由、设置页「桌面角色」组（导入/列表/使用/停用/移除/大小/音效）、桌面端输入卡上方右侧 canvas 播放器（idle/thinking/点击反应/拖拽、reduced-motion、隐藏页暂停、图集 LRU 128 MiB）；不内置任何角色素材，aboutme-pets 仅用户本地导入自用；**工坊（场景勾选/裁剪）、跟随模型暂缓；「发现角色」/ Gemini 预览与自动下载明确不做（2026-12-25 用户决定）**；许可记录：aboutme-pets 无根 LICENSE（README：`pets/dsh` 禁商用+公开二创署名上游；其余 crosspet 立绘 CC BY-NC-SA 4.0），仅本地导入自用、不打包；详见 `NOTICE.md` 与 `docs/mascot-packs.md`。
- **测试设施（2026-12-24 已落地）**：`test/` 下隔离真实 DSH + 本地 mock LLM + Playwright 无头 Chromium（见 `docs/testing.md`）；可用 `E2E_PLUGIN=dsh-claude-style@0.23.5` 做对照。仅开发期辅助，不替代真实页面最终验收。
- **M7 验证与收尾**：类型检查与纯逻辑单测（配色派生、状态机、开关清理）；视觉验证只在已装真实 Web GUI 上做（不自建 mock 页面或截图脚本代替）；交付前按 dsh-doc `verification.md` 做一次 UX 复核；README 与实际能力逐条对齐。

## 四、已拍板结论（2026-12-24）

1. **技术形态**：层 1 原生主题起步、按需再叠加层 2（不直接整页覆写、不裁剪 fork）。
2. **功能范围**：先做「外观主题 + 少量精选交互」；聊天区滚动动画优先做。许可核实结论：
   - 聊天区滚动动画 `chat-follow`：**MIT**（移植自 `dsh-chat-ux`，MIT © 2026 Alm）；保留上游与参考仓库的版权许可声明。属层 2 功能（需监听/控制对话区滚动）。
   - 吉祥物角色包（本地目录/ZIP 导入、工坊、播放）：**MIT**（`packages/client/src/features/mascot/pack-*`、`workshop.ts`、`studio.ts`、host 侧 `mascot-catalog.ts`/`mascot-routes.ts`，加 `fflate` MIT）；排除 Gemini「发现角色」的 CC BY-NC-SA 4.0 预览图与索引（`gemini-preview.webp`、`gemini-index.json`、`gemini-install.ts`）。
3. **主题方向**：鲸豚主题，包名 `oh-my-jing`；品牌沿用 DSH 自带（不搬参考品牌图形）；不内置吉祥物角色，只做角色包功能；配色为三套可切换（深海蓝 / 星界紫 / 夜曲蓝，默认深海蓝，2026-12-25 拍板）。

## 4.1 DSH 0.4 兼容（2026-12-24）

- 目标版本：当前运行 0.3.0-rc.4，已发布 `alpha` 标签 0.4.0-alpha.1（2026-12-23，`latest` 仍为 0.3.0-rc.4，`next` 为 0.3.0-rc.5）。
- 核对结果（对比 0.3.0-rc.4 与 0.4.0-alpha.1 同名包源码，30 个客户端/主题/对话相关包）：
  - `dsh-client-ui-theme`、`dsh-client-modules`、`dsh-client-ui-chat`、`dsh-client-ui-conversation`、`dsh-client-ui-layout`、`dsh-client-ui-slots`、`dsh-client-ui-sidebar` 等 0.4 包与 0.3 源码一致（`dsh-client-modules` 只是把协议类型抽到 `src/protocol.ts`，接口不变；新增的 `ClientIsolation` 字段 0.3 已存在）。
  - 有实质源码变化的已核对包：`dsh-client-ui-primitives`（FailureNotice / RetryLabel / useRetryMenu）、`dsh-client-ui-session-panel`（ProjectEnvironmentRow）、`dsh-host-webserver`（types.ts）——不影响主题令牌与聊天 DOM 契约。
  - `dsh-package-manifest`、`dsh-app-boot`、`dsh-plugin-manager`、`dsh-agent-preset`（含 dsh-doc 规范）源码与 0.3.0-rc.4 一致。
  - 结论：我们的层 1 API（`ctx.theme.overrideTokens`、`ctx.slots`、模块加载格式、`dsh.bundle.patch`、顶层 `engines.dsh`）与层 2 的聊天 DOM 契约在 0.3.0-rc.4 与 0.4.0-alpha.1 上一致；已下载的 0.4 包中未发现需要分叉的差异。
- 约定：
  - `engines.dsh` 写 `^0.3.0-rc.4 || ^0.4.0-alpha.1`（semver 实测：匹配 0.3.0-rc.4..0.3.x 与 0.4.0-alpha.1..0.4.x，排除 0.3.0-rc.3 与 0.5.0）。
  - 新功能只用两个版本共有的 API 与 DOM 属性；层 2 选择器契约表登记「0.3.0-rc.4 / 0.4.0-alpha.1」两列核对结果；不依赖 0.4 独有特性。
  - 升级 DSH 到 0.4 后按 `dsh-upgrade-plugin` 流程复核插件加载与 DOM 契约，未实测前不宣称 0.4 运行态通过。

## 五、未验证与风险

- `ctx.theme.overrideTokens` 在真实 Web GUI 已生效；M2 配色覆盖了背景/卡片/侧栏/文本/边框/品牌/按钮/交互/浮层等 alias token，语义状态色与代码高亮有意保留宿主；见 docs/palettes.md。
- 已装到 `web` profile 且 `dsh-claude-style` 已禁用（可在 Plugins 页重新启用）。
- 0.4.0-alpha.1 只下载核对了 30 个与客户端/主题/对话相关的包，其余 alpha 依赖（工具、API 等）未逐个 diff；0.4 的运行态加载未实测（当前只跑 0.3.0-rc.4）。
- 层 2 的宿主 DOM 选择器随 DSH 升级可能失效；需要维护一张选择器契约表与失败归还原生布局的保底逻辑。
- 参考仓库 v0.17.0 历史树未核验（本地为浅克隆）；走 A 且不用 Sodium 时不影响。

## 六、下一步（2026-12-25 候选，按建议优先级）

用户要求先记下、明天再做；未选定做哪个之前不要动手。

1. **chat-send 消息气泡入场**（已完成 2026-12-25，`installChatSend`）：flight（默认）/ grow 两种入场，偏好 `chatSend` / `messageEnter`；实测见 docs/testing.md 第二十轮。
2. **chat-anchor 回答首行定位**（已完成 2026-12-25，`installAnswerAnchor`，pref `answerAnchor` 默认 false；实测见 docs/testing.md 第二十二轮）。
3. **chat-wait 剩余件**（已完成 2026-12-25，第二十三轮）：精确 detail（工具/文件/命令摘要）+ 超时「暂未响应」徽标；等待词轮换未做（可选）；**镜像运行行活动词自下而上滚动已修复（2026-12-25，`test/running-roll.mjs` 5 项）**。
   - ~~小尾巴（状态切换只动活动词、不动用时后缀）~~ 已完成 2026-12-25。
4. **过程摘要数字滚动 + 计数口径**（已完成 2026-12-25，第二十四轮）：数字 160ms 上下滚动；计数口径经复核与参考一致（只数内容直接子行，旧差异是参考隐藏时的残留测量文本）。
5. **M2 设置界面 + 配色（均已完成 2026-12-25）**：设置页 `settings.section`（「Oh My Jing」）提供配色方案（深海蓝默认 / 星界紫 / 夜曲蓝）与全部动效偏好，改动即时生效、按浏览器保存；配色三套替代原四候选，映射与对比度修正见 `docs/palettes.md`。
6. **其它非动画（M4）**：~~process-column 过程行单列布局~~、~~question-card 提问卡片重绘~~（均 2026-12-25 已完成）；其余待做：chat-files 同文件操作合并、message-actions、row-skip 离屏行跳过排版。
7. **收尾待办**：0.4 运行态复核（升级 DSH 后按 dsh-upgrade-plugin）；`docs/chat-dom-contract.md` 已登记本轮新增选择器（右侧栏/预览、代码块、运行图标类名片段等），0.4 侧尚未逐一核对；e2e 场景随新功能继续扩充。
8. **主题后续（2026-12-25 晚已收尾）**：暗色/浅色主题氛围、玻璃、线绘、运行行与代码块均已按用户反馈收尾；后续仅保留主观微调（浅色/暗色玻璃透明度、线绘位置、代码/思考正文配色比例），当前值记在 docs/palettes.md 与项目记忆，用户再提时按比例微调。
9. **字体功能（2026-12-25 已完成第一版，已过洛漓 Pre-flight 修正）**：字体风格 + 自定义正文/界面/代码字体栈 + 预览，`test/settings.mjs` 200 项 + `test/fonts.mjs` 17 项；后续可选：系统字体枚举选择器（Local Font Access）、webfont 自带字体（需宿主半边路由，注意许可）、字号/行高调节（与宿主字体设置合并策略）。
10. **输入框重绘（composer，2026-12-25 v1.1 已完成）**：见 M4——v1 卡片重绘 + v1.1 对话页内联布局（胶囊 + 发送内嵌 + 工具栏外移）；已过两轮洛漓 Pre-flight 修正；后续补 stop 提示 Esc ×2、推理等级/统计配色、统计栏与模型选择器同行；`test/composer.mjs` 45 项 + `settings.mjs` 226 项。`composer-markdown` 草稿 Markdown/公式原位渲染单列为后续待评估项。
11. **手机端适配（主体已完成 2026-12-25，`test/mobile.mjs` 16 项）**：第一批（≤560px）列/面板对齐输入卡、底栏安全区与 dock 间距、隐藏 activity 统计、状态行对齐、320 操作栏不重叠；第二批：活跃会话线绘隐藏（hero/侧栏保留）、触控 28→32px、横屏 ≤480 高紧凑（header 76→68 / seat 122→96 / dock 隐藏，面板可见 133→160px）、390 设置页无溢出；第三批：手机端思考/运行/上下文过程条目紧凑（turn 标题 33→28、activity 标题 32→24+上距 16→8、行高 24→20、step 28→22，思考正文 padding/段落间距收紧、折叠思考根高度 24→20 与命令行对齐；运行态手机面板延伸到 running 行上方 gap 9px）。剩余：插件详情行内设置页手机适配、320 设置页、横屏多行输入、process-column 在手机下是否再压、0.4 运行态。

12. **M6 角色包（2026-12-25 首版，`test/mascot.mjs` 11 项）**：`index.js` host 路由 `/oh-my-jing/mascots` + `$DSH_HOME/oh-my-jing/mascots/<id>/` 存储；本地目录/ZIP（自写 ZIP/GB18030）、aboutme-pets `actions.json` 与标准 pack 双格式、大图集导入期转 160×200×10 列 WebP、设置第 7 组桌面角色、桌面端 canvas 播放（idle/thinking/点击/拖拽）。**待用户重启 DSH 宿主进程后验证真实导入**；发现角色/Gemini 自动下载不做；工坊/选段/跟随模型暂缓；许可见 NOTICE.md（aboutme 无根 LICENSE，pets/dsh 禁商用+公开二创署名，其余 crosspet CC BY-NC-SA 4.0；不内置素材）。
13. **输入框光标动画（2026-12-25，`test/caret.mjs` 23 项）**：参考 dsh-claude-style caret（MIT，源自 dsh-chat-ux）重写；设置「输入框」组：光标动画（跟随滑动默认/直接跳到）、光标形状（竖线/方块）、光标颜色（跟随原生/发送按钮色/暖金色/次文字；原生=宿主链接色故不单列链接色，旧 `link` 归一 native）；覆盖 `[data-composer-input]`、座位/问题卡 textarea；选区/测量失败/reduced-motion/theme off/dsh-chat-ux peer 回退原生；带洛漓 Pre-flight 修正记录。

## 六点一、M4 其余功能评估（2026-12-25，已记录，暂缓）

用户要求先记录、暂不实施。评估基于已装 DSH 0.3.0-rc.4 源码与 0.4.0-alpha.1 slot 差异静态核对（未实测）；当前宿主半边 `index.js` 仍为空，客户端只有 `require('react')`、`theme/slots/locale`。

### 侧栏（现仅主题配色，无布局/交互增强）
- **小切片可做**：侧栏密度（宽松/紧凑，约 15 条 CSS + 偏好，需少量类名片段契约）；会话行右键菜单（`session-actions`，约 40–60 行事件委托，`[data-row-key^="session:"]` + `[data-context-menu-trigger]`）。
- **可选/暂缓**：sidebar-status 运行标记（中，需 `uiSession.sessionStatus` 等）、sidebar-peek 悬停浮层（大，layout 服务 + 双开关）、sidebar-entries（大，宿主几乎无 panel 可编辑）、date-groups/active-first/active-shelf（依赖 `sidebar.workspaces` 槽内部 store，0.3 缺 header 槽）、session-title（中，侧栏已支持双击重命名）、account-footer（大）。

### 首页重排
- **完整 home 工作室版式**（问候+输入卡+用量仪表板：会话/调用/token/活跃天数/高峰/模型/热力图/模型图；范围当前会话/工作区/全部）：大；精确用量需宿主半边 `USAGE_PATH`（浏览器拿不到 sessionQuery/费用账本），客户端降级口径不同且无按天分桶；`react-dom/client` 引入未验证。
- **备选/切片**：home-ripple（canvas 水波纹背景，默认关，纯客户端，中）；header-visibility（对话区外隐藏工具栏，小-中）；view-tabs（标签重排+下划线，中）；hero-menu（悬停展开选择器，中，hero 选择器无稳定 data-*）；header-band（Windows 标题栏，大，本机无法验证）；workspace-switch（monkey-patch 服务，中，遇缺陷再做）。

### 会话搜索 / 会话面板
- **全局面板搜索（search）**：大；正文搜索需宿主半边 `SESSION_SEARCH_PATH`（宿主 web 组合关闭索引），会话/项目/插件/技能/快捷键/动作可走客户端服务但需自绘 Modal/listbox 并接管入口；可后续做不含正文的精简版。
- **会话面板四节（session-panel）**：大；上下文/会话统计/token/产出 + 环境行 + 手动压缩需宿主半边 `SESSION_PANEL_PATH`/压缩路由与 contextStats。
- **turn-nav**：大；宿主轨道无稳定标记（hashed 类名），与 chat-follow/滚动交互多。
- **可选**：attention-notifications 后台系统通知（中，纯客户端 Notification API，权限分支需真实验收）；sound-cues 提示音（需宿主半边 `/sound`）。

**建议顺序**：若继续做，先「侧栏密度 + 会话行右键菜单」小切片；其余先等 0.4 复核或需要时再 Pre-flight。测试设施限制：只种 1 工作区/0 会话，侧栏多会话排序、Windows 标题栏、真实系统通知无法覆盖；最终观感需真实页面验收。

## 七、2026-12-24 晚补充事实

- 测试场景新增：`thinking-code-slow`（慢速思考含行内+围栏代码）、`spanner-session`/`spanner-long`（test/fixtures/spanner-session.json 抽取的真实会话文本）、`thinking-inline-code`、`thinking-code`、`thinking-burst`、`thinking-rapid`、`tool-bash`（mock-llm 支持 tool_use + 工具结果后第二轮 `after` 回复）。
- 本插件在 `web` profile 为 linked 包，`dsh-hmr` 会纳入 linked 源码：改完保存后刷新页面即可生效，无需重复 install；不要再每轮调 install/重载。
- 真实 bash 运行行 DOM：`[data-inspect-scope][data-sample="bash"][data-variant="bash"][data-state="running"]`（无 `data-tool`）；通用工具行 `[data-tool]`、程序调用 `[data-program-call]`、命令状态 `[data-variant="others"]`、team 命令 `[data-team-command]`。
- 运行状态行选择器依赖：`[data-chat-running]`、`[data-shimmer]`、`[class*="_runningIcon"]`、`[class*="_runningText"]`；宿主每秒重渲染文本，替换需在 MutationObserver 微任务内完成。


## B 阶段（B1 + B2 已实现）

- **B1 已实现（2026-12-26）**：`$DSH_HOME/oh-my-jing/themes/<id>.json` envelope + owner-only `/oh-my-jing/themes`（GET/POST import/PUT/DELETE）；共享 `src/themes/schema.js` 校验；设置页外部主题卡片与 JSON 导入/导出/复制/编辑/删除、错误本地化、合法未知 palette 保留/缺失提示、单主题缓存 `oh-my-jing:theme-cache`；见 [docs/theme-b-plan.md](theme-b-plan.md) 与 docs/testing 第一百三十八轮。
- **B2 已实现（2026-12-26，B2a customCss + B2b 可视化编辑器）**：外部主题 `customCss`（64KiB 词法校验、`@scope body[...] to (.dsh-jing-settings)`、无 @scope 降级、生命周期清理）；表单/JSON 编辑器（颜色+全部 10 组 design 局部覆盖+customCss，styles 留 JSON，字体不做 C）+ 独立防抖预览；测试 themes-unit 8、themes-b1 16、themes-css 10、themes-b2 18；见 docs/testing 第一百四十五/一百四十六轮。
- 用户设置 Host 持久化已独立实现，见 [docs/prefs-host-plan.md](prefs-host-plan.md)。
- 设置页分类 tab 已落地（外观/聊天与输入/扩展），不依赖 Host 持久化；见 docs/features/settings.md。

## 六点二、2026-12-26 收尾状态与下一步

- 已完成并推送：系统监控整合（`071783c` 起）、设置第 8 组两个开关默认关与 focus 前缀、监控主题/字号/布局修复；补充信息泛化（`7764d5c`、`b7027b0`、`0a82c27`）——按 source 通用分组、来源配置 `activitySources`、工具图标规则 `activityIconRules`、`item.icon` 可选字段、280px 父分组高度；`f83165a` 增加 AGENTS 设计原则（泛化/通用/配置化）；`f6bdc9d` 清除私有仓库名引用。
- 当前测试基线（2026-12-26 B2）：settings 248、prefs-unit 6、prefs-host 11、themes-unit 8、themes-b1 16、themes-css 10、themes-b2 18、theme-config-unit 10、system-monitor 16、system-monitor-mobile 18、embedded 15、mobile 16、session-activity-groups 10、session-activity-unit 13、system-monitor-unit 5、mascot 11、composer 45、question-card 20、caret 23、bubble 18、dark-theme 25、running-color 28、light-code 10、dark-code 8、light-theme 9、fonts 17、dock-colors 32、process-column 7、follow 7、running-roll 7、running-align 7、answer-anchor 3、reason-mask 3；历史基线见 docs/testing.md。
- 已完成确认（2026-12-26）：设置页「补充信息 → 来源显示配置 / 工具图标规则」与本机监控已刷新验证；运维仓 已停用旧 Flask 监控服务（旧监控服务 inactive/disabled、9091 无监听）并清理 UFW；用户重启 DSH 宿主后确认 Host 配置手机端可同步、系统监控显示正常。
- 共享设计参数（2026-12-26）：`design.defaults` + 主题级 `design` 覆盖接入（代码块/思考/气泡/玻璃/形状/运行行/补充信息/底栏/设置/动效）；静态 CSS 变量化与 JS 常量读取 `getActiveDesign()`；测试见 docs/testing 第一百三十一轮。
- 主题 A 阶段（2026-12-26）：新增 `theme.config.js`（三套主题的名称/swatch/明暗基础色/字体预设/样式变量与 SVG/运行图标）与 `scripts/build-client.mjs`（`--check` 防漂移）；`client.js` 保留 `buildThemeTokens()` 泛化派生（77 token/主题冻结哈希），新增 `buildPaletteStyleCss()` 生成当前主题样式（无按 palette id 的 CSS、明暗自动响应、浅色代码局部作用域、host/mask 运行图标）；设置页主题/字体名称动态来自配置；无自定义 CSS/外部主题（B 阶段再做）；测试与 Post-flight 修正见 docs/testing 第一百二十八至一百二十九轮。
- 未验证项：DSH 0.4 运行态、Podman/nerdctl 字段、旧历史库迁移、真实长 IME/Firefox/Safari；系统监控移动端已补 390/320/横屏 e2e（用户确认显示正常）；主题 B1 + B2 已实现；B2 已由用户重启加载 Host 并实测 `customCss` 通过；session-activity 历史子会话 turn 回退已重启确认可见；Post-flight 四轮复核已通过（最终轮 53e422d）。
- 待办：无强制待办；B2 与 session-activity 历史子会话回退均已重启验收，B1 重启已完成。文档最小档已整理（docs/README.md + 当前状态对齐）；完整整理待拍板。
- 可选后续（未拍板）：M6 工坊/跟随模型；M4 chat-files / row-skip / message-actions；`composer-markdown` 评估；手机端遗留（插件详情行内设置页、320 设置页、横屏多行输入、process-column 手机行高）；QueueDock textarea / 真实长 IME / Firefox / Safari。
