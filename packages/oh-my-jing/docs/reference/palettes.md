# 配色与主题 token

> 中央配置源是 `theme.config.js`（`fonts`/主题顺序）+ `themes/<id>.js`（每套主题的 `light/dark/styles`），经 `node scripts/build-client.mjs` 内联进 `client.js`；运行时由 `buildThemeTokens()` 推导 token、`buildPaletteStyleCss()` 生成当前主题的明暗/代码块/气泡/运行图标样式。新增主题只改配置并重新构建，不为 palette id 写 CSS。

## 三套方案

| id | 名称 | 主色 | 次色 | 强调 | 暖点 | 浅底 | 深底 | 中性 |
|---|---|---|---|---|---|---|---|---|
| `sapphire`（默认） | 深海蓝 / Deep Sapphire | `#1B274B` | `#3464A4` | `#4AB3D6` | `#D0A150` | `#DDE3EE` | `#07080B` | `#6E82A5` |
| `violet` | 星界紫 / Celestial Violet | `#1E1438` | `#644BB4` | `#C846D4` | `#ECA938` | `#E1DCEC` | `#08060C` | `#7B7099` |
| `nocturne` | 夜曲蓝 / Nocturne Blue | `#1F244D` | `#7A72B8` | `#5D9CEC` | `#D9BE7A` | `#E0E2EC` | `#07080C` | `#7E84A3` |

每套另含明/暗各一份 `background / surface / primaryText / secondaryText / primaryButton / secondaryButton / accent / divider`，直接对应原始 palette JSON 的 `uiApplication`；暗色表面（`darkSurface`）用于浮层/提示（hovercard/tooltip/toast）底色。

## 扁平化与层次约束

- **窗口顶线**：`body[data-oh-my-jing]::before` 固定全宽 2px 线性光条（transparent → link 65% → link 45%/白 55% → link 65% → transparent），不在 header 内画顶光。
- **顶部接触模糊**：浅/暗 `header[data-window-drag]::after` 位于标题栏下方 24px（`top:100%`），`backdrop-filter: blur(12px) saturate(140%)` + 向下 mask 渐隐 + 渐变到 `bg-base`（与底部 seat 渐隐对称）；header 本体仍零阴影/无径向，滚动内容经过标题栏下缘时柔和模糊淡出。
- **根画布**：浅色 root 保留平直 `linear-gradient(link 10%/6%/10%)` 微染，在 `[data-conversation-content][variant="main"]` 层恢复四层径向 wash（顶部 60%×48%、右上 42%×38%、右下 58%×54%、左下 52%×50%）；暗色 root 恢复左侧微光（link 9% + glow1 50%），content 恢复顶部三团径向 glow（link 16% / glow1 / glow2）；微光放在内容层，标题栏仍保持纯平淡染+顶线；保留 20px 点阵与首屏/面板外右下角线绘。
- **侧栏**：外层列 `background-image:none`（去掉底部极光与点阵），根玻璃仅保留主题色平涂 + backdrop blur，无 sheen/顶光，`box-shadow: inset -1px 0 0` 1px 右侧实线；右下角线绘保留。激活会话行 `[data-row-key^="session:"][aria-selected="true"]` 与 `[aria-current="page"]` 加 2px 左侧 link 强调竖条。
- **会话面板/问题卡**：`box-shadow:none`、`background-image:none`，只留 1px 实线边框 + 玻璃底色/模糊（浅色 `.48` + blur24，暗色 `bg-layer-2 58%` + blur24）；无扩散投影、内高光/径向 glow。
- **输入卡/内联胶囊**：静态 `box-shadow:none`，只留 1px 边框 + 玻璃底；focus 边框使用 `--dsh-jing-secondary-accent` 并在顶部居中显示 1px 线性渐变强调线（`::before`，左右 16% 淡出）；无 focus 光晕/聚焦环。
- **代码块**：暗/浅均改 8px 圆角、1px 主题色实线边框（`border:1px solid var(--dsh-jing-code-border)`）、`box-shadow:none`、`box-sizing:border-box`；去掉顶部 glow 与 0 8px 24px 投影；header 底边仍 1px 主题色；浅色 Dark Hybrid 与语法 token 不变。
- **等待徽标 `.dsh-jing-wait-badge`**：加 1px 暖色边框（warn 35% 透明）、4px 圆角、14px 行高，保留 16% 低透明底色。
- **思考卡**：展开态 `[data-variant="think"][data-expanded] [class*="_thinkBody"]` 左侧加 2px link 竖线（72% 透明），padding-left 22→20px（手机 16→14px，总缩进不变）。
- **空状态点阵/线绘**：沿用现有 20px 点阵与三套线绘（二维平面、无模糊）。

