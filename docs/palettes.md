# 配色方案（M2）

> 2026-12-25 接入。种子色来自用户提供的三套角色配色参考（`deepseek` / `gemini` / `kimi`，由 Gemini 生成；命名沿用目录名，参考图只作设计参考、不进仓库）。三套替代此前规划的深海 / 海沫 / 虎鲸 / 粉豚四候选，**默认「深海蓝」**。实现见 `client.js` 的 `PALETTES` 与 `buildThemeTokens()`。

## 三套方案

| id | 名称 | 主色 | 次色 | 强调 | 暖点 | 浅底 | 深底 | 中性 |
|---|---|---|---|---|---|---|---|---|
| `deepseek`（默认） | 深海蓝 / Deep Sapphire | `#1B274B` | `#3464A4` | `#4AB3D6` | `#D0A150` | `#F4F7FC` | `#07080B` | `#6E82A5` |
| `gemini` | 星界紫 / Celestial Violet | `#1E1438` | `#644BB4` | `#C846D4` | `#ECA938` | `#F6F3FC` | `#08060C` | `#7B7099` |
| `kimi` | 夜曲蓝 / Nocturne Blue | `#1F244D` | `#7A72B8` | `#5D9CEC` | `#D9BE7A` | `#F6F7FC` | `#07080C` | `#7E84A3` |

每套另含明/暗各一份 `background / surface / primaryText / secondaryText / primaryButton / secondaryButton / accent / divider`，直接对应原始 palette JSON 的 `uiApplication`；暗色表面（`darkSurface`）用于浮层/提示（hovercard/tooltip/toast）底色。

**暗色：真黑底 + 主题点缀（2026-12-25，参考用户提供的 Gemini「True Black / OLED」设计稿）**

- 三套暗色统一以近黑为底，不再整片铺主题色，并区分四层：主会话画布（`bg-base`，`ConversationRoot` 用它）近黑 `#07080B` / `#08060C` / `#07080C`；侧栏（`darkSidebar`）纯黑 `#040507` / `#050408` / `#040508`；**对话列 `[data-chat-flow]` 面板**用新增 token `--dsh-jing-flow-bg`：**主题色淡染**——暗色 `mix(background, secondary, 0.18)`：deepseek `#0F1927` / gemini `#19122A` / kimi `#1C1B2B`（压暗后的深蓝 / 深紫 / 深靛面板）；亮色 `mix(background, secondary, 0.10)`：`#E1E8F3` / `#E7E2F5` / `#EAEAF5`（浅蓝 / 浅紫 / 浅靛面板）。由我们的 CSS 画在 `[data-conversation-scroll] [data-chat-flow]:not([data-step-process-content])` 上（只匹配对话列，排除过程组内容行——宿主在 `[data-step-process-content]` 上也标了 `data-chat-flow`；`background` + `1px border` + `border-radius:18px` + `padding:16px 28px 20px` + `margin-bottom:24px` + `box-sizing:border-box`）。会话文本的次要文字、链接、金色警示都改为同时以该面板为背景做 `ensureContrast`；`[data-chat-running][data-dsh-jing-pin]` 运行行与思考展开时宿主粘性表头（`ReasoningRow` 原本用 `bg-base`）背景都改跟 `--dsh-jing-flow-bg`，不再出现黑色条；卡片/输入面（`surface`）`#181B22` / `#181420` / `#161A24`；浮层（`darkSurface`）`#15181E` / `#1A1624` / `#181C27`。
- 文字保证会话流清晰，但主文字不用纯白（避免刺眼）：主文字 `#D9DEE7` / `#E0DCEB` / `#DDE0EB`；次文 `#A8B0BE` / `#B2A9C6` / `#A9AEC4`（对暗底约 8–9，不再是 4.6 的灰蓝）。
- 主题色作点缀：三套都用 `darkFilled: true`，暗色主按钮/开关/复选框/选中 = 主题饱和色 + 白字（保证对比 ≥4.5：deepseek `#3464A4`、gemini `#644BB4`、kimi 调整后 `#746CAF`），`label-primary-foreground` 明暗都为白；链接、焦点环、侧栏/选中背景的强调色、用户气泡微染用亮强调色（`#4AB3D6` / `#C846D4` / `#5D9CEC`）。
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

品牌色与按钮极性：明暗主按钮都改为**主题饱和色 + 白字**（`darkFilled: true`，`label-primary-foreground` 明暗均为白）：亮色用主题次色经 `ensureContrast(secondary, white, 4.5)`，暗色用 `primaryButton` 经同样修正。强调色 `accent` 用于暗色链接、焦点环（`state-business-primary`）、选中/激活强调与高亮；浅色链接用主题次色经 `ensureContrast`；accent 不作浅底正文/链接色。

## 对比度修正（相对原始色板）

原始色板有多处不满足 WCAG AA，映射时用 `ensureContrast()` 自动调整（主色观感不变）：

| 项 | 原始问题 | 处理与结果（浅色/暗色） |
|---|---|---|
| 次要文字 `label-secondary` | 浅底 3.62 / 4.14 / 3.43（< 4.5）；Gemini 暗底 4.22；主题蓝面板上进一步降低 | 以 flow 面板为背景压深/提亮到 ≥4.5：浅色 `#586884` / `#695F82` / `#5E637A`，暗色 `#A8B0BE` / `#B2A9C6` / `#A9AEC4` |
| 浅色链接 / 次级按钮 | Kimi `#7A72B8` 白字仅 4.26，浅底/面板上不足 | `ensureContrast(secondary, white/flow, 4.5)`：品牌按钮 `#3464A4` / `#644BB4` / `#746CAF`；浅色链接 `#3464A4` / `#644BB4` / `#68619C` |
| 暗色链接 / 焦点 | 部分 accent 对比不足（面板提亮后更低） | `ensureContrast(accent, dFlow, 4.5)`：`#4AB3D6` / `#CE58D8` / `#5D9CEC` |
| info 按钮 | 白字对比不足 | secondary 调整到白字 ≥4.5 |
| 金色 `warmAccent` | 浅底 1.69–2.20 | 不作文字/链接色；仅装饰/徽章 |
| 暗色层级 | `surface` 与 `background` 仅 1.11–1.22 | 用 `border-l*` 与 `layer-2/3` 撑出层次 |
| 暗色按钮极性 | Gemini 暗色次按钮比主按钮更黑 | 三套统一 `darkFilled`：暗色主按钮 = 主题饱和色 + 白字（deepseek `#3464A4` 5.99、gemini `#644BB4` 6.55、kimi 调为 `#746CAF` 4.66） |
| 金色警示/徽章 | 浅底上金 #D0A150 等对比不足 | `state-warn-label` 用 `ensureContrast(warm, flow, 4.5)`：浅色 `#7D6130` / `#825D1F` / `#776843`，暗色 `#D0A150` / `#ECA938` / `#D9BE7A` |

## 验证

- `test/settings.mjs`：三套配色 × 明/暗的 token 实测值（`brand-primary` / `bg-base`）与设置页切换、刷新保持；对每套明暗检查 18 组对比度配对（正文/次文/三等/链接/主按钮/信息按钮/浮层/toast/侧栏/金色警示，以及对话面板 `--dsh-jing-flow-bg` 上的正文/次文/三等/链接/金色警示）全部达标（共 164 项检查通过），见 `docs/testing.md` 第二十六至二十八轮。
- 视觉截图：`.dsh/tmp/e2e/shots/palette-*-{light,dark}.png`（设置页）与 `chat-*-{light,dark}.png`（会话页）。
- 未验证：真实用户页面的最终观感、DSH 0.4 运行态。
