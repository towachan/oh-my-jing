# 参考调研：dsh-claude-style

> 来源：<https://github.com/Nwflower/dsh-claude-style>（v0.23.5，2026-12-20；提交 `596abe6157f04992e5a28d250174393cca6463a9`）
> 调研日期：2026-12-24。依据均为该仓库内的文件（README、ARCHITECTURE、LICENSE、NOTICE、THIRD_PARTY_NOTICES 与源码），不是法律意见。
> 2026-12-24 已按复核结论勘误（engines 字段位置、非 MIT 清单与路径、transitions.dev 定性、DSH 0.3.0-rc.4 原生主题 API）。

## 一、定位与规模

给 DeepSeek Harness（dsh）Web GUI 复刻 Claude Code Desktop 外观与交互的主题插件：浏览器半边用 CSS 与 DOM 覆盖改外观与交互，宿主半边做浏览器够不到的事（读用户文件、注册私有路由、打补丁进宿主）。

- 要求 `dsh >= 0.2.2-rc.3`，已验证 0.3.0-rc.4 与 0.4.0-alpha.1（本机运行版本 0.3.0-rc.4）。
- 仓库内 50 个功能目录、52 份功能清单、544 个 ts/tsx/css 源文件。
- 包结构：`packages/client`（浏览器）、`packages/host`（Node）、`packages/contracts`（两半边共享类型与契约）、`packages/engine`（与外观无关的宿主交互机制）、`packages/assets`（素材）、`packages/testing`（验证工具）；`scripts/` 分 build、checks、release、ci、data、art、dev；`lib/` 为构建产物，不提交。

## 二、功能清单

### 视觉与主题

- **品牌风格切换**：Claude 与 DeepSeek 两套风格，明暗跟随系统。
- **配色系统**：6 套内置预设（claude、deepseek、羊皮纸、森林、暮色、蔷薇），共用五色种子模型（accent/background/text/code/link）；可修改预设，新建、复制、重命名、删除配色方案。
- **自定义品牌**：品牌名称、品牌标志图片、标志颜色。
- **字体、缩放与排版**：界面字体与代码字体、页面缩放、界面字号、背景不透明度；随包 OFL 字体加用户字体目录（`$DSH_HOME/dsh-claude-style/fonts/`）。
- **界面布局**：左侧栏布局；首页版面（经典与工作室两种，工作室带用量统计与模型图表）；水波纹字符背景；输入框重绘（范围可限定首页/对话/全部）；标题进入 Windows 系统标题栏；指针移出对话区时隐藏工具栏；标签靠右；消息导航位置。
- **吉祥物**：Clawd 像素蟹、Deepy 像素小鲸鱼、鲸娘，覆盖空闲、思考、写回答、指挥子代理、等你操作、失败、完成、睡着等状态动画；支持从目录或 ZIP 导入本地角色包，可按模型切换，包内代码不执行。
- **动效**：进行中对话动效、光标动画、聊天区滚动动画、消息气泡入场、新文字淡入、状态行动画。
- **钠（Sodium）渲染引擎**：重写宿主的高开销样式规则以优化长对话样式计算性能（许可见下）。

### 交互增强

- **消息操作与回退**：消息撤回、编辑、重跑、删除；工作区检查点（每轮前快照，可配置体积上限与存储目录）；与 `dsh-rewind` 同场时让位。
- **会话与用量**：上下文占用图示；对话统计栏（实时用量与性能指标、Token 单位、计费币种、自定义计费表）；会话面板详情（上下文、会话统计、Token 用量、产出分节、执行机与预设信息、手动压缩会话）。
- **搜索**：会话、项目、插件、技能与快捷键的侧栏搜索面板。
- **模型选择器**：模型描述、厂商标志、分组折叠、快捷供应商置顶、时段计费（峰值费率）标记。
- **输入区**：重绘输入框、权限控件、推理等级滑块、提问卡片、草稿内 Markdown 原位渲染、发送动画。
- **侧栏**：入口编辑与隐藏、悬停展开、日期分组、工作区视图菜单（活跃/已归档/全部）、未读标记位置、活跃会话优先。
- **聊天区**：思考内容折叠、回答首行定位、工具与文件行动画、等待行状态动画、消息导航刻度。
- **系统反馈**：窗口在后台时的系统通知、任务完成或受阻时的提示音效（两档；宿主半边调用 macOS 系统音效，无随包音频文件）。
- **其他**：账户区重绘、封号彩蛋页面（中英双语）、首页快捷菜单等。
- **设置页**：通用、外观、对话、输入、侧栏、动效六个 tab。