## 暗色：真黑底 + 主题点缀

- 三套暗色统一以近黑为底，不整片铺主题色，并区分四层：主会话画布（`bg-base`，`ConversationRoot` 用它）近黑 `#07080B` / `#08060C` / `#07080C`；侧栏用调色板主色淡染的深蓝 `mix(background, primary, 0.30)`（压暗到仅与主画布略微分隔）：sapphire `#0D111E` / violet `#0F0A19` / nocturne `#0E1020`（浅色侧栏仍为 `mix(background, secondary, 0.12)`）；**运行图标（「深度求索中」小鲸尾）**：`applyFeatures` 在 `body` 上写 `data-dsh-jing-palette`；深海蓝保留宿主鲸尾（原 APNG 动画，由内嵌蒙版帧在自有状态行绘制；减少动态/不支持时回退 SVG 线稿），星界紫/夜曲蓝用运行行 `[class*="_runningIcon"]::before`（宿主行与自有状态行同选择器）的 SVG 蒙版分别画空心四角星与空心月牙（月牙为凸月/接近满月的月相，`fill='none'`、`stroke-width='1'` 线稿，统一与鲸尾相同的 1 单位线宽），图标颜色统一取 `--dsw-alias-link`（鲸尾也改取 link 色）：星界紫暗 `#C846D4` / 亮 `#644BB4`，夜曲蓝暗 `#5D9CEC`；配轻量 twinkle / float 动画，`prefers-reduced-motion` 下关闭；蒙版主题隐藏子节点。

## 输入卡底栏动态配色

> 本节色阶坡度参考外部项目 dsh-claude-style（外部参考，非本项目提供、非依赖；来源与版本见 [NOTICE.md](../../NOTICE.md)）。

- **推理等级**：`installDockColors()` 观察 `[data-composer-card] [class*="_triggerEffort"]` 文本（Low/Medium/High/Max，中英文关键词均可），打 `data-dsh-jing-effort-tier`；颜色取主题 token：Low = `label-secondary`、Medium = link 60% + tertiary 40%、High = `link`、Max = `state-warn-label`（暖金，各主题自动换色）。字体仍 500，不改布局。
- **上下文百分比/环**：观察 `[data-composer-dock] [class*="_trigger"][aria-label*="%"]` 的百分比，写 `--dsh-jing-context-ink` / `--dsh-jing-context-graphic` 与 `data-dsh-jing-context-tier`；按 claude-style 默认坡度：≤40% calm 绿（浅 `#46784e` / 暗 `#6faf73`）→ 62% amber（`#af784e` / `#cb936c`）→ ≥80% hot 红（`#af514d` / `#d5746a`），段内用 `color-mix(in oklch)` 平滑过渡；文字与 SVG 环 `_fill` 同色，track 保持原边框色。切换明暗主题时自动重算。
- **缓存命中率**：usage 胶囊第二段（`缓存命中 X%`）按 claude-style 默认坡度着色：<90% 红 → 90/92/94/96/98/99% 依次红→橙→黄→青绿→浅绿→绿（浅色 `#af514d/#af784e/#8b6d42/#779756/#6da173/#46784e`，暗色 `#d5746a/#cb936c/#c09f66/#b0c988/#a2dda4/#6faf73`），阈值间 `color-mix(in oklch)` 平滑过渡。
- **输出速度 tok/s**：activity 胶囊第二段按速度分档着色（红→橙→黄→青绿→浅绿→绿）：<20 / 20–40 / 40–70 / 70–100 / 100–130 / ≥130 tok/s；78 tok/s 落在黄→青绿过渡段。
- 这两段用**文本裁剪渐变**实现（不改宿主 DOM）：JS 用 Range 量出第二段文字在 label 内的像素区间，给 label 写 `linear-gradient(90deg, base 0..x1, ramp x1..x2, base x2..100%)` + `background-clip:text`，第一段/分隔符保持原色；Observer 监听字符/布局/窗口变化重算，主题关闭时清理属性与内联样式。
- 主题关闭时清理全部 `data-dsh-jing-effort-tier` / `data-dsh-jing-context-tier` / `data-dsh-jing-stat` / `data-dsh-jing-stat-tier` 与内联变量。

