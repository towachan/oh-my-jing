# DECISIONS

<!-- dsh-decision-log v1 -->

## [2026-12-24T20:22:26+08:00] 技术形态选用层 1 原生主题起步、按需再叠加层 2，不走裁剪 fork
- 状态: accepted
- 上下文: 规划 dsh-cetacean-ui（参照 dsh-claude-style 自建 DSH Web GUI 主题插件）时，需确定起步形态与工程路线。
- 备选: [直接按参考仓库整页 CSS/DOM 覆写起步（依赖宿主 DOM 选择器、升级易碎，参考仓库还有 15 处导入宿主 ui-primitives 违反现行规范）, 裁剪 fork 参考仓库（非 MIT 素材分散、构建/测试硬编码包名与素材、许可审计成本高）, 单点先行（后续扩展要重构骨架）]
- 理由: DSH 0.3.0-rc.4 原生提供 `ctx.theme.overrideTokens`、`ThemeDefinition.icons`、`ctx.slots` 与自带明暗/字体设置，层 1 抗升级；需要整页重排或滚动控制（如聊天区滚动动画）时再按单个功能叠加层 2 并带开关。详见 docs/plan.md、docs/dsh-claude-style-reference.md。
- 来源: session-97b69148 (用户拍板)
- 遗留风险: 配色方案尚未定；层 2 功能需维护宿主选择器契约与失效保底。

## [2026-12-24T20:22:26+08:00] 范围为外观主题 + 少量精选交互，优先聊天区滚动动画；品牌沿用 DSH，吉祥物做角色包不内置角色
- 状态: accepted
- 上下文: 用户拍板功能范围与主题方向（鲸豚主题，包名 dsh-cetacean-ui）。
- 备选: [全量复刻参考仓库功能清单（替换全部非 MIT 资源，体量大）, 只做配色令牌不做交互（无可见交互收益）]
- 理由: 聊天区滚动动画 `chat-follow` 源自 dsh-chat-ux（MIT），可移植并保留声明；角色包（本地目录/ZIP 导入、工坊）与播放代码为 MIT（fflate 亦 MIT），但不以内置 Clawd/Deepy/鲸娘的素材为角色；Gemini 预览图与索引为 CC BY-NC-SA 4.0 且需单独避开；参考品牌图形不可搬，沿用 DSH 自身品牌。
- 来源: session-97b69148 (用户拍板)
- 遗留风险: 角色包功能到 M6 才实现；如复用参考仓库 MIT 代码需保留 Nwflower 与上游作者（如 dsh-chat-ux © 2026 Alm）的版权与许可声明。

## [2026-12-24T20:33:38+08:00] 同时兼容 0.3.0-rc.4 与 0.4.0-alpha.1，只用两版共有 API 与 DOM 契约
- 状态: accepted
- 上下文: DSH 发布 0.4.0-alpha.1（`alpha` 标签，0.3.0-rc.4 仍是 `latest`），当前运行 0.3.0-rc.4；用户要求开发时顺带考虑 0.4 兼容。
- 备选: [只支持 0.3.0-rc.4（升 0.4 时再改 engines 与代码，恐返工）, 只支持 0.4.0-alpha.1（当前环境无法运行验证）]
- 理由: 对比 0.3.0-rc.4 与 0.4.0-alpha.1 的 30 个客户端/主题/对话相关包源码，`ctx.theme.overrideTokens`、client 模块加载、聊天 DOM 契约一致（实质变化仅在 primitives 三个组件、session-panel 的 ProjectEnvironmentRow、host-webserver types）；`engines.dsh` 写 `^0.3.0-rc.4 || ^0.4.0-alpha.1` 经 semver 实测匹配 0.3.0-rc.4..0.3.x 与 0.4.0-alpha.1..0.4.x（排除 0.3.0-rc.3、0.5.0）。详见 docs/plan.md §4.1。
- 来源: session-97b69148 (用户要求) + 源码核对
- 遗留风险: 0.4 仅源码级核对、未在运行态实测；未下载的其余 alpha 包未逐个 diff；升级到 0.4 后需按 `dsh-upgrade-plugin` 流程复核。

## [2026-12-24T21:20:00+08:00] 建立隔离真实 DSH + 本地 mock LLM + Playwright 的开发期 e2e 测试通道
- 状态: accepted
- 上下文: 视觉/交互每次迭代发真实对话费 token、慢；用户拍板自建可重复测试设施，并同意安装 Playwright+Chromium 与中文字体。
- 备选: [替身页 stand-in（合成 DOM 维护成本高、与宿主漂移会误判）, 纯逻辑单测（不验视觉与真实动画）, 真实模型 + Playwright（仍费 token，只适合发布前）]
- 理由: 隔离 `$DSH_HOME` 起真实 DSH Web、只把模型换成可控的本地 Messages mock（thinking/text 分片时序可控），Playwright 无头 Chromium 采集逐帧数据与关键帧截图；已与 `dsh-claude-style@0.23.5` 对照跑通 `thinking-long`/`text-overflow`/`text-long` 并对齐行为（数据见 docs/testing.md）。
- 来源: session-97b69148 (用户拍板) + docs/testing.md
- 遗留风险: mock 协议与场景脚本绑定 0.3.0-rc.4 的 Messages 协议与 DOM，升级 DSH 需复核；开发期辅助，不替代用户真实页面最终验收；Chromium 在 `~/.cache/ms-playwright`、`fonts-noto-cjk` 装在系统。

## [2026-12-24T22:10:00+08:00] chat-fold/chat-follow 补齐的实现口径与临时偏好存储
- 状态: accepted
- 上下文: 用户要求把 chat-fold 与 chat-follow 剩余项都完成，并询问回到底部按钮是否需再评估。
- 备选: [依赖 aria-label 定位回到底部按钮（多语言不稳，弃）, 把设置界面一并在此轮做完（属 M2，工作量大且用户未要求本轮做设置页，改由 localStorage 过渡）]
- 理由: 回到底部按钮经核实可走结构定位（列 → 祖辈 .root 的下一个兄弟节点里的 button），宿主还提供 `[data-composer-card]` 与 `data-composer-seat`，无需 aria-label；chat-fold 剩余补齐过程组折叠/摘要、长消息折叠、reasoningDisplay 三档；chat-follow 补齐过程组内部追赶、按钮重定位、dsh-chat-ux 装载时让位。偏好暂存 `localStorage['dsh-cetacean-ui:prefs']`（刷新生效），M2 设置页接管。
- 来源: 用户拍板本轮补齐 + docs/testing.md 第二轮对照
- 遗留风险: 偏好与 dsh-chat-ux 让位只在装载时读一次（热启用需刷新）；过程组内部追赶仅合成 DOM 验证；过程组摘要计数口径与参考在 mock 场景有出入（参考 1 条 vs 我们按 DOM 行数 4 条）。
