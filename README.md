# dsh-cetacean-ui

DeepSeek Harness（dsh）Web GUI 的鲸豚主题插件：**层 1 原生主题（`ctx.theme.overrideTokens`）起步，按需叠加层 2 的 CSS/DOM 外观覆盖**。

- 参照 `dsh-claude-style` 的架构与功能清单自建；不搬用其非 MIT 代码与素材。
- 调研与规划：[docs/dsh-claude-style-reference.md](docs/dsh-claude-style-reference.md)、[docs/plan.md](docs/plan.md)、[docs/chat-dom-contract.md](docs/chat-dom-contract.md)
- 测试设施：[docs/testing.md](docs/testing.md)（隔离真实 DSH + 本地 mock LLM + Playwright e2e，支持用 dsh-claude-style 对照）
- 决策记录：[.dsh/DECISIONS.md](.dsh/DECISIONS.md)、交接：`.dsh/handoff.md`

## 当前状态

M1 骨架 + M3 会话区动画基本对齐参考（`client.js` 单文件实现）：

- `package.json` 声明 `dsh.bundle.patch` 与 `dsh.client`（`platform: "web"`）；版本约束在顶层 `engines.dsh`（`^0.3.0-rc.4 || ^0.4.0-alpha.1`）。`cordis.patch.yml` 插入 `ui-skin-cetacean`；`index.js` 是空 host 入口壳；`client.js` 经 `window.__ModuleLoader__.load` 注册；主题令牌目前是占位配色（M2 待定）。
- **chat-fold**：思考行自动展开/收起（只收自己展开的）；思考流窗口（上限 280px，2 行/步、840ms 节奏、500ms 过渡）；过程组自动折叠 + 计数摘要（放不下转紧凑式）；长消息折叠（320px + 渐隐 + 展开全文/收起）；`reasoningDisplay` 三档（`stepped`/`continuous`/`collapsed`）；所有 `DisclosureRow` 与 `button[data-turn-process]` 成员行点击收起/展开走高度动画（时长按距离 180–380ms，连同 padding/margin 一起收），宿主突然折叠（思考结束/过程组隐藏）用 FLIP + 缓存 scrollTop 平滑；展开内容带 120ms 淡入上移；运行中的思考行展开不做固定高度动画；会话流新行 180ms 淡入 + 4px 上移入场。
- **chat-follow**：流式整列滑入按宿主实际 `scrollTop` 位移补偿（`ResizeObserver` 晚于宿主创建）；运行状态行反向 transform 抵消滑入并 sticky 吸附在输入框上方；过程组内部追赶；「回到底部」按钮结构定位（`[data-composer-card]` + 12px）；长消息折叠与 `dsh-chat-ux` 装载时让位。
- **chat-reveal**：`[data-streaming]` 内新文字用 CSS Custom Highlight API 淡入（8 步 / 240ms / 错峰 ≤24ms，容器级文本 diff + 阈值 200/64/4096，不改写流式 DOM）；`chatReveal: "off"` 可关。
- **chat-wait（精简）**：底部「小鲸尾 + 深度求索中，用时…」保留宿主行、计时与扫光；按当前运行行（`[data-tool]`/`[data-program-call]`/`[data-sample="bash"]`/`[data-team-command]` + `data-state`）把默认词换成「正在运行命令 / 正在调用工具 / 读取文件…」；切换只对活动词做上下滚动淡入淡出（旧词上移 8px 淡出、新词从下方上移淡入，120/150ms），“，用时 X 分 Y 秒 ···”后缀保持静止，跨 step 边界重建行用 `lastWord` 延续；小鲸尾 24px、旁文字下移 2px。未做：超时「暂未响应」、精确 detail。
- **偏好**：`localStorage['dsh-cetacean-ui:prefs']`（`chatAnimations`、`reasoningDisplay`、`chatReveal`），刷新生效；M2 设置界面待做。
- **尚未实现**：chat-send 消息气泡入场、chat-anchor 回答首行定位、过程摘要数字滚动/计数口径对齐、process-column 单列布局、chat-files 合并、question-card、message-actions、row-skip；0.4 运行态复核未做；命名暂缓（见 `docs/plan.md`）。

## 本地安装与重载

首次安装用绝对路径经插件管理或 `plugin_manager install_bundle`；不要手改 profile 的 `package.json` / `cordis.patch.yml`。本插件在 `web` profile 以 linked 包安装，`dsh-hmr` 会纳入 linked 源码：改完保存后刷新页面即可生效，无需重复安装。同一时刻只启用一个主题（本插件启用前先禁用 `dsh-claude-style` 等其他主题）。

## 许可边界

本插件代码原创，采用 MIT。参考仓库中不属于 MIT 的部分（Sodium 渲染引擎、Anthropic 字体、Clawd/Deepy/鲸娘素材、Gemini 预览与索引、品牌/厂商图形等）不得搬入；聊天区滚动动画/新文字淡入等行为参考自 `dsh-chat-ux`（MIT，© 2026 Alm）与 `dsh-claude-style` 的地方须保留声明。
