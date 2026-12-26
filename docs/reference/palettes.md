# 配色方案（M2）

> 2026-12-25 接入。种子色来自用户提供的三套角色配色参考（`deepseek` / `gemini` / `kimi`，由 Gemini 生成；命名沿用目录名，参考图只作设计参考、不进仓库）。三套替代此前规划的深海 / 海沫 / 虎鲸 / 粉豚四候选，**默认「深海蓝」**。中央配置源是 `theme.config.js`（`fonts`/主题顺序）+ `themes/<id>.js`（每套主题的 `light/dark/styles`），经 `node scripts/build-client.mjs` 内联进 `client.js`；运行时由 `buildThemeTokens()` 推导 token、`buildPaletteStyleCss()` 生成当前主题的明暗/代码块/气泡/运行图标样式。新增主题只改配置并重新构建，不再写按 palette id 的 CSS。

## 三套方案

| id | 名称 | 主色 | 次色 | 强调 | 暖点 | 浅底 | 深底 | 中性 |
|---|---|---|---|---|---|---|---|---|
| `deepseek`（默认） | 深海蓝 / Deep Sapphire | `#1B274B` | `#3464A4` | `#4AB3D6` | `#D0A150` | `#DDE3EE` | `#07080B` | `#6E82A5` |
| `gemini` | 星界紫 / Celestial Violet | `#1E1438` | `#644BB4` | `#C846D4` | `#ECA938` | `#E1DCEC` | `#08060C` | `#7B7099` |
| `kimi` | 夜曲蓝 / Nocturne Blue | `#1F244D` | `#7A72B8` | `#5D9CEC` | `#D9BE7A` | `#E0E2EC` | `#07080C` | `#7E84A3` |

每套另含明/暗各一份 `background / surface / primaryText / secondaryText / primaryButton / secondaryButton / accent / divider`，直接对应原始 palette JSON 的 `uiApplication`；暗色表面（`darkSurface`）用于浮层/提示（hovercard/tooltip/toast）底色。


**扁平化收尾（2026-12-25 晚，按用户提供的扁平 CSS 逐项落地；覆盖下文更早的光晕/模糊投影记录）**

- **窗口顶线**：`body[data-oh-my-jing]::before` 固定全宽 2px 线性光条（transparent → link 65% → link 45%/白 55% → link 65% → transparent），替换 header 内的 `::before` 顶光。
- **顶部接触模糊**：浅/暗 `header[data-window-drag]::after` 位于标题栏下方 24px（`top:100%`），`backdrop-filter: blur(12px) saturate(140%)` + 向下 mask 渐隐 + 渐变到 `bg-base`（与底部 seat 渐隐对称）；header 本体仍零阴影/无径向，滚动内容经过标题栏下缘时柔和模糊淡出。
- **根画布**：**画布微光已加回（2026-12-25 晚，用户反馈变单调）**——浅色 root 保留平直 `linear-gradient(link 10%/6%/10%)` 微染，在 `[data-conversation-content][variant="main"]` 层恢复四层径向 wash（顶部 60%×48%、右上 42%×38%、右下 58%×54%、左下 52%×50%）；暗色 root 恢复左侧微光（link 9% + glow1 50%），content 恢复顶部三团径向 glow（link 16% / glow1 / glow2）；微光放在内容层，标题栏仍保持纯平淡染+顶线；保留 20px 点阵与首屏/面板外右下角线绘。
- **侧栏**：外层列 `background-image:none`（去掉底部极光与点阵），根玻璃仅保留主题色平涂 + backdrop blur，无 sheen/顶光，`box-shadow: inset -1px 0 0` 1px 右侧实线；右下角线绘保留。激活会话行 `[data-row-key^="session:"][aria-selected="true"]` 与 `[aria-current="page"]` 加 2px 左侧 link 强调竖条。
- **会话面板/问题卡**：`box-shadow:none`、`background-image:none`，只留 1px 实线边框 + 玻璃底色/模糊（浅色 `.48` + blur24，暗色 `bg-layer-2 58%` + blur24）；不再有扩散投影、内高光/径向 glow。
- **输入卡/内联胶囊**：静态 `box-shadow:none`，只留 1px 边框 + 玻璃底；focus 仅改 `border-color: var(--dsw-alias-link)` 并在顶部居中显示 1px 线性渐变强调线（`::before`，左右 16% 淡出）；暗色 22px focus 光晕与浅色 3px focus 环全部移除。
- **代码块**：暗/浅均改 8px 圆角、1px 主题色实线边框（`border:1px solid var(--dsh-jing-code-border)`）、`box-shadow:none`、`box-sizing:border-box`；去掉顶部 glow 与 0 8px 24px 投影；header 底边仍 1px 主题色；浅色 Dark Hybrid 与语法 token 不变。
- **等待徽标 `.dsh-jing-wait-badge`**：加 1px 暖色边框（warn 35% 透明）、4px 圆角、14px 行高，保留 16% 低透明底色。
- **思考卡**：展开态 `[data-variant="think"][data-expanded] [class*="_thinkBody"]` 左侧加 2px link 竖线（72% 透明），padding-left 22→20px（手机 16→14px，总缩进不变）。
- **空状态点阵/线绘**：仍沿用现有 20px 点阵与三套线绘（二维平面、无模糊），未切到哈基米示例里的 28px 线网格；如需线网格可再替换。

