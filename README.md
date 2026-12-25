# oh-my-jing

**Oh My Jing** — DeepSeek Harness（dsh）Web GUI 的鲸主题插件：原生主题令牌起步，按需叠加聊天区 CSS/DOM 动效。

> 项目参考 [dsh-claude-style](https://github.com/Nwflower/dsh-claude-style) 的架构与功能设计自建，聊天区各类动效均以它为实现参考并独立重写；未搬用其非 MIT 代码与素材。详见[鸣谢](#鸣谢)与 [NOTICE.md](NOTICE.md)。

- 规划与调研：[docs/plan.md](docs/plan.md)、[docs/dsh-claude-style-reference.md](docs/dsh-claude-style-reference.md)、[docs/chat-dom-contract.md](docs/chat-dom-contract.md)
- 测试设施：[docs/testing.md](docs/testing.md)（隔离真实 DSH + 本地 mock LLM + Playwright e2e，支持用 dsh-claude-style 对照）
- 决策记录：[.dsh/DECISIONS.md](.dsh/DECISIONS.md)

## 当前状态

M1 骨架 + M3 会话区动画基本对齐参考，M2（主题配色与设置界面）待做。实现集中在 `client.js` 单文件。

- **基础**：`package.json` 声明 `dsh.bundle.patch` 与 `dsh.client`（`platform: "web"`）；版本约束在顶层 `engines.dsh`（`^0.3.0-rc.4 || ^0.4.0-alpha.1`）。`cordis.patch.yml` 插入插件行 `ui-skin-oh-my-jing`；`index.js` 为空 host 入口；`client.js` 经 `window.__ModuleLoader__.load` 注册；主题令牌目前是占位配色。
- **chat-fold**：思考行自动展开/收起；思考流窗口（上限 280px，2 行/步、840ms 节奏、500ms 过渡）；过程组自动折叠 + 计数摘要（分项数字 160ms 上下滚动，放不下转紧凑式，计数口径与参考一致）；长消息折叠（320px + 渐隐 + 展开全文/收起）；`reasoningDisplay` 三档；所有 `DisclosureRow` 与 `button[data-turn-process]` 成员行折叠动画（`durationFor(d)=clamp(180,380,260*sqrt(d/150))`，同时动画 padding/margin）；宿主突然折叠 FLIP + 缓存 scrollTop；展开 120ms 淡入；运行中思考行展开不做固定高度动画；会话流新行 180ms 淡入 + 4px 上移。
- **chat-follow**：流式列滑入按真实 `scrollTop` 位移补偿；运行状态行反向 transform + sticky 吸附；过程组内部追赶；「回到底部」按钮结构定位；`dsh-chat-ux` 装载时让位。
- **chat-send**：发送后用户气泡入场——`flight`（默认，从输入框区域飞到目标位置）或 `grow`（原地 scale 0→1 回弹）。
- **chat-reveal**：`[data-streaming]` 新文字 CSS Custom Highlight 淡入（240ms / 8 步 / 错峰 ≤24ms；容器级文本 diff，阈值 200/64/4096，不改写流式 DOM）。
- **chat-wait（精简）**：底部「小鲸尾 + 深度求索中，用时…」保留宿主行、计时与扫光；活动词随当前行动（运行命令/调用工具/读取文件…）切换，支持精确 detail（如「正在运行命令：sleep 2 && echo ok」）；活动词上下滚动切换（120/150ms，用时后缀静止），跨 step 重建行延续；空闲 ≥10s 显示「暂未响应」徽标；小鲸尾 24px、旁文字下移 2px。
- **chat-anchor（opt-in）**：`answerAnchor: true` 时，回答开始生成且读者跟随尾部 → 把回答首行对齐到对话区顶部并保持阅读，用户滚动即释放。
- **偏好**：`localStorage['oh-my-jing:prefs']`（`chatAnimations`、`reasoningDisplay`、`chatReveal`、`chatSend`、`messageEnter`、`answerAnchor`），自动从旧键 `dsh-cetacean-ui:prefs` 迁移一次；刷新生效。M2 设置界面待做。
- **尚未实现**：M2 主题配色与设置界面；process-column 单列布局、chat-files 同文件操作合并、question-card 重绘、message-actions、row-skip；0.4 运行态复核。

## 安装与重载

在 DSH 的插件管理里添加本目录（或 `plugin_manager install_bundle`，本地安装须用绝对路径；不要手改 profile 的 `package.json` / `cordis.patch.yml`）。本插件在 profile 以 linked 包安装，`dsh-hmr` 会纳入 linked 源码：改完保存后刷新页面即可生效，无需重复安装。同一时刻只启用一个主题（启用本插件前先禁用其他主题插件）。

## 鸣谢

- **[dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)**（MIT，Copyright (c) 2026 Nwflower）：本项目的架构、功能清单与聊天区动效行为（chat-fold / chat-follow / chat-reveal / chat-send / chat-wait / chat-anchor 等）均参考它搭建与实现，感谢作者把整套主题方案开源。参考仓库中不属于 MIT 的部分（Sodium 渲染引擎、Anthropic 字体、Clawd/Deepy/鲸娘素材、Gemini 预览与索引、品牌/厂商图形等）未被搬入本项目。
- **[dsh-chat-ux](https://github.com/alm-allen/dsh-chat-ux)**（MIT，Copyright (c) 2026 Alm）：chat-fold、chat-reveal、chat-send、chat-follow 等行为源自它（参考仓库注明移植关系），本项目重新实现并保留声明。
- **Transitions.dev**（© 2026 Jakub Antalik / Transitions.dev）：文字状态切换与数字滚动等过渡动效参考其公开的动效模式（Transitions.dev License，允许用于产品；本项目不重打包其动效库）。
- 详细版权与许可声明见 [NOTICE.md](NOTICE.md)。

## 许可

本项目代码采用 MIT（见 [LICENSE](LICENSE)）；第三方署名与许可见 [NOTICE.md](NOTICE.md)。
