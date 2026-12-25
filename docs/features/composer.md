# 输入框重绘与底栏

> 对应 `client.js` 中 composer 相关样式与 `installComposerMarks` / `installDockColors` / `installComposerRunningStatus`；测试见 [test/composer.mjs](../../test/composer.mjs) 与 [test/dock-colors.mjs](../../test/dock-colors.mjs)。

## 范围与布局

- 设置项 `composerScope`：`off`（默认）/ `hero` / `conversation` / `all`；`composerBottomGap`：`compact` / `theme` / `roomy`（仅对话页）。
- 首页：卡片式（18px 圆角、1px 边框、输入框加高 86px、字号 +1）。
- 对话页内联：输入区独立胶囊（14px 圆角、1px 边框、focus 边框 + 顶部 1px 高光）、发送/停止按钮内嵌胶囊右下；双主按钮并存时左移避让、胶囊右侧留白；工具栏（+ / 权限 / 模型选择器）留在胶囊下方画布；无工作区触发态虚线框迁移到胶囊；附件栏/空 activity 槽处理。
- 按钮：添加/发送/停止 28px 圆角方形（圆角 8px）；停止提示重复 Esc 折叠为 `Esc ×2`（`test/steer` 覆盖）。
- 空间足够时底栏统计与模型选择器合并到工具条同一行；ResizeObserver 跟踪 row 高度与按钮偏移；卡片/row 保留宿主测量与 container 查询。
- 不改宿主占位提示、编辑器/粘贴/IME/草稿 Markdown。

## 底部统计与动态配色

- 统计胶囊（activity / usage）：文本次文字色，图标使用 `--dsh-jing-secondary-accent`；上下文百分比控件在活动会话 dock 中。
- 推理等级：`Low` 次文字 / `Medium` link-tertiary 混色 / `High` secondary accent / `Max` 暖金；设置 `runningColor` 同时控制运行行图标+文字（见 [theme.md](theme.md)）。
- 上下文百分比/环：40/62/80 阈值绿→琥珀→红，Oklch 混合；缓存命中（90/92/94/96/98/99）与 tok/s（20/40/70/100/130）各自坡度渐变，只染第二段。
- 数据由 MutationObserver 观察文本/aria-label/明暗/配色变化；关闭主题时清标记与内联变量。

## 运行状态行

- 镜像宿主 `[data-chat-running]` 到输入卡上方左侧 `[data-dsh-jing-composer-status]`；字号 14px、行高 22px、文字流光、图标与文字同色（可选发送按钮色/链接色/暖金/次文字）。
- 有状态行时 seat padding-top 8px；浅色标题栏下的面板底部/运行行间距等细节见 mobile 与 palettes 文档。