**暗色：真黑底 + 主题点缀（2026-12-25，参考用户提供的 Gemini「True Black / OLED」设计稿）**

- 三套暗色统一以近黑为底，不再整片铺主题色，并区分四层：主会话画布（`bg-base`，`ConversationRoot` 用它）近黑 `#07080B` / `#08060C` / `#07080C`；侧栏用调色板主色淡染的深蓝 `mix(background, primary, 0.30)`（用户反馈偏蓝后压暗到仅与主画布略微分隔）：deepseek `#0D111E` / gemini `#0F0A19` / kimi `#0E1020`（浅色侧栏仍为 `mix(background, secondary, 0.12)`）；**运行图标（「深度求索中」小鲸尾）**：`applyFeatures` 在 `body` 上写 `data-dsh-jing-palette`；深海蓝保留宿主鲸尾（原动画），星界紫/夜曲蓝用 `[data-chat-running] [class*="_runningIcon"]::before` 的 SVG 蒙版分别画空心四角星与空心月牙（月牙为凸月/接近满月的月相，`fill='none'`、`stroke-width='1'` 线稿，统一与鲸尾相同的 1 单位线宽），图标颜色统一取 `--dsw-alias-link`（鲸尾也改取 link 色）：星界紫暗 `#C846D4` / 亮 `#644BB4`，夜曲蓝暗 `#5D9CEC`；配轻量 twinkle / float 动画，`prefers-reduced-motion` 下关闭；原鲸尾子节点隐藏。

**输入卡底栏动态配色（2026-12-25 晚，类似 claude-style）**

- **推理等级**：`installDockColors()` 观察 `[data-composer-card] [class*="_triggerEffort"]` 文本（Low/Medium/High/Max，中英文关键词均可），打 `data-dsh-jing-effort-tier`；颜色取主题 token：Low = `label-secondary`、Medium = link 60% + tertiary 40%、High = `link`、Max = `state-warn-label`（暖金，各主题自动换色）。字体仍 500，不改布局。
- **上下文百分比/环**：观察 `[data-composer-dock] [class*="_trigger"][aria-label*="%"]` 的百分比，写 `--dsh-jing-context-ink` / `--dsh-jing-context-graphic` 与 `data-dsh-jing-context-tier`；按 claude-style 默认坡度：≤40% calm 绿（浅 `#46784e` / 暗 `#6faf73`）→ 62% amber（`#af784e` / `#cb936c`）→ ≥80% hot 红（`#af514d` / `#d5746a`），段内用 `color-mix(in oklch)` 平滑过渡；文字与 SVG 环 `_fill` 同色，track 保持原边框色。切换明暗主题时自动重算。
- **缓存命中率**：usage 胶囊第二段（`缓存命中 X%`）按 claude-style 默认坡度着色：<90% 红 → 90/92/94/96/98/99% 依次红→橙→黄→青绿→浅绿→绿（浅色 `#af514d/#af784e/#8b6d42/#779756/#6da173/#46784e`，暗色 `#d5746a/#cb936c/#c09f66/#b0c988/#a2dda4/#6faf73`），阈值间 `color-mix(in oklch)` 平滑过渡。
- **输出速度 tok/s**：activity 胶囊第二段按速度分档着色（红→橙→黄→青绿→浅绿→绿）：<20 / 20–40 / 40–70 / 70–100 / 100–130 / ≥130 tok/s；78 tok/s 落在黄→青绿过渡段。
- 这两段用**文本裁剪渐变**实现（不改宿主 DOM）：JS 用 Range 量出第二段文字在 label 内的像素区间，给 label 写 `linear-gradient(90deg, base 0..x1, ramp x1..x2, base x2..100%)` + `background-clip:text`，第一段/分隔符保持原色；Observer 监听字符/布局/窗口变化重算，主题关闭时清理属性与内联样式。
- 主题关闭时清理全部 `data-dsh-jing-effort-tier` / `data-dsh-jing-context-tier` / `data-dsh-jing-stat` / `data-dsh-jing-stat-tier` 与内联变量。

**Secondary 强调色迁移（2026-12-25 晚）**

- 新增 `--dsh-jing-secondary-accent` token：固定取当前调色板 `secondary` 种子（浅色 `#3464A4/#644BB4/#7A72B8`、深色同种子），并按所在表面做 4.5:1 对比度修正；浅色下与 link 同为 secondary 派生（大致相同），深色下不再切到 accent（例如深海蓝深色 secondary≈`#527BB2`，而 link 为 `#4AB3D6`）。
- 以下五处从 link 切到 `--dsh-jing-secondary-accent`：思考展开正文左侧 2px 竖线、思考行内代码 chip（浅色背景/边框 secondary 9%/26%，深色宿主 inline-code 本就来自 secondary）、推理等级 `High`、输入卡底栏统计/触发图标（`[data-composer-stat] svg` 与 dock `_trigger` svg）、侧栏激活会话/导航项左侧 2px 竖条（`[data-row-key^="session:"][aria-selected="true"]::before` 与 `[aria-current="page"]::before`）、顶部对话/轨迹激活标签文字与 2px 下划线（`[class*="_tabs"] [class*="_tabActive"]` 及 `_viewsMoreActive`）、输入卡聚焦边框与顶部 1px 线性高光（cover 所有 composer card/hero/conversation pill 的 `:focus-within` 边框与 `::before` 高光，替换原 link/border-selected）。
- 其余 link 用途（焦点边框/顶线、激活左竖条、画布 wash/微光、思考块外其他强调、Medium 混色等）保持不变；暖金与发送按钮色职责不变。