## Secondary 强调色

- `--dsh-jing-secondary-accent` token：固定取当前调色板 `secondary` 种子（浅色 `#3464A4/#644BB4/#7A72B8`、深色同种子），并按所在表面做 4.5:1 对比度修正；浅色下与 link 同为 secondary 派生（大致相同），深色下不再切到 accent（例如深海蓝深色 secondary≈`#527BB2`，而 link 为 `#4AB3D6`）。
- 以下五处从 link 切到 `--dsh-jing-secondary-accent`：思考展开正文左侧 2px 竖线、思考行内代码 chip（浅色背景/边框 secondary 9%/26%，深色宿主 inline-code 本就来自 secondary）、推理等级 `High`、输入卡底栏统计/触发图标（`[data-composer-stat] svg` 与 dock `_trigger` svg）、侧栏激活会话/导航项左侧 2px 竖条（`[data-row-key^="session:"][aria-selected="true"]::before` 与 `[aria-current="page"]::before`）、顶部对话/轨迹激活标签文字与 2px 下划线（`[class*="_tabs"] [class*="_tabActive"]` 及 `_viewsMoreActive`）、输入卡聚焦边框与顶部 1px 线性高光（cover 所有 composer card/hero/conversation pill 的 `:focus-within` 边框与 `::before` 高光，替换原 link/border-selected）。
- 其余 link 用途（焦点边框/顶线、激活左竖条、画布 wash/微光、思考块外其他强调、Medium 混色等）保持不变；暖金与发送按钮色职责不变。

## 运行行字号与冷光

- `[data-dsh-jing-composer-status]` 字号 12→`var(--dsh-content-font-size, 14px)`（默认 14px），行高 20→22px，min-height 26→28px；运行行文字 `.dsh-jing-composer-status-text` 恢复**流光**：用运行色 `--dsh-jing-running-color` 做 105° 线性渐变（38%–62% 中段掺 45% 白高光）+ `background-clip:text` + 260% 背景 2.2s 循环扫过；`prefers-reduced-motion` 下关闭动画并回退纯色。

## 运行状态颜色设置

- 偏好 `runningColor`: `brand`（默认，发送按钮色）/ `link`（链接色）/ `warm`（暖金色）/ `secondary`（次文字）；设置页「输入框」分组有「运行状态颜色」四段选择，保存到 Host prefs（浏览器缓存键 `oh-my-jing:prefs`），立即生效；旧值/缺省 `theme` 自动归一到 `brand`。
- `body[data-dsh-jing-running-color]` 与 CSS 变量 `--dsh-jing-running-color` 统一驱动运行行：状态文字 `[data-dsh-jing-composer-status]`、`[class*="_runningIcon"]`（深海蓝鲸尾 currentColor）以及 violet/nocturne 的星轨/弦月 `::before` 蒙版背景色，图标与文字始终同色。
- `brand` 取 `--dsw-alias-button-primary-fill`（明暗均由顶层 `secondary` 种子派生），`link` 取 `--dsw-alias-link`（浅色来自 `secondary`、暗色来自 `accent`，有意区分），`warm` 取 `--dsw-alias-state-warn-label`（来自 `warm` 种子），`secondary` 取 `--dsw-alias-label-secondary`（来自各模式 `secondaryText` 次文字色，不是顶层 `secondary` 种子）；关闭主题时移除 body 属性。Dock 色阶来自 `design.dock`（非种子），Monitor Canvas/底栏/气泡/代码块/字体等均走 CSS 变量或携带主题签名的重绘路径。