### 宿主半边（Node 侧能力）

注册私有路由（复用宿主 `/api` 的校验），涵盖：模型文案、webfonts、系统用户名、哈希静态资源、角色包路由、会话删除（按宿主 `sessionPersistence` 能力分支，不支持的存储后端明确拒绝而不是硬删）、用量与会话费用汇总、搜索、峰值费率与自定义价格、会话面板数据、会话手动压缩、系统提示音、外观覆盖层与设置存储、工作区检查点维护、小组件用量能力。

## 三、许可与非 MIT 部分（重点）

仓库主体为 MIT（Copyright (c) 2026 Nwflower），以下**不属于 MIT**，不能当作 MIT 代码直接搬用。依据仓库 `LICENSE`、`docs/NOTICE.md`、`docs/THIRD_PARTY_NOTICES.md` 与各素材目录。

### 3.1 非 MIT 且限制较强（直接搬会有风险）

| 项目 | 位置 | 许可 / 状态 | 对复用的限制 |
| --- | --- | --- | --- |
| **Sodium 渲染引擎** | `packages/client/src/features/sodium/` 全部文件 + `packages/engine/src/sheet-rewrite.ts`（编译进 `lib/client.js`） | **PolyForm Shield License 1.0.0**（非 MIT） | 可阅读、修改、再分发，但**不得用于提供与本插件竞争的产品**，也不得提供与 Sodium 引擎本身竞争的产品；**免费产品同样构成竞争**。0.17.0 及之前以 MIT 发布，之后的版本适用此许可。条款见 `packages/client/src/features/sodium/LICENSE` |
| **Anthropic 字体** | `packages/assets/src/fonts/anthropic/AnthropicSansWebText.ttf`、`AnthropicSerifWebText.ttf`、`AnthropicMonoWeb.ttf` | Anthropic 专有字体，仅限个人使用，不在 MIT 内；npm 包不附带（仅仓库内） | 不得随自己的插件分发；只能用用户自己放入 `fonts/` 的副本 |
| **Clawd 像素蟹素材与绘制脚本** | `packages/assets/src/mascot/crab/crab-laptop-body.png`、`crab-laptop-ink.png`（Claude Code 自身动画帧）；`scripts/art/draw-crab.py`（内嵌像素蟹绘制数据，LICENSE:51-57 亦明确排除在 MIT 外） | Anthropic 角色，不在 MIT 内；官方未背书 | 不能用；同目录其余帧由 `draw-crab.py` 按该角色绘制，同样不宜搬用 |
| **Deepy 像素小鲸鱼素材** | `packages/assets/src/mascot/deepy/` 精灵图；`docs/gifs/` 下 20 个预览 GIF（GIF 不进 npm 包） | 来自 calmly-eating-bugs（`@wp3171216237`）绘制的 Deepy 鲸鱼主题包，**经作者授权随该插件发布** | 该授权只覆盖 dsh-claude-style，自己的插件需要另行取得许可或自绘 |
| **鲸娘像素表情** | `packages/assets/src/mascot/whalegirl/`（22 张 PNG）、`packages/client/src/features/mascot/whale-girl.ts` | README 第 114 行写「鲸娘像素表情来自 issue #224」；`THIRD_PARTY_NOTICES.md` 与 `LICENSE` 均无单独条目，**未注明许可条款** | 需向作者确认授权范围；默认不要复用 |
| **Gemini workshop 预览图** | 图片 `packages/assets/src/mascot/gemini-preview.webp`；动作映射与 SHA-256 索引 `packages/client/src/features/mascot/gemini-index.json`、`gemini-install.ts` | **CC BY-NC-SA 4.0**；素材来自 lokicorvus/crosspet 与 hunmer/aboutme-pets | 署名、仅限非商业、衍生作品同许可；不与代码 MIT 同许可 |
| **品牌图形与厂商图标** | `packages/assets/src/brand/` 7 个 SVG（`anthropic-mark.svg`、`claude-mark.svg`、`claude-mark-clay.svg`、`claude-word.svg`、`deepseek-mark.svg`、`deepseek-word.svg`、`github-mark.svg`）；`packages/assets/src/icons/` 根目录 4 个 SVG（`openai.svg`、`reflection.svg`、`tencent.svg`、`zai.svg`，非 Lobe Icons 来源）；构建时 `claude-mark-clay.svg` 被复制为 `lib/claude-mark.svg` 作为插件图标（package.json 的 `icon`） | 第三方品牌名与 logo 是各自所有者的商标，不在 MIT 授权范围 | 不能用作自己插件的图标、品牌标志或厂商模型标志；图标须原创或有明确再分发许可 |