- 运行行字号/冷光（2026-12-25 晚）：`[data-dsh-jing-composer-status]` 字号 12→`var(--dsh-content-font-size, 14px)`（默认 14px），行高 20→22px，min-height 26→28px；镜像文字 `.dsh-jing-composer-status-text` 恢复**流光**：用运行色 `--dsh-jing-running-color` 做 105° 线性渐变（38%–62% 中段掺 45% 白高光）+ `background-clip:text` + 260% 背景 2.2s 循环扫过；`prefers-reduced-motion` 下关闭动画并回退纯色。
**运行状态颜色设置（2026-12-25 晚）**

- 偏好 `runningColor`: `brand`（默认，发送按钮色）/ `link`（链接色）/ `warm`（暖金色）/ `secondary`（次文字）；设置页「输入框」分组有「运行状态颜色」四段选择，保存到 `oh-my-jing:prefs`，立即生效；旧值/缺省 `theme` 自动归一到 `brand`。
- `body[data-dsh-jing-running-color]` 与 CSS 变量 `--dsh-jing-running-color` 统一驱动运行行：状态文字 `[data-dsh-jing-composer-status]`、宿主/镜像 `[class*="_runningIcon"]`（深海蓝鲸尾 currentColor）以及 gemini/kimi 的星轨/弦月 `::before` 蒙版背景色，图标与文字始终同色。
- `brand` 取 `--dsw-alias-button-primary-fill`（明暗均由顶层 `secondary` 种子派生），`link` 取 `--dsw-alias-link`（浅色来自 `secondary`、暗色来自 `accent`，A 阶段有意区分），`warm` 取 `--dsw-alias-state-warn-label`（来自 `warm` 种子），`secondary` 取 `--dsw-alias-label-secondary`（来自各模式 `secondaryText` 次文字色，不是顶层 `secondary` 种子）；关闭主题时移除 body 属性。2026-12-26 审计确认：Dock 色阶来自 `design.dock`（非种子），Monitor Canvas/底栏/气泡/代码块/字体等均走 CSS 变量或携带主题签名的重绘路径。

**用户消息气泡（2026-12-25 晚，扁平 + 金色角标）**

- 变量由 `theme.config.js` 的 `styles.bubble.light/dark` 按主题提供，运行时生成当前主题的 `body[data-oh-my-jing]` / `[data-ds-dark-theme]` 变量（`--dsh-jing-bubble-bg/border/text/code-bg/accent`），不再按 palette id 写 CSS 选择器：
  - deepseek 暗色 `#131e36` / 边 `#284575` / 字 `#b6becc`（与主题主文字同亮度） / 行内码底 `#0b1222`；浅色 `#e1ecf9` / `#bdd4ee` / `#121726` / `rgba(27,39,75,.08)`；金 `#D0A150`。
  - gemini 暗色 `#1b1333` / `#3f2e73` / 字 `#c1bbd2` / `#100a20`；浅色 `#eae3fa` / `#d0c2f0` / `#110b22` / `rgba(30,20,56,.08)`；金 `#ECA938`。
  - kimi 暗色 `#161b38` / `#3a3f73` / 字 `#bbc2d2` / `#0d1024`；浅色 `#e4e8fa` / `#c5cce8` / `#121429` / `rgba(31,36,77,.08)`；金 `#D9BE7A`。
- 样式：`[data-message-bubble]` `max-width` 由父栈 `div:has(> [data-message-bubble])` 限 78%（与宿主 `userStack` 70.2% 兼容），右对齐；`padding:10px 14px`、1px 边框、圆角 `10px 10px 2px 10px`、`font-size: var(--dsh-content-font-size, 14px)`、`line-height: 1.6`、`box-shadow:none`；**左上角**（避免长消息右下折叠/切角遮挡）叠加 12×12px、2px 暖金 L 形角标：`::after` 贴左上圆角（`border-top-left-radius:10px`，只画 top/left 2px，取该主题调色板 `warm` 金色），作为气泡内的唯一金色亮点。
- 行内代码：`[data-message-bubble] code` padding 1px 5px、圆角 4px、底色 `--dsh-jing-bubble-code-bg`；`pre code` 回退透明/无内边距。注意：当前宿主 `conversation.user.text` 是纯文本渲染（反引号原样显示，不生成 `<code>`），该规则在宿主渲染 code 节点时生效；测试里用合成 code 节点校验样式。

**浅色过程行文字**：浅色模式下 `[data-chat-flow]` 内的 `[data-disclosure-row]`、`[data-turn-process]`、`[data-process-activity]` 前景色从 `label-tertiary` 提到 `label-secondary`（思考/运行命令/读取图片等行文字更深，深色模式不变）。

**浅色氛围（2026-12-25 按哈基米建议加入）**：不再只有平铺浅底，改为「带色温画布 + 白瓷/磨砂玻璃 + 淡彩留白」：

