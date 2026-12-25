# 配色方案（M2）

> 2026-12-25 接入。种子色来自用户提供的三套角色配色参考（`deepseek` / `gemini` / `kimi`，由 Gemini 生成；命名沿用目录名，参考图只作设计参考、不进仓库）。三套替代此前规划的深海 / 海沫 / 虎鲸 / 粉豚四候选，**默认「深海蓝」**。实现见 `client.js` 的 `PALETTES` 与 `buildThemeTokens()`。

## 三套方案

| id | 名称 | 主色 | 次色 | 强调 | 暖点 | 浅底 | 深底 | 中性 |
|---|---|---|---|---|---|---|---|---|
| `deepseek`（默认） | 深海蓝 / Deep Sapphire | `#1B274B` | `#3464A4` | `#4AB3D6` | `#D0A150` | `#F4F7FC` | `#0A0B0E` | `#6E82A5` |
| `gemini` | 星界紫 / Celestial Violet | `#1E1438` | `#644BB4` | `#C846D4` | `#ECA938` | `#F6F3FC` | `#110B22` | `#7B7099` |
| `kimi` | 夜曲蓝 / Nocturne Blue | `#1F244D` | `#7A72B8` | `#5D9CEC` | `#D9BE7A` | `#F6F7FC` | `#121429` | `#7E84A3` |

每套另含明/暗各一份 `background / surface / primaryText / secondaryText / primaryButton / secondaryButton / accent / divider`，直接对应原始 palette JSON 的 `uiApplication`；暗色表面（`darkSurface`）用于浮层/提示（hovercard/tooltip/toast）底色。

**DeepSeek 暗色（2026-12-25 按用户反馈调整）**：从「深蓝底」改为「黑底为主 + 蓝点缀」。背景 `#0A0B0E`、表面 `#15171D`（中性近黑）、layer-2/3 用白混合提层；主文字 `#F3F5F8`，次要文字 `#A8B0BE`（对比约 8.9，原 `#6E82A5` 在暗底仅 4.6、会话流里显得发淡）；浮层 `#191C24`。主题蓝只作点缀：主按钮/开关/复选框/选中用 `#3464A4`（`darkFilled: true`，白字对比 5.99，`label-primary-foreground` 暗色改白），链接/焦点环/高亮用 `#4AB3D6`；侧栏近黑、激活项淡蓝。Gemini/Kimi 的暗色暂保持原色板，待之后逐个反馈。

## 映射到 DSH 主题 token

通过 `ctx.theme.overrideTokens('oh-my-jing', buildThemeTokens(palette))` 覆盖 `--dsw-alias-*` 与 `--dsw-specific-*`（每个值都给 `{ light, dark }` 对）：

- 表面：`bg-base`、`bg-layer-1/2/3`、`card-fill(-hover)`、`bg-module-platform`、`sidebar-fill`、`sidebar-nav-item-active(-accent)`、markdown 代码块/行内代码/tag/citation/placeholder、`specific-bubble(-highlight)`、`specific-input-major`、`specific-selector`、`menu-surface-fill`/`specific-menu`。
- 文本：`label-primary`、`label-primary-bluish`、`label-secondary`、`label-tertiary`、`label-caption`、`label-dimmed`、`link`。
- 边框：`border-l1`–`l4`、`border-l2-darkmode-thin`、`border-selected`、`appearance-selected-border`。
- 品牌与按钮：`brand-primary`、`brand-text`、`brand-primary-invert`、`brand-primary-new-color…`、`button-primary-fill/hover/dimmed`、`button-contrast-fill`、`button-info-fill/hover`、`button-ghost-active-fill/hover/border`、`button-floating-fill/hover`、`button-elevated-fill`。
- 交互与其它：`interactive-bg-hover/active/hover-accent/hover-solid`、`state-business-primary/tertiary`、`trajectory-accent`、`hovercard-*`、`tooltip-*`、`toast-*`。

**不覆盖**宿主语义状态色（error / warn / success / done / diff 等）、代码高亮、图表、滚动条与遮罩；保持 DSH 的语义与可读性。金色 `warmAccent` 只出现在色板预览与视觉点缀语境，不映射成 warning。

极性沿用宿主：浅色下 `brand-primary` / 主按钮 = 深墨色（白字），深色下 = 浅墨色（深字，宿主 `label-primary-foreground` 自动适配）。强调色 `accent` 用于暗色链接、焦点环（`state-business-primary`）、开关与高亮，不作浅底正文/链接色。

## 对比度修正（相对原始色板）

原始色板有多处不满足 WCAG AA，映射时用 `ensureContrast()` 自动调整（主色观感不变）：

| 项 | 原始问题 | 处理与结果（浅色/暗色） |
|---|---|---|
| 次要文字 `label-secondary` | 浅底 3.62 / 4.14 / 3.43（< 4.5）；Gemini 暗底 4.22 | 压深/提亮到 ≥4.5：浅底 `#5E6F8C` / `#756A91` / `#6B708B`；Gemini 暗底 `#82779E`；DeepSeek 暗底 `#A8B0BE` |
| 浅色链接 / 次级按钮 | Kimi `#7A72B8` 白字仅 4.26，浅底也不足 | `ensureContrast(secondary, bg, 4.5)`：`#3464A4` / `#644BB4` / `#6E67A6` |
| 暗色链接 / 焦点 | 部分 accent 对比不足 | `ensureContrast(accent, bg, 4.5)`：`#4AB3D6` / `#C846D4` / `#5D9CEC` |
| info 按钮 | 白字对比不足 | secondary 调整到白字 ≥4.5 |
| 金色 `warmAccent` | 浅底 1.69–2.20 | 不作文字/链接色；仅装饰/徽章 |
| 暗色层级 | `surface` 与 `background` 仅 1.11–1.22 | 用 `border-l*` 与 `layer-2/3` 撑出层次 |
| 暗色按钮极性 | Gemini 暗色次按钮比主按钮更黑 | 默认沿用宿主极性（暗色主按钮浅墨、深字）；DeepSeek 暗色用 `darkFilled` 改实心主题蓝白字（`#3464A4` + 白字 5.99） |

## 验证

- `test/settings.mjs`：三套配色 × 明/暗的 token 实测值（`brand-primary` / `bg-base`）与设置页切换、刷新保持；对每套明暗检查 11 组对比度配对（正文/次文/三等/链接/主按钮/信息按钮/浮层/toast/侧栏）全部达标（共 122 项检查通过），见 `docs/testing.md` 第二十六轮。
- 视觉截图：`.dsh/tmp/e2e/shots/palette-*-{light,dark}.png`（设置页）与 `chat-*-{light,dark}.png`（会话页）。
- 未验证：真实用户页面的最终观感、DSH 0.4 运行态。
