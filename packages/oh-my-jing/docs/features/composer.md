# 输入框重绘与底栏

> 对应 `client.js` 中 composer 相关样式与 `installComposerMarks` / `installDockColors` / `createRunningStatusRow`；测试见 [test/composer.mjs](../../test/composer.mjs) 与 [test/dock-colors.mjs](../../test/dock-colors.mjs)。

## 范围与布局

- 设置项 `composerScope`：`off`（默认）/ `hero` / `conversation` / `all`；`composerBottomGap`：`compact` / `theme` / `roomy`（仅对话页）。
- 适用范围：`conversation` / `all` 同时覆盖主会话与右侧栏 **embedded 子代理聊天**（`[data-conversation-content][data-conversation-variant="embedded"]`，`settling` 阶段除外；narrow 侧栏下 dock 保持独立行，只有宽度足够时才合并到工具条）；`hero` 仍只作用于主会话首页。
- 首页：卡片式（18px 圆角、1px 边框、输入框加高 86px、字号 +1）。
- 对话页内联：输入区独立胶囊（14px 圆角、1px 边框、focus 边框 + 顶部 1px 高光）、发送/停止按钮内嵌胶囊右下；双主按钮并存时左移避让、胶囊右侧留白；工具栏（+ / 权限 / 模型选择器）留在胶囊下方画布；无工作区触发态虚线框迁移到胶囊；附件栏/空 activity 槽处理。
- 按钮：添加/发送/停止 28px 圆角方形（圆角 8px）；停止提示重复 Esc 折叠为 `Esc ×2`（`test/steer` 覆盖）。
- 空间足够时底栏统计与模型选择器合并到工具条同一行；ResizeObserver 跟踪 row 高度与按钮偏移；卡片/row 保留宿主测量与 container 查询。
- 不改宿主占位提示、编辑器/粘贴/IME/草稿 Markdown。

## 底部统计与动态配色

- 统计胶囊（activity / usage）：文本次文字色，图标使用 `--dsh-jing-secondary-accent`；上下文百分比控件在活动会话 dock 中。
- 推理等级与运行状态颜色：`Low` 次文字 / `Medium` link-tertiary 混色 / `High` secondary accent / `Max` 暖金；`runningColor` 同时控制运行行图标+文字；完整色标与阈值见 [palettes.md](../reference/palettes.md)「输入卡底栏动态配色」。
- 上下文百分比/环色标见 [palettes.md](../reference/palettes.md)「输入卡底栏动态配色」（文字与 SVG 环 `_fill` 同色）；缓存命中率与 tok/s 色阶同节，只染第二段文本，不改宿主 DOM。
- 数据由 MutationObserver 观察文本/aria-label/明暗/配色变化；关闭主题时清标记与内联变量。

## 光标动画（caret）

> 参考 dsh-claude-style 的 `caret` 功能（MIT，源自 dsh-chat-ux；二者均为外部项目、非本项目提供、非依赖）重写；不使用 CSS `zoom`，所以不做 page-zoom 换算。

- 设置「输入框 →」三行：
  - **光标动画**：跟随滑动（默认，`caretMotion: 'typing'`）/ 直接跳到（`'off'`，原生光标）。
  - **光标形状**：竖线（默认，2px）/ 方块（`caretShape: 'block'`；覆盖当前字符宽度，当前字符宽度由 Range/mirror 实测，空行回退 `0.6em`，半透明 72%）。仅光标动画开启时可用。
  - **光标颜色**：跟随原生（默认，`caretColor: 'native'`）/ 发送按钮色（`'brand'`）/ 暖金色（`'warm'`）/ 次文字（`'secondary'`）；跟随滑动时作用在自绘层（CSS 变量），关闭滑动时通过 `body[data-dsh-jing-caret-tone]` 给原生光标上色。DSH 原生光标色本身等于宿主链接色（`--dsw-alias-state-business-primary`），所以不单列「链接色」，避免两项看起来完全相同；旧偏好值 `link` 归一化为 `native`。
- 目标表面：`[data-composer-input]`（Lexical contenteditable，collapsed Range 测量，空行/BR 探针兜底）；`[data-composer-seat] textarea`、问题卡 `[data-dsh-jing-question-surface] textarea`（隐藏 mirror 测量，裁剪到 textarea 可见区）；disabled/readOnly 不接管。
- 自绘层：2px 竖条插在 `input.parentElement`；父容器 static 时打 `data-dsh-jing-caret-host` 变 relative，`display:contents` 跳过；取原生 caret-color 后写 `--dsh-jing-caret-color`，定位成功才给 input 打 `data-dsh-jing-caret`（CSS `caret-color: transparent`）；`transition: transform 80ms`，1000ms step-end 闪烁，移动时重置闪烁当前时间，避免连续输入时闪灭。
- 时序与边界：首帧禁用 transition 下一帧恢复；`focusin/focusout` 后 120ms 复查；rich 表面在 `contenteditable=false` 时也挂 MutationObserver + ResizeObserver，等宿主切换完成后接管；`compositionend` 后等两帧再测量（中文输入法 commit 不一定补发 selectionchange）；`beforeinput`/`keydown End`/`pointerdown` 维护 textarea 软换行 `endKeyed`；`data-composer-chip-selected`（命令芯片二段删除）时不画；Lexical `data-lexical-managed-linebreak` 的 br-after 直接用 BR 自身矩形，不额外加一行。
- 回退：非折叠选区、测量失败/高度为 0、`caretMotion=off`、`prefers-reduced-motion: reduce`（JS 监听并等价关闭，还原原生光标）、`themeEnabled=false`、与外部插件 `dsh-chat-ux` 同场（非本项目提供、非依赖；检测契约见 [chat-dom-contract.md](../reference/chat-dom-contract.md)）均不绘制并清理全部标记。配色/明暗/字体/输入框重绘范围变化时重装或重新采色（body 属性观察）并清空测量缓存。
- 测试：`test/caret.mjs`（输入/Home/Arrow/选区隐藏/reduced-motion/off/刷新持久化/主题关闭清理/问题卡 textarea 2px 重置与跟随）；基线见 [测试指南](../guides/testing.md)。

## 运行状态行

- 按会话实例化：主会话与每个 embedded 子代理会话各自在 `conversation.input.dock` 槽位渲染 `[data-dsh-jing-composer-status]`，数据取本会话 `useSession(s => s.running)` 与 `useChat` 回合时间线；各自隐藏本会话的宿主 `[data-chat-running]`；活动词/计时/等待徽标不跨会话共享。`closest('[data-conversation-content]')` 区分会话。
- 字号 14px、行高 22px、文字流光、图标与文字同色（可选发送按钮色/链接色/暖金/次文字）。
- 有状态行时 seat padding-top 8px（主会话与 embedded active 同一规则）；seat 底色/淡出渐变同样扩展到 `variant="main" | "embedded"` 的 active 阶段；浅色标题栏下的面板底部/运行行间距等细节见 mobile 与 palettes 文档。