- 浅色变量由 `theme.config.js` 的 `styles.light` 提供并在运行时写入当前主题的 `body[data-oh-my-jing]:not([data-ds-dark-theme])`：`--dsh-jing-light-wash-1/2`、`--dsh-jing-light-dot`、`--dsh-jing-light-border`、`--dsh-jing-light-highlight`、`--dsh-jing-light-glass`、`--dsh-jing-light-sidebar`、`--dsh-jing-light-panel-solid`、`--dsh-jing-light-art`（旧的 `light-panel/shadow/shadow-card/composer-shadow/art-color` 已删除，不再写入样式）。三套主题：deepseek wash `rgba(74,179,214,.17)` / `rgba(52,100,164,.10)`；gemini wash `rgba(200,70,212,.12)` / `rgba(100,75,180,.10)`；kimi wash `rgba(93,156,236,.14)` / `rgba(122,114,184,.10)`；sidebar glass `rgba(196,221,243,.62)` / `rgba(223,207,246,.62)` / `rgba(204,218,246,.62)`。
- 会话根 `[data-phase]:has(> header)` 去掉顶部两团放射状淡彩光球（扁平化），保留**整幅画布**平直主题轻染（`linear-gradient` link 10%/6%/10%）与右下 64%×62%、左下 58%×56% 淡彩，避免面板外画布看起来是灰蓝色同时不产生顶部体积光；输入区 `[data-composer-seat]` 改为**透明 + `backdrop-filter: blur(20px)`**（不再加主题混色底/饱和度，`::before` 渐隐 `none`），让画布轻染从输入卡下方无缝透出，消除底部灰色/偏蓝色矩形接缝；主内容 `[variant="main"]::before` 加 20px 主题微点阵（1px 点，椭圆 mask 72%×54% at 50% 32% 渐隐）；主内容 `::after` 与侧栏根 `::after` 加主题线绘（mask，`background-color: var(--dsw-alias-link)`）：deepseek 鲸尾+水波（新自绘 SVG）、gemini 星轨+四芒星、kimi 弦月+五线谱音符；主内容 opacity `.24`、**右下角面板外背景**（mask `right 28px bottom 148px`、`340px auto`，上移避开底部全宽输入区 seat 的遮挡），侧栏 opacity `.22`（mask 右下 `300px auto`）；浅色线稿 `stroke-width` 由 1.4 加粗到 3.2（300px 缩放后约 0.8px，修复原先 0.35px 亚像素不可见）；线绘不再画在对话列/面板内（旧 `--dsh-jing-light-art-color` 列背景已移除）。侧栏外层列底部铺淡彩+点阵，侧栏根主题色磨砂玻璃（2026-12-25 晚按反馈加深后提高透明度）：deepseek `rgba(196,221,243,.62)` / gemini `rgba(223,207,246,.62)` / kimi `rgba(204,218,246,.62)` + `blur(20px) saturate(180%)` + 顶部白高光/右描边 + 纵向主题色轻染加强（link 7%→11%，覆盖 52%→58%）。
- 会话面板 `.dsh-jing-flow-panel`：**加强毛玻璃**（2026-12-25 用户要求，后再次调透）`rgba(255,255,255,.48)` + `blur(24px) saturate(180%)` + 双层背景（顶部白色 sheen `.42→.02` + 左上 link 8% 径向染）+ `1px` 暖边（`--light-border`）+ 带主题色双层阴影（`0 1px 2px rgba(primary,.04), 0 12px 32px -8px rgba(primary,.10)`）+ 顶部纯白内高光 + `inset 0 0 0 1px rgba(255,255,255,.55)` 镜面内描边，背景淡彩/点阵与线绘可透出。
- 顶部标题栏改**扁平玻璃**（2026-12-25 晚按扁平设计调整）：`rgba(255,255,255,.54)` + `blur(24px) saturate(180%)` + 纯平 link 3%→2% 淡染背景（去除径向光球/sheen）+ **2px 水平线性顶光条**（`::before`，link 26% ↔ 白 55% ↔ link 26%）+ 1px 实线底边；`box-shadow: none`，移除底部模糊阴影与 `::after` 渐隐；暗色 header 同样改纯平 link 3%→2% 淡染 + 2px 顶光条（link 34% ↔ 白 30%）+ 1px 边，移除径向 glow、阴影与 `::after`；英雄输入卡、对话内联输入胶囊、问题卡为白色磨砂亚克力 `rgba(255,255,255,.76)` + `blur(20px) saturate(180%)` + `inset 0 1px 0 rgba(255,255,255,.90)` + 主题色弥散阴影；focus 保留主题色 3px 光环。菜单 surface token（`--dsw-menu-surface-fill` / `--dsw-specific-menu`）浅色改 `rgba(255,255,255,.78)` 并加白色顶部内高光（暗色仍 `.78`）；浅色粘性思考表头/运行行改透明 + `blur(18px) saturate(160%)`，不支持时回退 `--dsh-jing-light-panel-solid`。
- **浅色混合代码块（Dark Hybrid Code Block，2026-12-25 晚启用）**：外壳保持明亮，围栏代码块改为主题色相暗色终端模块——deepseek 代码体 `#0D111D` / banner `#132130`（边框 `rgba(74,179,214,.32)`），gemini `#0D0915` / `#1D0C21`（`rgba(200,70,212,.32)`），kimi `#0E0F1F` / `#18192D`（`rgba(93,156,236,.32)`）；8px 圆角、1px 主题色实线边框、零阴影/无顶部 glow（浅色 Dark Hybrid 变量在 `[data-code-wrap]` 局部覆写）；正文柔和冷白与粉彩语法色沿用暗色代码块 token（在 `[data-code-wrap]` 作用域覆写 `--dsw-alias-markdown-code-block(-banner)` 与 `--shiki-*`，不影响右侧预览等其它区域）。思考 compact markdown 原本 `.compact pre, .compact pre :is(code, span) { color: inherit !important }` 会把语法色压成思考灰字；现针对 `[data-variant="think"] [data-code-wrap]` 以 `!important` 恢复冷白前景与 9 类 token 色，深底浅字可读。思考区行内代码改为浅色高对比 chip：`color: var(--dsw-alias-label-primary)`、背景 `color-mix(link 9%, #FFFFFF)`、边框 `color-mix(link 26%, transparent)`、白色内高光；普通消息行内代码仍走原浅色 token。思考区**非代码正文**（compact markdown）原宿主用 tertiary 浅灰，现改为 `color-mix(label-primary 72%, label-secondary 28%)` 的深墨（2026-12-25 晚按反馈加深），在磨砂面板上更清晰；代码块/行内代码规则优先于该继承色。暖金仍由 `state-warn-*` 徽章/文字承担。
**右侧文件预览**：`--dsw-alias-bg-document-preview` 全局映射为 `--dsh-jing-flow-bg`；并在 `body[data-oh-my-jing] [data-sidebar-right-panel], body[data-oh-my-jing] [data-document-preview]` 作用域内把 `--dsw-alias-bg-base` / `--dsw-alias-bg-layer-1` 重绑到 `--dsh-jing-flow-bg`（右侧栏面板底、代码/文本预览底、Markdown 预览底、Source/Html 预览底、PDF/Office 预览底统一与对话列面板同色；主画布 bg-base 不受影响）。