### 3.2 非 MIT 但不禁止用于终端产品

| 项目 | 位置 | 许可 | 说明 |
| --- | --- | --- | --- |
| transitions.dev 过渡动效（共 14 段） | `packages/client/src/shared/swapping-text.ts`、`popover.css`、`motion.css`、`chat-fold/reasoning-stream.ts`、`features/chat-wait/`、`features/home/`、`features/settings/`、`features/model/` 等 | **Transitions.dev License**（© 2026 Jakub Antalik / Transitions.dev） | 允许免费用于个人与商业项目、修改并随产品分发；**唯一限制是不得把该 library 本身（或其主要部分）重新打包为竞争性动效库、运动包或动画套件**。在主题插件里使用其动效片段不违约，需保留版权与许可声明。若为保持全仓纯 MIT 而不用，属主动选择而非许可禁止 |

### 3.3 第三方依赖（非本仓库原创，多为 MIT / Apache-2.0 / OFL）

| 项目 | 位置 | 许可 | 说明 |
| --- | --- | --- | --- |
| Marked | `features/composer-markdown` 打包 | MIT | 解析 GFM |
| DOMPurify | 同上 | **Apache-2.0** | 解析结果净化 |
| KaTeX 脚本 | 同上 | MIT | 公式排版（样式/字体用宿主页面已有的） |
| marked-katex-extension | 同上 | MIT | 查找公式 |
| fflate | `features/mascot` | MIT | 浏览器端解压角色包 ZIP |
| dsh-chat-ux | `chat-fold`、`chat-reveal`、`chat-send`、`chat-follow`、`caret`、`context-stats/context-meter-pie.ts` | MIT（© 2026 Alm） | 移植代码；该插件在场时这些功能让位 |
| corner-dots | `chat-wait/corner-dots.ts`、`corner-dots-player.ts` | MIT | 等待行加载点轨迹 |
| dsh-plugin-msg-nav | `turn-nav/` | MIT | 消息导航交互与布局设计 |
| Lobe Icons | `packages/assets/src/icons/combine/` | MIT（图标本身）；**品牌名与 logo 是各自所有者的商标** | 模型选择器厂商标志（本插件对它们的组合） |
| zai-org/ZCode | `chat-files/` 翻页数字动效 | Apache-2.0 | 参考其 `flip-metric-value.tsx` |

### 3.4 随包分发但需保留许可文本的字体（SIL OFL 1.1）

`packages/assets/src/fonts/` 下共 7 个 `.woff2`：`JetBrainsMonoVariable.woff2`、`JetBrainsMonoItalicVariable.woff2`（JetBrains Mono）、`InterVariable.woff2`、`InterCyrillicVariable.woff2`（Inter）、`NotoSerifVariable.woff2`、`NotoSerifCyrillicVariable.woff2`（Noto Serif）、`ClaudeStylePixel.woff2`（PoxiaoPixel 子集，经 `scripts/art/pixel-font.py` 生成）。随插件分发需附 `OFL.txt`。

### 3.5 复用时的实务判断

- **可以借鉴/搬用**：MIT 部分（引擎框架、功能模块逻辑、构建脚本、测试工具等），保留原版权与许可声明即可；各第三方 MIT 依赖按其许可处理；transitions.dev 动效片段可用但需保留声明。
- **需避开**：Sodium（PolyForm Shield，竞争性目的限制）、Anthropic 字体、Clawd 素材与 `draw-crab.py`、Deepy 素材、鲸娘表情、Gemini 预览图及索引、`brand/` 与 `icons/` 根目录的品牌/厂商图形。
- **注意**：`lib/` 构建产物内联了素材、字体与图标（如 `lib/client.js`、`lib/fonts/`、`lib/claude-mark.svg`），照抄产物等于照抄这些非 MIT 内容。

## 四、可借鉴的架构要点与当前 DSH 的差异