## 用户消息气泡

- 变量由 `theme.config.js` 的 `styles.bubble.light/dark` 按主题提供，运行时生成当前主题的 `body[data-oh-my-jing]` / `[data-ds-dark-theme]` 变量（`--dsh-jing-bubble-bg/border/text/code-bg/accent`），不按 palette id 写 CSS 选择器：
  - sapphire 暗色 `#131e36` / 边 `#284575` / 字 `#b6becc`（与主题主文字同亮度） / 行内码底 `#0b1222`；浅色 `#e1ecf9` / `#bdd4ee` / `#121726` / `rgba(27,39,75,.08)`；金 `#D0A150`。
  - violet 暗色 `#1b1333` / `#3f2e73` / 字 `#c1bbd2` / `#100a20`；浅色 `#eae3fa` / `#d0c2f0` / `#110b22` / `rgba(30,20,56,.08)`；金 `#ECA938`。
  - nocturne 暗色 `#161b38` / `#3a3f73` / 字 `#bbc2d2` / `#0d1024`；浅色 `#e4e8fa` / `#c5cce8` / `#121429` / `rgba(31,36,77,.08)`；金 `#D9BE7A`。
- 样式：`[data-message-bubble]` `max-width` 由父栈 `div:has(> [data-message-bubble])` 限 78%（与宿主 `userStack` 70.2% 兼容），右对齐；`padding:10px 14px`、1px 边框、圆角 `10px 10px 2px 10px`、`font-size: var(--dsh-content-font-size, 14px)`、`line-height: 1.6`、`box-shadow:none`；**左上角**（避免长消息右下折叠/切角遮挡）叠加 12×12px、2px 暖金 L 形角标：`::after` 贴左上圆角（`border-top-left-radius:10px`，只画 top/left 2px，取该主题调色板 `warm` 金色），作为气泡内的唯一金色亮点。
- 行内代码：`[data-message-bubble] code` padding 1px 5px、圆角 4px、底色 `--dsh-jing-bubble-code-bg`；`pre code` 回退透明/无内边距。注意：当前宿主 `conversation.user.text` 是纯文本渲染（反引号原样显示，不生成 `<code>`），该规则在宿主渲染 code 节点时生效；测试里用合成 code 节点校验样式。

**浅色过程行文字**：浅色模式下 `[data-chat-flow]` 内的 `[data-disclosure-row]`、`[data-turn-process]`、`[data-process-activity]` 前景色从 `label-tertiary` 提到 `label-secondary`（思考/运行命令/读取图片等行文字更深，深色模式不变）。

## 浅色氛围

「带色温画布 + 白瓷/磨砂玻璃 + 淡彩留白」：