**对话列 `[data-chat-flow]` 面板**用新增 token `--dsh-jing-flow-bg`：**浅一档中性黑 / 近白**（用户反馈主题蓝不协调，退回到中性色）——暗色 `mix(background, surface, 0.45)`：deepseek `#0F1115` / gemini `#0F0C15` / kimi `#0E1017`；亮色先与画布互换、后整体压暗（用户两次反馈浅色太亮）：亮色种子两度下调后为 `background` `#DDE3EE` / `#E1DCEC` / `#E0E2EC`、`surface` `#ECF0F7` / `#EEECF6` / `#EDEEF7`；随后按用户要求把画布与面板换回：外层画布 `--dsw-alias-bg-base` 用 `L.background`（`#DDE3EE` / `#E1DCEC` / `#E0E2EC`），对话列/预览用 `mix(background, surface, 0.40)`（`#E3E8F2` / `#E6E2F0` / `#E5E7F0`，比画布略亮、白色再压暗）；浅色侧栏 `mix(background, secondary, 0.12)`：`#C9D4E5` / `#D2CBE5` / `#D4D5E6`（再加深）。面板不再画在对话列自身上，而是由 `installFlowPanel` 在列前插入一个 `position:absolute` 的兄弟层 `.dsh-jing-flow-panel`（对齐列的 layout box：`background` + `1px border` + `border-radius:18px`，`pointer-events:none`；`ResizeObserver` 同帧跟随列高，`place()` 用列 `getBoundingClientRect().top - translateY` 取布局位置，不受 chat-follow 滑入变换影响），列本身只保留 `padding:16px 28px 20px` + `margin-bottom:24px` + 透明 1px 边框（选择器 `[data-chat-flow]:not([data-step-process-content])` 排除过程组内容行）。这样流式思考展开尚未封顶、列做 `translateY` 滑入且运行行做反向补偿时，卡片底边保持不动，不会随内容增长反复向下弹出。次要文字、链接、金色警示同时以底色、对话面板和侧栏为背景做 `ensureContrast`（`ensureOnBoth` / `ensureOnAll`，浅色侧栏与深色深蓝侧栏都校验）；`[data-chat-running][data-dsh-jing-pin]` 运行行与思考展开时宿主粘性表头（`ReasoningRow` 原本用 `bg-base`）背景都改跟 `--dsh-jing-flow-bg`，不再出现黑色条；卡片/输入面（`surface`）`#181B22` / `#181420` / `#161A24`；浮层（`darkSurface`）`#15181E` / `#1A1624` / `#181C27`。
- 文字保证会话流清晰，但主文字不用纯白（用户反馈高对比不舒服，进一步降到约 10–11 对比）：主文字 `#B6BECC` / `#C1BBD2` / `#BBC2D2`；次文 `#98A1AF` / `#9F97B6` / `#9BA3B7`（约 7–8 对比）。
- 主题色作点缀：三套都用 `darkFilled: true`，暗色主按钮/开关/复选框/选中 = 主题饱和色 + 白字（保证对比 ≥4.5：deepseek `#3464A4`、gemini `#644BB4`、kimi 调整后 `#746CAF`），`label-primary-foreground` 明暗都为白；链接、焦点环、侧栏/选中背景的强调色、用户气泡微染用亮强调色（`#4AB3D6` / `#C846D4` / `#5D9CEC`）。
- **代码块与展开行动内容（2026-12-25 晚改方案 A：暗色代码块主题色相化，弃用中性灰）**：暗色代码体 `mix(D.background, p.primary, 0.28)`：deepseek `#0D111D` / gemini `#0D0915` / kimi `#0E0F1F`；banner `mix(dCode, p.accent, 0.10)`：`#132130` / `#1D0C21` / `#18192D`；行内代码 `mix(D.background, p.secondary, 0.30)`：`#152439` / `#241B3E` / `#2A2840`（用户反馈主会话不明显后加强色相，避免与玻璃面板同色）。暗色 `[data-code-wrap]` 12px 圆角、主题色 1px 边框（`rgba(accent,.32)`）、顶光 `.12`、`inset 0 1px 0 top-glow` 顶光与 `0 8px 24px -8px rgba(0,0,0,.65)` 阴影；header 略亮一档、底部分隔线、语言/操作文字用 `--dsh-jing-code-header-text`；代码区 padding 12px 22px 18px。Shiki 语法变量按主题覆写：正文柔和冷白（deepseek `#DCE6F5` / gemini `#E7E0F5` / kimi `#DFE7F5`），关键字用主题粉彩蓝/紫/靛（`#93C7FF` / `#D6B4FF` / `#A8B9FF`），函数 `#7FD2EC` / `#E7A6EE` / `#9BC8F5`，字符串与常量留给暖金（如 deepseek `#D9B06A` / `#E2BC7F` / `#EBCB96`），注释用带色雾灰（`#7E90AD` / `#9186A8` / `#8090AC`）。亮色代码块保持原淡染不变；`[data-variant="others"/"bash"] pre` 边框仍 1px `border-l2`。
- 金色 `warm: #D0A150 / #ECA938 / #D9BE7A` 映射到 `state-warn-*`（文字对比用 `ensureContrast` 修正到 ≥4.5）作为徽章/提醒类点缀（如「暂未响应」徽标、警告文字）；error/success/done 等语义色仍保留宿主。
- **亮色**同步加了主题感：主按钮/品牌色从深墨改为主题次色（保证白字 ≥4.5：`#3464A4` / `#644BB4` / `#746CAF`），开关、激活配色卡边框、链接用主题色/强调色；浅底/卡片/次文对比修正保持不变。