1. **双半边 + 共享契约**：`client`（浏览器）、`host`（Node）、`contracts`（选择器、私有路由、宿主服务、偏好键、用量桶等共享定义）、`engine`（与外观无关的宿主交互机制，两半边各自入口）。构建产物：`lib/client.js` 主体 + 并排延后分块 `lib/client.<功能>.js` + `lib/host/index.js` + `lib/assets/`。
2. **扩展点与清单**：`package.json` 声明 `dsh.bundle.patch`、`dsh.client.platform: "web"`、`dsh.client.inject`、`exports` 含 `./client`；`cordis.patch.yml` 插入插件行；`skin.json` 是**第三方皮肤生态（如 dsh-web-all 皮肤中心）的约定元数据**，不是 DSH 宿主扩展点；导出 `./client` 入口模块。
3. **manifest 驱动**：每个功能一个 `*.manifest.ts`，声明安装顺序、归属的偏好开关、样式表、设置行、用到的宿主契约、测试场景；构建期校验没有孤儿契约（`npm run lint` 还检查重复代码与文件行数上限 750 行）。
4. **同行插件让位机制**：与 `dsh-chat-ux`、`dsh-rewind`、`ds-bot`、`dsh-better-sidebar` 等同场插件有约定，宿主契约失效时归还原生布局；页面级资源各有唯一拥有者。
5. **验证体系**：vitest 单测、`stand-in` 替身宿主、端到端真实宿主场景、故障语料、隐私清扫后的截图，统一入口 `npm run verify`；`npm run build` 做类型检查并打包。
6. **设置页**：所有偏好经 manifest 的 `settingsRows` 声明到一个 `prefs` 键，设置页按 tab 渲染，每个偏好只有一个拥有者。

参考仓库与当前 DSH 0.3.0-rc.4 的差异（借鉴时注意）：

- 参考仓库把版本要求写在 `package.json` 的 `dsh.engines.dsh`（0.3.0-rc.4 的 DSH 只认**顶层** `engines.dsh`，预发布下界须保留后缀如 `^0.3.0-rc.4`；参考仓库实际靠 `peerDependencies` 里的 `@deepseek-ai/dsh-*` 生效）。
- 参考仓库客户端有 15 个文件直接导入 `@deepseek-ai/dsh-client-ui-primitives`，违反当前 DSH 规范（`dsh-doc/references/practices.md:34`：不要 `require` 宿主 Client 包），升级易触发 slot entry crash；自己的插件应按规范写自控控件或只用 slots。
- DSH 0.3.0-rc.4 原生提供主题 API：`ctx.theme.overrideTokens(source, { '--dsw-alias-*': { light, dark } })`（成对声明明暗，自动跟随系统）、`ThemeDefinition.icons` 图标替换、`ctx.slots` 挂件；Settings → General 已内置浅/深/跟随系统与正文/代码/终端字体字号设置。参考仓库的「整页 CSS + DOM 选择器覆盖」是在宿主未提供这些扩展点之前（D43）的做法。
- 客户端 bundle 依赖已激活的宿主 Loader entry，所以即使纯客户端皮肤也要保留**最小 host 入口壳**（`exports["."]` + 空 `export function apply() {}` + `cordis.patch.yml` 行），可省的是 host 业务逻辑。
- 本地开发：`plugin_manager install_bundle` 只接受**绝对路径**；重复调用返回 `already-installed` 不重载；改盘后调用 `set_plugin(enabled: true)` 重组（或 Client HMR 推送）。`dsh.client.immediately` 会禁止脚本隔离，普通主题插件不要用。

## 五、来源文件

- 仓库 README（中文）：<https://github.com/Nwflower/dsh-claude-style/blob/master/README.md>
- 架构文档：<https://github.com/Nwflower/dsh-claude-style/blob/master/docs/ARCHITECTURE.md>
- 设计令牌：<https://github.com/Nwflower/dsh-claude-style/blob/master/docs/STYLE.md>
- 许可正文：<https://github.com/Nwflower/dsh-claude-style/blob/master/LICENSE>
- 钠引擎许可通知：<https://github.com/Nwflower/dsh-claude-style/blob/master/docs/NOTICE.md>
- 第三方声明：<https://github.com/Nwflower/dsh-claude-style/blob/master/docs/THIRD_PARTY_NOTICES.md>
- 钠许可条款：<https://github.com/Nwflower/dsh-claude-style/blob/master/packages/client/src/features/sodium/LICENSE>
- DSH 插件开发文档（`dsh-doc` 技能的 `references/`，随 DSH 安装）：plugin-development、host-plugin、ui-plugin、practices、dsh-version 等