- 浅色变量由 `theme.config.js` 的 `styles.light` 提供并在运行时写入当前主题的 `body[data-oh-my-jing]:not([data-ds-dark-theme])`：`--dsh-jing-light-wash-1/2`、`--dsh-jing-light-dot`、`--dsh-jing-light-border`、`--dsh-jing-light-highlight`、`--dsh-jing-light-glass`、`--dsh-jing-light-sidebar`、`--dsh-jing-light-panel-solid`、`--dsh-jing-light-art`。三套主题：sapphire wash `rgba(74,179,214,.17)` / `rgba(52,100,164,.10)`；violet wash `rgba(200,70,212,.12)` / `rgba(100,75,180,.10)`；nocturne wash `rgba(93,156,236,.14)` / `rgba(122,114,184,.10)`；sidebar glass `rgba(196,221,243,.62)` / `rgba(223,207,246,.62)` / `rgba(204,218,246,.62)`。
- 会话根 `[data-phase]:has(> header)` 去掉顶部两团放射状淡彩光球，保留平直主题轻染（`linear-gradient` link 10%/6%/10%）；四层径向 wash 在 `[data-conversation-content][variant="main"]` 层（尺寸/位置见上文「扁平化与层次约束」）；输入区 `[data-composer-seat]` 改为**透明 + `backdrop-filter: blur(20px)`**（无主题混色底/饱和度，`::before` 渐隐 `none`），让画布轻染从输入卡下方无缝透出，消除底部灰色/偏蓝色矩形接缝；主内容 `[variant="main"]::before` 加 20px 主题微点阵（1px 点，椭圆 mask 72%×54% at 50% 32% 渐隐）；主内容 `::after` 与侧栏根 `::after` 加主题线绘（mask，`background-color: var(--dsw-alias-link)`）：sapphire 鲸尾+水波（新自绘 SVG）、violet 星轨+四芒星、nocturne 弦月+五线谱音符；主内容 opacity `.24`、**右下角面板外背景**（mask `right 28px bottom 148px`、`340px auto`，上移避开底部全宽输入区 seat 的遮挡），侧栏 opacity `.22`（mask 右下 `300px auto`）；浅色线稿 `stroke-width` 为 3.2（外层线稿不画在对话列/面板内）。侧栏外层列 `background-image: none`（`--dsw-alias-bg-base` 平涂，无底部淡彩/点阵）；侧栏根使用主题色磨砂玻璃底（由 `--dsh-jing-light-sidebar` 提供：sapphire `rgba(196,221,243,.62)` / violet `rgba(223,207,246,.62)` / nocturne `rgba(204,218,246,.62)`）+ `blur(20px) saturate(180%)` + `inset -1px 0 0` 右侧描边；`background-image: none`，无 sheen/顶光。
- 会话面板 `.dsh-jing-flow-panel`：浅色毛玻璃背景色 `rgba(255,255,255,.48)`（`--dsh-design-panel-light-bg`）+ backdrop-filter（`--dsh-design-panel-light-filter`，`blur(24px) saturate(180%)`）+ 1px 暖边（`--dsh-jing-light-border`）；`background-image: none`、`box-shadow: none`。背景淡彩/点阵与线绘可透出。
- 顶部标题栏：扁平玻璃（浅色 `rgba(255,255,255,.54)`）`blur(24px) saturate(180%)` + 纯平 link 3%→2% 淡染 + 1px 实线底边；标题栏下方 24px `::after` 做 blur12 顶部模糊渐隐；无径向光球、无阴影。窗口顶部 2px 线性光条由全局 `body[data-oh-my-jing]::before` 提供，不在 header 内画 `::before`。英雄输入卡、对话内联输入胶囊、提问卡使用浅色磨砂亚克力 `rgba(255,255,255,.76)` + `blur(20px) saturate(180%)`；focus 仅边框（secondary accent）+ 顶部 1px 线性高光，无 3px 光环。菜单 surface 浅色 `rgba(255,255,255,.78)` + 白色顶部内高光；浅色粘性思考表头/运行行透明 + backdrop-filter（`--dsh-design-sticky-light-filter`），不支持时回退 `--dsh-jing-light-panel-solid`。
- **浅色混合代码块（Dark Hybrid Code Block）**：外壳保持明亮，围栏代码块使用主题色相暗色终端模块——sapphire 代码体 `#0D111D` / banner `#132130`（边框 `rgba(74,179,214,.32)`），violet `#0D0915` / `#1D0C21`（`rgba(200,70,212,.32)`），nocturne `#0E0F1F` / `#18192D`（`rgba(93,156,236,.32)`）；8px 圆角、1px 主题色实线边框、零阴影/无顶部 glow（浅色 Dark Hybrid 变量在 `[data-code-wrap]` 局部覆写）；正文柔和冷白与粉彩语法色沿用暗色代码块 token（在 `[data-code-wrap]` 作用域覆写 `--dsw-alias-markdown-code-block(-banner)` 与 `--shiki-*`，不影响右侧预览等其它区域）。思考 compact markdown 原本 `.compact pre, .compact pre :is(code, span) { color: inherit !important }` 会把语法色压成思考灰字；现针对 `[data-variant="think"] [data-code-wrap]` 以 `!important` 恢复冷白前景与 9 类 token 色，深底浅字可读。思考区行内代码改为浅色高对比 chip：`color: var(--dsw-alias-label-primary)`、背景 `color-mix(link 9%, #FFFFFF)`、边框 `color-mix(link 26%, transparent)`、白色内高光；普通消息行内代码仍走原浅色 token。思考区**非代码正文**（compact markdown）使用 `color-mix(label-primary 72%, label-secondary 28%)` 的深墨，在磨砂面板上更清晰；代码块/行内代码规则优先于该继承色。暖金仍由 `state-warn-*` 徽章/文字承担。
**右侧文件预览**：`--dsw-alias-bg-document-preview` 全局映射为 `--dsh-jing-flow-bg`；并在 `body[data-oh-my-jing] [data-sidebar-right-panel], body[data-oh-my-jing] [data-document-preview]` 作用域内把 `--dsw-alias-bg-base` / `--dsw-alias-bg-layer-1` 重绑到 `--dsh-jing-flow-bg`（右侧栏面板底、代码/文本预览底、Markdown 预览底、Source/Html 预览底、PDF/Office 预览底统一与对话列面板同色；主画布 bg-base 不受影响）。