## 映射到 DSH 主题 token

通过 `ctx.theme.overrideTokens('oh-my-jing', buildThemeTokens(palette))` 覆盖 `--dsw-alias-*` 与 `--dsw-specific-*`，并额外提供自定义变量 `--dsh-jing-flow-bg`（每个值都给 `{ light, dark }` 对，宿主主题层按明暗取值）：

- 表面：`bg-base`、`bg-layer-1/2/3`、`card-fill(-hover)`、`bg-module-platform`、`sidebar-fill`、`sidebar-nav-item-active(-accent)`、markdown 代码块/行内代码/tag/citation/placeholder、`specific-bubble(-highlight)`、`specific-input-major`、`specific-selector`、`menu-surface-fill`/`specific-menu`。
- 文本：`label-primary`、`label-primary-bluish`、`label-secondary`、`label-tertiary`、`label-caption`、`label-dimmed`、`link`。
- 边框：`border-l1`–`l4`、`border-l2-darkmode-thin`、`border-selected`、`appearance-selected-border`。
- 品牌与按钮：`brand-primary`、`brand-text`、`brand-primary-invert`、`brand-primary-new-color…`、`button-primary-fill/hover/dimmed`、`button-contrast-fill`、`button-info-fill/hover`、`button-ghost-active-fill/hover/border`、`button-floating-fill/hover`、`button-elevated-fill`。
- 交互与其它：`interactive-bg-hover/active/hover-accent/hover-solid`、`state-business-primary/tertiary`、`state-warn-label/primary/secondary/tertiary`（金色点缀）、`trajectory-accent`、`hovercard-*`、`tooltip-*`、`toast-*`。

**不覆盖**宿主语义状态色里的 error / success / done / diff 等、代码高亮、图表、滚动条与遮罩；`state-warn-*` 用金色映射作提醒/徽章点缀（暖金本就是色板的 Alert Highlights 角色）。

品牌色与按钮极性：明暗主按钮都改为**主题饱和色 + 白字**（`darkFilled: true`，`label-primary-foreground` 明暗均为白）：明暗都用主题顶层 `secondary` 种子经 `ensureContrast(secondary, white, 4.5)`（2026-12-26 修正：此前暗色取 `dark.primaryButton`，导致外部主题只改 `secondary` 时暗色 brand/运行行/光标不跟随；内置三套两值原本相同，token 快照不变）；`darkFilled=false` 时暗色仍用 `dark.primaryText` 作 brand。`light/dark.primaryButton`、`secondaryButton` 保留为 schema 兼容字段，不驱动 brand。强调色 `accent` 用于暗色链接、焦点环（`state-business-primary`）、选中/激活强调与高亮；浅色链接用主题次色经 `ensureContrast`；accent 不作浅底正文/链接色。

## 对比度修正（相对原始色板）

