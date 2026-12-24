# 接续：dsh-cetacean-ui 会话区动画补齐与运行状态同步
> 更新于 2026-12-24 23:55

## 现状

- 已完成：
  - 工作区 `dsh-cetacean-ui`（无远端，`main`）工作区干净，最新提交 `e664c2b`（小鲸尾旁文字下移 2px）；本轮 20+ 提交已落到 `main`。
  - M3 会话区动画基本对齐参考：chat-fold（思考自动展开/收起、步进窗口、过程组摘要、长消息折叠、所有 DisclosureRow 与 `button[data-turn-process]` 成员行折叠、宿主突然折叠 FLIP、展开淡入、运行中思考不做高度动画）、chat-follow（按真实 scrollTop 滑入、运行行反向滑入 + sticky 吸附、过程组内部追赶、回到底部按钮）、chat-reveal（Custom Highlight 新文字淡入）、行入场（180ms 淡入 + 4px 上移）、运行状态文字随行动切换 + 上下切换 + 重建行延续、小鲸尾 24px、旁文字下移 2px。
  - 主题令牌仍是占位配色；偏好走 `localStorage['dsh-cetacean-ui:prefs']`（`chatAnimations`/`reasoningDisplay`/`chatReveal`），刷新生效，设置界面未做。
  - e2e 设施与场景扩充：`spanner-session`/`spanner-long`（`test/fixtures/spanner-session.json`）、`thinking-code`/`thinking-inline-code`/`thinking-burst`/`thinking-rapid`/`tool-bash`（mock-llm 支持 tool_use）；`docs/testing.md` 记录第四至十九轮修复。
  - README、`docs/plan.md`（新增 §六 下一步、§七 补充事实）、`.dsh/DECISIONS.md`（新增运行状态行、折叠动画口径、chat-reveal、命名暂缓 4 条）、项目记忆已同步。
- 未完成 / 进行中：
  - M2：主题配色（四候选未定）+ 设置界面（动画开关/预览；prefs 迁移到设置页）。
  - 参考里尚未实现的会话动画/体验：chat-send 消息气泡入场、chat-anchor 回答首行定位、chat-wait 超时「暂未响应」与精确 detail、过程摘要数字滚动与计数口径对齐（参考按语义节点统计，我们按 DOM 行）、process-column、chat-files、question-card、message-actions、row-skip。
  - 命名暂缓（尚未建仓）：当前 `dsh-cetacean-ui` / `ui-skin-cetacean`；候选 beluga/moyin/lagoon/fluke 见 `docs/plan.md` §六。
  - 0.4 运行态复核未做；DSH 升级后需按 `dsh-upgrade-plugin` 复核 DOM 契约。
- 卡在：无。

## 下一步

1. **chat-send 消息气泡入场**（参考 `dsh-claude-style/packages/client/src/features/chat-send/`，MIT）：用户气泡「原地长出来 / 从输入框飞上来」两种入场；目前 user 行被行入场跳过、直接出现。注意与提交 hold（submissionHeld 1200ms）、chat-follow 滑入协调。
2. **chat-anchor 回答首行定位**（参考 `features/chat-anchor`）：回答开始生成时把跟随尾部的读者带到回答第一行并停在那里阅读；需接滚动归属/暂停追尾。
3. **chat-wait 剩余件**（参考 `features/chat-wait`）：超时「暂未响应」徽标、精确 detail（工具/文件/命令细节）；等待词轮换可选。
   - 小尾巴（用户 2026-12-24 晚提出，待做）：状态文字切换的上下滚动动画只应作用于活动词（「深度求索中」↔「正在运行命令」等），**「，用时 X 分 Y 秒 ···」后缀不要跟着滚动/淡入淡出**。现状：`beginSwap` 对整个 `[data-shimmer]` 根做 transform/opacity/blur，连同用时一起动；需拆成活动词 span（单独 WAAPI）+ 静态后缀文本（保住宿主 shimmer/计时与替换逻辑，注意装饰副本 `data-shimmer-text` 对齐）。
4. **过程摘要数字滚动 + 计数口径**（参考 `features/chat-fold/fold.css` `.dsh-claude-process-summary-roll`、计数按语义节点）：我们当前直接换数字、按 DOM 行计数（mock 场景参考 1 条 vs 我们 4 条）。
5. **M2 设置界面 + 配色**：prefs 开关（chatAnimations/reasoningDisplay/chatReveal）+ 预览；配色四候选（深海 #0e7490/#f7fbfc/#0d1a20、海沫 #0d9488、虎鲸 #1f6feb、粉豚 #d4577c）待用户拍板。
6. 其它非动画：process-column 单列布局、chat-files 同文件操作合并、question-card 重绘、message-actions、row-skip。
7. 命名：对外/建仓前再定；若改要同步 package/plugin id/localStorage/CSS 前缀/测试/文档并迁移 prefs。

验证入口：`node test/run.mjs <scenario>`；对照 `E2E_LABEL=ref E2E_PLUGIN=dsh-claude-style@0.23.5 node test/run.mjs <scenario>`；宽列 `E2E_VIEWPORT_WIDTH=2400 E2E_CONTENT_WIDTH=1900 E2E_VIEWPORT_HEIGHT=700`。参考仓库克隆在 `.dsh/tmp/dsh-claude-style`（v0.23.5，提交 `596abe6`）。

## 关键约束

- 本插件在 `web` profile 是 linked 包，dsh-hmr 纳入 linked 源码：改完保存后刷新页面即可生效，**不要每轮 install/重载**（用户 2026-12-24 明确）；仅首次安装走 `install_bundle`。profile `web`，`dsh-claude-style` 已禁用（两主题互斥）。
- 运行状态同步依赖宿主结构：`[data-chat-running]`、`[data-shimmer]`、`[class*="_runningIcon"]`、`[class*="_runningText"]`；bash 运行行是 `[data-inspect-scope][data-sample="bash"][data-variant="bash"][data-state="running"]`（**没有** `data-tool`）；其他行 `[data-tool]`/`[data-program-call]`/`[data-variant="others"]`/`[data-team-command]`。宿主每秒重渲染，文本替换必须在 MutationObserver 微任务内完成。
- 折叠/展开：`durationFor(d)=clamp(180,380,260*sqrt(d/150))`；关闭时同时动画 padding/margin；宿主突然折叠用 FLIP + `lastScrollTops` 缓存；运行中思考行展开跳过高度动画；状态行吸附用 sticky + `foldIsBusy()`+180ms 轮询。
- chat-reveal 用 CSS Custom Highlight，不改流式 DOM；阈值 200/64/4096；每批错峰从 `performance.now()` 起算（**禁止跨批累积 cursor**，曾导致快速流式部分文字长时间透明）。
- 用户偏好：A 类（改代码、跑检查、本地提交）直接做完报告；commit 后无需 push（无远端）；决策记 `.dsh/DECISIONS.md`，交接/计划同步；文档/提交注意环境信息脱敏。
- 0.4 兼容约定：只用 0.3.0-rc.4 与 0.4.0-alpha.1 共有 API/DOM；未实测前不宣称 0.4 通过。
- 用户未拍板前不要改项目命名、不要做 M2 配色/设置界面（命名与配色都是待用户决定项）。