**对话列 `[data-chat-flow]` 面板**用 token `--dsh-jing-flow-bg`：**浅一档中性黑 / 近白**——暗色 `mix(background, surface, 0.45)`：sapphire `#0F1115` / violet `#0F0C15` / nocturne `#0E1017`；亮色基础色为 `background` `#DDE3EE` / `#E1DCEC` / `#E0E2EC`、`surface` `#ECF0F7` / `#EEECF6` / `#EDEEF7`；外层画布 `--dsw-alias-bg-base` 用 `L.background`（`#DDE3EE` / `#E1DCEC` / `#E0E2EC`），对话列/预览用 `mix(background, surface, 0.40)`（`#E3E8F2` / `#E6E2F0` / `#E5E7F0`，比画布略亮、白色再压暗）；浅色侧栏 `mix(background, secondary, 0.12)`：`#C9D4E5` / `#D2CBE5` / `#D4D5E6`。面板不再画在对话列自身上，而是由 `installFlowPanel` 在列前插入一个 `position:absolute` 的兄弟层 `.dsh-jing-flow-panel`（对齐列的 layout box：`background` + `1px border` + `border-radius:18px`，`pointer-events:none`；`ResizeObserver` 同帧跟随列高，`place()` 用列 `getBoundingClientRect().top - translateY` 取布局位置，不受 chat-follow 滑入变换影响），列本身只保留 `padding:16px 28px 20px` + `margin-bottom:24px` + 透明 1px 边框（选择器 `[data-chat-flow]:not([data-step-process-content])` 排除过程组内容行）。这样流式思考展开尚未封顶、列做 `translateY` 滑入且运行行做反向补偿时，卡片底边保持不动，不会随内容增长反复向下弹出。次要文字、链接、金色警示同时以底色、对话面板和侧栏为背景做 `ensureContrast`（`ensureOnBoth` / `ensureOnAll`，浅色侧栏与深色深蓝侧栏都校验）；`[data-chat-running][data-dsh-jing-pin]` 运行行与展开思考的粘性表头使用透明背景 + backdrop-filter（design sticky 暗/浅滤镜）；不支持 backdrop-filter 时回退 `--dsh-jing-panel-surface` / `--dsh-jing-light-panel-solid`；卡片/输入面（`surface`）`#181B22` / `#181420` / `#161A24`；浮层（`darkSurface`）`#15181E` / `#1A1624` / `#181C27`。
- 文字保证会话流清晰，但主文字不用纯白（约 10–11 对比）：主文字 `#B6BECC` / `#C1BBD2` / `#BBC2D2`；次文 `#98A1AF` / `#9F97B6` / `#9BA3B7`（约 7–8 对比）。
- 主题色作点缀：三套都用 `darkFilled: true`，暗色主按钮/开关/复选框/选中 = 主题饱和色 + 白字（保证对比 ≥4.5：sapphire `#3464A4`、violet `#644BB4`、nocturne 调整后 `#746CAF`），`label-primary-foreground` 明暗都为白；链接、焦点环、侧栏/选中背景的强调色、用户气泡微染用亮强调色（`#4AB3D6` / `#C846D4` / `#5D9CEC`）。
- **代码块与展开行动内容**：暗色代码体 `mix(D.background, p.primary, 0.28)`：sapphire `#0D111D` / violet `#0D0915` / nocturne `#0E0F1F`；banner `mix(dCode, p.accent, 0.10)`：`#132130` / `#1D0C21` / `#18192D`；行内代码 `mix(D.background, p.secondary, 0.30)`：`#152439` / `#241B3E` / `#2A2840`。暗色 `[data-code-wrap]` 为 8px 圆角（`design.codeBlock.radius=8`）、1px 主题色边框、无顶光/无阴影（`box-shadow: none`）；header 略亮一档、底部分隔线、语言/操作文字用 `--dsh-jing-code-header-text`；代码区 padding 12px 22px 18px。Shiki 语法变量按主题覆写：正文柔和冷白（sapphire `#DCE6F5` / violet `#E7E0F5` / nocturne `#DFE7F5`），关键字用主题粉彩蓝/紫/靛（`#93C7FF` / `#D6B4FF` / `#A8B9FF`），函数 `#7FD2EC` / `#E7A6EE` / `#9BC8F5`，字符串与常量留给暖金（如 sapphire `#D9B06A` / `#E2BC7F` / `#EBCB96`），注释用带色雾灰（`#7E90AD` / `#9186A8` / `#8090AC`）。亮色代码块保持原淡染不变；`[data-variant="others"/"bash"] pre` 边框仍 1px `border-l2`。
- 金色 `warm: #D0A150 / #ECA938 / #D9BE7A` 映射到 `state-warn-*`（文字对比用 `ensureContrast` 修正到 ≥4.5）作为徽章/提醒类点缀（如「暂未响应」徽标、警告文字）；error/success/done 等语义色仍保留宿主。
- **亮色**：主按钮/品牌色用主题次色（保证白字 ≥4.5：`#3464A4` / `#644BB4` / `#746CAF`），开关、激活配色卡边框、链接用主题色/强调色；浅底/卡片/次文对比修正保持不变。