原始色板有多处不满足 WCAG AA，映射时用 `ensureContrast()` 自动调整（主色观感不变）：

| 项 | 原始问题 | 处理与结果（浅色/暗色） |
|---|---|---|
| 次要文字 `label-secondary` | 浅底 3.62 / 4.14 / 3.43（< 4.5）；Gemini 暗底 4.22 | 同时以底色和 flow 面板为背景压深/提亮到 ≥4.5：浅色 `#5E6F8E` / `#756A91` / `#6B708B`，暗色 `#98A1AF` / `#9F97B6` / `#9BA3B7` |
| 浅色链接 / 次级按钮 | Kimi `#7A72B8` 白字仅 4.26，浅底/面板上不足 | `ensureContrast(secondary, white/flow/base, 4.5)`：品牌按钮 `#3464A4` / `#644BB4` / `#746CAF`；浅色链接 `#3464A4` / `#644BB4` / `#6E67A6` |
| 暗色链接 / 焦点 | 部分 accent 对比不足 | `ensureOnBoth(accent, dFlow, dbg, 4.5)`：`#4AB3D6` / `#C846D4` / `#5D9CEC` |
| info 按钮 | 白字对比不足 | secondary 调整到白字 ≥4.5 |
| 金色 `warmAccent` | 浅底 1.69–2.20 | 不作文字/链接色；仅装饰/徽章 |
| 暗色层级 | `surface` 与 `background` 仅 1.11–1.22 | 用 `border-l*` 与 `layer-2/3` 撑出层次 |
| 暗色按钮极性 | Gemini 暗色次按钮比主按钮更黑 | 三套统一 `darkFilled`：暗色主按钮 = 主题饱和色 + 白字（deepseek `#3464A4` 5.99、gemini `#644BB4` 6.55、kimi 调为 `#746CAF` 4.66） |
| 金色警示/徽章 | 浅底上金 #D0A150 等对比不足 | `state-warn-label` 用 `ensureOnBoth(warm, flow, base, 4.5)`：浅色 `#876934` / `#8E6522` / `#7C6C45`，暗色 `#D0A150` / `#ECA938` / `#D9BE7A` |

## 验证

- `test/settings.mjs`：三套配色 × 明/暗的 token 实测值（`brand-primary` / `bg-base`）与设置页切换、刷新保持；对每套明暗检查 18 组对比度配对（正文/次文/三等/链接/主按钮/信息按钮/浮层/toast/侧栏/金色警示，以及对话面板 `--dsh-jing-flow-bg` 上的正文/次文/三等/链接/金色警示）全部达标（共 164 项检查通过），见 `docs/guides/testing.md` 第二十六至二十八轮。
- 视觉截图：`.dsh/tmp/e2e/shots/palette-*-{light,dark}.png`（设置页）与 `chat-*-{light,dark}.png`（会话页）。
- 未验证：真实用户页面的最终观感、DSH 0.4 运行态。

## 字体与排版（2026-12-25）

- 偏好：`fontScheme`（`host` 跟随 DSH 默认 / `serif` 衬线正文 / `kai` 楷体正文）、`fontProse` / `fontUi` / `fontCode`（保存规范化后的原始列表字符串）。解析：按 `/[,，]/` 支持中英文逗号；每个字体名去引号、折叠空白，仅允许 `\p{L}\p{N} 空格 . _ + -`（≤64 字符），最多 12 个、不区分大小写去重；`-apple-system`、`BlinkMacSystemFont` 等 CSS 系统关键字不加引号；提交时把规范化结果回写输入框与偏好（过滤/重复项立即可见，避免“输入了却没生效”）。
- 应用：`applyTypography(prefs)` 在 `applyFeatures` 中写 body 内联自定义属性 + `data-dsh-jing-font-*` 标记，CSS 只在标记存在时生效：
  - 正文：`--dsh-jing-font-prose` / `[data-dsh-jing-font-prose]`。**不改 DOM 类名**，而是在 `[data-conversation-scroll]` 上重绑宿主 8 个 markdown 简写 token（`--dsw-font-markdown-base`、`base-strong`、`h1`–`h4`、`table-head`、`table`），沿用宿主 `*-font-weight` / `*-font-size` / `*-line-height` 分拆子变量，保留字号/行高/字重并自动覆盖正文、思考 compact、标题、表格、引用；行内代码/代码块走代码 token 不受影响。`serif` 基础栈：`Georgia, 'Times New Roman', 'Noto Serif SC', 'Noto Serif CJK SC', 'Source Han Serif SC', 'Songti SC', STSong, 'PingFang SC', 'Microsoft YaHei', SimSun, serif`；`kai`：`'LXGW WenKai', 'LXGW WenKai Screen', 'Kaiti SC', KaiTi, STKaiti, 'AR PL UKai CN', 'Noto Serif SC', 'Songti SC', 'PingFang SC', 'Microsoft YaHei', serif`；`host` 自定义栈回退 `var(--dsw-font-family)`。
  - 界面：`[data-dsh-jing-font-ui]` 把 `--dsw-font-family` 重绑为 `--dsh-jing-font-ui`，栈尾严格镜像宿主两段式 `var(--dsh-font-family-text, var(--dsh-font-family-text-default)), var(--dsh-font-family-text-default)`，宿主用户字体为纯拉丁时仍保留 CJK 兜底。
  - 代码：`[data-dsh-jing-font-code]` 把 `--ds-font-family-code` 与 `--dsw-font-mono` 重绑为 `--dsh-jing-font-code`，栈尾 `var(--dsh-font-family-code, var(--dsh-font-family-code-default)), var(--dsh-font-family-code-default)`（不带裸 `monospace`，避免 Windows CJK 回退宋体）。