## 映射到 DSH 主题 token

通过 `ctx.theme.overrideTokens('oh-my-jing', buildThemeTokens(palette))` 覆盖 `--dsw-alias-*` 与 `--dsw-specific-*`，并额外提供自定义变量 `--dsh-jing-flow-bg`（每个值都给 `{ light, dark }` 对，宿主主题层按明暗取值）：

- 表面：`bg-base`、`bg-layer-1/2/3`、`card-fill(-hover)`、`bg-module-platform`、`sidebar-fill`、`sidebar-nav-item-active(-accent)`、markdown 代码块/行内代码/tag/citation/placeholder、`specific-bubble(-highlight)`、`specific-input-major`、`specific-selector`、`menu-surface-fill`/`specific-menu`。
- 文本：`label-primary`、`label-primary-bluish`、`label-secondary`、`label-tertiary`、`label-caption`、`label-dimmed`、`link`。
- 边框：`border-l1`–`l4`、`border-l2-darkmode-thin`、`border-selected`、`appearance-selected-border`。
- 品牌与按钮：`brand-primary`、`brand-text`、`brand-primary-invert`、`brand-primary-new-color…`、`button-primary-fill/hover/dimmed`、`button-contrast-fill`、`button-info-fill/hover`、`button-ghost-active-fill/hover/border`、`button-floating-fill/hover`、`button-elevated-fill`。
- 交互与其它：`interactive-bg-hover/active/hover-accent/hover-solid`、`state-business-primary/tertiary`、`state-warn-label/primary/secondary/tertiary`（金色点缀）、`trajectory-accent`、`hovercard-*`、`tooltip-*`、`toast-*`。