- 回退：`clearTypography()` 在 `themeEnabled=false`、插件卸载与 `host`+空自定义时移除三组属性与内联变量，恢复宿主字体设置；关闭主题时字体控件与其他控件一样禁用（与总开关决策一致）。
- 输入法：字体输入框在 `isComposing` / `keyCode === 229` 时不处理 Enter，提交统一走 `onBlur`（Enter 只触发 blur），避免打断中文输入法选词。

## 暗色氛围（2026-12-25）

主画布保持近纯黑底色（deepseek `#07080B` / gemini `#08060C` / kimi `#07080C`），新增只在暗色生效的层次：

- **顶部双层主题微光**：`[data-conversation-content]` 与 `.dsh-jing-flow-panel` 叠 `radial-gradient`（主光 `rgba(secondary, .22)`，辅光 `rgba(accent, .14)`）；三套主题由 `theme.config.js` 的 `styles.dark` 生成当前主题的 `--dsh-jing-dark-glow-1/2` 变量切换。
- **卡片 1px 顶光描边**：flow 面板、提问卡、输入卡使用 `box-shadow: inset 0 1px 0 0 var(--dsh-jing-top-highlight)`（暗色约 `rgba(primaryText,.12)`）。
- **空白新会话 / 主会话黑色背景**：主内容区 `::before` 叠渐隐点阵（`radial-gradient` 1px / 20px，椭圆径向遮罩）；首页/空状态遮罩偏上（50% 34%），主会话（非 hero）遮罩居中在面板下方可见的纯黑区域（`ellipse 80% 42% at 50% 68%`），点阵从中间向四周渐隐；暗色点色 alpha `.15`、点半径 1.2px（原 `.08`/1px 几乎不可见；且之前锚在 96% 底部会被输入框遮住）。`[data-content-phase="hero"]` 另叠与角色线稿（mask 取主题 link 色，opacity `.28`，位置在空白新会话标题/输入框后方中央；深海蓝=水波纹、星界紫=星轨、夜曲蓝=弦月五线谱；线稿为自绘 SVG，未使用参考素材）。
- **暗色毛玻璃输入 & 弹窗**：输入卡与对话页胶囊底改 `rgba(darkSurface, .72)` + `backdrop-filter: blur(20px) saturate(150%)`，focus-within 加 `0 0 0 1px link 35%` + `0 0 22px link 18%` 强调光；主对话面板（`.dsh-jing-flow-panel`）暗色底改用比画布亮一档的 `color-mix(bg-layer-2 58%, transparent)` + `blur(24px) saturate(160%)`，叠顶部高光 sheen、主题色微调边框、外阴影与顶光描边，背后画布叠三层主题极光（link 16% / glow1 22% / glow2 14%）和主内容区点阵，毛玻璃透出模糊后的极光与点阵（仅 72% 透明叠近黑平面时看不出玻璃感，因此调低透明度并增强 backdrop 对比）；菜单/弹窗暗色底 `rgba(darkSurface, .78)`（宿主自带 40px blur），菜单 material 加顶光。
- **粘性行与玻璃面板一致**：暗色下 `installRunningPin` 的运行行（`[data-dsh-jing-pin]`）与展开思考的粘性表头改为透明背景 + `backdrop-filter: blur(18px) saturate(150%)`，直接透出/模糊其后的面板玻璃，不再用旧的实色 `--dsh-jing-flow-bg`；不支持 backdrop-filter 的浏览器回退到 `--dsh-jing-panel-surface`（玻璃面板实色近似，`color-mix(bg-layer-2 58%, bg-base)`）。
- **会话顶部标题栏毛玻璃**：`[data-phase]:has(> [data-slot="conversation.header"])` 左侧铺一条纵向主题微光（原为顶部，按用户要求移到左边并减弱：`at 0% 46%` link 9% + `at 0% 30%` glow1 50%）；`header[data-window-drag]` 暗色底 `color-mix(bg-layer-2 56%, transparent)` + `blur(20px) saturate(150%)`，叠顶部 sheen、主题色微调 1px 底边与 inset 顶光；浅色不变。
- **左侧栏毛玻璃**：`div:has(> [data-slot="sidebar"])` 外层列绘制**底部**主题极光（避免与主画布/标题栏三处微光都挤在顶部）+ 点阵背景；侧栏根 `[data-slot="sidebar"] > div` 改为 `color-mix(sidebar-fill 56%, transparent)` + `blur(18px) saturate(140%)`，叠顶部 sheen、1px 顶光与右侧边描边；浅色不变。
- **浅色不变**：全部规则以 `[data-ds-dark-theme]` 门控；主题总开关关闭时全部回退。验证见 `test/dark-theme.mjs`（14 项）与截图 `.dsh/tmp/e2e/shots/dark-atmosphere-{hero,chat,light-hero}.png`。