**不覆盖**宿主语义状态色里的 error / success / done / diff 等、代码高亮、图表、滚动条与遮罩；`state-warn-*` 用金色映射作提醒/徽章点缀（暖金本就是色板的 Alert Highlights 角色）。

品牌色与按钮极性：明暗主按钮均为**主题饱和色 + 白字**（`darkFilled: true`，`label-primary-foreground` 明暗均为白）：明暗都用主题顶层 `secondary` 种子经 `ensureContrast(secondary, white, 4.5)`；`darkFilled=false` 时暗色仍用 `dark.primaryText` 作 brand。`light/dark.primaryButton`、`secondaryButton` 保留为 schema 兼容字段，不驱动 brand。强调色 `accent` 用于暗色链接、焦点环（`state-business-primary`）、选中/激活强调与高亮；浅色链接用主题次色经 `ensureContrast`；accent 不作浅底正文/链接色。

## 对比度修正（相对原始色板）

原始色板有多处不满足 WCAG AA，映射时用 `ensureContrast()` 自动调整（主色观感不变）：

| 项 | 原始问题 | 处理与结果（浅色/暗色） |
|---|---|---|
| 次要文字 `label-secondary` | 浅底 3.62 / 4.14 / 3.43（< 4.5）；violet 暗底 4.22 | 同时以底色和 flow 面板为背景压深/提亮到 ≥4.5：浅色 `#5E6F8E` / `#756A91` / `#6B708B`，暗色 `#98A1AF` / `#9F97B6` / `#9BA3B7` |
| 浅色链接 / 次级按钮 | nocturne `#7A72B8` 白字仅 4.26，浅底/面板上不足 | `ensureContrast(secondary, white/flow/base, 4.5)`：品牌按钮 `#3464A4` / `#644BB4` / `#746CAF`；浅色链接 `#3464A4` / `#644BB4` / `#6E67A6` |
| 暗色链接 / 焦点 | 部分 accent 对比不足 | `ensureOnBoth(accent, dFlow, dbg, 4.5)`：`#4AB3D6` / `#C846D4` / `#5D9CEC` |
| info 按钮 | 白字对比不足 | secondary 调整到白字 ≥4.5 |
| 金色 `warmAccent` | 浅底 1.69–2.20 | 不作文字/链接色；仅装饰/徽章 |
| 暗色层级 | `surface` 与 `background` 仅 1.11–1.22 | 用 `border-l*` 与 `layer-2/3` 撑出层次 |
| 暗色按钮极性 | violet 暗色次按钮比主按钮更黑 | 三套统一 `darkFilled`：暗色主按钮 = 主题饱和色 + 白字（sapphire `#3464A4` 5.99、violet `#644BB4` 6.55、nocturne 调为 `#746CAF` 4.66） |
| 金色警示/徽章 | 浅底上金 #D0A150 等对比不足 | `state-warn-label` 用 `ensureOnBoth(warm, flow, base, 4.5)`：浅色 `#876934` / `#8E6522` / `#7C6C45`，暗色 `#D0A150` / `#ECA938` / `#D9BE7A` |
