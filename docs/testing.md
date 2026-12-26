# 测试设施：e2e lane

> 本文按轮次追加，记录当时的测试设施、结果与遗留；历史轮次里的“未开始/待办/未验证”是当时状态，当前状态以 [plan.md](plan.md) 与 [.dsh/handoff.md](../.dsh/handoff.md) 为准。

> 2026-12-24 落地。用来在真实 DSH Web 里重复触发「思考 / 流式输出 / 折叠」并截图断言，不用每次发真实对话、不消耗真实 token。开发期自动化测试，不替代交付前在用户真实页面上的最终验收（`dsh-doc` verification.md 的 mock 页不算验证）。

## 组成

| 文件 | 作用 |
| --- | --- |
| `test/mock-llm.mjs` | 本地假模型服务（Messages 协议 SSE），按场景吐 `thinking_delta`/`text_delta`，控制分片与间隔；标题生成等辅助请求（无 `tools`）单独回固定文本 |
| `test/dsh-host.mjs` | 隔离 `$DSH_HOME`（`.dsh/tmp/e2e/home`）+ 预置 `workspace.json` + `dsh plugin --profile web add <插件>` + `--patch` 把 `llm-deepseek` 的 `baseURL` 指到 mock、静默 onboarding + `dsh --profile web --port 0 --no-open --host 127.0.0.1`，从 stdout 取带 token 的 URL |
| `test/run.mjs` | 启动 mock + 隔离宿主 + 无头 Chromium（Playwright，zh-CN，1440×1000），发一条消息，逐帧采样与关键帧截图，结束后测试手动展开，输出 summary |

依赖：`test/package.json` 的 `playwright@1.63.0`（`cd test && pnpm install`）；Chromium 在 `~/.cache/ms-playwright`（`pnpm exec playwright install chromium`）；系统已装 `fonts-noto-cjk`（中文渲染）。沙箱内跑时 `dsh-host.mjs` 把 `XDG_RUNTIME_DIR`、pnpm store 放在 `.dsh/tmp/e2e/` 下，避免 `/run/user` 锁文件权限问题。

## 用法

```bash
node test/run.mjs thinking-long        # 当前插件
E2E_LABEL=ref E2E_PLUGIN=dsh-claude-style@0.23.5 node test/run.mjs thinking-long   # 参考插件对照
```

场景（`test/mock-llm.mjs` 的 `SCENARIOS`）：`thinking-short`、`thinking-long`、`thinking-uncapped`、`text-slow`、`text-long`、`text-overflow`、`text-fast`、`message-long`（长用户消息触发折叠）。`E2E_VIDEO=1` 录制 webm 到 `.dsh/tmp/e2e/videos/<label>-<scenario>.webm`（Playwright `recordVideo`）；`E2E_PREFS=<json>` 设置 `oh-my-jing:prefs`（如 `{"reasoningDisplay":"collapsed"}`、`{"reasoningDisplay":"continuous"}`、`{"chatAnimations":false}`）；`E2E_SYNTH_PROCESS=1` 在页面里追加一个合成过程组验证内部追赶。`E2E_LABEL` 给产物加前缀（`ours-*` / `ref-*`）；`E2E_VIEWPORT_HEIGHT=<px>`、`E2E_VIEWPORT_WIDTH=<px>` 改视口尺寸；`E2E_CONTENT_WIDTH=<px>` 写宿主 `dsh.conversation.contentWidth` 模拟拖宽后的对话列。

产物在 `.dsh/tmp/e2e/shots/`：`<label>-<scenario>-00-before.png`、`01-thinking-open`、`02-thinking-capped`、`03-thinking-step`、`04-output`、`05-after-turn`、`06-manual-open`、`07-manual-open-still`；`<label>-<scenario>-summary.json` 与 `-samples.json`（逐帧读数）。

## 读数说明（summary）

- `flags`：本次采到的节点（`open` 思考行自动展开、`capped` 窗口封顶、`stepped` 文本步进、`output` 输出开始）。
- `flowFrames` / `maxFlowY`：对话列 `transform` 位移的帧数与最大位移（聊天区滑入）。
- `cappedFrames` / `maxWindowY` / `stepChanges`：思考窗口封顶帧数、文本最大平移、目标位移变化次数（步进）。
- `afterTurn.thinks[].expanded`：回合结束后思考行是否自动收起；`afterTurn.windows` 应为 0。
- `manual`：手动点开已结束的思考行后（等 1.2s）仍保持展开。
- `okExpandedHeights`（在 summary 中未直接导出，可在 `-samples.json` 的 `think.h` 序列观察折叠/展开的高度动画过程）。
- `consoleErrors`：页面 console error 与 pageerror。

## 2026-12-24 对照结果（本机 DSH 0.3.0-rc.4，Chromium 153）

- `thinking-long`（80 段思考 30ms/段）：
  - 我们：`cappedFrames=133`、`maxWindowY=1120`、`stepChanges=3`；收起高度 288→232→162→111→79→58→45→37→33（平滑）；手动展开 32→74→245→…→1950（180ms 平滑）；`flowFrames=0`（思考期间内容未超出一屏，不滑）。
  - 参考：`cappedFrames=137`、`maxWindowY=1413`、`stepChanges=3`；收起 273→…→32；手动展开 32→86→138→…→2188。
- `text-overflow`（30 段 90ms/段，内容超出一屏）：我们 `flowFrames=73 / maxFlowY=40`，参考 `70 / 36`。
- `text-long`（内容一屏内放得下）：两者 `flowFrames=0`（短内容不滑，避免抖动）。
- `thinking-uncapped`（10 段思考 150ms/段、未到 280px 上限；视口 420 使其可滚动）：我们 `flowFrames=16`、`maxFlowY=25`；参考 `35`、`35`。
- `thinking-short`（视口 420）：修复前我们 `flowFrames=3`（含提交瞬间单帧 124px 跳动），修复后 `0`；参考 `0`。

对照中发现并修掉的差异：
1. 参考只在 `scrollTop` 真的移动（内容可滚动且宿主上滚）时才滑；我们原先只要列变高就滑 → 短思考/短输出抖动。已加「滚动容器可滚动」判断（`scrollHeight - clientHeight > 1`）。
2. 思考结束瞬间我们先把窗口清掉（全文高度铺开），下一帧自动收起才点击；参考在折叠期间保持窗口（`held.running` + `isChatFoldBusy`）。已加离开 `running` 后 600ms 宽限 + 折叠忙碌窗口。
3. 自动收起被折叠动画拦截时，宿主在回合结束时折叠过程组会取消动画，导致重放点击丢失（`expanded` 残留 true）。已在动画 `cancel` 时也重放点击（换用仍连接的控件）。
4. 展开动画的 `opening` 集合判断写反导致从不播放；已在 MutationObserver 回调里直接 `rollOpen` 启动。
5. 提交后的等待阶段（用户行、上下文注入行、运行行一次性插入）没有提交宽限：参考在提交行（`user`/`data-submission-echo`）出现后 1200ms 内不滑；我们补了同样的 submission hold（DOM 观察新增提交行），修掉单帧 124px 的跳动。
6. 思考未封顶时窗口随文本增长，每次增长会触发一次 ~25px 的列滑入（参考同样如此，曲线基本一致）；封顶后改为窗口内步进、列不再增长，所以观感更平滑。

## 2026-12-24 第二轮（chat-fold / chat-follow 补齐）

- 过程组折叠/摘要（thinking-long）：结束后组 `hidden=true`，摘要「执行 1 次思考，记录 4 条」，宿主标签被替换（`replaced=1`）。
- 长消息折叠（message-long）：气泡 `scrollH=724`、折叠高度 320、按钮「展开全文」；点击后高度 724、按钮变「收起」；与参考对照同样为 320 折叠。
- 回到底部按钮（text-overflow，向上滚后）：我们按钮中心 x=859、底边=卡片顶(870)-12；参考同为 x=859，底边=其卡片顶-12；差异只是两边页面布局的卡片高度不同。
- 偏好模式（thinking-long）：默认 stepped：cappedFrames 132/stepChanges 3；`collapsed`：不自动展开（manual 手动点开仍可）；`continuous`：自动展开但无窗口（cappedFrames 0）；`chatAnimations:false`：无任何 chat 动效。
- 过程组内部追赶（合成 DOM）：scrollTop 达到 max（700/700）。

## 录屏与对照视频

- `E2E_VIDEO=1 node test/run.mjs <scenario>`：Playwright 的 `recordVideo`（Chromium 自带 ffmpeg）录成 webm；`E2E_LABEL=ref E2E_PLUGIN=dsh-claude-style@0.23.5` 录参考插件。
- 对照合成（ffmpeg hstack，左 ours 右 claude-style）：`.dsh/tmp/e2e/videos/compare-thinking-long.mp4`、`compare-text-overflow.mp4`；`compare-thinking-long-sheet.png` 是逐秒抽帧拼图。两次录制各自从页面创建开始，起始时刻不完全对齐，横向时间轴不能逐帧严格对齐。
- 录屏命令：`ffmpeg -i ours.webm -i ref.webm -filter_complex "[0:v]scale=720:-2[a];[1:v]scale=720:-2[b];[a][b]hstack=inputs=2:shortest=1[v]" -map "[v]" -c:v libx264 -pix_fmt yuv420p out.mp4`。

## 2026-12-24 第三轮：宽列未封顶思考的抖动（修正结论）

- 场景：`thinking-wide`（120 单字 30ms/字，视口 420）、`thinking-wide-1900`（320 单字 25ms/字，视口宽 2400、列宽 1900，经 `E2E_CONTENT_WIDTH=1900` 写入宿主 `dsh.conversation.contentWidth`）。
- 根因一：宿主在列每次换行时把 `scrollTop` 瞬间上移一行（约 20–28px）；`chat-follow` 的整列滑入正是把这个 pin 位移补回来（先下移再滑回）。此前「思考期不滑入」的抑制拿掉了补偿，换行变成 20px 瞬跳，列越宽换行越稀越显眼 → 已撤回抑制，恢复滑入补偿。
- 根因二：折叠展开/收起动画用 `getBoundingClientRect().height`（border-box）作为 `height` 目标，而宿主盒子默认 content-box → 动画目标多算 8px 内边距，动画结束后回落 8px（采样 36→28）。已改为动画期间 `box-sizing: border-box`，结束恢复。
- 复测（`thinking-wide-1900`）：`think` 行顶部每帧位移开场最大 6px（开口动画的平滑斜坡），换行处 4→3px/帧（参考 4→4→4→4）；flowFrames 23 / maxFlowY 29（参考 23 / 35）。
- 保留的修复：提交后 1200ms 不滑（submission hold）、内容不足一屏不滑（scrollerCanScroll）、折叠忙碌窗口。

## 2026-12-24 第四轮：结束阶段的折叠平滑

- 现象：思考结束、回答出现时，宿主把思考步骤折进过程组并重置展开状态（`data-expanded` 移除、`[data-step-process-body]` 加 `hidden`），列高在一帧内掉约 170px，`scrollTop` 被压到新的最大值（193→23），体感是结束一瞬间抖。
- 修复：`installFoldGlide` 持续用 ResizeObserver 记录 `[data-variant="think"]` 与 `[data-step-process]` 根的已布局高度；看到宿主突然折叠时用 FLIP 把根高度从旧值动画到新值（180ms，`box-sizing: border-box` 后恢复）。折叠导致浏览器把 `scrollTop` 夹到新最大值时，用滚动事件缓存的旧 `scrollTop` 在第一帧动画布局恢复后写回，再随动画平滑回落。过程组自动折叠点击后同一任务先 `restore()` 一次 `scrollTop`（宿主 `focus()` 会把列表滚到表头）再 rAF 一次并 blur。
- 速度：原先所有折叠固定 180ms，170px 的收合只需 180ms，观感偏快；现按距离缩放 `durationFor`（180–380ms：170px 约 270ms，spanner-session 的 278px 约 330ms），展开/收起/宿主突然收合同一套。
- 复测（thinking-wide-1900）：结束阶段 `think` 根高 278→273→250→200→139→94→66→47→35→32 平滑回落（此前一帧 92→24），`scrollTop` 194→163→114→79→56→41→32→26→24→23 平滑回落（此前一帧 193→23）；运行阶段换行时 `think` 顶部 4→3px/帧（参考 4→4→4→4）。

## 2026-12-24 第五轮：滑入按实际滚动位移补偿（对照视频发现）

- 对照 spanner-session 视频：逐字输出时 ours 的换行为「列被宿主上滚 18px + 我们滑入 22px」→ 净下探 4px 再滑回（think 顶部 296→300→296→…）；参考用宿主实际滚动位移（moved=16-19px）作滑入距离，顶部直接单调上移（279→276→273→271→…）。
- 原因：我们滑入用列高增量 grew，而宿主 pin 的 scrollTop 增量在不同情况下不等于列高增量；且我们的 ResizeObserver 创建早于宿主 ChatView 的观察者，回调先于宿主 pin 运行。
- 修复：ResizeObserver 改为在对话列 attach 时才创建（晚于宿主观察者，同帧在宿主 pin 之后回调）；记录 `lastScrollTop`，用 `moved = scrollTop - lastScrollTop` 作为滑入距离；读者滚动时同步更新 `lastScrollTop`，`moved<0` 停滑。
- 复测（spanner-session，1900px 列宽）：换行处顶部 296→293→289→287→284→283→281→280→279 单调平滑（参考 279→276→273→271→269→267→266→265）；flowFrames 97 / maxFlowY 64（参考 83 / 60）；回归 thinking-wide-1900 22/29、thinking-long cappedFrames 142 / stepChanges 3、text-overflow 77/41。

## 真实会话夹具

- `test/fixtures/spanner-session.json`：从用户会话「查询 Google Spanner CG 的作用」抽取的 7 轮 `prompt` / `reasoning` / `text`（只取文本，不含工具调用与路径）。
- 对应场景：`spanner-session`（第 7 轮：reasoning 809 字、text 1339 字，4/8 字分片 20ms）、`spanner-long`（第 3 轮：reasoning 1850 字、text 2746 字）。宽列 1900 下 `spanner-session`：flowFrames 93、运行期 think 顶部每帧 ≤7px、结束收合 278→…→32 平滑（180ms）。

## 2026-12-24 第六轮：新文字淡入（chat-reveal）

- 用户看对照视频发现 claude-style 有轻微淡入：参考的 chat-reveal 默认开，对 [data-streaming] 内新到的字符用 CSS Custom Highlight API 分 8 步、240ms 由淡到实。
- 我们补了简化版：MutationObserver 看 [data-streaming] 容器内文本增量 → 记录新增片段 → 每帧按年龄放进 8 个 Highlight（dsh-jing-tok-0..7），CSS 用 color-mix(..., var(--dsh-jing-run-color) X%, transparent)；不改写流式 DOM。首见容器 ≤200 字才淡入；重写 ≤64 字的尾部增量也淡入；减弱动效时不启用；偏好 chatReveal: "off" 关闭（localStorage，刷新生效）。
- 采样指标：reveal（活跃 highlight 片段数）、revealFrames、maxReveal。spanner-session 对照：我们 revealFrames 444 / maxReveal 12，参考 436 / 34；flowFrames 86 vs 83。

## 2026-12-24 第七轮：思考代码块整片不可见（chat-reveal 误判重写）

- 现象：思考里的代码块从透明淡入 / 一大片不可见。原因：dsH 的流式 markdown 解析器每来一块会重建代码块的文本节点；我们的 chat-reveal 把所有新文本节点都当新字符整段淡入（from 0% alpha），整块代码反复透明。
- 修复（阈值对齐参考）：新文本节点只在 ≤200 字时淡入（FIRST_SIGHT_LIMIT）；重写按公共前缀/后缀剥离中间，中间为空不算新文本；旧中间×新中间 >4096 或新中间 >64 字时不淡入。
- 新场景 `thinking-code`（思考里带 16 行 fenced 代码块，3 字分片 25ms），宽列 1900 对照：我们 revealFrames 273 / maxReveal 14，参考 265 / 17；无 console 错误。
## 2026-12-24 第八轮：截图里行内代码整片透明

- 用户截图：思考里大量行内代码（灰底圆角芯片）文字全部不可见，只剩普通文字。原因：流式 markdown 解析器在每来一块时会重建行内代码的文本节点（短节点 ≤200 字仍符合新文本节点条件），chat-reveal 每帧都把它们当新字从 0% alpha 淡入，于是反复透明。
- 修复：chat-reveal 改为容器级文本 diff——把容器内全部文本节点拼成字符串与上一次快照比较：相同则完全不动；公共前缀/后缀外的纯插入 ≤200 字才淡入；重写中间 ≤64 字且旧中间×新中间 ≤4096 才淡入。重渲染但字符未动的节点不再淡入。
- 新场景 `thinking-inline-code`（思考含多个行内代码，2 字分片 30ms）：我们 revealFrames 113 / maxReveal 6，无 console 错误。
## 2026-12-24 第九轮：命令/工具等其他可展开行也加折叠动画

- 原先 fold-glide 只接 `[data-variant="think"]` 的 DisclosureRow 与过程组头 `button[data-process-activity]`；命令（CommandStatusRow）、工具（ToolRow/bash 视图）、上下文注入（ContextInjectionRow）、重试、系统提示等行都是 DisclosureRow 但没有动画。
- 改为通用处理：点击任意打开的 `[data-disclosure-row][role="button"]`（其祖先 `[data-open]`），对 `[data-disclosure-header]` 后面的内容做高度收起（180–380ms 按距离），再重放点击；观察 `data-open` 出现时对内容做 0→高度展开；淡入 CSS 也从 think 专用改为 `[data-open] > [data-disclosure-header] + :is(div, section, pre, ul)`。
- 未覆盖：`button[data-turn-process]`（「已完成，用时…」）展开/收起的是多个成员行（`data-turn-process-hidden`），不是单个 body，暂未加动画。thinking-long 回归通过（flags 全 true、cappedFrames 143、stepChanges 3）。
## 2026-12-24 第十一轮：收起停顿与大段内容部分透明

- 收起停顿：宿主用 flowItem 的 `margin-top: var(--dsh-chat-flow-gap, 4px)` 充当行间距；`closeRows` 只动画 height→0，margins 留到重放点击加 `hidden` 时才消失，动画末尾像停一下再跳。修复：`closeRows`/`rollOpenRow` 的 keyframes 同时动画 `margin-top`（0 ↔ 计算值），duration 总量也计入 gap。
- 大段内容部分不显示：chat-reveal 的 `addFresh` 之前每个文本节点片段都把出生时间往后推最多 40ms；一大段内容被拆成很多小文本节点时，末尾片段要排队几百毫秒到数秒，期间 bornAt 在未来、step=0（0% alpha）一直透明。修复：整批总错峰限制在 ≤40ms 内按字符比例摊开，整段在 240ms 内淡入完。
- 回归：thinking-inline-code（revealFrames 113 / maxReveal 6）、thinking-long（flags 全 true、cappedFrames 143、stepChanges 3）均通过。
## 2026-12-24 第十二轮：思考收起尾部卡顿（内边距不能随 border-box 高度归零）

- 现象：回合过程收起已平滑，但思考行收起在末尾停一下。数据：think 行高 278→…→32 后停约 5 帧（win 被挤到 8px），随后 expanded 翻 false 到 24。
- 原因：思考正文容器有上下 padding（约 8px）；`box-sizing: border-box` 下 height 动画到 0 也最多缩到 padding-box 高度 8px，于是最后约 70ms 动画尾部视觉无变化，等到重放点击卸载内容时这 8px 才消失，形成停顿。
- 修复：`closeGlide` 关键帧同时把 paddingTop/paddingBottom/marginTop/marginBottom 收到 0；`rollOpen` 展开反向从 0 恢复。复测 spanner-session：278→277→272→…→26→25→24 连续变化，到 24 后下一帧 expanded 翻 false，无平台期。
## 2026-12-24 第十三轮：快速流式下部分文字长时间透明（cursor 跨批次累积）

- 现象：大段/快速到达的内容里仍有一部分一直不显示，持续到动画结束后才出现。
- 根因：chat-reveal 的 `addFresh` 用跨批次的 `cursor = max(cursor, now) + spread`（spread 每批最多 40ms）排出生时间；当批次来得比 spread 快（例如 50 字/5ms 快速流式），cursor 以数倍实时速度往前跑，bornAt 落在未来数秒；paint 对这些 run 的 age 为负 → step 0（0% alpha）→ 整段透明直到 cursor 追上。之前两轮只限制了单批 spread，没堵住跨批累积。
- 修复：每批改为从 `performance.now()` 起算，不再跨批携带 cursor；每批总错峰 ≤24ms。任何新字符最多透明 240+24ms。
- 新增 `thinking-rapid` 场景（50 字/片、5ms 间隔）回归：无 console 错误；spanner-session / thinking-inline-code / thinking-long 回归通过。
## 2026-12-24 第十四轮：小鲸尾运行状态文字随当前行动同步

- 需求：底部「小鲸尾 + 深度求索中，用时 …」不只显示深度求索，按当前在跑的行动显示运行命令、调用工具等。
- 实现：`installRunningStatus`（不依赖 chatAnimations，`dsh-chat-ux` 同场让位）读 `[data-chat-flow]` 里最后的 `[data-tool][data-state]`/`[data-program-call][data-state]`/`[data-variant="others"][data-state]` 运行行：按宿主 `activity(name)` 规则把工具名映射到 read/readImage/search/write/edit/commands/code/webSearch/webFetch/subagents/plan/questions/tools，preparing 状态用对应准备文案；无运行工具行时保持宿主「深度求索中」。
- 改的是宿主 RunningStatus 的文本节点与装饰副本的 `data-shimmer-text` 属性（保留小鲸尾、计时、扫光结构）：记住宿主原文，替换其中的默认短语（深度求索中 / Deep diving / 深掘り中）；宿主每秒重渲染后由 MutationObserver 在同一微任务里再次替换，卸载时恢复原文。
- 合成 DOM 验证（.dsh/tmp/status-debug.mjs，thinking-long 运行中注入 `#dbg-tool`）：初始「深度求索中，用时 1秒 ···」→ bash running「正在运行命令…」→ 1.3s 后仍是「正在运行命令…」→ read running「正在读取文件…」→ 未知工具「正在调用工具…」→ bash preparing「准备运行命令…」→ ok「深度求索中…」→ 移除仍「深度求索中…」。
## 2026-12-24 第十五轮：bash 命令识别与运行状态行抖动

- 现象：web 搜索能同步到「正在搜索网页」，但运行 bash 时回到「深度求索中」；同时底部「深度求索中，用时…」在流式期间上下抖。
- 原因 1：bash 运行行是独立 bash 卡片 `[data-inspect-scope][data-sample="bash"][data-state="running"]`，没有 `data-tool`/`data-program-call`，之前的查询漏掉。修复：状态检测选择器加入 `[data-sample][data-state]`（bash→commands，其他→tools）和 `[data-team-command][data-state]`。新增 mock 场景 `tool-bash`（先发 bash 工具调用 `sleep 2 && echo ok`，再回答案）实测：运行期显示「正在运行命令，用时 1秒 ···」，《用时 2秒》仍是运行命令，工具 ok 后回「深度求索中」。
- 原因 2：运行行是 flow 最后一行，流式换行时：宿主 pin 滚动把列上移 + 我们的 chat-follow 给列加 translateY（再滑回），运行行没抵消这段位移；另外运行中的思考行展开时我们用固定高度动画（按插入时高度），文字在动画期间继续变长，动画一结束高度从 76 跳到 220，运行行也跟着跳 144px。
- 修复：① chat-follow 的滑入同时给 `[data-chat-running]` 做反向 transform（参考 chat-follow 的 counter-slide），列停它也停；② 新增 `installRunningPin`：跟随尾部时给运行行加 `data-dsh-jing-pin`（CSS sticky 到底部，位置按 composer 卡片上沿-12px 算，与回到底部按钮同口径），并加 17px 背景条遮住缝隙；折叠忙碌期间（foldIsBusy）保持吸附，滚动/缩放/属性变化/180ms 轮询刷新；③ 运行中的思考行展开（data-open 且 state=running）不做高度动画，只保留 CSS 淡入，内容自然长高。
- 复测（thinking-long，1900px 列宽）：稳态流式期间运行行 top 从 522 变化到 526 共 4px（此前每换行上下抖）；运行行 1797→1997 随内容自然下移后吸底稳定；结束收起阶段随内容回缩上移，无中间回弹。thinking-long 回归 flags 全 true、cappedFrames 142、stepChanges 3。
## 2026-12-24 第十六轮：状态文字切换的上下滚动淡入淡出

- 需求：思考↔运行命令/工具等状态切换时，像 claude-style 一样旧文字上移淡出、新文字从下方上移淡入。
- 实现：installRunningStatus 改为 state machine（applied/swap/pending）；活动词变化时对宿主 TextShimmer 根 `[data-shimmer]` 做 WAAPI：旧词 translateY 0→-8px、opacity 1→0、blur 0→2px（120ms ease-in-out），再写新词并 translateY +8px→0、opacity 0→1、blur 2px→0（150ms ease-in-out）；参考是 150ms+50ms 错峰/150ms。宿主每秒重渲染期间，swap 进行中按当前阶段保持文字；特殊状态用 pending 排队。减弱动效时直接替换无动画。
- 验证（.dsh/tmp/swap-check.mjs 合成运行行）：深度求索中→正在运行命令、正在运行命令→正在读取文件、→恢复深度求索中，逐帧都为旧词 opacity 1→0、新词 0→1 的 8px 上移过程，约 290ms 完成；宿主每秒 tick 不触发动画。
## 2026-12-24 第十七轮：思考结束→工具运行（重建运行行）的切换动画

- 场景：会话流里思考自动展开→结束折叠→工具/命令开始运行；宿主在 step 边界会重建 `[data-chat-running]` 行，新行没有旧 state。
- 实现：installRunningStatus 增加跨行携带的 `lastWord`（turn 内新行挂载时若与当前活动词不同，则先用旧词渲染再触发同样的上移淡出/下方淡入 swap）；行消失时 lastWord 归 null，新 turn 从头开始。
- 合成验证（.dsh/tmp/rebuild-check.mjs：克隆替换 running 行并注入 bash running 行）：新行从「深度求索中…」opacity 1→0（约 130ms）后换成「正在运行命令…」opacity 0→1 上移，约 290ms 完成。
## 2026-12-24 第十八轮：会话流里新出现的行加入轻量入场动画

- 需求：截图里展开的「已完成，用时 42 秒」过程组中，新出现的「运行命令」等行是一瞬间出现的，没有动画。
- 实现：新增 `installRowEnter`（chatAnimations 且非 dsh-chat-ux 时安装）：MutationObserver 监听 `[data-chat-flow]` 内新增的 `[data-chat-flow-kind]` 行，跳过用户/steering/尾部行与隐藏行、跳过整列挂载（会话切换），对其做 180ms 淡入 + 从 translateY(4px) 上移归位（cubic-bezier(0.22,0.61,0.36,1)）；卸载时取消动画。
- 实测（.dsh/tmp/row-enter-check.mjs，tool-bash）：发送后新出现的 context / assistant-step / tool-call 行逐帧 opacity 0→0.25→0.47→…→1、transform translateY 4→3→2.1→…→0，验证入场生效。
## 2026-12-24 第十九轮：运行行小鲸尾放大

- 需求：底部「深度求索中」行里会动的小尾巴大一点。
- 实现：CSS 覆盖 `[data-chat-running] [class*="_runningIcon"]` 的宽高为 `calc(24px + var(--dsh-content-font-delta, 0px))`（宿主默认 14px），动画遮罩 `background / mask center 100% 100%` 随容器自动缩放。
- 验证（.dsh/tmp/pin-check.mjs）：运行行图标 getBoundingClientRect 24×24，运行行仍吸附正常。
## 2026-12-25 第二十轮：chat-send 消息气泡入场（flight / grow）

- 需求（handoff 下一步 1）：发送后用户气泡从输入框飞入（默认 flight）或原地长出（grow）；参考 `dsh-claude-style` chat-send（MIT，flight 400ms + landing 150ms，grow scale(0)→1 320ms cubic-bezier(0.34,1.3,0.64,1) 原点 100% 100%）。
- 实现：`installChatSend(prefs)`；偏好 `chatSend`（默认 true）、`messageEnter`（`flight` 默认 / `grow`）。新提交回声 `[data-chat-flow] [data-submission-echo]` 出现时：flight 隐藏 echo 与替身用户行（`data-dsh-jing-sending` 保留布局），克隆气泡为 fixed ghost 从 composer 卡片输入区（left+14/top+10/width-28/高 38）动画到气泡目标位置（WAAPI left/top/width/height 400ms），结束后若真实行位置已对齐直接显示，否则 150ms 微调落地；grow 隐藏 echo，用户行替换后对气泡做 scale 0→1 320ms 回弹。回声节点先在 body 外挂再移入 flow，因此用 body 级 MutationObserver + 按 `[data-chat-flow]` 扫描，而非只看新增节点 closest。
- 实测（.dsh/tmp/chat-send-check.mjs，text-slow）：flight：echo 75ms 出现→隐藏；ghost 从 (341,780,746×38) 逐帧飞到 (969,92,116×42)，约 505ms 时行显示、ghost 移除；grow：气泡 transform scale 0→0.18→…→1（带 overshoot），约 320ms。text-slow/message-long 回归无 console 错误，message-long 折叠仍正常（scrollH 724/h 320）。
## 2026-12-25 第二十一轮：状态切换动画只动活动词（不动用时后缀）

- 需求（用户小尾巴）：状态切换时「，用时 X 分 Y 秒 ···」后缀不要跟着滚动/淡入淡出。
- 实现：installRunningStatus 不再对 `[data-shimmer]` 根做 WAAPI，改为把宿主标签文本拆成两个部分：注入的 `[data-dsh-jing-status-word]`（活动词 span，inline-block）+ 宿主文本节点保留「，用时 …」后缀；切换只动画活动词 span（旧词上移淡出 120ms / 新词下方淡入 150ms），后缀保持静止；宿主每秒重渲染会丢掉注入 span/重写文本节点，观察器在微任务内重建 span 并恢复后缀（`state.wordSpan.isConnected` 检查）。
- 验证（.dsh/tmp/swap-check2.mjs / tick-check.mjs）：切到 bash/read 时只有活动词 opacity 0→1、transform 8px；suffix 始终「，用时 1秒 ···」；跨秒刷新时 suffix 变「，用时 2秒 ···」且 0 帧活动词动画（opacity 1、transform none）。rebuild-check 重建行仍切换词；截图 status-swap2.png 版式正常。
## 2026-12-25 第二十二轮：chat-anchor 回答首行定位（opt-in）

- 需求（handoff 下一步 2）：回答开始生成时，若读者跟随尾部，把回答首行带到对话区顶部并保持在那里阅读；参考 `dsh-claude-style` chat-anchor（默认 pref `answerAnchor: false`）。
- 实现：`installAnswerAnchor(prefs)`（`answerAnchor: true` 时安装，默认关）。MutationObserver 看 flow 内 `data-streaming` / `data-chat-flow-kind` 变化；取最后一个非 process-member 的 `assistant-step` 行且含 `[data-streaming]`；要求 flow 在 `[data-chat-following-tail]` 中；按 `scroller.scrollTop + rowTop - scrollerTop` 写入 scrollTop，并用 ResizeObserver（行 + 列）在内容增长/上方思考折叠时继续对齐，`answerAnchorHold` 让 chat-follow 停滑；用户滚轮/触摸/键盘滚动/拖滚动条（pointerdown 在 scroller）释放；回答 streaming 标记消失 400ms 后释放；每行只锚一次（WeakSet）。
- 复测：text-overflow（520px 高视口）topRel 从 232→0 后 scrollTop 固定在 228 不随内容增长；spanner-session（4s 思考 + 答案）在思考折叠后仍保持 topRel 0（scrollTop 256，following false）；滚轮上滚后 released 且不再被拉回；未开启 pref 时无行为变化。
## 2026-12-25 第二十三轮：chat-wait 精确 detail 与超时「暂未响应」徽标

- 需求（handoff 下一步 3）：chat-wait 剩余件——精确 detail（工具/文件/命令细节）与超时「暂未响应」徽标；等待词轮换可选未做。
- 精确 detail：`activityNow` 读取运行行 `innerText`（去掉首行状态词与标题行，取摘要行）作为 detail；read/readImage →「正在读取 <detail>」、edit →「正在编辑 <detail>」、write →「正在写入 <detail>」、commands/tools 等 →「<活动词>：<detail>」；detail 截断 32 字；中英双语。实测 tool-bash：`正在运行命令：sleep 2 && echo ok`（仅运行期显示，think/ok 时回退基础词）。
- 超时徽标：新增 `.dsh-jing-wait-badge`（`--dsw-alias-state-warn-label` 16% 底、11px/16px、圆角 5px），在 waiting row 的 `.runningContent` 里追加，进入/退出 180ms/120ms 缩放+上移+模糊动画（减弱动效禁用）。判定：turn 运行中、无 `data-holding`、当前无运行工具行、无 running think 行、flow 内无 `[data-streaming]`，且空闲持续 ≥10s（固定下限，暂未接宿主 TTFT 统计）；响应/活动恢复时移除。
- 实测（mock 新增 `wait-long`：holdMs 12000）：running 行出现后每 1s 刷新用时，10.0s 出现「暂未响应」徽标并随用时延续，12.0s 回答开始后行消失/无残留；截图 wait-badge.png 正常。
## 2026-12-25 第二十四轮：过程摘要数字滚动与计数口径核对

- 对照结论：参考 `countProcessItems` 与我们 `countsOf` 的口径**一致**（只数 `[data-step-process-content]` 的直接子行：assistant-step reasoning→思考、其他→输出、tool-call→工具、其他→记录）。之前记录「参考 1 条 vs 我们 4 条」是参考在已完成轮次折叠隐藏时 `.dsh-claude-process-summary-fit` 里残留的早期测量文本；展开参考轮次后其摘要同样是「执行 1 次思考，记录 4 条」（实测 ref-summary2.mjs）。因此计数口径无需改动。
- 数字滚动：`installProcessSummary` 改为分项结构：`.dsh-jing-process-summary-part[data-figure]` = words + roll（含隐藏 sizer 撑宽 + digit）+ words；计数变化时旧 digit `data-dsh-jing-roll="exit"` 上移淡出、新 digit `enter` 从下方上移进入（160ms cubic-bezier(0.4,0,0.2,1)），160ms 后移除 exit；减弱动效直接替换；全文/紧凑切换只改词与分隔符，不重播数字滚动；`test/run.mjs` summary 采集改为从 part 拼当前 digit。
- 验证：合成过程组（roll-unit.mjs）记录 1→2 时逐帧出现 `1:exit`+`2:enter`，160ms 后只剩 `2:enter`；thinking-long 回归 flags 全 true、cappedFrames 142、stepChanges 3、summary「执行 1 次思考，记录 4 条」、无 console 错误。
## 2026-12-25 第二十五轮：M2 设置界面与偏好热更新

- 需求：设置页集中管理 6 个偏好（`chatAnimations`/`reasoningDisplay`/`chatReveal`/`chatSend`/`messageEnter`/`answerAnchor`），改动即时生效，无需刷新。
- 实现：注册 `settings.section`（id `oh-my-jing`, order 35, locale `oh-my-jing`）；`factory(require)` 取 React 自写控件（`role="switch"` / `aria-pressed` 分段），文案走 `ctx.locale.register` + slot `locale` 注入的 `t`；继续用 `localStorage['oh-my-jing:prefs']`；`ctx.effect` 订阅 `writePrefs`/`storage`；功能按 6 组签名差量 dispose+重装（core / reasoning / chatSend / chatReveal / answerAnchor / runningStatus），总开关关闭时子项禁用、`answerAnchor` 保持可操作；`data-dsh-jing-chat-anim` 同步门控 CSS 淡入。
- 新增 `test/settings.mjs`（真实 DSH + mock LLM + Playwright）：从账号菜单「更多 → 设置」打开设置弹窗，进入「Oh My Jing」分区；断言默认值、总开关禁用关系、逐项写入 localStorage 与刷新后保持、热生效（collapsed 不展开/无窗口、chatReveal off 无 highlight、grow 无 ghost、恢复后均有）、流式过程中切换总开关清理与恢复 DOM、无 console 错误。结果：39/39 通过（`.dsh/tmp/e2e/shots/settings-summary.json`，截图 settings-01..05）。
- 顺带修复（热更新前置/缺失）：补齐 `.dsh-jing-process-summary-part/words/roll/sizer/digit` 与 `[data-dsh-jing-roll]` 160ms 滚动动画、`.dsh-jing-wait-badge` 样式（此前 JS 打了类名但无 CSS）；installFoldGlide 追踪/取消 WAAPI 与 rAF、恢复 box-sizing、dispose 后阻断 replay；installChatFollow 加 disposed 守卫与 resizeObserver.disconnect；installRunningStatus 追踪所有状态并同步移除徽标；processAutoFold 追踪 rAF；messageFold/processSummary 按跟踪集合清理。
- 回归：`thinking-long`（flags 全 true、cappedFrames 142、stepChanges 3、summary 正确）、`message-long`（fold collapsed→展开 724/收起）、`thinking-code`（revealFrames 272 / maxReveal 14）、`spanner-session` 宽列 1900（flowFrames 89 / maxFlowY 64、revealFrames 440 / maxReveal 11）、`tool-bash`（无 console 错误）均通过。
- 未验证：英文界面下的设置页文案（字典已同时提供 zh/en）、插件详情行（row detail）里的设置页自动渲染、宿主 0.4 运行态。

## 2026-12-25 第二十六轮：三套配色方案（M2）

- 需求：用户提供 deepseek/gemini/kimi 三套角色配色（palette.json），替代原四候选；三套都做、默认 deepseek。色板见 docs/palettes.md。
- 实现：`client.js` 内置 `PALETTES` 与 `buildThemeTokens()`（种子/文本/边框/品牌/按钮/交互/浮层 → DSH alias token 明暗对）；`ensureContrast()` 修正不达标的次要文字、浅色链接/info 按钮与暗色链接；语义状态色、代码高亮保留宿主；`ctx.theme.overrideTokens` 随 `palette` 偏好热切换；设置页新增「配色方案」卡片（3 个带四色圆点的选项，`aria-pressed`）；偏好键新增 `palette`（默认 deepseek）。
- 实测（test/settings.mjs，122 项全过）：三套 × 明/暗 `--dsw-alias-brand-primary` 与 `--dsw-alias-bg-base` 实测为 `#1B274B/#F4F7FC`、`#3464A4/#0A0B0E`（deepseek，暗色于 2026-12-25 用户反馈后改黑底）、`#1E1438/#F6F3FC`、`#F6F3FC/#110B22`（gemini）、`#1F244D/#F6F7FC`、`#F6F7FC/#121429`（kimi）；切换即时生效、刷新保持；每套明暗各检查 11 组对比度（正文/正文非底色/次文/三等/链接/主按钮文字/信息按钮文字/浮层主次文字/toast 操作/侧栏文字）全部达标；无 console 错误。
- 视觉：截图 `.dsh/tmp/e2e/shots/palette-*-{light,dark}.png`（设置页）与 `chat-*-{light,dark}.png`（会话页，细看深浅底、侧栏、气泡、输入框）。
- 回归：thinking-long（flags 全 true、cappedFrames 142、stepChanges 3、summary 正确）、message-long（折叠/展开 724/收起）通过，无 console 错误。
- 追加（用户反馈「DeepSeek 暗色太蓝、会话流文字太浅」）：DeepSeek 暗色改黑底为主（bg `#0A0B0E` / surface `#15171D`），主文字 `#F3F5F8`、次文提亮 `#A8B0BE`；主题蓝只作点缀（主按钮/开关 `#3464A4` + 白字，链接/焦点 `#4AB3D6`），`label-primary-foreground` 暗色改白；重跑 test/settings.mjs 122/122 通过，截图 chat-deepseek-dark-v2 / settings-deepseek-dark-v2。
- 未验证：真实用户页面最终观感；DSH 0.4 运行态。
## 2026-12-25 第二十七轮：真黑底 + 主题点缀（参考 Gemini 设计稿）

- 反馈：DeepSeek 黑底改完后「不太有主题的感觉」；用户提供 Gemini 生成的 True Black / OLED 设计参考（三套配色各有暗色稿 + 亮色 companion：近黑底、深灰卡面、主题色按钮/开关/选中条、金色徽章点缀）。
- 改动：三套暗色统一真黑底（bg deepseek `#07080B` / gemini `#08060C` / kimi `#07080C`，surface `#101217` / `#100E17` / `#0E1018`，浮层 `#12151C` / `#141020` / `#111420`）；次文提亮（`#A8B0BE` / `#B2A9C6` / `#A9AEC4`）；`darkFilled: true` 全部启用：主按钮/开关/复选框 = 主题饱和色 + 白字（`#3464A4` / `#644BB4` / `#746CAF`，kimi 自动调到白字 4.66）；链接/焦点/激活配色卡/自定义开关用强调色（`#4AB3D6` / `#C846D4` / `#5D9CEC`，自定义开关改用 `--dsw-alias-link`）；`state-warn-*` 映射金色 `warm` 作徽章/提醒点缀（浅底 ensureContrast 到 ≥4.5）；亮色主按钮改为主题次色（`#3464A4` / `#644BB4` / `#746CAF`）并同步 `label-primary-foreground` 白字。
- 实测（test/settings.mjs，134 项全过）：三套 × 明/暗 token 期望更新（品牌色三套明暗均为 `#3464A4` / `#644BB4` / `#746CAF`；底色如上），对比度配对从 11 组增到 13 组（新增次文对 layer-2、`state-warn-label` 对 bg-base），全部达标；无 console 错误。
- 截图：`.dsh/tmp/e2e/shots/palette-{deepseek,gemini,kimi}-{light,dark}.png`（设置页）与 `chat-{deepseek,gemini,kimi}-{light,dark}.png`（会话页）。
- 追加（用户反馈「主会话套一个稍浅一点的背景，跟纯黑背景有点对比」→ 澄清是指 `[data-chat-flow]` 背景与整个主会话有对比）：暗色 `bg-base` 回到近黑（#07080B / #08060C / #07080C），侧栏 `darkSidebar` 纯黑（#040507 / #050408 / #040508），给对话列 `[data-conversation-scroll] [data-chat-flow]` 加面板背景（新 token `--dsh-jing-flow-bg`：暗色 #0F1115 / #0F0C15 / #0E1017，亮色 #FCFDFE / #FDFCFE / #FDFDFE）；DOM 实测 `[data-chat-flow]` 为 `[data-conversation-scroll]` 内的列（`.column`：`width:100%; max-width: var(--dsh-chat-content-width); margin:0 auto;`，初始 rect 742×205、父级 padding 16px 32px），背景生效 `rgb(15,17,21)`。
- 追加修正（用户反馈「border 也应用到思考那一块了 / padding 可以加一点 / 底部和输入框贴在一起」）：宿主在过程组内容 `[data-step-process-content]` 上也标了 `data-chat-flow`（ChatGroupSeat），选择器加 `:not([data-step-process-content])` 只匹配顶层对话列；面板改为真实内边距 `padding:16px 18px 20px` + `border:1px solid border-l2` + `border-radius:18px` + `margin-bottom:24px` + `box-sizing:border-box`（去掉 box-shadow 外扩），列内容宽度因左右 padding 收窄 38px；重跑 test/settings.mjs 134/134、message-long（折叠 h=320/展开 724 正常）、spanner-session 宽列 1900（flowFrames 171 / maxFlowY 80，列变窄后换行更多）、thinking-long（flags 全 true、cappedFrames 143）通过；截图 message-long-05 与 spanner-session-05 可见面板底部与输入框有间距。
- 未验证：真实用户页面最终观感；DSH 0.4 运行态。
## 2026-12-25 第二十八轮：对话列面板改主题蓝，修运行行/思考表头黑底，加宽左右内边距

- 反馈：左右 padding 再大些；「深度求索中」背景是黑的；思考展开时「思考」表头背景是黑的；`data-chat-flow` 换成主题蓝色。
- 实现：`--dsh-jing-flow-bg` 改主题淡染（暗色 `mix(background, secondary, 0.30)`：deepseek `#152439` / gemini `#241B3E` / kimi `#2A2840`；亮色 `mix(background, secondary, 0.10)`：`#E1E8F3` / `#E7E2F5` / `#EAEAF5`）；次要文字/链接/金色警示改为同时以 flow 面板为背景 `ensureContrast`；面板 `padding: 16px 28px 20px`。
- 黑底根因与修复：① 我们自写的运行行 pin 背景 `var(--dsw-alias-bg-base)` → 改 `var(--dsh-jing-flow-bg, var(--dsw-alias-bg-base))`；② 宿主 `ReasoningRow.module.css:21` 在思考展开时给 `[data-disclosure-header]` 设 `background: var(--dsw-alias-bg-base)`（sticky 表头）→ 新增覆盖规则指向 `--dsh-jing-flow-bg`。
- 实测：DOM（深色 thinking-long 运行中）`flowPanel = header = runningRow = rgb(21,36,57)`，过程组 `[data-step-process-content]` 背景透明、border 0；test/settings.mjs 164/164 通过（新增 flow 面板 5 组对比度 × 3 套 × 明暗）；thinking-long 回归通过（flags 全 true、cappedFrames 143、stepChanges 3）；截图 chat-deepseek-dark / think-dark-bg-check.png / thinking-long-01。
- 未验证：真实用户页面观感；DSH 0.4 运行态。
## 2026-12-25 第二十九轮：压暗主题蓝面板、柔和白字、上滚时暂停滑入

- 反馈：主题蓝太亮、白色文字有点亮、对话向上滚动时 `data-chat-flow` 底部一直抖。
- 颜色：暗色 flow 面板混合比例 0.30 → 0.18（deepseek `#0F1927` / gemini `#19122A` / kimi `#1C1B2B`）；暗色主文字与浮层文字改为柔和白（`#D9DEE7` / `#E0DCEB` / `#DDE0EB`）；亮色不变。test/settings.mjs 164/164 通过（含 flow 面板对比度）。
- 抖动：复现（流式生成时向上滚轮）发现 chat-follow 的列滑入在被宿主 scroll-pin 拉回时反复 startSlide/stopGlide，列 transform 连续 34 帧变化，底部上下弹跳；修复为监听向上滚动（scrollTop 下降 >0.5px）后暂停列滑入 `readerHoldUntil = now + 450ms` 并立即停滑。复测同一脚本：向上滚轮期间 transform 帧从 34 → 1，底部只随宿主滚动平滑移动（宿主在 25px 跟随阈值内仍会拉回 scrollTop，属宿主行为）。thinking-long 回归通过；截图 think-dark-bg-check.png。
- 未验证：用户真实会话里（尤其非流式静态长对话）的抖动是否仍有；若仍有需用户给出复现步骤（流式中/结束后、面板整块还是底边）。
## 2026-12-25 第三十轮：面板改回浅黑、文字再调柔、面板改为列外静态层修「深度求索中下方反复变大」

- 反馈：① 深度求索中（展开的思考还没到高度上限时）那行文字下方不停向下变大再恢复原样；② 主题蓝不协调，换回浅一点的黑色；③ 白色文字再柔和一些（高对比不舒服）。
- ① 根因：思考未封顶前每行长高都会触发宿主 scroll-pin，`chat-follow` 给对话列做 `translateY` 滑入（from→0），运行行被反向补偿固定在屏幕；但之前面板背景/边框画在列上，列滑入时把卡片底边一起拖下去再收回，所以每段新思考都「向下变大再恢复」。修复：新增 `installFlowPanel`，在列前插入 `position:absolute` 的兄弟层 `.dsh-jing-flow-panel` 画面板（对齐列 layout box：`getBoundingClientRect().top - translateY` 去除滑入位移；RO 同帧跟踪列高；父级临时 `position:relative`），列只保留 padding/margin 和透明边框。复测流式（长对话第二轮流式思考）46 个有变换帧中，列 rect 底 515→494、运行行底固定 472、面板底固定 493；卡片底边不再随滑入向下弹出。
- ②③：`--dsh-jing-flow-bg` 回中性色——暗色 `mix(background, surface, 0.45)`：#0F1115 / #0F0C15 / #0E1017（浅一档黑），亮色 `mix(background, surface, 0.75)`：#FCFDFE / #FDFCFE / #FDFDFE；暗色主文字再降为 `#B6BECC` / `#C1BBD2` / `#BBC2D2`（对比约 10–11），次文 `#98A1AF` / `#9F97B6` / `#9BA3B7`（约 7–8）；次要文字/链接/金色警示改为 `ensureOnBoth` 同时满足底色与面板对比。
- 验证：test/settings.mjs 164/164；DOM 实测面板与列 layout rect 完全一致（bg rgb(15, 17, 21)）、面板位于列前、内容在面板上方；无 console 错误。截图 panel-layer.png。
- 未验证：真实用户页面观感；DSH 0.4 运行态。
## 2026-12-25 第三十一轮：插话消息顶部被运行行遮罩盖住

- 现象（用户截图）：运行中插话发送后，插话气泡顶部被盖住一截。复现（`wait-long` 场景 + 排队行「插话发送」按钮）：插话气泡 rect top=353 与运行行 bottom=353 相接，运行行 `::after`（17px 缝隙遮罩，背景 flow-bg、所在行 z-index 1）盖住了气泡顶部 17px；气泡本身 42px 高正常。
- 修复：`installRunningPin` 新增 `data-dsh-jing-tail`——只有运行行下方没有可见的后续行（`[data-chat-flow-key] / [data-message-bubble] / [data-pending-steering] / [data-submission-echo]` 且 rect.top >= row.bottom-1）时才标记；CSS 的 `::after` 改为仅 `[data-dsh-jing-pin][data-dsh-jing-tail]::after` 生效。插话行存在时不再画遮罩，气泡完整显示。
- 新增 `test/steer.mjs`：6/6 通过（插话按钮存在、气泡高度 ≥40、运行行无 tail 标记、`::after` content none、气泡顶部命中元素为 bubble、无 console 错误）；test/settings.mjs 164/164 通过；截图 steer-bubble.png。
## 2026-12-25 第三十二轮：代码块与展开行动内容的背景/边框加明显

- 反馈（用户截图）：代码块背景与对话面板几乎同色、展开的行动内容边框不明显，问 palette 里有没有合适背景。
- 改动：暗色代码块背景改用调色板淡染（用户反馈初版仍偏亮后压深一档）——`markdown-code-block` = `mix(flow, secondary, 0.12)`（#131B26 / #191428 / #1B1C2A），banner 0.18（#16202F / #1E1732 / #212234），行内代码/tag 0.10（#131923 / #181225 / #191A27）；边框 alpha 略加强（浅 0.07/0.13/0.18/0.24，暗 0.11/0.17/0.23/0.29）；`[data-code-wrap]` 加 1px inset border-l2，`[data-variant="others"] pre`/`[data-variant="bash"] pre` 用 1px border-l2。亮色代码块保持原浅灰底。
- 验证：test/settings.mjs 164/164；DOM 实测 `[data-code-wrap]` 背景 rgb(29,40,57)、inset 边框 rgba(182,190,204,0.17) 1px；截图 code-view.png（展开思考中的代码块）。未验证真实页面观感、0.4 运行态。
## 2026-12-25 第三十三轮：左侧会话栏改深蓝

- 反馈：「左边显示会话的侧边栏 背景色改成深一点蓝色看看？」
- 改动：暗色侧栏 `--dsw-specific-sidebar-fill` 从近黑改为调色板主色淡染 `mix(background, primary, 0.30)`（用户反馈 0.65 太蓝后压暗）：deepseek `#0D111E` / gemini `#0F0A19` / kimi `#0E1020`（删掉原 `darkSidebar` 近黑常量）；文字/链接对比改为 `ensureOnAll` 同时校验底色、对话面板与侧栏。
- 验证：test/settings.mjs 176/176 通过（新增侧栏上的次文/链接对比配对，浅色侧栏导致 light 的次文/链接也更严并自动压深）；无 console 错误；截图 panel-layer.png 可见深蓝侧栏与主画布区分。未验证真实页面观感、0.4 运行态。
## 2026-12-25 第三十四轮：右侧文件预览背景与对话列面板同色

- 反馈：「右边预览文件的背景色 改成和data-chat-flow的背景一样」。
- 改动：`--dsw-alias-bg-document-preview` 全局映射到 `--dsh-jing-flow-bg`（PDF/Office 预览）；`[data-sidebar-right-panel]` 与 `[data-document-preview]` 作用域内把 `--dsw-alias-bg-base`、`--dsw-alias-bg-layer-1` 重绑到 `--dsh-jing-flow-bg`（覆盖右侧栏 pane 底、代码/文本预览、Markdown、Source/Html 预览）。
- 验证：脚本探针明暗两模式实测 paneBase / mdLayer1 / pdf 全部等于 flow（暗 rgb(15,17,21)，亮 rgb(252,253,254)），body 原始 `--dsw-alias-bg-base` 仍为 #07080B 未受影响；test/settings.mjs 176/176 通过。未验证真实文件预览页面观感、0.4 运行态。
## 2026-12-25 第三十五轮：浅色主题画布与 data-chat-flow 背景互换

- 反馈：「浅色主题太亮了 把画布和data-chat-flow的背景调换一下？」。
- 改动：浅色把 `L.background` 设为 flow/预览色（`#F4F7FC` / `#F6F3FC` / `#F6F7FC`），`--dsw-alias-bg-base` 改为原 flow 的 `mix(background, surface, 0.75)`（`#FCFDFE` / `#FDFCFE` / `#FDFDFE`）；暗色不变。文字/链接/警示对比的 ensure 目标按新画布 `lCanvas`、新面板 `lFlow`、侧栏三者更新。
- 验证：test/settings.mjs 176/176 通过（更新 point-color 期望的 bg 值）；截图 panel-layer-light.png（主面板为更柔和的淡蓝灰、外圈画布近白）。未验证真实页面观感、0.4 运行态。
## 2026-12-25 第三十六轮：浅色主题整体压暗

- 反馈：「还是好亮 整体的亮度能压一压吗」。
- 改动：三套浅色种子压暗——`background` #E6EBF3/#EAE5F2/#E9EBF3、`surface` #F3F5FA/#F5F2FA/#F4F5FA（原 #FFF/近白）；由此派生的画布 #F0F3F8/#F2EFF8/#F1F3F8、面板/预览 background、侧栏 #DBE3EE（deepseek，mix bg+secondary .06）、卡片/输入/代码块/气泡等整体随之变柔；暗色不变。文字/链接/警示对比 ensure 仍按新画布/面板/侧栏自动压深。
- 验证：test/settings.mjs 176/176 通过（更新浅色 flow/bg 期望）；截图 panel-layer-light.png。未验证真实页面观感、0.4 运行态。
## 2026-12-25 第三十七轮：浅色再下调一档

- 反馈：「再下调一档」。
- 改动：浅色种子再降约 8–9 个亮度级：background #DDE3EE/#E1DCEC/#E0E2EC，surface #ECF0F7/#EEECF6/#EDEEF7；画布 #E8EDF5/#EBE8F4/#EAEBF4，面板/预览=background，侧栏约 #D3DBEA/#DAD3E9/#DADBE9；暗色不变。文字/链接/警示对比由 ensureOnAll 自动跟随并仍通过。
- 验证：test/settings.mjs 176/176 通过（更新画布/点色 bg 期望）；截图 panel-layer-light.png。未验证真实页面观感、0.4 运行态。
## 2026-12-25 第三十八轮：浅色画布与面板背景换回

- 反馈：「画布和data-chat-flow的背景 换回来试试？」（在整体压暗两档后）。
- 改动：浅色 `lCanvas = L.background`（#DDE3EE/#E1DCEC/#E0E2EC），`lFlow = mix(L.background, L.surface, 0.75)`（#E8EDF5/#EBE8F4/#EAEBF4）；`--dsw-alias-bg-base` 用 lCanvas，flow/预览用 lFlow；文字/链接/警示 ensure 按 lCanvas/lFlow/侧栏校验；暗色不变。
- 验证：test/settings.mjs 176/176 通过（更新浅色 bg/flow 期望）；截图 panel-layer-light.png。未验证真实页面观感、0.4 运行态。
## 2026-12-25 第三十九轮：浅色代码块背景加深、过程行字体加深

- 反馈（浅色截图）：「代码块的背景 和 思考/运行命令 那一块的字体颜色可以深一点」。
- 改动：浅色 `markdown-code-block` 从 `mix(surface, background, 0.55)` 改为调色板淡染 `mix(background, secondary, 0.10)`（#CCD6E7 / #D5CEE6 / #D6D7E7），banner 0.16（#C2CFE2 / #CDC5E3 / #D0D0E4）；`lSecondary` 额外对 banner 做 4.5 校验。浅色下 `[data-chat-flow]` 内 `[data-disclosure-row]` / `[data-turn-process]` / `[data-process-activity]` 前景色改 `label-secondary`（深色不变）。
- 验证：test/settings.mjs 176/176 通过；浅色截图 code-view-light.png：代码块自定义 bg rgb(204,214,231)、inset 边框 rgba(18,23,38,0.13) 1px，与面板分离，过程行文字为更深次文色。未验证真实页面观感、0.4 运行态。
## 2026-12-25 第四十轮：浅色会话面板背景再压暗

- 反馈：「会话面板的白色再暗一点？」。
- 改动：浅色 `lFlow = mix(L.background, L.surface, 0.40)`：`#E3E8F2` / `#E6E2F0` / `#E5E7F0`（原 0.75：#E8EDF5/#EBE8F4/#EAEBF4）；画布仍为 `L.background`，surface/code/侧栏不变；右侧预览跟随 flow 同步略暗。
- 验证：test/settings.mjs 176/176 通过（更新浅色 flow 期望）；截图 panel-layer-light.png。未验证真实页面观感、0.4 运行态。
## 2026-12-25 第四十一轮：浅色左侧栏背景加深

- 反馈：「浅色主题 左侧边栏的背景色可以再深一点」。
- 改动：`lSidebar = mix(L.background, p.secondary, 0.12)`（0.06 → 0.12）：`#C9D4E5` / `#D2CBE5` / `#D4D5E6`；文字/次文/链接 ensure 自动按更深侧栏重新校验。
- 验证：test/settings.mjs 176/176 通过；截图 panel-layer-light.png。未验证真实观感、0.4 运行态。
## 2026-12-25 第四十二轮：设置页加入「应用主题」总开关

- 需求：「设置那里加一个选项：可以不应用主题 用回dsh本身的」。
- 实现：偏好新增 `themeEnabled`（默认 true）；设置页第一组「主题外观」加「应用主题」开关。关闭时调用 `overrideTokens` 的 disposer 清掉全部 token 层、清理全部功能分组与 `data-oh-my-jing` / `data-dsh-jing-chat-anim`，使用 DSH 原生外观；重新打开时重建 token 与功能。设置页样式从 `CHAT_STYLE` 拆出为独立 `SETTINGS_STYLE`（作用域 `.dsh-jing-settings` 等，不再依赖 `body[data-oh-my-jing]`），关闭主题时设置页仍正常显示与操作；其余控件在关闭主题时禁用（palette/动效/阅读定位）。
- 验证：test/settings.mjs 184/184 通过（新增主题关闭：prefs、body attr、token 清空、配色卡与动效控件禁用、设置页仍渲染、重新开启恢复）；探针 check-theme-off.mjs：关闭后 flow 面板 0、token 清空、body bg 回到宿主 #151517、settings 可见；刷新保持关闭；重新开启后面板与 token 恢复；无 console 错误。
- 未验证：真实页面观感、0.4 运行态。
## 2026-12-25 第四十三轮：「深度求索中」运行图标按主题替换

- 需求：「"深度求索中" 那个小鲸尾 可以替换吗？我想不同主题用不同的」。
- 实现：`applyFeatures` 在 body 写 `data-dsh-jing-palette`；深海蓝保留宿主鲸尾；星界紫用四角星、夜曲蓝用月牙 SVG mask（`::before`，`background-color: var(--dsw-alias-link)`），隐藏原鲸尾子节点，分别加 twinkle / float 动画，`prefers-reduced-motion` 下停止。主题关闭时移除 attr，恢复宿主鲸尾。
- 验证：脚本 check-running-icon.mjs 三套配色逐一实测 body palette attr、`_runningIcon` 24×24、子元素 display none、`::before` mask 为 SVG、星界紫 bg rgb(200,70,212)、夜曲蓝 bg rgb(93,156,236)、动画名正确；截图 running-icon-{deepseek,gemini,kimi}.png；test/settings.mjs 184/184 通过；无 console 错误。
- 未验证：浅色下图标观感、真实页面观感、0.4 运行态。
## 2026-12-25 第四十四轮：运行图标统一为空心线稿

- 反馈：「统一一下样式？四角星芒和月牙中间镂空？」。
- 改动：星界紫四角星、夜曲蓝月牙从实心填充改为 `fill='none' stroke='black' stroke-width='1'` 空心线稿（16 viewBox 与宿主鲸尾同为 1 单位线宽）；`_runningIcon` 统一取 `--dsw-alias-link` 作为颜色（深海蓝鲸尾也随 link 变青色）；保留 twinkle/float 动画与 reduced-motion 抑制。
- 验证：check-running-icon 三套重新截图，三枚均为空心线稿且同色源（深海蓝鲸尾青、星界紫星芒紫、夜曲蓝月牙蓝）；test/settings.mjs 184/184 通过；无 console 错误。
- 未验证：浅色/真实页面观感、0.4 运行态。
## 2026-12-25 第四十五轮：月牙调整为更接近满月

- 反馈：「月牙可以更接近满月一点」。
- 改动：夜曲蓝月牙 mask path 改为凸月轮廓 `M12.6 4.8A5.6 5.6 0 1 0 12.6 11.2A3.25 3.25 0 0 1 12.6 4.8Z`（外圆 r5.6，右侧只凹进较浅一小口），仍保持空心线稿、1 单位线宽、link 色与 float 动画。
- 验证：check-running-icon 重截图（running-icon-kimi.png 为接近满月的月相）；test/settings.mjs 184/184 通过；无 console 错误。
- 未验证：浅色/真实页面观感、0.4 运行态。
## 2026-12-25 第四十六轮：月牙再调瘦一点

- 反馈：「有点太接近满月 瘦一点点？」。
- 改动：夜曲蓝月相 mask path 改为 `M12 4.1A5.6 5.6 0 1 0 12 11.9A4.1 4.1 0 0 1 12 4.1Z`（凹口加大：±45°、内弧 r4.1），介于细月牙与满月之间；保持空心线稿、1px 描边与统一 icon 色。
- 验证：check-running-icon 重截图（running-icon-kimi.png）；test/settings.mjs 184/184 通过；无 console 错误。
- 未验证：浅色/真实页面观感、0.4 运行态。
## 2026-12-25 第四十七轮：字体功能（设置页）

- 需求（用户离开前指派）：「下一步做一下字体的功能」。
- 实现：设置页新增「字体」组（字体风格分段：跟随 DSH / 衬线正文 / 楷体正文；正文字体、界面字体、代码字体 3 个输入框；实时预览样张）。偏好 `fontScheme/fontProse/fontUi/fontCode` 保存到 `localStorage['oh-my-jing:prefs']`；`applyTypography()` 用 body 内联 var + `data-dsh-jing-font-*` 标记 + CHAT_STYLE 规则覆写 CSS 字体（`--dsw-font-family`/`--ds-font-family-code`/markdown 正文栈），不改宿主字体设置；`themeEnabled=false`/卸载/重置时 `clearTypography()` 清理。字体名白名单归一化（字母/数字/CJK/空格/._-，≤12 个，防注入）。
- 调试修正：探针发现宿主普通回答 markdown 不带 `data-markdown-variant`（仅 compact 思考带），改为 `[data-chat-flow] :is([data-markdown-variant], [class*="_markdown"])` 并覆盖标题/表格/引用自身 `font:` shorthand。
- 验证：`test/settings.mjs` 最终 200/200 通过（默认 host、字体风格切换、prose/ui/code 自定义栈 DOM 变量、解析边界、主题关闭清理/禁用、恢复默认）；`check-font.mjs` 探针：spanner-session 下 mdFont=`"LXGW WenKai", Georgia…`、strong 同、codeFont=`"JetBrains Mono", …`、UI=`'Inter', …`；`themeEnabled=false` 后全部属性清除、md/body 回宿主栈；`test/steer.mjs` 6/6、`test/run.mjs thinking-long` 通过；无 console 错误；截图 settings-01a-fonts-custom.png。
- 未验证：真实页面字体观感、未安装对应字体时的回退（系统衬线/楷体/无 LXGW 时的显示）、英文界面文案、0.4 运行态。
## 2026-12-25 第四十八轮：字体功能前置复核修正与真实聊天 DOM 回归

- 洛漓 Pre-flight（`.dsh/review-notes/font-preflight.md`）：部分成立——方向成立，指出 1 Blocker + 4 Major + Nits，均处理：
  - **B1**：正文不再用 `[data-markdown-variant]`（仅 compact 思考有）或 `[class*="_markdown"]` 类名片段，改为在 `[data-conversation-scroll]` 上重绑宿主 8 个 `--dsw-font-markdown-*` 简写 token（沿用宿主分拆字号/行高/字重子变量），零 DOM 类名依赖。
  - **M1**：UI/code 自定义栈尾改为宿主两段式 fallback（`var(--dsh-font-family-text, default), default` 等），去掉裸 `monospace`；sextet serif 栈把 SimSun 后移到 CJK sans 之后；补 `--dsw-font-mono` 同绑代码字体。
  - **M2**：字体名解析支持中英文逗号、`-apple-system`/`BlinkMacSystemFont` 免引号、允许 `+`；提交时把规范化列表回写输入框/偏好（非法项会被过滤并立即可见）。
  - **M3**：FontInput 的 Enter 检查 `isComposing`/`keyCode 229`，提交统一走 blur，不打断中文输入法。
  - **M4**：关闭主题时字体控件与其他控件一致禁用（与总开关决策一致），clearTypography 清理。
  - **测试**：settings e2e 扩充至 200/200（CJK 逗号、系统关键字、非法项过滤、12 项上限、主题关闭禁用/清理/恢复）；新增 `test/fonts.mjs` 17/17（`fonts-markdown` 新场景：真实聊天 DOM 的 h1/段落/strong/表格/行内代码/代码块字体、标题字号字重保留、宿主用户字体 fallback、theme off 回退）；`test/steer.mjs` 6/6、`thinking-long` 回归通过；无 console 错误；截图 fonts-chat.png、settings-01a-fonts-custom.png。
- 未验证：真实页面字体的主观观感（尤其中文字体未安装时）、英文界面文案、0.4 运行态。
## 2026-12-25 第四十九轮：运行中自动滚动跟随报障排查（未复现）+ 回归测试

- 反馈：用户称在字体功能那一轮运行期间「会话不会自动滚动到最底部」（截图停在运行中的工具行，底部有回到底部按钮）。
- 排查：新增 `test/mock-llm.mjs` 的 `multi-tool` / `multi-tool-many`（20 步工具调用）/ `multi-tool-slow` 场景与 `steps` 序列支持；新增 `test/follow.mjs` 7 项——先发 `spanner-session` 建立长历史，再跑 20 步工具回合并带自定义字体 prefs（serif + LXGW WenKai/Inter/JetBrains Mono），逐帧采样 `data-chat-following-tail` / scrollTop / floor / 回到底部按钮。结果：全程 `following` 未掉、跟随中 `top` 与 `floor` 差不超过 30px 的违例 0、回合结束仍跟尾且回到底部按钮不显示；长历史 + 多步工具 + 自定义字体未复现。另用切标签页/隐藏页探针未观察到断开（headless visibility 未真正隐藏）。
- 可能原因（未证实）：用户页面在我改字体期间一直开着，而我多轮保存 `client.js`（中间还有一次语法错误保存）；若本机运行 dsh-client-hmr/开发 watcher，重建插件会被热替换进已打开页面，插件 remount/阅读位置重算可能让宿主停止跟随；刷新页面可排除。另 DSH 宿主语义：读者上滚超过约 25px 后自动跟随会停止（回到底部按钮出现），需点按钮或滚回底部才恢复。
- 结论：当前提交下未复现代码缺陷；已加 `test/follow.mjs` 作为自动跟随回归门禁。需用户刷新后确认是否仍出现，以及出问题时是否可见向下按钮/是否手动上滚过。
## 2026-12-25 第五十轮：暗色代码块背景改中性灰

- 反馈：「暗色主题代码块的背景 又不太明显了 改成灰色背景看看？」。
- 改动：暗色 `markdown-code-block` 从主题淡染 `mix(dFlow, secondary, 0.12)` 改为中性灰 `mix(D.background, D.primaryText, 0.18)`：#27292E / #292730 / #272930；banner 0.24（#313439 / #34313C / #32353C）、inline/tag 0.14（#202126 / #221F28 / #202228）；亮色不变。
- 验证：test/settings.mjs 200/200、test/fonts.mjs 17/17 通过；截图 fonts-chat.png（代码块灰底与面板明显分离）；无 console 错误。未验证真实页面观感、0.4 运行态。
## 2026-12-25 第五十一轮：暗色代码块灰底再调亮

- 反馈：「还是有点暗 调亮一点吧」。
- 改动：暗色 `markdown-code-block` 提亮到 `mix(D.background, D.primaryText, 0.24)`：#313439 / #34313C / #32353C；banner 与代码体同色；inline/tag `0.20`（#2A2C32 / #2D2A34 / #2B2D34）；亮色不变。
- 验证：test/settings.mjs 200/200、test/fonts.mjs 17/17 通过；截图 fonts-chat.png；无 console 错误。未验证真实页面观感、0.4 运行态。
## 2026-12-25 第五十二轮：输入框重绘 v1（设置页 + composer）

- 需求：用户确认开工已排期的「输入框重绘（composer）v1」。
- 实现：偏好 `composerScope`（off 默认 / hero / conversation / all）、`composerBottomGap`（compact / theme / roomy）；设置页新增第 6 组「输入框」；`installComposerMarks` 只给主会话 `data-conversation-variant="main"` 且 phase 为 hero/active 的 `[data-composer-card]` 打 `data-dsh-jing-composer`，在父级打 `data-dsh-jing-composer-root="conversation"`；CHAT_STYLE 加卡片 18px 圆角、1px border-l2、shadow-lv2、字号 +1、gap 8px、padding-top 6px、focus-within 主题环、hero 输入框 86px、无工作区触发态（`aria-haspopup="menu"`）隐藏实线边框 + `--dsw-radius-panel:18px`、coarse pointer ≥16px、底部间距紧凑 0 / 宽松 16px、reduced-motion 关过渡。`installFollowTail` / `installRunningPin` 增加观察 `[data-composer-seat]` 以同步底部间距变化。占位提示文案 v1 刻意不改（保留宿主 i18n / React slot）。
- 洛漓 Pre-flight（`.dsh/review-notes/composer-preflight.md`）：部分成立（0 Blocker / 5 Major / 5 Nit），已全部处理：hero scope 禁用底部间距；workspaceTrigger 双框（--dsw-radius-panel 18 + 透明边框）；coarse pointer 16px 保护；followTail/runningPin 监听 seat；MO 过滤 records + 同步 sync 首帧落标、白名单 variant=main 且仅 hero/active、CSS 补 scope 门控、根标记替代 `:has`；去掉冗余 placeholder 颜色；signature 仅按 scope 重建。
- 验证：test/settings.mjs 210/210（第 6 组、默认值、hero 禁用 gap、持久化与重置）；test/composer.mjs 26/26（hero/active 标记与样式、占位文本不变、输入发送、热切换 gap/scope、跟随按钮随 seat 间距移动、多行草稿高度上限、embedded 不标记、workspace trigger 透明边框、theme off 清理）；无 console 错误；截图 composer-chat-roomy.png。
- 未验证：有图片附件时间距观感、窄屏 480px 工具栏、真实 IME 组合态、0.4 运行态；多行草稿测试用 bulk insert，因快速 Shift+Enter 会触发宿主既有 React #185（theme off 也复现，与本功能无关）。
## 2026-12-25 第五十三轮：输入框重绘 v1.1（对话页内联布局：胶囊 + 内嵌发送 + 工具栏外移）

- 需求：用户指出 claude-style 把模型选择器等按钮移到输入框外，选择补齐「完整 inline 布局」。
- 实现：仅对 `data-dsh-jing-composer="conversation"`：卡片透明 flex 列 + gap 6（保留宿主 `.row`/`.trailing` 原样，不破坏 `observeControlRow` 与 container 查询），`[data-input-scroll]` 变胶囊（14px 圆角、1px 边框、padding 8px 52px 8px 14px、focus-within 环挂胶囊而非整卡），input/placeholder 行高用 `calc(24px + --dsh-content-font-delta)`，工具栏留在胶囊下方画布、发送/停止按钮绝对定位到胶囊右下（`bottom = rowHeight + 11px`，`right:10px`），`ResizeObserver({box:'border-box'})` 跟踪 row 高度写 `--dsh-jing-composer-row-h`；双 `_primary` 时第一个右移 48px 且胶囊右留白 90px；空 `_activity` 隐藏；附件 rail margin-bottom 0；无工作区触发态虚线改到胶囊并补键盘 focus-visible；hero 保持 v1 卡片样式；theme off/scope off 清标记、root 标记与行高变量。
- 洛漓续审（`.dsh/review-notes/composer-preflight.md`）：原 `grid + display:contents` 方案 3 Blocker（row 测量/容器查询失效、附件掉行、双主按钮重合）不成立；改为当前 flex + absolute 版本后仍报 1 Blocker + 4 Major（双按钮重合、按钮纵向偏移/fallback、focus 环挂错 + 行高写死 + 附件贴边、watchedRows 泄漏与 root 标记漏清、空 activity 幽灵缩进 + 触发态键盘焦点），均已修正。
- 验证：test/composer.mjs 39/39（inline 透明卡/胶囊/发送内嵌居中/工具条下方/模型宽度与右对齐/热切换 gap·scope/跟随按钮随 seat/行高观察器/双按钮不重叠与命中/附件 rail 间距/工具栏聚焦不亮胶囊环/大字号行高/多行高度上限/embedded 不标记/触发态虚线/theme off 清理）；test/settings.mjs 210/210、test/fonts.mjs 17/17 通过；无 console 错误；截图 composer-chat-roomy.png。
- 未验证：真实图片附件观感、真实 running+sending 双按钮窗口、480px 真实窄屏、真实 IME、0.4 运行态。
## 2026-12-25 第五十四轮：输入框按钮缩小圆角方形、停止提示 Esc×2、下方统计与推理等级配色

- 反馈：① 发送/停止/附件按钮偏大，要小一点并改圆角正方形；② 停止按钮悬停提示出现两个 `Esc`；③ 输入框下方（推理等级颜色、几轮几步、缓存命中、上下文百分比）是否也有样式。
- 改动：`_add` 与 `_primary` 统一 28×28、8px 圆角（原 32px 圆/胶囊）；对话页内联胶囊右留白 48px、发送 `bottom = rowH + 13px`、`right:10px`，双主按钮并存时第一个 `right:44px` + 胶囊右留白 82px；模型触发器 `_triggerEffort` 用 `--dsw-alias-link` + 500 字重；对话 dock 统计 `[data-composer-stat] [class*="_pill"]` 次文色、图标与 ContextMeter `_trigger`（百分比）用 link 色、分隔符 tertiary；新增 `installKeycapDedup`（group `keycapDedup`）：把 tooltip 内连续重复的 kbd 折叠为第一个带 `data-dsh-jing-keycap-repeat="2"` + 后续 `data-dsh-jing-keycap-dedup` 隐藏，CSS 渲染 `Esc ×2`（宿主停止是双击 Esc 序列，不是重复渲染错误）。
- 验证：test/composer.mjs 43/43（按钮 28px/8px 圆角、发送居中、工具条/模型右对齐、推理等级与 dock 配色、停止提示 Esc×2 且第二枚隐藏、行高观察器、双按钮不重叠、附件间距、焦点环、多行、嵌入不标记、触发态、theme off 清理）；test/settings.mjs 210/210 回归通过；无 console 错误；截图 composer-chat-roomy.png。
- 未验证：真实 hover 下 tooltip 视觉、真实 running+sending 窗口、真实图片附件、真实窄屏、IME、0.4 运行态。
## 2026-12-25 第五十五轮：统计栏与模型选择器同行

- 需求：用户问「几轮几步那一行能和模型选择器同一行吗」。
- 实现：对话页 dock 紧凑化（gap 6px、统计/上下文按钮左右 padding 5px）；`installComposerMarks` 用 `cardObserver` 同时观察卡片与 dock，按 `tools.width + controls.width + dock.width + 20` 与中间可用宽度判定，空间足够时在 root 加 `data-dsh-jing-composer-dock-inline`、计算 `--dsh-jing-composer-dock-shift` 把 dock 绝对定位居中到 `tools` 与 `model controls` 之间，并用 root 的 `--dsh-jing-composer-gap-px` 抵消底部间距（compact 0 / 默认 4 / roomy 16）；空间不足（如卡片缩到 300px）自动移除属性回到卡片下方；清理节点移除相关属性与变量。
- 验证：test/composer.mjs 45/45（新增 dock 同行且垂直居中、左右不越界、窄卡片自动回落并可恢复；原有 43 项全部通过）；截图 composer-chat-roomy.png；无 console 错误。
- 未验证：真实长标签/更多 dock 统计项下动态判定、真实窄屏、0.4 运行态。
## 2026-12-25 第五十六轮：M4 过程行单列布局（process-column）

- 需求：用户确认做 M4；按调研评估先做复杂度最低、无宿主服务依赖的 process-column。
- 实现：新增偏好 `processRows: 'flat'|'column'`（默认 flat）；设置页「阅读与滚动」新增「过程行布局」Segment 平铺/单列，theme 关闭时禁用；开启时仅给 body 加 `data-dsh-jing-process-column`，CSS 在 `[data-oh-my-jing][data-dsh-jing-process-column]` 门控下把 `[data-step-process] > [data-step-process-body]:not([hidden])` 画成 1px 边框 8px 圆角卡片，内容行去 margin-top、padding-inline 12px、相邻行 0.5px 分隔线，disclosure 行 min-height 36px / padding-block 6px，思考折叠行与 `[data-current-subcall]` 高度取 `36px + font-delta`，展开详情 padding-bottom 10px；清理移除属性；不改宿主折叠 DOM。
- 验证：`test/process-column.mjs` 7/7（运行中多工具过程组：body 属性、卡片边框/圆角、行分隔/内边距、disclosure 36px 节奏、无刷新切回平铺与再切回单列）；`test/settings.mjs` 214/214（默认平铺、单列保存与 body 属性、主题关闭禁用、reload 持久化、重置）；截图 `.dsh/tmp/e2e/shots/process-column.png`；无 console 错误。
- 未验证：真实长过程组滚动（max-height 上限/滚动条 gutter）、与 light 主题下边框观感、0.4 运行态。
## 2026-12-25 第五十七轮：M4 提问卡片重绘（question-card）

- 需求：用户说「继续吧」，继续 M4，按上一轮计划做 question-card。
- 实现：偏好 `questionCard`（默认 `true`）；设置页「阅读与滚动」新增「重绘提问卡片」开关；group 落 body `data-dsh-jing-question-card`，所有提问卡/回复块 CSS 统一门控；`installQuestionCard` 把 `[data-question-key] > section` 搬到 `[data-slot="conversation.chat.flow"]` 后（`.dsh-jing-question-flow-item`），原 frame 打 `data-dsh-jing-question-relocated` 隐藏；CSS 重绘卡片（14px 圆角、1px 边框、标题带、选项/单选圆圈、多选勾、自定义其他行、footer 按钮、回复块 dt/dd）；头部保持可见（最小化/关闭/倒计时不清空）；自定义行插「其他」label 并跟踪 active/choice；footer 单题提交按钮加内联 SVG 的 Enter 提示（多题/禁用时隐藏）；纯 CSS `:has()` 处理 composer fallback 显示（不写内联 style）；观察范围覆盖已搬迁 surface、flow 槽与 `[data-dsh-jing-question-card]`，属性监听 disabled/aria-labelledby（避免自激）；多题翻页按 aria-labelledby 切题清理 customSelected 并刷新 label role；卡片宽度 100% 对齐 flow；不写 scroller.scrollTop（交给宿主 ResizeObserver）；runningPin following 集合加入 `.dsh-jing-question-flow-item`。
- 洛漓 Pre-flight（`.dsh/review-notes/question-card-preflight.md`）：部分成立，2 Blocker + 7 Major 全部修正：B1 观察器脱管（surface/flow/属性）→ 扩 scope + 过滤 + 移除会自激的 aria-checked 监听（并仅在变化时写属性）；B2 测试 frame 查找错误 → 改查 `[data-question-key]`；M1 fallback 内联 style 抢占 → 纯 CSS :has；M2 reply 样式未受开关门控 → body attr 门控全部 CSS；M3 隐藏 header 丢失控件 → 保留紧凑 header；M4 checkbox 对比度 → 改用 `--dsw-alias-bg-base`；M5 多题复用污染 → 按 aria-labelledby 清选择 + 刷新 role；M6 滚动强写 & runningPin 遮挡 → 移除写滚动、following 集合纳入卡片；M7 宽度错位 → 100% 对齐；N2 Enter 提示禁用/多题隐藏并改内联 SVG；N3 detail 边距统一。
- 验证：`test/question-card.mjs` 20/20（mock `ask-question-twice`：搬迁/隐藏原 frame/样式/单选圆圈垂直居中/自定义 label/Enter 提示/fallback 显示/头部最小化同步/自定义选中聚焦/选选项清自定义/提交/第二张卡（含两题）/回复块样式/多题翻页清自定义与 radio→checkbox/关闭开关原样交回且 fallback 恢复 none/重新打开再搬迁）；单选项按钮改为 `align-items:center` 让单选框/复选框在整行（含描述第二行）垂直居中；`test/settings.mjs` 218/218；截图 question-card.png、question-card-second.png、question-card-multi.png；无 console 错误。
- 未验证：timed 模式倒计时/`review` 历史回顾卡真实交互、审批/计划面板抢占 composer fallback 的真实场景、0.4 运行态；语言切换时「其他」文案（沿用 zh() 读 document.lang，N1 未改）。
## 2026-12-25 第五十八轮：暗色氛围（顶部微光、点阵线稿、毛玻璃输入、顶光描边）

- 需求：用户参考「静默底层 + 局部点睛」配方提出暗色建议（纯黑底 + 顶部极淡主题微光 + 卡片 1px 顶光；空会话渐隐点阵 + 极低透明度主题线稿；悬浮输入框/弹窗暗色毛玻璃 + focus 强调微光）。先记录了 M4 其余功能评估（commit 4cf113d，docs/plan.md §六点一）。
- 实现：暗色专属变量按 `body[data-dsh-jing-palette]` 定义（glow1/2、dark-glass rgba(darkSurface,.72)、dot、top-highlight、hero-art SVG data URI）；主画布与 flow 面板叠双层 radial-gradient 微光；flow 面板/提问卡/输入卡 inset 1px 顶光；hero 阶段 `[data-conversation-content]::before` 渐隐点阵 + `::after` 自绘线稿 mask（deepseek 波纹/gemini 星轨/kimi 弦月五线谱，opacity .055）；输入卡与对话页胶囊改暗色玻璃（backdrop-filter blur(20px) saturate(150%)）并加 focus 外圈+22px 光晕；透明 conversation 卡不套 backdrop-filter；菜单/弹窗暗色 surface alpha .9→.78（宿主 40px blur）并给 menu material 加顶光；全部规则以 `[data-ds-dark-theme]` 门控，浅色与主题关闭保持原样。
- 验证：新增 `test/dark-theme.mjs` 14/14（暗色变量/画布微光/点阵/线稿 mask+低透明度/输入卡玻璃+顶光/focus 光晕变化/hero 标记卡玻璃/对话胶囊玻璃且透明卡不糊/flow 面板微光+毛玻璃+顶光/gemini 与 kimi 变量切换/浅色无变化）；回归 `test/settings.mjs` 218/218、`test/composer.mjs` 45/45、`test/question-card.mjs` 20/20；无 console 错误；截图 dark-atmosphere-hero.png、dark-atmosphere-chat.png、dark-atmosphere-light-hero.png。
- 后续调整二（用户问「还是说调一下背景颜色？/自绘线稿在哪」）：线稿原 opacity .055 过淡几乎不可见，提高到 .16（位置仍在空白新会话标题/输入框后中央：深海蓝水波纹/星界紫星轨/夜曲蓝弦月五线谱）；主对话面板玻璃底色不再用 `flow-bg 54%`，改用比画布亮一档的 `bg-layer-2 58%`，让面板与画布对比不靠极光也成立。`test/dark-theme.mjs` 14/14 复跑通过。
- 后续调整（用户反馈「主对话面板毛玻璃看不太出来」）：确认原因是面板 72% 透明叠在近黑平面/过淡背景上，backdrop 缺少可模糊内容。把主画布 aurora 增强为三层（link 16% / glow1 22% / glow2 14%），点阵扩展到整个主内容区；`.dsh-jing-flow-panel` 暗色透明度 72%→54%、blur 20→24px saturate 160%，加顶部 sheen、主题微调边框与 0 14px 40px 阴影；`test/dark-theme.mjs` 14/14 复跑通过，截图 dark-atmosphere-chat.png 可见明显磨砂极光与点阵。
- 修复（用户反馈「深度求索中」与展开「思考」背景色和面板不一致又出现）：根因是面板改玻璃后半透明，而运行行 pin 和展开思考 sticky 表头仍用不透明 `--dsh-jing-flow-bg`（与玻璃面板底色不同）。暗色下两者改为透明背景 + `backdrop-filter: blur(18px) saturate(150%)`，使它们直接透出/模糊当前面板；不支持 backdrop-filter 时回退 `--dsh-jing-panel-surface`（玻璃实色近似 `color-mix(bg-layer-2 58%, bg-base)`）。新增断言：`test/dark-theme.mjs` 16/16（运行行与思考表头背景透明且 blur 18px）；截图/探针 `.dsh/tmp/panel-glass-header.png`、`.dsh/tmp/panel-glass-scrolled.png`。
- 后续调整四（用户要求把渐隐点阵加到主会话的纯黑背景下方）：初版遮罩锚在 96% 底部并沿用 alpha .08/1px，点阵落在输入框后面几乎看不见；改为点色 alpha .15、半径 1.2px，主会话 mask 居中到可见黑色区域 `radial-gradient(ellipse 80% 42% at 50% 68%, #000 12%, transparent 78%)`，hero 保持 50% 34%；`test/dark-theme.mjs` 16/16（断言 active 点阵遮罩 at 50% 68%）。
- 后续调整三（用户确认看到了线稿但「超级不明显」）：线稿 opacity .16→.28，`test/dark-theme.mjs` 16/16 复跑通过；截图 dark-atmosphere-hero.png。
- 未验证：菜单/弹窗毛玻璃真实叠加观感、不同显卡 backdrop-filter 性能、线稿在宽屏/窄屏的视觉比重；线稿透明度(.28)与微光强度为主观值，可按用户反馈微调。
## 2026-12-25 第五十九轮：上滚时对话面板与输入框留出间距

- 反馈：用户在长会话往上滚动时，面板会和输入框贴在一起，要求中间留间距。
- 根因：对话面板 `.dsh-jing-flow-panel` 高度等于滚动列高度，列随内容向上滚动时面板底边会滑到输入框后面/贴住输入卡片；composer seat 顶部原有透明渐变，面板会透在输入框上方。
- 实现：`installFlowPanel.place()` 实时用 composer seat 顶部夹住面板底边（`bottom = min(rect.bottom, seatTop - 1)`，并监听滚动 capture/rAF 重算），面板在输入框上方以圆角结束；主会话 active 的 `[data-composer-seat]` 增加 `padding-top: 12px` + 不透明 `background: var(--dsw-alias-bg-base)`，形成 12px 黑色间距带并在该带内裁掉滚动中的对话内容；hero/嵌入式不受影响；浅色与主题关闭行为不变（随 body[data-oh-my-jing] 生效）。
- 验证：`test/dark-theme.mjs` 17/17（新增：长对话滚到顶部时 `scrollTop=0`、`scrollable=true`、面板底边距输入卡顶 ≥10px、seat padding-top 12px；截图 dark-atmosphere-chat-gap.png）；回归 composer 45/45、follow 7/7、question-card 20/20，无 console 错误。
- 未验证：真实不同高度输入框（多行草稿）与底部间距紧凑/宽松组合的间距观感；0.4 运行态。
## 2026-12-25 第六十轮：运行行滚动时保持吸附 + 面板底部留白

- 反馈：①「深度求索中」那一行滚动时会跟着内容一起走/被面板底边裁掉；② 面板下面加一点 padding。
- 实现：① `installRunningPin` 不再要求 `following-tail`，运行中只要有 `[data-chat-running]` 就 sticky 吸附；吸附位置改锚到折叠面板底边（`seat.top - 1`，与 panel 底边一致），并给 pinned 运行行加 `padding-bottom: 12px`（暗色 blur 背景覆盖到面板底边，行内容距底边 12px）；② 主会话 active `[data-composer-seat]` 顶部留白 12px→16px（面板与输入卡间距约 17px）；③ `installFollowTail` 的回到底部按钮在有 pinned 运行行时上移到运行行上方（+ pinnedHeight + 13），避免与运行行重叠。
- 验证：`test/dark-theme.mjs` 18/18（新增：长对话运行中滚到顶部后运行行仍带 `data-dsh-jing-pin`、底边对齐面板底边 ±2px、padding-bottom 12px、在输入卡上方 ≥14px）；回归 follow 7/7、composer 45/45、question-card 20/20；截图 dark-atmosphere-chat-running-scroll.png。
- 调整（用户反馈运行行左边 padding 不够、下边太大）：pinned 运行行改为 `padding: 0 12px 4px`（左/右 12px、底 4px，原只有底 12px）；行背景仍覆盖到面板底边；`test/dark-theme.mjs` 18/18（断言 paddingBottom 4px / paddingLeft 12px）。
- 调整二（用户反馈最底部 running 行 bottom 仍偏宽，问是否面板也有 padding）：确认是滚动列 `padding-bottom: 20px` 与 scrolled-up pin 的 4px 不一致；新增 `[data-chat-flow]:not([data-step-process-content]):has([data-chat-running]) { padding-bottom: 0 }`，运行中由运行行自身 4px padding 承担留白，底部与上滚吸附状态一致；`test/dark-theme.mjs` 19/19（新增尾部运行行底边与面板底边 ±2px 断言）。
- 调整三（用户反馈运行行上下 padding 略窄）：pinned 运行行 `padding: 0 12px 4px` → `4px 12px 8px`（叠加宿主 `.runningContent` 自身 4px margin-top，视觉上下约 8px 对称）；`test/dark-theme.mjs` 19/19。
- 未验证：长时间运行 + 多种工具/思考行高度变化下的运行行 padding 视觉、0.4 运行态。
## 2026-12-25 第六十一轮：运行行移到输入卡上方左侧独立一行

- 需求：用户提出「运行行能不能跟输入框放一起，在输入框的左上部分，而不是跟着会话面板」；经选项确认选「输入卡上方左侧独立一行」。
- 实现：新增 `installComposerRunningStatus`（加入 `runningStatus` 功能组）：
  1. 在 active 主会话的 `[data-composer-seat]` 顶部插入 `[data-dsh-jing-composer-status]` 状态行（宽同 `--dsh-composer-card-max-width`、居中、左对齐、`margin-bottom:6px`），镜像宿主 `[data-chat-running]` 的 `.runningIcon`（克隆节点，主题图标选择器扩展为 `:is([data-chat-running], [data-dsh-jing-composer-status])`）、`.runningText` 文案与 `[data-dsh-jing-wait-badge]`；宿主行加 `data-dsh-jing-composer-running` 隐藏（仍挂载，计时、轮换文案与等待徽标继续由它产生）。
  2. seat 有状态行时 `padding-top` 8px（平时 16px）；`installFlowPanel.place()` 仍按 seat 顶部收面板底边，面板自动结束在状态行上方（约 9px 间距）。
  3. `installRunningPin` 遇到隐藏宿主行（高度 0）时跳过 pin；`installFollowTail` 的按钮在状态行存在时定位到状态行上方（`innerHeight - statusTop + 8`），不遮挡。
- 调整（用户反馈会话面板底部 padding 再大一点）：移除运行中 `:has([data-chat-running]) { padding-bottom: 0 }` 旧规则（当时为对齐宿主运行行，现已无必要），并把对话列底部内边距 20px → 28px，运行/非运行状态统一；`test/dark-theme.mjs` 21/21（断言运行态列 padding-bottom 28px）。
- 验证：`test/dark-theme.mjs` 21/21（新增：宿主行 display none、状态行存在且图标/文案镜像、左对齐输入卡且位于其上方、面板在状态行上方、滚动到顶部后状态行仍跟随输入卡位置不变；原 thinking header 透明 blur 断言保留）；回归 composer 45/45、follow 7/7、steer 6/6、question-card 20/20；截图 dark-atmosphere-chat-running-scroll.png。
- 未验证：真实多种运行状态（工具/命令/等待徽标）镜像文案切换观感、状态行超长文案省略、0.4 运行态。
## 2026-12-25 第六十二轮：左侧栏暗色毛玻璃

- 需求：用户「把左侧边栏也加上毛玻璃效果」。
- 实现：暗色下外层侧栏列（`div:has(> [data-slot="sidebar"])`）铺主题极光（link 16% + glow1 + glow2）与点阵；侧栏根 `[data-slot="sidebar"] > div` 半透明底座 `color-mix(sidebar-fill 56%, transparent)` + `backdrop-filter: blur(18px) saturate(140%)` + 顶部 sheen + inset 顶光 + 右侧描边；浅色/主题关闭不变。
- 验证：`test/dark-theme.mjs` 22/22（新增断言：侧栏列背景含 radial-gradient、根背景 alpha 0.4–1、backdrop blur(18px)、inset 阴影）；截图 dark-atmosphere-hero.png。
- 调整（用户建议三处微光都在上部，把侧栏移到下方）：侧栏外层列极光锚点从顶部改到底部（`link 16% at 30% 100%`、`glow1 at 18% 100%`、`glow2 at 86% 94%`），点阵不变；`test/dark-theme.mjs` 24/24（侧栏背景断言新增加 `100%` 检查）。
- 未验证：侧栏折叠/抽屉态下的毛玻璃观感、低端设备 blur 性能、0.4 运行态。
## 2026-12-25 第六十三轮：面板底部渐隐遮罩（滚动内容不贴底裁切）

- 反馈：用户截图显示上滚时「已编辑 6 个文件」卡片被会话面板底边硬切/贴着，要求底部留出 padding 观感。
- 原因：列 `padding-bottom: 28px` 只作用于列表末尾；上滚时内容会穿过面板底边被硬裁切。
- 实现：主会话 active 的 `[data-composer-seat]::before` 在 seat 上方（面板底边内）叠 24px 渐变遮罩（transparent → `var(--dsw-alias-bg-base)`，`pointer-events:none`，`bottom:100%`）；上滚内容在面板底边前柔和淡出，面板边框/圆角与 16px seat 间距保留；列表末尾 28px padding 仍保证底部内容不被遮罩影响。
- 验证：`test/dark-theme.mjs` 23/23（新增 ::before 高度 24px、linear-gradient、pointer-events none 断言）；回归过 composer/follow 等既有测试（本轮无逻辑改动）；截图 dark-atmosphere-chat-gap.png。
- 未验证：不同缩放/字体下淡出高度观感、浅色底渐变与面板色差异、0.4 运行态。
## 2026-12-25 第六十四轮：暗色代码块方案 A（主题色相底色 + 粉彩语法高亮）

- 需求：用户参考哈基米建议调整代码块背景/语法色：不要中性灰，改用黑色掺主题色相的暗底（方案 A：深色相微抬升 + 更亮 header + 带色 1px 边框/顶光）；正文柔和冷白，语法用高明度低饱和粉彩，暖金留给字符串/常量，注释用带色雾灰。
- 实现：`buildThemeTokens` 暗色 `dCode = mix(D.background, p.primary, 0.18)`、`dCodeBanner = mix(dCode, p.accent, 0.06)`、`dInlineCode = mix(D.background, p.primary, 0.26)`（三套分别为 `#0B0E17/#0F1822/#0C101C`、`#0C0914/#170D20/#0E0A17`、`#0B0D18/#101625/#0D0F1D`）；暗色 CSS 给 `[data-code-wrap]` 12px 圆角、主题色 1px 描边（inset shadow）、顶光与柔和投影，header 略亮、底分隔线、语言/操作态文字用 `#8AA0C2/#9E92B8/#8D9BB8`，pre padding `12px 22px 18px`；按 `[data-dsh-jing-palette]` 覆写 `--shiki-foreground/-token-*`：柔和冷白、粉彩关键字/函数/参数/标点、暖金字符串/常量、带色雾灰注释；亮色不变。
- 验证：新增 `test/dark-code.mjs` 7/7（deepseek 底色/顶栏/圆角/描边顶光阴影/正文色/关键字·字符串·数字色；gemini/kimi 底色与 token 切换）；回归 `test/settings.mjs` 218/218、`test/dark-theme.mjs` 23/23；截图 dark-code-deepseek.png / dark-code-gemini.png。
- 调整（用户反馈「主会话里的好像还是不太明显」）：根因是代码体/行内代码在玻璃面板（约 `#14171C`）上色相差太小；暗色代码体改 `primary .28`、banner `accent .10`、边框 alpha `.20→.32`、顶光 `.08→.12`；行内代码改 `mix(background, secondary, .30)`（deepseek `#152439` 等），与玻璃面板形成蓝/紫色相区分；`test/dark-code.mjs` 8/8（新增行内代码背景断言，deepseek 期望更新）。
- 未验证：真实长代码/多语言高亮（TS/JSON/Bash）观感、代码内 diff fence、浅色代码块未改需确认无回归、0.4 运行态。
## 2026-12-25 第六十五轮：会话顶部标题栏暗色毛玻璃

- 需求：用户「顶部标题栏（会话的上方）也加一下毛玻璃效果」。
- 实现：暗色下 `[data-phase]:has(> [data-slot="conversation.header"])` 顶部叠主题微光（link 16% + glow1）；`[data-slot="conversation.header"] header[data-window-drag]` 用 `color-mix(bg-layer-2 56%, transparent)` + `backdrop-filter: blur(20px) saturate(150%)` + 顶部 sheen/主题色微调 1px 底边 + inset 顶光；浅色不变。
- 验证：`test/dark-theme.mjs` 24/24（新增断言：header 背景 alpha 0.4–1、backdrop blur(20px)、inset 阴影、1px 底边、linear-gradient 背景）；截图 dark-atmosphere-hero.png。
- 调整（用户要求会话根区域微光改铺到左边）：root background-image 从顶部横向光改为左侧纵向椭圆光（`radial-gradient(240px 64% at 0% 46%, link 15%)`、`radial-gradient(190px 50% at 0% 30%, glow1)`）；`test/dark-theme.mjs` 24/24 通过。
- 调整二（用户反馈左侧微光再弱一点）：link 15%→9%、glow1 100%→50%，半径 240/190→220/170px；`test/dark-theme.mjs` 24/24。
- 未验证：活跃会话 76px 标题栏与标签下的观感、窗口拖拽区交互、侧栏折叠时的对齐、0.4 运行态。
## 2026-12-25 第六十六轮：浅色主题淡彩氛围 + 白瓷/磨砂玻璃层次

- 需求：用户给出哈基米浅色主题建议：带色相画布+纯白卡片、顶部淡彩晕染、主题色弥散阴影、浅色蚀刻微点阵、白色磨砂亚克力（输入框/标题栏/弹窗）、暖金点睛/可选深色代码块。
- 实现：见 docs/palettes.md「浅色氛围」：三套浅色 palette 变量（wash/dot/border/highlight/glass/panel/sidebar/tinted shadows）；root 顶部淡彩 wash；主内容微点阵 mask；面板/标题栏/侧栏/输入卡/内联胶囊/问题卡白色磨砂 + 主题色阴影 + 白色内高光；侧栏外层底部淡彩+点阵；菜单浅色 token 改 `rgba(255,255,255,.78)`；浅色 sticky 思考表头/运行行透明 blur 回退；修复自测中浅色 seat::before 渐隐在无夹取时显示白色横条的问题（沿用暗色 canvas 渐隐，不覆写浅色）。
- 验证：新增 `test/light-theme.mjs` 6/6（面板/胶囊/标题栏/侧栏玻璃与主题色阴影、gemini/kimi 切换）；`test/dark-theme.mjs` 25/25（浅色断言改为 wash+dot+玻璃，暗色粘性表头规则保留）；`test/settings.mjs` 218/218；截图 light-atmosphere-chat.png / light-atmosphere-gemini.png / dark-atmosphere-light-hero.png。
- 未验证：浅色代码块（未改）与可选深色混合代码卡、浅色弹窗真实观感、侧栏折叠/抽屉浅色态、不同屏幕色温、0.4 运行态。
## 2026-12-25 第六十七轮：浅色主题色加强 + 主背景/侧栏线绘

- 需求：用户给哈基米浅色设计图，要求把主题色加进会话背景和左侧栏背景，并加上线绘（鲸尾/水波、星轨/星芒、弦月/五线谱）。
- 实现：浅色三套主题 `--dsh-jing-light-sidebar` 改更明显的主题色玻璃（deepseek `rgba(214,231,246,.72)` / gemini `rgba(236,226,250,.72)` / kimi `rgba(222,231,250,.72)`），侧栏根加纵向 link 轻染；`--dsh-jing-light-wash-*` 略增强（deepseek `.17/.10`、gemini `.12/.10`、kimi `.14/.10`）；root 加 `linear-gradient` 主题轻染 + 左下淡彩；新增 `--dsh-jing-light-art` 三套 SVG 线绘（deepseek 新自绘鲸尾+水波；gemini/kimi 复用暗色星轨/弦月五线谱），主内容 `::after` opacity .14 居中 38%、侧栏根 `::after` opacity .16 右下 300px；侧栏根 `position: relative`（backdrop-filter 已建 stacking context，`z-index:-1` 在玻璃底与内容之间）。
- 验证：`test/light-theme.mjs` 7/7（新增线绘 mask/opacity 断言；gemini/kimi 线绘随主题切换）；`test/dark-theme.mjs` 25/25；截图 dark-atmosphere-light-hero.png、light-atmosphere-chat.png、light-atmosphere-gemini.png。
- 未验证：线绘在不同窗口比例/侧栏宽度下的裁切位置、浅色主题切换时线绘 mask 重绘性能、侧栏折叠/抽屉态、0.4 运行态。
## 2026-12-25 第六十八轮：主会话对话列背景线绘（澄清「主会话的背景」）

- 反馈：用户指出线绘要加在**主会话**背景里；上一轮线绘位于白色玻璃面板之后，活跃会话基本被面板遮住。
- 实现：三套浅色新增 `--dsh-jing-light-art-color`（同线稿改为 link 色 + stroke-opacity .14 的彩色 SVG）；活跃会话对话列 `[data-conversation-scroll] [data-chat-flow]:not([data-step-process-content])` 增加背景线绘，`background-attachment: fixed`、位置 `center 44%`、尺寸 `min(820px,92%)`；该层画在面板玻璃之上、消息行之下，滚动时保持固定；hero/侧栏线绘保留。
- 验证：`test/light-theme.mjs` 8/8（新增对话列线绘背景 + fixed 断言；gemini/kimi 线绘随主题切换）；`test/dark-theme.mjs` 25/25；截图 light-atmosphere-chat.png / light-atmosphere-gemini.png。
- 未验证：`background-attachment: fixed` 在其他浏览器/缩放下的表现、对话列线条与较长消息重叠的观感、折叠侧栏态、0.4 运行态。
## 2026-12-25 第六十九轮：浅色会话面板加强毛玻璃

- 需求：用户给哈基米 Light Glassmorphism v2.1 设计图，要求「会话面板也加上毛玻璃」。
- 实现：浅色 `.dsh-jing-flow-panel` 从 `rgba(255,255,255,.78)` + `blur(20px)` 改为 `rgba(255,255,255,.58)` + `blur(24px) saturate(180%)`；背景叠顶部白色 sheen `.50→.02` 与左上 link 8% 径向染；增加 `inset 0 0 0 1px rgba(255,255,255,.55)` 镜面内描边，保留顶光、主题色暖边与带色阴影；背景淡彩/点阵及线绘可透出。
- 验证：`test/light-theme.mjs` 8/8（面板背景/模糊/镜面内描边断言更新）；`test/dark-theme.mjs` 25/25；截图 light-atmosphere-chat.png。
- 未验证：不同桌面背景/壁纸下透出效果、低端设备 blur 24px 性能、弹窗/抽屉浅色态、0.4 运行态。
## 2026-12-25 第七十轮：浅色画布主题色增强、消除面板外灰底

- 反馈：用户问「现在会话面板外的背景是灰色？」；实测浅色 base 画布种子是低饱和蓝灰（deepseek `#DDE3EE` / gemini `#E1DCEC` / kimi `#E0E2EC`），且增强面板玻璃后底部 composer seat 仍为不透明 bg-base，与带主题染的 root 背景形成灰色矩形接缝。
- 实现：light root background-image 改为整幅主题轻染 `linear-gradient(180deg, link 8% 0%, link 4% 55%, link 8% 100%)` + 顶部/右上/右下/左下四层淡彩 wash；light active `[data-composer-seat]` 背景及 `::before` 渐隐统一 `color-mix(in srgb, var(--dsw-alias-link) 12%, var(--dsw-alias-bg-base))`，与画布底部融合。
- 验证：`test/dark-theme.mjs` 25/25（浅色 root 断言含 linear-gradient + radial-gradient）；`test/light-theme.mjs` 8/8；截图 light-atmosphere-chat.png / dark-atmosphere-light-hero.png。
- 未验证：三套浅色主题实际观感微调、不同缩放下底栏与画布过渡、0.4 运行态。
## 2026-12-25 第七十一轮：线绘移到面板外右下角、面板再透、标题栏毛玻璃加强

- 需求：用户三点：把线绘移到会话面板外的背景上放右下角；会话面板毛玻璃再透一点；顶部标题栏也加毛玻璃。
- 实现：移除对话列 `--dsh-jing-light-art-color` 背景；light 主内容 `::after` 线绘改 `mask-position: right 32px bottom 28px`、`mask-size: 300px auto`（仍在面板外背景层，位于 `content` 内、玻璃面板后面）；面板 `rgba(255,255,255,.58→.48)`、sheen `.50→.42`，保持 `blur(24px)`、镜面内描边与主题阴影；light 标题栏改 `rgba(255,255,255,.54)` + `blur(24px) saturate(180%)` + sheen `.46→0` + `inset 0 0 0 1px rgba(255,255,255,.45)`；暗色不变。
- 验证：`test/light-theme.mjs` 8/8（面板 0.48、标题栏 blur24、主内容线绘 size/position 右下断言、列不再有背景线绘）；`test/dark-theme.mjs` 25/25；截图 light-atmosphere-chat.png / light-atmosphere-gemini.png。
- 未验证：右下角线绘与右侧栏/输入区的重叠观感（不同宽度）、面板透明度 .48 下长文本可读性、0.4 运行态。
## 2026-12-25 第七十二轮：线绘可见度修复、标题栏底部模糊、画布浅染范围扩大

- 反馈：用户①线绘看不到并要看截图；②顶部标题栏底部加类似面板底部的阴影/模糊；③画布浅染范围大一点。
- 根因/实现：①浅色线稿以 300px 渲染 1200×600 SVG，原 stroke 1.4→0.35px 亚像素 + opacity .14 几乎不可见；浅色 `--dsh-jing-light-art` 统一 `stroke-width=3.2`，主内容 `::after` 改 opacity .24、mask `right 28px bottom 24px`、`340px auto`，侧栏 opacity .22；②浅/暗 header 增加底部阴影与 `::after`（top:100%，16px，`blur(12px) saturate(140%)` + 白/暗渐变 mask）向下柔和模糊，header `position:relative; z-index:6`；③root 浅染扩大：linear-gradient link 10/6/10%，四层 wash 半径/覆盖扩大至 78×62 / 54×48 / 64×62 / 58×56；seat 底色与渐隐统一 link 15%。
- 验证：`test/light-theme.mjs` 8/8（线绘 opacity/size/position 断言、header 阴影与 ::after blur 断言）；`test/dark-theme.mjs` 25/25；截图 light-atmosphere-chat.png（附裁剪 light-lineart-crop.png、light-header-crop.png）。
- 未验证：不同窗口宽度下右下角线绘位置、暗色 header 模糊叠加观感、0.4 运行态。
## 2026-12-25 第七十三轮：线绘上移避开底部 seat 遮挡

- 反馈：用户截图显示右下角线绘下半截被一层灰色遮住。
- 根因：宽屏下 `[data-composer-seat]` 横跨整个主区宽度（实测 1880 宽时 x280..1873、y904..1000），其不透明浅色底（`color-mix(link 15%, bg-base)`）盖住位于 `bottom:24px` 的线绘下半部（线绘 y806..976）。
- 实现：主内容 `::after` 线绘 mask-position `bottom:24px → 148px`（`right 28px`、340px 宽不变），完整落在输入区/运行状态行上方；1440 与 1880 宽截图确认鲸尾完整可见。
- 验证：`test/light-theme.mjs` 8/8（contentLinePosition 断言改 148px）；`test/dark-theme.mjs` 25/25；截图 light-atmosphere-chat.png、宽屏探针 light-wide.png。
- 未验证：多行输入框高度很大时固定 148px 是否仍足够（可能需要改绑定 `--dsh-composer-height`）、0.4 运行态。
## 2026-12-25 第七十四轮：输入区底栏去灰（透明 + 纯模糊）

- 反馈：用户「输入卡那里还是灰色背景」。
- 排查：上一版 light active `[data-composer-seat]` 为 `color-mix(link 15%, bg-base)` 不透明底（与画布渐染不匹配形成灰带）；改透明后 `saturate(160%)` 又把底部染成更蓝的色带（实测 x300→x1140 为 rgb(183,204,236)，x1150 外为 rgb(191,209,227)）。
- 实现：light active `[data-composer-seat]` 改 `background: transparent` + `backdrop-filter: blur(20px)`（去 saturate），`::before` 背景 `none`；实测输入区内外像素差 ≤2–4，无接缝色带；画布轻染/线绘/面板玻璃保持不变。
- 验证：`test/light-theme.mjs` 9/9（新增 seat 透明 + blur20 断言）；截图 light-atmosphere-chat.png。
- 未验证：向上滚动时消息在输入区后方被 blur20 模糊后的残影观感、多行输入增高、0.4 运行态。
## 2026-12-25 第七十五轮：浅色左侧栏主题色加深

- 需求：用户「左侧栏的主题色 加深一点看看效果」。
- 实现：三套浅色 `--dsh-jing-light-sidebar` 加深：deepseek `rgba(214,231,246,.72)→rgba(196,221,243,.72)`、gemini `rgba(236,226,250,.72)→rgba(223,207,246,.72)`、kimi `rgba(222,231,250,.72)→rgba(204,218,246,.72)`；侧栏根纵向 link 轻染 7%→11%、覆盖 52%→58%；透明度仍 `.72`，其余玻璃/线绘不变。
- 验证：`test/light-theme.mjs` 9/9、`test/dark-theme.mjs` 25/25；截图 light-atmosphere-chat.png。
- 未验证：三套主题实际观感深度、侧栏文字/激活项对比（token 未改）、0.4 运行态。
## 2026-12-25 第七十六轮：浅色侧栏透明度提高

- 需求：用户「透明度加一点？」（侧栏玻璃更透）。
- 实现：三套 `--dsh-jing-light-sidebar` alpha `.72→.62`（颜色不变：`#C4DDF3` / `#DFCFF6` / `#CCDAF6` 系列），底层淡彩/点阵透出更多；其余不变。
- 验证：`test/light-theme.mjs` 9/9、`test/dark-theme.mjs` 25/25；截图 light-atmosphere-chat.png。
- 未验证：更深背景/低亮度屏幕下的侧栏文字对比（token 未改）、0.4 运行态。
## 2026-12-25 第七十七轮：浅色混合代码块 + 思考区代码可读性

- 反馈：用户贴出浅色思考区截图，要求改代码块背景，尤其思考里的很难看清。
- 根因：浅色围栏代码块用浅蓝灰底 `#CCD7E7`，思考 compact markdown 强制 `pre/span { color: inherit !important }` 把所有语法色压成思考次级灰字；思考行内代码也是 muted 灰字 + 偏深灰蓝底，对比差。
- 实现：浅色 `[data-code-wrap]` 改暗色混合代码卡（同暗色方案 A 配色：deepseek `#0D111D/#132130`、gemini `#0D0915/#1D0C21`、kimi `#0E0F1F/#18192D`；12px 圆角/主题描边/顶光/投影；局部覆写 `--dsw-alias-markdown-code-block(-banner)` 与 `--shiki-*` 为暗色粉彩，不影响其它预览）；对 `[data-variant="think"] [data-code-wrap]` 用 `!important` 恢复冷白前景与 9 类 token 色；思考行内代码改浅色 chip（primary 墨色 + link 9% 白底 + link 26% 边 + 白内高光）。
- 验证：新增 `test/light-code.mjs` 5/5（普通代码块深底/顶栏/圆角/描边/前景/token；思考代码块冷白+语法色；思考行内代码浅色 chip）；回归 light-theme 9/9、dark-theme 25/25、dark-code 8/8；截图 light-code-normal.png / light-code-thinking.png。
- 未验证：长代码/多语言 token 覆盖（JS 示例以外）、diff fence、其他主题思考区观感、0.4 运行态。
## 2026-12-25 第七十八轮：浅色思考区非代码文字加深

- 需求：用户「再把思考里面不是代码的字体颜色加深一点」。
- 实现：light `[data-variant="think"] [data-markdown-variant="compact"]` 颜色改 `color-mix(in srgb, var(--dsw-alias-label-primary) 72%, var(--dsw-alias-label-secondary) 28%)`；覆盖宿主 compact 默认 `--dsw-alias-label-tertiary` 浅灰；代码块与行内代码各有独立颜色不受影响。
- 验证：`test/light-code.mjs` 6/6（新增思考非代码文字亮度低于 tertiary 断言）；截图 light-code-thinking.png。
- 未验证：思考标题/折叠摘要未改色（仅正文）；三套主题实际观感；0.4 运行态。
## 2026-12-25 第七十九轮：手机端基础适配（≤560px）

- 实测（390×844 / 320×568 / 430×932 / 横屏 844×390，浅/暗色，`composerScope` off/all，对比 `themeEnabled:false` 宿主基线）：确认底栏拥挤（卡片底=统计行顶 0px 间距、距屏底 4px）、运行状态行按 seat 100% 铺开（x0..383 vs 卡片 x16..367）、面板比输入卡窄 32px 且正文左右各 60px、320 下消息操作栏与时间戳重叠；无横向页面溢出/console 错误。
- 实现（`@media (max-width: 560px)`，全部挂 `body[data-oh-my-jing]`）：
  1. 对话列 `width: calc(100% + 32px); max-width: none; margin-left/right: -16px; padding: 12px 14px 20px`，面板与输入卡同宽对齐（390 下 x16..367 宽351），正文边距 60→30px（320 内容宽度 253）。
  2. active `[data-composer-seat]` 增加 `padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px))`；`[data-composer-root="conversation"] > [data-composer-dock]` `margin-top: 8px`（390 实测卡底 794→dock 顶 802，dock 底 828 距屏底 16）。
  3. `[data-composer-dock] [data-composer-stat="activity"]` 窄屏 `display:none`，保留 usage（token/cache）与 context %；390/320 统计不截断。
  4. 运行状态行 `width/max-width: calc(100% - 32px); margin-inline:auto`，与卡片左右对齐且仍位于卡片上方 6px。
  5. 320 消息操作栏因列加宽恢复不重叠（无需额外隐藏按钮）。
- 验证：新增 `test/mobile.mjs` 10/10（390/320 面板对齐与边距、底栏间距与底距、dock 精简不溢出、运行状态行对齐、320 操作栏不重叠不溢出、暗色同项）；回归 `composer` 45/45、`light-theme` 9/9、`dark-theme` 25/25；截图 `.dsh/tmp/e2e/shots/mobile-390-chat.png` / `mobile-390-running.png` / `mobile-320-chat.png` / `mobile-390-dark-chat.png`。
- 后续批次（未做）：手机线绘策略（隐藏/缩小，当前仍透在面板下）、横屏 844×390 紧凑布局（面板可见高度仅约 133px）、触控目标 28→32–36px、其它页面（设置页/插件详情）手机适配、0.4 运行态。
## 2026-12-25 第八十轮：手机端第二批（线绘策略 / 横屏紧凑 / 触控尺寸 / 设置页）

- 线绘：`≤560px` 时活跃会话主内容 `[data-content-phase]:not([data-content-phase="hero"])::after` `opacity:0`（面板几乎占满宽度，避免线绘透在面板下干扰正文/操作栏）；首屏 hero 与侧栏抽屉线绘保留。
- 触控：`≤560px` composer 按钮 `_add` / `_primary` 28→32px（圆角 9px），`_trigger`（权限/模型）最小高度 32px；对话胶囊右 padding 48→52px，双主按钮左移避让 right 44→48px、胶囊右 padding 82→88px。
- 横屏紧凑（`(orientation: landscape) and (max-height: 480px)`）：列 padding `8px 20px 14px`；active seat `padding-top/bottom: 8px`；隐藏 `[data-composer-dock]`；header `min-height:0; padding-top/bottom:4px`、`[class*="_tabs"] margin-top:4px`；实测 844×390：header 76→68px、seat 122→96px、dock 隐藏，面板可见高度 133→160px，`docW == vw`。
- 设置页：390 下经侧栏抽屉 → 账号菜单「更多」→ 设置 → Oh My Jing 打开；`.dsh-jing-settings` x16..374、`scrollW == clientW`、无控件超出视口；截图 mobile-settings.png（未测插件详情行内设置页与 320 设置页）。
- 验证：`test/mobile.mjs` 14/14（新增 hero 保留/active 隐藏线绘、32px 触控尺寸、横屏 header/seat/dock/面板可见高度、设置页不溢出）；回归 `composer` 45/45、`light-theme` 9/9、`dark-theme` 25/25；截图 mobile-landscape-chat.png / mobile-settings.png / mobile-390-chat.png / mobile-320-chat.png。
- 未验证：插件详情行内设置页手机适配、320 设置页、横屏下输入框多行展开、0.4 运行态。
## 2026-12-25 第八十一轮：手机端思考/运行/上下文过程条目紧凑化

- 需求：用户「手机的会话的思考/运行等条目可以再紧凑一点」。
- 实测（390 宽，multi-tool 展开 process group + activity）：turn-process 标题高 33、padding-bottom 8；process activity 标题高 32、parent margin-top 16；过程行（思考/运行命令/上下文注入）行高 24、flowItem margin-top 4（step 28）。
- 实现（`@media (max-width:560px)`）：`[data-turn-process]` 高 28、padding-bottom 4、13px/20px；process activity 标题 24、parent margin-top 8；`[data-step-process-body] [data-disclosure-row]` 高度 `calc(20px + delta)`、`13px/20px`；`[data-step-process-body] [data-chat-flow-key]` margin-top 2（`!important` 压过宿主 `:not(...)~` 高优先级规则）；`[data-variant="think"] [class*="_thinkBody"]` padding 4/22→2/16；compact markdown 段落/列表/引用上下 margin 4→2。实测行高 24→20、step 28→22（约 -21%），turn 标题 33→28，activity 标题 32→24 + 上距 16→8；5 步思考/命令及回答可在 390×844 同一面板内显示。
- 验证：`test/mobile.mjs` 15/15（新增过程条目高度/间距断言）；截图 `.dsh/tmp/e2e/shots/mobile-390-process.png`；桌面回归沿用上一轮（本改动仅在 max-width:560px）。
- 未验证：展开后的长篇思考正文在手机上的换行密度、process-column 单列模式在手机下的 36px 行高是否还需再压、0.4 运行态。
## 2026-12-25 第八十二轮：手机端思考折叠行高度对齐（修上窄下宽）

- 反馈：用户觉得「思考」过程行上边窄、下边宽。
- 根因：手机紧凑规则把 disclosure row 压到 20px，但宿主思考根 `[data-variant="think"]:not([data-expanded])` 仍为 `height: calc(24px + delta)`，导致思考行 flowItem 仍高 24（多出的 4px 落在下方），命令行 20；同时思考展开 body padding 2/2 已对称。
- 实现：`@media (max-width:560px)` 增加 `[data-conversation-scroll] [data-chat-flow] [data-variant="think"]:not([data-expanded]) { height: calc(20px + var(--dsh-content-font-delta, 0px)); min-height:0; line-height:20px; }`；折叠思考行与命令/上下文行同为 20px 高 + 2px 间距。
- 验证：`test/mobile.mjs` 15/15（过程断言新增思考行 flowItem 高度全部 =20）；截图 `.dsh/tmp/mobile/think-row-expanded.png` 复测。
- 未验证：桌面未动（规则仅在 ≤560px）；0.4 运行态。
## 2026-12-25 第八十三轮：手机端运行态面板贴近运行行

- 反馈：用户「手机端会话面板以下、运行行以上可以不用那么高」。
- 实测：390×844 运行态短内容时面板只在内容底部结束（panel bottom 298，running status 682 → 空白 **384px**）；长内容滚到底部时 panel bottom 597、status 645 → **48px**（列 margin-bottom 24 + scroll padding 16 + status offset 8）；滚到顶部时 clamp 后仅 9px。
- 实现：`installFlowPanel.place()` 在 `(max-width: 560px)` 且 seat 内存在 `[data-dsh-jing-composer-status]` 时，把 panel bottom 直接设为 `seatRect.top - 1`（不再 `min(column.bottom, limit)`）；同时手机媒体查询给 `[data-conversation-scroll] [data-chat-following-tail]` 设 `overflow-y: visible`，让扩展后的面板能画到宿主 scroll content 的裁剪边界之外（宿主 `.root` 默认 `overflow-y: clip`）。实测短内容/长内容底部/长内容顶部三种状态 gap 均为 **9px**（面板底 673 vs 状态顶 682 等）；面板填满到运行行上方，圆角/玻璃背景正常，滚动与线绘不受影响。
- 验证：`test/mobile.mjs` 16/16（运行态新增 `status.y - panel.bottom` 在 4–14px 断言）；截图 `.dsh/tmp/mobile/run-short.png`、`run-long.png`。
- 未验证：桌面未动（条件仅 ≤560px 且有运行状态行）；非运行态短对话面板仍按内容高度；0.4 运行态。
## 2026-12-25 第八十四轮：顶部栏微光扁平化（Flat Linear Top Rim）

- 需求：用户按扁平设计原则要求调整顶部栏微光：去大团放射光雾/sheen、降到极低纯平淡染、改为 1–2px 线性顶端光条、去掉模糊投影改用 1px 实线。
- 实现：暗/浅 `header[data-window-drag]` 移除径向渐变与 sheen，背景改平直 `linear-gradient(link 3%→2%)`；删除底部 `box-shadow` 与 `::after` 16px blur12 渐隐；增加 `::before` **2px 水平线性顶光条**（浅：link 26%↔白55%↔link26%；暗：link34%↔白30%↔link34%），保留 1px 实线底边与现有玻璃 backdrop blur；浅色 root 去掉顶部两团放射状径向 wash（保留平直 link 10/6/10% 轻染与底部 wash）。
- 验证：`test/dark-theme.mjs` 25/25（header shadow none、::before 2px 线性渐变、::after none、1px 底边）；`test/light-theme.mjs` 9/9（同项）；`test/mobile.mjs` 16/16；截图 dark-atmosphere-hero.png / dark-atmosphere-light-hero.png。
- 未验证：手机端标题栏新顶光观感、深色/浅色三套主题实际扁平观感、其余卡片/面板仍保留玻璃阴影（本轮未全局去阴影）、0.4 运行态。
## 2026-12-25 第八十五轮：其他微光扁平化（零模糊投影 + 局部线性强调）

- 需求：用户提供哈基米扁平 CSS，要求把其余微光也扁平化：窗口顶 1.5px 线性光条、侧栏纯平色块+1px 分割线、导航激活 2px 左竖条、Thinking 左 2px 强调线、扁平徽章/代码块、输入框静态纯平+focus 顶部 1px 线性高光、零模糊投影。
- 实现：见 docs/palettes.md「扁平化收尾」：`body::before` 全宽 2px 顶线（移除 header::before）；浅色根去底部径向 wash、暗色根/content 去径向 glow；侧栏去极光/点阵/sheen（保留平涂玻璃+blur+右侧 1px 线与右下角线绘），激活项 2px 左竖条；面板/问题卡 `box-shadow:none`+无背景图；composer 卡片/胶囊静态无阴影、focus 仅 border link + 顶部 1px 线性 `::before` 线（去掉 3px/22px 光晕）；代码块 1px 实线边框、8px 圆角、无阴影（去掉顶部 glow/投影）；wait badge 1px 暖边；展开思考正文 2px link 左竖线；空状态保留现有点阵/线绘。
- 验证：`dark-theme` 25/25、`light-theme` 9/9、`dark-code` 8/8、`light-code` 6/6、`question-card` 20/20、`composer` 45/45、`mobile` 16/16、`settings` 218/218 通过（断言改为 flat/none/1px 顶线/focus 线性高光等）；截图 dark-atmosphere-hero.png / dark-atmosphere-light-hero.png / light-atmosphere-chat.png / light-code-normal.png。
- 未验证：焦点 1px 顶线在真实输入/停止双按钮/窄屏下的观感；其它页面（插件详情）未逐项扁平检查；哈基米 28px 线网格未采用；0.4 运行态。
## 2026-12-25 第八十六轮：画布微光加回（保留标题栏/卡片扁平）

- 反馈：用户「画布变回单调一种颜色了，层次感也没了，要不把画布微光加回来？」
- 实现：浅色 `[data-conversation-content][variant="main"]` 增加四层径向 wash（顶部 60%×48%、右上 42%×38%、右下 58%×54%、左下 52%×50%），root 仍平直 link 10/6/10% 轻染；暗色 root 恢复左侧微光（link 9% + glow1 50%），content 恢复顶部三团径向 glow；微光位于内容层（标题栏下方），header 仍为扁平纯色淡染+全局 2px 顶线，面板/卡片/代码块/输入区仍零阴影扁平；dots/线绘保留。
- 验证：`test/dark-theme.mjs` 25/25（dark content 断言恢复 radial-gradient；light canvas 断言 linear+content radial+dot 通过）、`test/light-theme.mjs` 9/9；截图 dark-atmosphere-hero.png / dark-atmosphere-light-hero.png 显示层级恢复且 header 保持扁平。
- 未验证：三套主题实际观感、手机端 wash 性能/观感、0.4 运行态。
## 2026-12-25 第八十七轮：标题栏底缘顶部内容模糊渐隐

- 反馈：用户「会话的上方跟顶部栏接触的地方能不能像底部一样有个模糊？」
- 实现：浅/暗 `header[data-window-drag]::after` 恢复 24px 顶部接触区模糊：`position:absolute; top:100%; height:24px; pointer-events:none;` + `backdrop-filter: blur(12px) saturate(140%)` + `mask-image: linear-gradient(to bottom, #000, transparent)` + 渐变到 `bg-base`（与底部 seat 渐隐对称）；header 本身仍无 `box-shadow`/无径向 glow，全局 2px 顶线保留；滚动内容经过标题栏底缘时被模糊并渐隐。
- 验证：`light-theme` 9/9、`dark-theme` 25/25（断言 header::after 非 none、backdrop 含 blur(12px)、mask 含 linear-gradient；header shadow 仍 none）、`mobile` 16/16；临时截图 `.dsh/tmp/mobile/top-blur-red.png` 验证 ::after 绘制覆盖内容，top-blur-dark/light 位置检查正常。
- 未验证：真实连续滚动时的观感/性能、三套主题实际边缘效果、0.4 运行态。
## 2026-12-25 第八十八轮：用户气泡扁平化 + 暖金角标（浅/暗 × 三配色）

- 需求：按哈基米 CSS 给用户气泡套主题变量（bg/border/text/code-bg），并看看能否用上之前未用的金色。
- 实现：6 套（三配色×明暗）`--dsh-jing-bubble-*` 变量；`[data-message-bubble]` 78% 宽右对齐、padding 10/14、1px 边、圆角 10/10/2/10、1.6 行高、无阴影；`::after` 右下角 12×12、2px 暖金 L 形角标（deepseek #D0A150 / gemini #ECA938 / kimi #D9BE7A）；`code` 行内码底用 `--dsh-jing-bubble-code-bg`（背景 `!important` 压过宿主/全局样式），`pre code` 回退透明；字体大小沿用 `--dsh-content-font-size` 保留字体设置有效。
- 验证：新增 `test/bubble.mjs` 18/18（6 组合的 bg/border/text/code/金角、圆角/padding/无阴影/宽度 ≤80%；截图 bubble-light.png / bubble-dark.png）；`mobile` 16/16、`fonts` 17/17 通过。
- 未发现/未验证：宿主用户消息当前是纯文本，反引号不渲染成 `<code>`（行内码样式用合成 code 节点验证）；若需真实显示行内代码 chip 需另加用户文本解析渲染；手机端长气泡 78% 宽度观感待实机看；0.4 未测。
## 2026-12-25 第八十九轮：气泡深色文字压暗 + 金色角标移到左上角

- 反馈：用户说深色主题用户气泡文字太亮；金色角标原在右下，长消息会被折叠切角遮住，要求移到左上角。
- 实现：暗色 `--dsh-jing-bubble-text` 从近白 `#f4f7fc/#f6f3fc/#f6f7fc` 压成 `#d3deef`（deepseek）/ `#e0d9f2`（gemini）/ `#d9dff1`（kimi），浅色不变；`::after` 改 `left:-1px; top:-1px`，只画 2px 金色 top/left，`border-top-left-radius:10px` 贴合气泡左上圆角（12×12px），右侧/底部留空。
- 验证：`test/bubble.mjs` 18/18（断言更新为左上角 borderLeft/borderTop 金色与 10px 圆角、深色文字新 rgb）；截图 bubble-dark.png 确认文字不刺眼、金色弧线贴左上角。
- 未验证：三套主题实际观感、手机端气泡角标、0.4 运行态。
## 2026-12-25 第九十轮：深色气泡文字再压到主题主文字亮度

- 反馈：用户「用户消息字体还是有点亮」。
- 实现：暗色气泡文字从 `#d3deef/#e0d9f2/#d9dff1` 进一步调为各主题暗色 `primaryText`：deepseek `#b6becc`、gemini `#c1bbd2`、kimi `#bbc2d2`，与回答正文主文字亮度一致；浅色不动。
- 验证：`test/bubble.mjs` 18/18（更新暗色 text rgb 期望）；截图 bubble-dark.png。
- 未验证：三套主题实际观感；0.4 未测。
## 2026-12-25 第九十一轮：输入卡底栏推理等级/上下文百分比动态配色

- 需求：用户希望像 claude-style 一样，输入卡底栏的推理等级与上下文百分比随状态变色。
- 实现：新增 `installDockColors()`（始终启用的 feature）：给 `_triggerEffort` 按 Low/Medium/High/Max 打 tier 属性（CSS 分别用 secondary / link mix / link / warm gold）；给底栏 `[class*="_trigger"][aria-label*="%"]` 解析百分比并写 `--dsh-jing-context-ink`/`--dsh-jing-context-graphic`，按 40/62/80 阈值在绿→琥珀→红之间用 `color-mix(in oklch)` 过渡，文字与环 `_fill` 同色；明暗切换重算，主题关闭清理。
- 验证：新增 `test/dock-colors.mjs` 16/16（浅/暗：High=link、Low=secondary、Max=warn gold；上下文 0% calm 绿、50% mid、72% hot、92% danger 红，文字与环 stroke 同步）；`mobile` 16/16 通过；截图 dock-colors-light.png / dock-colors-dark.png。
- 未验证：真实模型切换 Low/High/Max 的端到端状态（测试通过改 label 模拟）、三套配色实际观感、0.4 运行态。
## 2026-12-25 第九十二轮：缓存命中率与 tok/s 动态着色

- 需求：用户问「缓存命中百分比和 tok/s 也加一下？」
- 实现：`installDockColors` 扩展：usage 胶囊第二段按 claude 缓存坡度（90/92/94/96/98/99，红→橙→黄→青绿→浅绿→绿）着色；activity 胶囊第二段按速度档位（20/40/70/100/130 tok/s，同色序）着色；用 `Range` 量第二段像素位置 + label 文本裁剪渐变（`background-clip:text`），不改宿主 DOM，第一段与 `·` 保持原色；Observer 监听 text/style/dark/palette + ResizeObserver/window resize 重算，主题关闭清理。
- 验证：`test/dock-colors.mjs` 24/24（浅/暗：cache 0% 红/99% 绿、speed 10 红/78 中段/150 绿，标签渐变与 data 属性同步、textContent 不变）；`mobile` 16/16；截图 dock-colors-light.png / dock-colors-dark.png。
- 未验证：三套配色观感、字体切换后渐变对齐（ResizeObserver/body style 监听已加，实机待看）、英文 locale 文案匹配（用 % / tok/s 解析）、0.4 运行态。
## 2026-12-25 第九十三轮：运行状态颜色设置（图标+文字同色）

- 需求：用户确认图标和文字同一个颜色即可，要求加设置从配色里选。
- 实现：新偏好 `runningColor`（theme/link/warm/secondary，默认 theme）；`normalizePrefs` + `prefsEqual` 接入；`applyFeatures` 写 `body[data-dsh-jing-running-color]`；CSS 变量 `--dsh-jing-running-color` 统一驱动状态文字、`_runningIcon` 颜色与 gemini/kimi 蒙版 `::before` 背景；设置页「输入框」分组加四段选择「运行状态颜色」（跟随主题 / 链接色 / 暖金色 / 次文字），文案 zh/en 同步；关主题移除属性与变量生效。
- 验证：新增 `test/running-color.mjs` 8/8（浅色 deepseek ×4 选项、暗色 gemini ×4 选项，状态文字与图标 computed color 同色且等于对应 token）；`test/settings.mjs` 222/222（新增默认 theme、切 warm 保存、重载持久、重置 theme 断言）；截图 running-color-theme.png / running-color-warm.png。
- 未验证：真实切换设置时运行中状态的即时重绘（属性随 applyFeatures 更新，CSS 变量瞬时生效）、手机端设置页四段宽度、0.4 运行态。
## 2026-12-25 第九十四轮：运行状态颜色去重，默认改发送按钮色

- 反馈：用户「没有发送按钮的那个颜色吗，另外链接色和跟随主题是一样的」。
- 实现：移除重复的「跟随主题」；选项改为 **发送按钮色（默认）/ 链接色 / 暖金色 / 次文字**；`runningColor` 默认 `brand`，旧 `theme`/缺省归一为 `brand`；`--dsh-jing-running-color` 的 brand 取 `--dsw-alias-button-primary-fill`（与发送按钮填充同色），link/warm/secondary 保持原 token；图标+文字+星轨/弦月蒙版仍同色。
- 验证：`test/running-color.mjs` 10/10（浅色 deepseek、暗色 gemini：四选项颜色匹配对应 token，并断言发送按钮色与链接色不同）；`test/settings.mjs` 222/222（默认/重置均为「发送按钮色」+ `brand`，切 warm 持久化）；截图 running-color-brand.png / running-color-warm.png。
- 未验证：深色下发送按钮色（deepseek #3464A4 / gemini #644BB4 对近黑约 3.1–3.3:1，图标+粗体 13px 可读但低于 4.5）实机观感；手机设置页宽度；0.4 未测。
## 2026-12-25 第九十五轮：四处强调色切到 secondary

- 需求：用户将「思考块左竖线、思考行内 chip、推理等级 High、底栏图标」指定切为 secondary。
- 实现：新增 `--dsh-jing-secondary-accent`（固定调色板 secondary、按表面 4.5:1 修正；浅色≈link、深色区别于 accent）；四处替换为 secondary accent：思考正文 2px 左竖线、思考行内 chip（浅色 bg/border）、High effort、底栏 `[data-composer-stat] svg` 与 dock `_trigger` svg。
- 验证：`test/dock-colors.mjs` 26/26（High 改断言 secondary accent，深色断言 secondary accent ≠ link；新增两个底栏图标颜色断言）；`test/light-code.mjs` 7/7（chip 背景与 2px 左竖线匹配 secondary 派生色）；截图 light-code-thinking.png。
- 未验证：三套主题深色实际 secondary 亮度观感、手机端底栏图标、0.4 运行态。
## 2026-12-25 第九十六轮：侧栏活跃会话左竖线切到 secondary

- 反馈：用户贴图要求活跃会话左边也改（与上一轮四处一致）。
- 实现：侧栏激活会话/导航项 `::before` 2px 左竖条从 `--dsw-alias-link` 改为 `--dsh-jing-secondary-accent`；文件夹图标等其他 link 保持不动。
- 验证：`test/dock-colors.mjs` 28/28（新增侧栏激活会话左竖条颜色断言，浅/暗均等于 secondary accent，暗色下 ≠ link）；截图 bubble-dark/dock-colors-dark 等。
- 未验证：折叠态侧栏/抽屉态三角色实际观感、0.4 运行态。
## 2026-12-25 第九十七轮：顶部对话/轨迹激活标签切到 secondary

- 反馈：用户贴图要求顶部「对话 / 轨迹」选中态也改用 secondary。
- 实现：`[data-slot="conversation.header"] header[data-window-drag] [class*="_tabs"] [class*="_tabActive"]` 的文字色与 `::after` 2px 下划线从宿主 `state-business-primary`（link）改为 `--dsh-jing-secondary-accent`；`_viewsMoreActive` 同步。
- 验证：`test/dock-colors.mjs` 30/30（新增激活标签文字与下划线颜色断言，浅/暗匹配 secondary accent，暗色 ≠ link）。
- 未验证：三套配色激活标签实际观感、其他视图标签/更多菜单展开态、0.4 运行态。
## 2026-12-25 第九十八轮：输入卡聚焦边框/顶部高光切到 secondary

- 反馈：用户询问输入框激活边框是哪个颜色，确认仍为 link 后要求改。
- 实现：所有 composer card（unmarked/hero/conversation pill）的 `:focus-within` 边框从 `border-selected/link` 改为 `--dsh-jing-secondary-accent`；聚焦顶部 1px `::before` 线性高光（浅色 `linear-gradient(transparent, secondary, transparent)`、暗色 color-mix(secondary 85%, white 15%)）同步；静态边框不变。
- 验证：`test/dock-colors.mjs` 32/32（新增聚焦边框=secondary accent、顶部高光渐变匹配 secondary 派生，暗色下边框 ≠ link）；`dark-theme` 25/25 通过；`composer` 旧断言（High/底栏图标 link、context meter link）在第九十九轮同步后 45/45 通过。
- 未验证：setPrefs 非默认 scope/hero 下聚焦实际观感、手机端、0.4 运行态。
## 2026-12-25 第九十九轮：补齐 composer 测试旧断言（High/底栏/上下文 meter）

- 背景：第九十八轮提及 composer 45/45 时，实际测试仍保留更早轮次的旧期望：High = link、底栏图标/context meter = link；与之后的 secondary/上下文坡度改动不一致，属测试未同步。
- 修正：`test/composer.mjs` 颜色探针新增 `--dsh-jing-secondary-accent` 与 `data-ds-dark-theme`；High 断言改为 secondary accent；底栏文本仍 label-secondary，context meter 断言改为 0% calm 绿（浅 `rgb(70,120,78)` / 暗 `rgb(111,175,115)`）。
- 验证：`test/composer.mjs` 45/45 通过；`dark-theme` 25/25、`dock-colors` 32/32 保持通过。
- 未验证：其它测试中可能遗留的早期 link 颜色断言（当前全量本轮未跑）。
## 2026-12-25 第一百轮：运行行字号加大 + 恢复流光特效

- 反馈：用户要求运行行字号大一点，并指出流光特效没了。
- 根因：本插件把宿主 `[data-chat-running]` 的 TextShimmer 镜像到 `[data-dsh-jing-composer-status]` 时只同步了 `textContent`，丢掉了 `[data-shimmer]` 的 sweep/highlight DOM；字号之前是内容字号 −2px（12px）。
- 实现：运行行字号改为 `var(--dsh-content-font-size, 14px)`，行高 22px、min-height 28px；镜像文字用运行色做 105° 渐变 + `background-clip:text` + 2.2s 背景位移动画恢复流光（高光=运行色混 45% 白），`prefers-reduced-motion` 关闭动画并回退纯色；不改宿主结构，文本更新不重启动画。
- 验证：`test/running-color.mjs` 18/18（新增字号 14px + shimmer 动画/渐变断言）；`mobile` 16/16、`dark-theme` 25/25 通过；截图 running-color-warm/brand.png。
- 未验证：不同运行文案长度截断时渐变/省略号观感、三套配色高光强度、0.4 运行态。
## 2026-12-25 第一百零一轮：M6 桌面角色包导入/播放最小闭环（host 路由 + aboutme-pets 格式 + 大帧转码）

- 需求：用户确认不内置角色素材，先做本地导入功能，之后从 aboutme-pets 导入自用；许可核查：aboutme-pets 无根 LICENSE，README 声明 pets/dsh 禁止商用+公开二创署名上游，其余来自 crosspet 立绘为 CC BY-NC-SA 4.0，故只支持本地导入，不打包素材。
- 实现（新增 `index.js` host 半边 + `client.js` 导入/播放 + 设置页「桌面角色」组）：
  - host：`/oh-my-jing/mascots` GET catalogue/detail/media、POST multipart 导入（限 256 MiB/单文件 12 MiB/白名单路径/WebP 与音频魔数/严格 manifest/actions/mappings 校验/原子 rename，同 ID 409）、DELETE 移除；owner peer 鉴权；存 `$DSH_HOME/oh-my-jing/mascots/<id>/`；
  - 客户端导入：目录（webkitdirectory）或 ZIP（自写中央目录解析 + `DecompressionStream('deflate-raw')` 限长解压，UTF-8/GB18030 文件名、拒绝加密/分卷/ZIP64/路径穿越/重复）；aboutme-pets 以 `actions.json` 全量动作为准、忽略 manifest 预览子集与 spritesheet/*.json/README/__MACOSX；默认映射按分类推导 idle/thinking/drag/反应；标准 manifest/actions/mappings 同样支持；
  - 大帧转码：>240px 单帧或 >2560px 图集在导入期采样包围盒并转 160×200×10 列 WebP（0.82），实测真实 aboutme 640×360×120 帧动作转码约 0.6s/动作，结果 274KB，显著缩小体积并避免 5120×5400 纹理；
  - 播放器：桌面端输入卡上方右侧 canvas 帧播放（idle/thinking/点击反应/拖拽），尊重 reduced-motion、页面隐藏暂停、图集 LRU 128 MiB，音效可选；≤768px/横屏≤480 高隐藏；状态行右侧预留；
  - 设置页新增第 7 组「桌面角色」：启用、大小、音效、导入目录/ZIP、角色列表（头像/动作数/LICENSE/使用/停用/移除/刷新）、进度与错误提示；偏好并入 `oh-my-jing:prefs`（mascotEnabled/mascotPack/mascotHeight/mascotSound）；NOTICE 补充 MIT 归属与 aboutme-pets 许可边界，`package.json` files 加入 NOTICE.md/LICENSE。
- 验证：新增 `test/mascot.mjs` 11/11（aboutme 风格 ZIP 导入+host 规范化+LICENSE、自动选中、桌面 player 挂载+点击反应、reload 持久化、非法 ZIP 报错、320×16 大帧转码为 160×200×10 列、两包列表、移除活跃包清理 host 与选择）；`test/settings.mjs` 222/222（分组数 6→7）；`test/mobile.mjs` 16/16；另本地临时用真实 aboutme gemini「待机呼吸休闲」640×360×120 图（不提交）验证转码约 0.6s；截图 `mascot-desktop.png`（合成测试色块）。
- 未验证/暂缓：完整 aboutme 100+ 动作导入总耗时（按 ~0.6s/动作估算约 1 分钟、无取消）、真实角色播放观感/音轨、工坊场景勾选与裁剪、跟随模型路由、目录输入在非 Chromium、0.4 运行态。

## 2026-12-25 第一百零二轮：图标体积修复（SVG 471KB → 512 WebP）

- 现象：插件页报 `包元信息错误：Plugin metadata for oh-my-jing: Error: <workspace>/icon.svg: icon exceeds 256 KiB`。
- 依据：DSH `dsh-app-boot` 包元信息读取限制 `MAX_ICON_BYTES = 256*1024`，允许 svg/png/jpeg/webp；用户提供的鲸尾水花 SVG 为 471,134 字节，超出上限。
- 修复：用 Chromium 将 SVG 透明底栅格化为 512×512 PNG，再以 ffmpeg libwebp（quality 95）输出 `icon.webp`（49,370 字节）；删除 `icon.svg`；`package.json` 的 `exports["./icon"]` 与 `files` 改指向 `icon.webp`；设置导航的 `settings.section.icon` 线条图标不变。
- 验证：测试宿主打开插件页实测 `metaError=false`，存在 `data:image/webp;base64,UklGR...` 的插件图标；`test/settings.mjs` 222/222（图标改动前、同 client）；设置导航图标断言保留。
- 追加（22:03）：用户所在运行中的 DSH 进程启动于 12:19，已缓存旧 `./icon → icon.svg` 解析，删除 SVG 后报 `ENOENT .../icon.svg`（并非 WebP 不被读取）。恢复 `icon.svg` 作为 66,036 字节兼容包装（`<image href="data:image/webp;base64,...">`），`icon.webp` 仍为主导出；实测两文件均可渲染，data URL SVG `<img>` naturalWidth>0；旧进程刷新插件页应直接恢复，新进程继续用 WebP。
- 又修正（22:07）：用户截图显示图标只占右下小部分/被裁切。根因是首次栅格化时用 512×512 视口打开 width=1024 的 SVG，只截到 1024 画布的左上 512 区域；改为用已完整渲染的 1024×1024 透明 PNG 下采样到 512 生成 `icon.webp`（137,766 字节，完整鲸尾水花），`icon.svg` 包装相应为 183,896 字节（仍 <256 KiB）；实测插件列表 36px 小方块内完整居中显示，测试宿主插件页仍无 metaError 且加载 `data:image/webp`。
## 2026-12-25 第一百零三轮：输入框光标滑动动画（caret）

- 需求：用户确认做「1」= 参考 dsh-claude-style 的光标动画（跟随滑动），设置页新增「光标动画」两档。
- Pre-flight 复核（洛漓，笔记 `.dsh/review-notes/caret-preflight.md`）：部分成立；落实 1 Blocker + 6 Major + 4 Nit：
  - B1：caret 功能组与设置行按 `!hasChatUxPeer()` 门控（与 dsh-chat-ux 同场让位），banner 文案更新；
  - M1：rich target 排除 `[data-composer-chip-selected]`，观察属性；
  - M2：layer CSS 完整重置（`grid-area:auto; box-sizing:content-box; width:2px; min/max-width/height; margin/padding/border:0`），父容器 static 打 `data-dsh-jing-caret-host` 变 relative；问题卡 textarea 必测；
  - M3：reduced-motion 等价 off：JS 监听 `prefers-reduced-motion` 并清理 layer/mark，真正还原原生光标；
  - M4：caret group 签名包含 palette/font*/composerScope，body 属性观察器在明暗/字体/输入框范围变化时清色、清缓存、重采；
  - M5：保留首帧禁 transition + 下一帧恢复、位移时先重置 blink currentTime 再写样式、compositionend 两帧 settle、focusin/out 120ms 复查 + rich 在不可编辑时也监听、textaera endKeyed 软换行归属；
  - M6：Lexical `data-lexical-managed-linebreak` 的 br-after 直接采用 BR rect（不额外加行高）；`prefsEqual` 补 `caretMotion`；
  - N1/N3/N4：探针 padding 展开、fonts 守卫、NOTICE 双归属、DOM 契约登记、无 CSS zoom 不做 page-zoom 换算。
- 实现：`client.js` 新增 caret 测量（`caretMeasureRich/Plain` 等，移植改写自参考 MIT 实现）+ `installCaretMotion` + `CARET_STYLE`；prefs `caretMotion`（默认 `typing`）；applyFeatures 组门控 `!peer && caretMotion !== 'off'`；设置「输入框」组新增「光标动画」Segment（跟随滑动/直接跳到），`themeEnabled=false` 或 `dsh-chat-ux` 在同时禁用。
- 验证：`test/caret.mjs` 16/16（默认跟随滑动、自绘层 2px/transition 0.08s/blink、输入/Home/Arrow 后 transform 移动、非折叠选区/ reduced-motion/主题关闭还原原生、off 保存与刷新持久化、问题卡 textarea 2px/grid/padding 重置并跟随输入）；`test/settings.mjs` 226/226；`test/question-card.mjs` 20/20；`test/composer.mjs` 45/45；`test/mobile.mjs` 16/16。截图 `caret-composer.png`、`caret-question.png`。
- 未验证/缺口：真实 IME 长时间组合输入、DSH 0.4.0-alpha.1、Firefox/Safari；QueueDock 内联编辑器 textarea 未单独 e2e（选择器已覆盖 `[data-composer-seat] textarea`）。
## 2026-12-25 第一百零四轮：修复镜像运行行活动词滚动失效

- 现象：用户反馈输入卡上方运行行的活动词「从下往上滚动」失效。
- 根因：`installRunningStatus` 只给宿主行（已被主题隐藏）注入 `[data-dsh-jing-status-word]` 并做 WAAPI 滚动；`installComposerRunningStatus` 只把 `hostText.textContent` 整段写进镜像行，没有复制/重放词段动画，所以镜像行只硬切文字。
- 修复：镜像行保持 `.dsh-jing-composer-status-text` 但拆出 `prefix` 文本节点 + `.dsh-jing-composer-status-word` + `suffix` 文本节点；读取宿主行活动词（`[data-dsh-jing-status-word]`）和完整文本定位拆分；词变化时旧词 `translateY(0→-8px)` 淡出 120ms，新词 `translateY(8px→0)` 进入 150ms（与宿主参考时序一致），时钟/后缀只更新文本不触发动画；连续变化用 pending 排队；`prefers-reduced-motion` 直接换词；镜像词段独立 shimmer 渐变，卸载/清除取消 WAAPI。
- 验证：新增 `test/running-roll.mjs` 5/5（拆出活动词 span + shimmer、向上淡出 120ms、从下进入 150ms 且文本跟随宿主、动画只在词变化时成对出现、reduced-motion 无 WAAPI）；回归 `test/running-color.mjs` 18/18、`test/dark-theme.mjs` 25/25。
## 2026-12-25 第一百零五轮：光标颜色与方块形状设置

- 需求：用户询问光标颜色能否改，并要求增加把光标变成方块的选项。
- 实现：
  - 设置「输入框」组在「光标动画」下新增「光标形状」（竖线默认 / 方块）与「光标颜色」（跟随原生默认 / 链接色 / 暖金色 / 次文字）；
  - `caretShape='block'`：测量当前字符宽度（rich 用 collapsed Range 的前/后一个码点；textarea 用 mirror 同法；空行回退 0.6em），layer 宽度随字符变化，CSS 半透明 72%、2px 圆角；
  - `caretColor`：自绘层通过 `--dsh-jing-caret-color: var(--dsw-alias-link/...)` 随配色热更新；关闭光标滑动时 `body[data-dsh-jing-caret-tone]` 规则给未打 `data-dsh-jing-caret` 的输入框设置原生 `caret-color`；形状控件在光标动画关闭时禁用；
  - 偏好新增 `caretShape`、`caretColor`（并入 `prefsEqual` 与 caret group 签名），`themeEnabled=false` / peer 清理 tone 属性。
- 验证：`test/caret.mjs` 21/21（默认竖线/跟随原生、切换方块+暖金色后宽度>4px 且背景等于暖金色、关闭动画后原生 caret 变暖金色且 tone=warm、reload 持久化 motion=off/shape=block/color=warm、重置恢复 2px 竖线、问题卡 textarea 仍 2px）；`test/settings.mjs` 226/226；`test/mobile.mjs` 16/16。截图 `caret-block.png`。
- 未验证：方块光标在超长字符/组合 emoji/非等宽字体下的精确宽度（回退 0.6em）；自定义任意 hex 颜色未提供（当前为调色板 token 选项）。
## 2026-12-25 第一百零六轮：光标颜色选项去重（原生 vs 链接色）

- 现象：用户反馈「默认色和链接色有时一样」。实测本插件三套配色 × 明暗下宿主原生光标 token `--dsw-alias-state-business-primary` 与 `--dsw-alias-link` 均相等（rgb 相同），所以「跟随原生」和「链接色」必然重复。
- 修复：移除「链接色」选项，改为「发送按钮色」（`caretColor: 'brand'`，`var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary))`）；当前选项为跟随原生 / 发送按钮色 / 暖金色 / 次文字。旧持久化值 `link` 归一化为 `native`；CSS tone 属性由 `link` 改为 `brand`。
- 验证：`test/caret.mjs` 23/23（新增：选项标签序列为 4 项且无「链接色」；三套配色默认态下 native/brand/warm/secondary 解析出的 4 个颜色互不相同；其余方块/上色/持久化/问题卡断言继续通过）；实测脚本 `.dsh/tmp/caret-colors.mjs` 记录六组配色明暗的 token 值。
- 未验证：浅色下 brand 与 native 数值不同但视觉接近（仍优于完全相同的链接色）。
## 2026-12-25 第一百零七轮：运行行短词→长词滚动旧词滞留修复

- 现象：用户反馈镜像运行行活动词从短词切到长词时，滚动不顺畅，前一条会残留一小会儿。
- 根因：`installComposerRunningStatus` 依赖隐藏宿主行 `[data-dsh-jing-status-word]` 的 `textContent` 变化来判断新词；宿主行的词段文本在 120ms out 动画结束后才切成新词，镜像行因此要等 120ms 才开始自己的 out（120ms）+ in（150ms），旧词完整静止滞留 120ms 后才上移淡出；短词→长词时更明显。
- 修复：`installRunningStatus.update` 在切换前把有效目标词（`targetWord ?? state.phrase`）写入宿主行 `data-dsh-jing-status-target`（值不变不写）；镜像 observer 增加该属性监听；`syncMirrorText` 优先读取目标词，若当前 text 尚未含新词则用旧词/既有前缀后缀拆分，直接把目标词交给动画队列；宿主词段稍后更新文本时只同步后缀，不重复启动动画。restoreState 移除该属性。
- 验证：`test/running-roll.mjs` 6/6（新增：镜像 out 调用与宿主 out 调用时间差 ≤45ms，旧实现约 120ms）；回归 `test/running-color.mjs` 18/18、`test/dark-theme.mjs` 25/25。
- 未验证：极端高频连续换词（pending 队列）在真实 GPU 下的逐帧观感；长词→短词、超长 detail 截断组合。
## 2026-12-25 第一百零八轮：运行行用时前置

- 需求：用户要求把「用时 X 分 Y 秒」放到运行行前面，因为用时一直存在，应作为稳定前缀，活动词在其后滚动。
- 实现：镜像运行行 `syncMirrorText` 增加 `formatMirrorParts`：把宿主后缀（如 `，用时 4秒 ···`）拆成时间片段 + 尾部 `···`，前置为 `用时 4秒，` 静态前缀，活动词 span 只保留活动词，尾部 `···` 静态后缀；宿主行结构与文本不变（保持原生兼容），仅镜像展示重排；时钟更新只改前缀文本不触发滚动；英文用 ` · ` 分隔。
- 验证：实测探针输出 `用时 1秒，正在运行命令：... ···`；`test/running-roll.mjs` 6/6（新增断言：文本以 `用时` 开头、用时在活动词之前、包含活动词并仍跟随宿主）；回归 `test/running-color.mjs` 18/18、`test/dark-theme.mjs` 25/25。
- 未验证：分钟/小时跨档时前缀宽度跳变观感；英文/日文等其他 locale 的标点分隔（当前非中文用 ` · `）。
## 2026-12-25 第一百零九轮：整合 session-activity 并改为过程区下方过程行样式、按轮归属

- 用户要求：把 独立补充信息插件 整合进 `oh-my-jing`；修复「22:55 左右那几个条目在每一轮都出现」；位置改到过程区下面；样式改为与过程行相同、默认折叠。
- 整合：Host 复制 `config/store/rpc/util` 到 `src/session-activity/`，新增 `turns.js`（Session `turn/start`/`turn/end` 时间轴→`item.turn` 增量映射，RPC `list` 前 enrich）；`index.js` 提供 `sessionActivity` 服务 + owner RPC `/session-activity`（已有服务时让位并日志）；`package.json.files` 加 `src`。Client 在 `oh-my-jing` `apply` 内创建 activity store/flow decoration、注册 `sessionPanelActivities` 源与 icon/content 槽（`connection` 加入 inject），样式独立 `<style id=session-activity-panel-style>`；旧独立 独立补充信息插件 在 profile 中禁用（原数据路径不变）。
- 修复重复：`normalizeServerItem` 保留 `turn`；流程行只显示 `item.turn === data-chat-turn` 的条目；每个 Turn 挂在最后一个 `[data-step-process]` 的 `[data-step-process-content]` **末尾**（过程区下方）；无 turn 的旧/无归属条目只留在右侧面板，不进流程。
- 样式：去掉卡片边框/标题/背景，改为与过程行一致的紧凑 disclosure 行（chevron+状态点+文本+右侧 statusText·HH:mm，`--dsh-content-font-size/-delta`，hover/focus 主文字色；process-column 下 12px 内边距/36px 行高/分隔线）；默认折叠，点击展开 source+lines/description；按 `sessionId|turn|itemId` 记忆展开态；`prefers-reduced-motion` 关闭过渡。
- 验证：新增 `test/session-activity-unit.test.mjs` 3/3（时间→turn、增量事件读取、RPC enrich/owner-only/失败回退）；隔离真实 DSH + mock LLM + Playwright 8/8（块在 content 末尾、过程行结构、默认折叠/展开、Turn1/Turn2 条目互不混入、无 turn 不进流程、历史折叠隐藏、真实宿主 `/session-activity/list` RPC 200）；`oh-my-jing` 现有 `settings` 226 等回归另列。
- 未验证：4 档过程展示模式全组合、历史分页 loadOlder、真实长流程生产方联动、右侧栏 embedded 实机隔离（只选 main）。
## 2026-12-25 第一百一十轮：运行行滚动残影根因修复（父容器 background-clip 重绘子字形）

- 现象：即使目标词同帧起滚，短→长切换仍能看到旧词/上层残影残留一小会儿，且和前缀重叠裁切。
- 根因（连续帧 + 冻结帧实测）：`.dsh-jing-composer-status-text` 父元素带 `background-image + background-clip:text + text-fill transparent`，会对子 `span.dsh-jing-composer-status-word` 的字形在**父容器坐标（未变换位置）**再画一遍；活动词做 `translateY` 时父层的静态字形副本与子 span 的移动字形同时可见，形成上下两份重叠残影；取消 filter/纯色覆盖仍存在，证实是父层 clip 而非 blur/渐变本身。
- 修复：父 `.dsh-jing-composer-status-text` 去掉背景渐变/clip/fill/animation，只保留裁剪/省略/nowrap；前缀与后缀改为 `.dsh-jing-composer-status-part` span，流光渐变/shimmer 分别挂在 `.dsh-jing-composer-status-part` 与 `.dsh-jing-composer-status-word` 叶子 span 上；`beginMirrorSwap` 在 out 完成、改文本前先 `outAnim.cancel()` 移除填充层；`formatMirrorParts` 时间前置保持。
- 验证：冻结帧截图 `roll-frozen.png` 只剩淡入的新词（无上层旧字）；连续帧 `roll2-03.png` 干净；`test/running-roll.mjs` 7/7（新增：不存在 finished fill-forwards out 动画与 running in 动画并存的帧）；`test/running-color.mjs` 更新为检查活动词/片段叶子的 shimmer 与渐变，18/18；`test/dark-theme.mjs` 25/25。
- 未验证：Safari/Firefox 的 background-clip:text 渲染差异；极端低帧率下动画观感。
## 2026-12-26 第一百一十一轮：sessionActivity 承接 ACP 工具调用单轨直发（oh-my-jing 侧适配）

- 背景：用户最终拍板 `dsh-gemini-acp` 不再本地存 toolLog，精简后直接 `upsert` 到 `sessionActivity`；先完成 `oh-my-jing` 侧适配与契约。按规则先派洛漓 Pre-flight（2 Blocker / 6 Major / 4 Nit），以下逐项落实。
- 容量/预算：`DEFAULT_CONFIG` 改为 maxItemBytes 32KiB、maxItemsPerSession 500、maxSessionBytes 1MiB；`lines` ≤64×16384 字符并保留换行/前导缩进（服务端/客户端 multi-line 归一化）；`description` ≤8×300；超预算改为按 UTF-8 字节截断末尾条目尾部（加 `…`），不再整行丢弃输出；单条 `maxItemBytes` 含 JSON 转义余量（实测 6.7KiB 命令+10KiB 换行密集输出 27.7KiB 可容纳）。
- 公平淘汰：`trimItems` 分 count/bytes 两阶段，各自按该维度最大 source 淘汰其最旧 settled 条目；全 active 才从最大 source 淘汰最旧 active；每来源仅一个也能用满容量；避免 ACP 挤掉 escalation-review。`upsertNow` 去掉重复 trim；相同内容 upsert 直接 no-op；内存 states LRU 上限 64 与磁盘 500 解耦；revision 进程内单调递增（驱逐重载/重启不复用）。
- RPC 条件轮询：`list` 支持 all-or-none 的 `sinceRevision/sinceRunId/sinceTurnKey`；`createTurnEnricher` 增加 `turnKey`（turn:start 列表签名）；仅 runId+revision+turnKey 全匹配且 enrich 成功才返回 `{unchanged:true}`（无 items）；turnKey 变化/无 sessions/ enrich 失败时不缓存基线；非法游标返回 bad-request；`index.js` service.list 透传第二参数并注册 turnKey；客户端 applyResult 校验基线、处理 unchanged 与 revision 更新。
- UI：`source==='gemini-acp'` 在同一 Turn 折成一个默认折叠「ACP 工具调用（N）」分组行（状态优先级 attention>running>waiting>failed>canceled>done>inactive；子行懒创建、子行默认折叠）；提权自检等其他 source 行排在分组上方、直接用 item.text 去掉「补充信息 ·」前缀；组/子行/单条共用过程行样式、process-column 分隔线/内边距/36px 行高；无 `[data-step-process]` 轮次兜底直接挂 flow 该轮 assistant-step 前并标 standalone，后续有过程组自动迁回；详情懒渲染、描述与 lines 完全同行去重、source=gemini-acp/多行/长行用等宽 pre-wrap 滚动块（min-width 0、max-width 100%、max-height 260px/35vh、overscroll-behavior auto、窄屏缩进/200px）；样式独立于 themeEnabled；flow sync 用 store aggregate.version + locale epoch 做 O(1) 重绘判定并保存/恢复输出 scrollTop。
- 验证：`node --test test/session-activity-unit.test.mjs` 7/7（Turn 映射、RPC enrich、预算截断保留输出、公平淘汰、单调 revision/驱逐 unchanged、RPC cursor/turnKey、owner-only）；隔离真实 DSH e2e 10/10（过程末尾/分组/懒展开/等宽滚动/去重/游标短包/多轮隔离/无过程组兜底/themeEnabled=false 保留）；真实宿主 RPC 探针（全量→turnKey 变化→unchanged 短包）；settings.mjs 226/226。测试脚本 `.dsh/tmp/session-activity-acp-e2e.mjs`、`.dsh/tmp/session-activity-real-rpc.mjs`（临时）。
- 未验证：4 档过程展示模式全组合、历史分页 loadOlder、真实生产方长流程 running→attention→done、手机 320–390px 触控观感、dsh-gemini-acp 接入与旧 toolLog/旧数据清理。
## 2026-12-26 第一百一十二轮：ACP 单轨适配 Post-flight 修复（4 Major + 5 Nit）

- 洛漓冷启动 Post-flight：0 Blocker / 4 Major / 5 Nit；4 个 Major 全部实跑复现并修复：
  1. `turns.js`：`turnsOf` 无 sessions/无 session 返回 `null`，`enrich` 不再吞 `readEvents` 错误（向上抛出由 RPC 省略 turnKey）；`turnKey` 对无 sessions 返回 null，避免缓存无 turn 基线。
  2. `client.js`：`fillDetails` 不再在离屏 fragment 上设 `scrollTop`，改为挂 `data-session-activity-scroll-key`，`renderFlowBlock` 挂载后与点击展开后 `restoreDetailScrolls` 恢复；探针 scrollBefore=200→scrollAfter=200。
  3. `store.js`：`trimStringList` 改按 `JSON.stringify` 字节二分查找（码点切分）截断末尾条目，转义密集输出不再整行丢弃/浪费预算；探针 quotes/ansi 均保留 2–3 行且 32767/32765 字节贴近 32KiB。
  4. `store.js`：`loadSession` 缓存命中刷新 Map 顺序（真正 LRU）；探针热会话驱逐前后 revision 不变。
- Nit 修复：`singleLine/multiLine` 与客户端 `cleanSingleLine/cleanMultiLine` 截断避免劈裂 UTF-16 代理对；客户端无基线收到 unchanged 改走 errorIntervalMs 退避（探针 150ms 紧循环 0 次）；无过程组兜底优先跳过 `reasoning` 分片；`upsertNow` 规范化 id 查重（带空白 id 命中 no-op）；`trimItems` 精确字节检查计入落盘 wrapper（探针 1000 限制落盘 693B）；更新 `createFlowDecoration` JSDoc、`chat-dom-contract.md`、`plan.md`/handoff 轮次；`session-activity.md` 澄清 `dsh-escalation-review` 未追踪 upsert Promise。
- 验证：`node --test test/session-activity-unit.test.mjs` 10/10；`.dsh/tmp/session-activity-acp-e2e.mjs` 10/10；真实宿主 RPC 探针 4 项 checks；`.dsh/tmp/verify-postflight-host.mjs` 与 `.dsh/tmp/verify-postflight-client.mjs` 复跑通过（fuzzViolations 0、lru evictedHotSession false、tightLoopCallsIn150ms 0、scrollAfterRebuild 200、t2PlacedBeforePart response）。
## 2026-12-26 第一百一十三轮：embedded 子代理窗口补全主题（运行行/输入框/吉祥物）

- 现象：右侧栏 embedded 子代理聊天（`[data-conversation-content][data-conversation-variant="embedded"]`）里运行行仍是宿主原生样式、输入卡未重绘、吉祥物不在该窗口。
- 根因：seat 底色/淡出/padding CSS、`installComposerMarks.kindOf`、`installComposerRunningStatus`、宿主运行行活动词增强（`installRunningStatus`）+ 等待徽标、吉祥物 `findCard` 都是单实例且只认 `variant="main"`；embedded 的 `[data-chat-running]` 未注入词 span/目标词，镜像行也未创建。
- 修复：① seat 8 处 active 规则扩展到 `main | embedded`；`installComposerMarks` 将 embedded（settling 除外）视为 conversation 并打根标记；② `installComposerRunningStatus` 改为按 `[data-conversation-content]` 的 Map 多实例（每会话独立 mirror/icon/badge/动画，seat 变更重建）；③ `installRunningStatus` 改为多 running row：`activityNow(flow)` 按各自 flow 查活动、`lastWords` 按会话隔离、徽标/超时状态存入各自 state、超时定时器遍历全部行；embedded 宿主行也获得活动词替换/目标词/等待徽标；④ 吉祥物改为跟随活动输入卡：`focusin`/`pointerdown` 更新 activeCard，embedded 子代理聊天出现时自动成为活动卡，关闭后回退；单只角色不复制；⑤ 新增 `test/embedded.mjs`（自包含测试包 + mock 子代理场景）4 项断言。
- 验证：`test/embedded.mjs` 4/4（embedded 独立运行行+宿主行隐藏、composer/座位标记与胶囊、吉祥物在 embedded 输入卡上方、点击主输入卡切回主）；`test/running-roll.mjs` 7/7、`test/running-color.mjs` 18/18、`test/mascot.mjs` 11/11、`test/settings.mjs` 226/226 回归通过；探针截图 `.dsh/tmp/e2e/shots/embedded-theme-probe.png`（临时）。
- 未验证：手机窄屏 embedded 侧栏布局/触控；多个右侧栏 embedded 聊天同时打开时的活动卡选择顺序（当前取 DOM 中第一个 embedded composer）；只读 one-shot 子会话无 `[data-composer-card]` 时仅运行行/座位样式生效，无输入框/吉祥物；主题关闭状态下的 embedded（按全局 themeEnabled=false 回退宿主）。
## 2026-12-26 第一百一十四轮：补充信息流程行扩展到 embedded 子代理会话

- 需求：派洛漓（Gemini）等子代理复核会在子会话产生 `gemini-acp` 工具日志，embedded 子代理窗口也显示过程区下方补充信息。
- 改动：`createFlowDecoration` 由单 main 会话改为按 `[data-conversation-content]` 的 `roots` Map：main 与 embedded 各按自己的 `data-conversation-session` 订阅 `store.observe`、维护 blocks/expanded/scrollMemory、在各自的 `[data-slot="conversation.chat.flow"]` 查找过程组/兜底锚点；会话切换或侧栏关闭清理订阅与块；`createActivityStore.aggregate.version(sessionId)` 改为按会话版本，避免多会话互相触发整块重绘；`renderFlowBlock` 使用各 root 的 sessionId/展开态。
- 验证：`test/embedded.mjs` 扩到 6/6（新增 embedded 子代理自己的 `session-activity` ACP 分组配置/展开条目属于子会话、主会话只显示自己的条目互不串台）；`node --test test/session-activity-unit.test.mjs` 10/10；临时 `session-activity-acp-e2e.mjs` 10/10 回归通过（主会话原行为不变）；`docs/features/session-activity.md`、`docs/ui-glossary.md`、`docs/chat-dom-contract.md` 同步去掉「只挂 main」限制。
- 未验证：真实 ACP 生产方把子会话日志写入 `sessionActivity`（ACP 侧接入中，本轮用 mock RPC 验证渲染/隔离）；多个 embedded 窗口同时打开、手机窄屏 embedded 补充信息排版；4 档过程展示模式下的 embedded。
## 2026-12-26 第一百一十五轮：补充信息行去状态点/运行流光、ACP 分组自动折叠、子条目折叠修复

- 样式：移除所有 `.session-activity-flow-dot` 状态圆点（含绿色 done 点）；running 单条行与含 running 子条目的 ACP 分组摘要加 `data-running`，在 `.session-activity-flow-text` 叶子 span 上做 2.2s 流光（`session-activity-shimmer`，reduced-motion 关闭）；其他状态由 statusText/meta 表达。
- 自动折叠：ACP 分组在任一子条目为 running/attention/waiting 时自动展开，全部结束（done/failed/canceled/inactive）后自动折叠；用户点击分组写入 `groupOverrides`，活动状态切换时清除覆盖回到自动规则；分组展开时才懒建子行，子行默认折叠。
- 子条目折叠 bug：根因是 `.session-activity-details { display:flex }` 压过 `[hidden]` 的 UA `display:none`，第二次点击只改属性不隐藏；新增 `.session-activity-details[hidden] { display:none!important }` 修复并加断言 `computed display === 'none'`。
- 验证：`test/embedded.mjs` 扩到 **11/11**（运行中分组自动展开+流光+无点、子行默认折叠、子行展开/再点折叠、结束后自动折叠+去流光、手动展开后子/主会话各自条目隔离）；`node --test test/session-activity-unit.test.mjs` 10/10、主会话 `session-activity-acp-e2e.mjs` 10/10 回归通过；文档与术语表同步。
- 未验证：真实 ACP 生产方高频更新下分组自动开合的时序观感；attention/waiting 态在深色/浅色主题的视觉对比（当前仅由 statusText 表达）。
## 2026-12-26 第一百一十六轮：补充信息折叠动画与流程行图标/悬停箭头

- 折叠动画：分组体与详情接入统一 `.session-activity-collapse`（`display:grid` + `grid-template-rows:0fr↔1fr` + opacity 过渡 180ms/160ms）；内容包内层 overflow hidden；`data-open` 切换；收起 `inert`；自动展开/折叠也通过挂载后下一帧切换属性产生过渡；`prefers-reduced-motion` 关闭；详情底部 6px 留白移到末子项 padding，避免 0fr 残留 6px 高度。
- 图标/箭头：按会话流 `DisclosureRow` 行为给 leading 16px 盒：收起显示内联 SVG 图标（ACP 父分组 sparkle；子条目按工具名 terminal/file/memory/web/bolt），hover（`@media (hover:hover)`）图标淡出显示下箭头，展开固定显示上箭头；移除旧的始终显示的 `›` `.session-activity-flow-chevron`；reduced-motion 关闭透明度过渡。
- 测试：`test/embedded.mjs` 扩到 **13/13**（新增 leading 图标存在、展开上箭头/收起图标、hover 图标→下箭头、展开高度中间采样证明 grid-template-rows 过渡、折叠回 0 高度/opacity 0）；固定 mock `time` 避免轮询重绘打断 hover；临时主会话 `session-activity-acp-e2e.mjs` 10/10 回归通过；文档/术语表/DOM 契约同步。
- 未验证：Safari/Firefox 的 grid-template-rows fr 过渡差异与 `inert` 兼容；真实 ACP 高频更新时自动开合动画连贯性。
## 2026-12-26 第一百一十七轮：移除会话面板的补充信息重复展示

- 需求：主会话右上角会话面板「补充信息」里的提权自检/ACP 与流程区重复，用户决定流程区已显示就不再在面板显示（ACP 同理）。
- 改动：`client.js` 移除 `sessionPanelActivities` 的 `session-activity` 活动源注册、`conversation.session.panel.activity.icon` / `...item.content` 槽；主会话会话面板不再有「补充信息」分区、头部岛不再统计 session-activity；数据/存储/流程区（main+embedded）保留；无 `turn` 条目仅存储不显示。`session-activity` store/observe 仍供流程区使用。
- 验证：`test/embedded.mjs` 13/13 回归（流程区主/子会话条目仍正常，无报错）；`grep` 确认客户端无 `sessionPanelActivities`/`SessionActivityIcon`/`SessionActivityContent` 注册；主会话临时 e2e 10/10 回归此前通过；会话面板不再出现 `session-activity` 活动源。
- 未验证：真实面板视觉（测试环境面板开关探测未能打开面板，按代码移除与活动源不注册判断）；旧的无 `turn` 条目此后无 UI 入口。
## 2026-12-26 第一百一十八轮：整合通用系统监控（Node Host + React tab + 侧栏迷你条）

- 需求/拍板：整合原独立只读监控面板进 oh-my-jing；Node 重写后台；直接 React 视图（非 iframe）；左侧栏迷你条保留但不可点击；视图与迷你条保持主题风格；tab 使用通用名字（中文「系统监控」/英文 `Monitor`，页面标题 `System Monitor`），不沿用内部/机名代号；路由/目录/存储/slot 统一 `/oh-my-jing/monitor`、`src/system-monitor/`、`$DSH_HOME/oh-my-jing/monitor/`、`.dsh-jing-mon-*`、`oh-my-jing-monitor(-mini)`。
- 洛漓 Pre-flight：3 Blocker/9 Major/4 Nit；落实：journal 权限不足降级 `journalctl --user` 并在响应/UI 标注 `scope:'user'`；全异步 `execFile`+超时+SIGKILL+AbortSignal、串行 `setTimeout`/单飞/stop 清理；新路由与新 slot ID 避免与旧插件冲突；空白页 tab 约束记录；`data-conversation-composer-overlay` + `isolation:isolate` + bottom padding；磁盘 `/proc/filesystems` 白名单与 `used/(used+bavail*frsize)`；`/proc/<pid>/stat` 差值 + `starttime` 去重 + CLK_TCK；owner 鉴权、unit 白名单、异常 JSON；Canvas 动态读 token 并在主题/配色变化时重绘；独立 `<style id=oh-my-jing-monitor-style>`、共享 snapshot store/netLive；`node:sqlite` WAL + 24h；服务白名单去私有服务名。
- Host：新增 `src/system-monitor/{exec,system,sensors,services,containers,history,processes,journal,service}.js`；`index.js` 注册 `/oh-my-jing/monitor` owner-only 路由并管理后台启停；`snapshot` 2s 缓存、history 10s/24h、containers 5s、processes 2.5s；`OH_MY_JING_MONITOR_DISABLE_BG=1` 可关后台。对照旧 Flask：host/memory/disks/services/sensors/containers 口径一致（sensors 修复 symlink 读取）。
- Client：`client.js` 新增 `MONITOR_NS` 双语字典、`SYSTEM_MONITOR_STYLE`、Canvas 绘制/主题重绘、共享 `createMonitorStore`、`MonitorView`（React 完整移植旧页：host/范围/传感器/CPU/内存/磁盘/网络/服务/进程/journal/容器）、不可点击 `MonitorMini`；注册 `conversation.view` id `oh-my-jing-monitor` order 20 与 `sidebar.footer.action` id `oh-my-jing-monitor-mini`。
- 验证：`node --test test/system-monitor-unit.test.mjs` 3/3；`test/system-monitor.mjs` 9/9（侧栏 mini 不可点击、tab 顺序 对话/轨迹/系统监控、8 卡片/5 Canvas/4 表格、主题 token 卡片、overlay 底部留白 190px/独立滚动、4 API 200、snapshot 字段、切回对话、themeEnabled=false 仍可用）；`test/settings.mjs` 226/226、`test/embedded.mjs` 13/13 回归；临时探针截图（不提交）。
- 未验证：手机窄屏 tab / 多 embedded 子代理同时监控的负载；真实旧 Flask 服务停用与 UFW 9091 关闭（B 类，待用户确认后处理）；旧历史 SQLite 未自动迁移；真实系统 journal 全量看不到（当前降级 user scope）。
## 2026-12-26 第一百一十九轮：系统监控设置开关 + 隐藏输入卡 + 主题字体/颜色修复

- 用户反馈：`systemd-journal` 组已加并重启，要求插件设置增加「系统监控总开关」和「journalctl 开关」并说明用户权限；反馈监控 tab 输入卡仍显示、监控字体/颜色不跟主题。
- 设置：第 8 组「系统监控」两开关（`monitorEnabled`/`monitorJournal` 默认 true）；总开关动态注销/注册 `conversation.view` + `sidebar.footer.action` slot（关闭后 tab/迷你条消失，store 停止轮询；Host 首个授权请求才启动采集，30s 空闲暂停）；日志开关受总开关禁用，关闭后不发起 `/api/journal`、不渲染日志卡、进程卡单列；文案说明需 `systemd-journal`/`adm` 组、否则 `journalctl --user` 仅当前用户日志。
- 输入卡：根增加 `data-dsh-jing-monitor-view`，独立样式 `[data-conversation-scroll]:has([data-dsh-jing-monitor-view]) > [data-composer-seat] { display:none!important }`；去掉底部 composer 大留白（改 24px）；切回对话恢复输入卡。
- 主题字体/颜色：`.dsh-jing-mon-view` 背景 `--dsh-jing-flow-bg`、字体 `--dsh-jing-font-prose`、正文 `--dsw-alias-label-primary`；mini 用 UI 字体；journal 用代码字体+代码块背景；Canvas 标签字体改读计算样式、颜色仍读 token 并随主题重绘；输入 checkbox 用主题 accent。
- Host：`service.js` 后台改为首次 API 请求激活，30s 空闲暂停 snapshot/history/containers（`containers.pause()`/`history.pause()`）；`start()` 不再自动起循环；路由/单测保持。
- 验证：`node --test test/system-monitor-unit.test.mjs` 3/3；`test/system-monitor.mjs` 12/12（新增隐藏输入卡+切回恢复、根主题背景/字体/颜色、浅色 gemini+自定义 Georgia 字体、journal 开关关闭无请求/无日志卡/7 卡片/进程保留；既有 mini/tab/API/themeEnabled=false 全保留）；`test/settings.mjs` 232/232（8 组、两个开关默认/关闭禁用日志开关并隐藏 mini/恢复、权限文案）；`test/mascot.mjs` 11/11；手动探针验证监控 tab 激活时切换总开关即时移除/恢复 tab、mini、view，无 console error。
- 权限实测：`/etc/group` 已包含运行用户于 `systemd-journal` 组，但重启后的 DSH 宿主进程 `Groups:` 仍未包含该组 gid（`systemd --user` 管理器仍是加组前启动的旧进程），因此运行态仍走 `journalctl --user`；需重新登录/重启用户 systemd manager 后再重启 DSH 宿主。
- 未验证：重新登录后的 `scope:'system'` 实际响应与 UI 无降级提示；手机窄屏/多 embedded 并发监控；旧 Flask 服务/9091/UFW 停用；旧历史库迁移。
## 2026-12-26 第一百二十轮：系统监控详情页字号对齐会话正文

- 按用户要求把系统监控详情页文字统一为会话正文大小：`.dsh-jing-mon-scroll` 及标题、卡片、表格、传感器、日志、按钮、输入框等全部使用 `var(--dsh-content-font-size, 14px)`（与 chat `AssistantMarkdown` 相同 token）；侧栏迷你条保持紧凑字号；Canvas 图表标签取正文计算字号减 2px（随主题字体变化重绘）；传感器格子 `minmax(140px,1fr)` 防字号增大后标签换行。
- e2e `test/system-monitor.mjs` 增 1 项：10 类详情页元素的 computed fontSize 均等于 `--dsh-content-font-size`（13/13 通过）。`test/system-monitor-unit.test.mjs` 3/3 保持。
## 2026-12-26 第一百二十一轮：系统监控两个设置开关默认关闭

- 按用户要求把 `monitorEnabled` 与 `monitorJournal` 的默认值由开改为关：`normalizePrefs` 用 `=== true`；设置页两个 Switch 的 checked 用 `=== true`、日志开关在总开关未开启时禁用；总开关 slot 注册、`MonitorView` journalEnabled 均按 `=== true` 判断；设置文案标注「默认关闭」。已显式保存过的旧值保留。
- 测试调整：system-monitor e2e 测试上下文显式写入 `monitorEnabled:true`（以及需要时的 `monitorJournal:true/false`），仍 13/13；settings 新增/改写为「默认都关、日志开关默认禁用、开总开关显示迷你条且日志仍关、独立打开日志、关总开关隐藏迷你条并禁用日志且保留日志偏好、重开恢复」等检查，234/234。`test/system-monitor-unit.test.mjs` 3/3、`test/mascot.mjs` 11/11、`test/embedded.mjs` 13/13 保持。
- 注意：之前版本在显式改过任一设置后会经 `writePrefs` 把默认值 true 写进 localStorage；这些已保存显式值不会自动重置为 false（重置按钮/清 localStorage 才会回到新默认）。
## 2026-12-26 第一百二十二轮：ACP 父分组展开高度上限

- 用户要求 ACP 父条目展开高度与「思考的那个」一致；确认指**思考流窗口**（`CAP_PX = 280`）而非宿主过程组 400px/50vh。实现：`.session-activity-flow-group-items[data-open] > .session-activity-flow-group-inner` 加 `max-height:280px; overflow-x:hidden; overflow-y:auto; overscroll-behavior-y:auto; scrollbar-gutter:stable`；子条目详情仍保持 `min(260px,35vh)`（窄屏 200px）独立滚动，折叠动画仍由外层 grid `0fr↔1fr` 负责。
- 测试：`test/embedded.mjs` 把 mock ACP 条目由 1 条扩为 20 条（两会话各 20 条），更新分组计数断言并新增「父分组高度 ≤400px、overflow-y auto、scrollHeight>clientHeight」检查；因多行增加首帧耗时，子行展开中间态等待 60→100ms；**14/14 通过**（断言高度 ≤280 且 max-height 匹配 280px）。`test/system-monitor*` 其它测试不受本次仅 `PANEL_CSS` 改动影响。
## 2026-12-26 第一百二十三轮：ACP 父分组泛化为按 source 通用分组

- 用户要求把 ACP 父分组逻辑泛化。`client.js` 移除 `renderAcpGroup`/others 平铺分支：`renderFlowBlock` 按 `source` 把同 Turn 条目分组（按 source 首条时间排序），统一 `renderSourceGroup(source, items, context)`；组 key `group|session|turn|source`、`data-session-activity-group="<source>"`；标签配置 `group.acp`（ACP 工具调用（N），星芒）、`group.escalation`（提权自检（N），闪电）、默认 `group.generic`（`<source>（N）`，首条工具图标）；自动展开/折叠、手动覆盖、懒创建子行、280px 内部滚动、详情去重/代码块规则全部复用。`escalation-review` 及未来任意 source 都会按来源成组（单条也成组，不再平铺）。
- 验证：新增 `test/session-activity-groups.mjs` **4/4**：3 个来源（escalation-review×2 完成、gemini-acp×2 完成、custom-source×2 含 1 running）按来源成组且顺序/标签正确、无平铺行、已完成组默认折叠且子行懒创建、活跃来源组自动展开、手动展开后子行默认折叠、子详情保留 `来源:`/去重/短行非代码块。回归 `test/embedded.mjs` **14/14**（ACP 自动展开/折叠、20 子项高度 280、会话隔离等）通过。
- 影响：`test/session-activity-acp-e2e.mjs` 旧临时探针的「提权自检在其他来源上方平铺」断言已过时（未提交）；提权自检现在也是分组，单条时摘要显示「提权自检（1）」，需展开后看到具体条目。
## 2026-12-26 第一百二十四轮：补充信息来源可配置 + 移除 ACP/escalation 特指

- 代码通用化：`client.js` 移除 `ACP_SOURCE`、`renderAcpGroup`、`SESSION_ACTIVITY_GROUPS`、`group.acp`/`group.escalation` 文案及 `acpToolIconKind` 命名；`sourceGroupMeta(source, items, translate, activitySources)` 读取 prefs `activitySources` 配置标签/图标，未配置显示 `<source>（N）` 并用首条条目工具图标；`detailsUseCodeBlock` 只保留「多行或任一行 >200」通用规则，不再按来源特判。prefs 增加 `activitySources`（最多 16 条、source 1–64 单行且去重、label ≤60、icon ∈ auto/sparkle/terminal/file/memory/web/bolt）；设置页新增第 9 组「补充信息 → 来源显示配置」，可添加来源、编辑标签（失焦/Enter 保存）、切换图标、移除；prefs 订阅触发流程块刷新。
- 文档/测试清理：当前 `client.js`、`test/session-activity-unit.test.mjs`、`test/embedded.mjs`（source 改 `mock-source`）、`docs/features/session-activity.md`、`docs/chat-dom-contract.md`、`docs/ui-glossary.md`、`README.md`、`NOTICE.md` 不再出现 ACP/escalation-review 特指；`test/session-activity-groups.mjs` 改用 alpha/beta/gamma 并用 prefs 配置标签/图标。
- 验证：`test/session-activity-groups.mjs` **4/4**（配置标签 `阿尔法（2）|贝塔（2）|gamma（2）`、未知来源回退、活跃来源自动展开、详情 `来源: alpha`/去重/短行非代码块）；`test/embedded.mjs` **14/14**（`mock-source（20）`、20 子项 280px、多行详情代码块）；`test/settings.mjs` **238/238**（9 组、来源配置增/改/删与空态、监控开关）；`test/mascot.mjs` **11/11**（9 组）；`test/session-activity-unit.test.mjs` **10/10**。
- 说明：历史测试纪要（docs/testing.md 旧轮次）与旧 `.dsh/DECISIONS.md` 条目保留当时名称作为历史记录，未改写；当前功能代码/当前文档/测试文件已无特指。
## 2026-12-26 第一百二十五轮：全局泛化/配置化收尾（监控服务前缀/通用传感器/图标字段/运行时配置）

- 预检：洛漓 Pre-flight 指出 2 Blocker（迷你条 TEMP 依赖旧 sensors.temps、session-activity 分组图标误作子行回退）、7 Major（hwmon 重名/重名 label/异常值/长标签/16 项撑爆网格、focus 空默认与 showAll 死控件、icon 原型链/auto/预算、容器运行时 JSON 差异/ENOENT 空转、7+ 散落 env 与 idle/采样边界、文档遗漏、测试伪通过）；已按建议修正并落地。
- 监控：新增 `src/system-monitor/config.js`（env > plugin config.monitor > defaults；严格整数/范围校验、非法 warn 回退、idle≥max(snapshot×2,5s)；containerRuntime 默认 docker，支持 off/none/disabled，ENOENT 跳过 stats 并 60s 退避）；`index.js apply(ctx, pluginConfig)` 透传 `monitor`/`sessionActivity`；sensors.js 改为通用 hwmon 扫描（`sensors.items: {id,hwmon,kind,chip,channel,label,value,unit}`，自然排序、唯一 id、-50..150°C 与风扇 0/50000 过滤、单通道容错）；MonitorMini TEMP 从 items 取主温度（Tctl/Package/Core/CPU/Tdie 优先，否则首条，绝不再依赖固定芯片）；服务关注前缀 prefs `monitorFocusServices`（默认空=全部 active/failed 系统服务并隐藏全选复选框；配置后前缀筛选并显示「显示全部系统服务」，最多 32、去重、≤64；prefsEqual 同步）；设置页第 8 组加前缀 chips/输入/垃圾桶，监控关闭时禁用。
- 补充信息：host `normalizeItem` 增加可选 `icon`（`^[a-z0-9_-]{1,32}$` 非法忽略；预算不足先删 icon）；client `normalizeServerItem` 保留图标；删除 `activityIconKind` 工具名硬编码，改为子行仅 `item.icon` 合法图标否则 `bolt`，分组图标取 `activitySources[].icon`（auto→首条 item.icon/bolt）；`leading` 加 `data-activity-icon`。
- 清理：`src/session-activity/config.js` 报错前缀改 `session-activity:`；当前 `.dsh/handoff.md` / `docs/plan.md` 旧来源特指通用化；历史 docs/testing 旧轮次、旧 DECISIONS 条目保留。
- 验证：`node --test test/system-monitor-unit.test.mjs` **5/5**（新增合成 hwmon 目录：重名芯片/标签、temp10 自然序、风扇过滤、异常温度；config env/plugin/非法/idle 钳制/runtime off）；`node --test test/session-activity-unit.test.mjs` **12/12**（icon 校验/预算回退、config 错误前缀）；`test/session-activity-groups.mjs` **7/7**（配置标签/图标、item.icon 优先与非法 'constructor'/'auto'/未知图标回退 bolt、分组 icon vs 子行 bolt）；`test/embedded.mjs` **14/14**；`test/system-monitor.mjs` **16/16**（sensors.items、迷你条 TEMP 非空、空关注列表隐藏全选、配置不匹配前缀筛选为空+显示全选）；`test/settings.mjs` **242/242**（关注前缀默认空/Enter 添加/重复拒绝/垃圾桶移除 + 来源配置）；`test/mascot.mjs` **11/11** 回归。
- 未验证：真实 Podman/nerdctl JSON 字段（本机仅 docker）、plugin config 在 DSH 0.4 运行态、手机窄屏传感器卡片长列表/焦点前缀控件、旧 Flask 服务停用与 UFW。
## 2026-12-26 第一百二十六轮：泛化/配置化 Post-flight 修正

- 洛漓 Post-flight（generalization-postflight.md）0 Blocker / 3 Major / 6 Nit，已修：
  - 传感器展示消歧：`monitorSensorDisplay` 跨 hwmon 同 chip/同 label/同 channel 时按冲突组补 `(hwmonX)`；同 hwmon 多 channel 补 `(channel)`；混合冲突补 `(hwmonX:channel)`；`title` 始终带 hwmon；跨 hwmon nvme Composite 样例实测 `hwmon2`/`hwmon3` 可区分。
  - `idleMs` 钳制真覆盖：单测新增 `SNAPSHOT_MS=10000, IDLE_MS=5000` → `idleMs=20000` 且警告含 clamping；`resolveRuntime` 保留命令原大小写/仅 lower 比对 off，非对象 pluginConfig warn；`monitorFocusServices` 去重改大小写不敏感、清空前缀时 `showAllSystem` 复位；传感器网格 `minmax(min(180px,100%),1fr)`。
  - 图标回归：groups 夹具显式 `icon:'constructor'`（全小写原型名绕过正则，验 `Object.hasOwn`）、`icon:'auto'`、`icon:'toString'`/未知，断言子行回退 `bolt`；groups 7/7。
  - 文档：`monitor.containerRuntime` 键名修正（非 `containers.containerRuntime`）、`renderSourceGroup` 名称、`session-activity` upsert 示例/容量表/预算降载补 icon、设置/术语/手势说明「首条 item.icon/bolt」、system-monitor 测试计数 16/16、TEMP 主温度说明、plugin config 容错差异；handoff/plan 批量替换残留清理。
- 验证：`node --test test/system-monitor-unit.test.mjs test/session-activity-unit.test.mjs` 17/17；groups 7/7；embedded 14/14；system-monitor 16/16；settings 242/242；mascot 11/11。
## 2026-12-26 第一百二十七轮：补充信息工具图标规则 UI

- 用户选择用 UI 配置工具名→图标映射（不改生产方）：新增 prefs `activityIconRules: [{match, icon}]`（最多 32、match 去重/单行≤64/仅尾部允许 `*`、icon 取 sparkle/terminal/file/memory/web/bolt，不含 auto）；设置页第 9 组「补充信息 → 工具图标规则」支持添加（Enter/按钮）、图标切换、垃圾桶移除、重复/非法提示；prefs 变化触发流程块刷新。
- 客户端解析：合法 `item.icon` → 规则（按 `item.text.split(' · ')[0]` 工具名，大小写不敏感，精确或尾 `*` 前缀，先匹配先生效）→ `bolt`；分组 auto 图标也使用同一解析（非 auto 仍以来源配置为准）。
- 测试：`test/session-activity-groups.mjs` **7/7**（新增 `read_*`→file、`run_command`→terminal、`工具*`→file 规则；alpha 子行规则 file、beta 显式 terminal 优先/`constructor` 经规则 terminal、gamma `auto`/无规则回退 bolt）；`test/settings.mjs` **245/245**（工具规则添加/重复大小写拒绝/垃圾桶移除 + 既有来源/关注前缀/开关检查）；`system-monitor-unit` 5/5、`session-activity-unit` 12/12、`embedded` 14/14、`system-monitor` 16/16、`mascot` 11/11 保持。
## 2026-12-26 第一百二十八轮：主题中央配置化（A 阶段：theme.config.js + 轻量内联构建）

- 用户拍板先 A 后 B：A 把三套主题（配色/明暗基础色/字体预设/主题专属样式变量与 SVG）集中为独立配置源，不做自定义 CSS/运行时外部主题/UI 编辑；B 后续再加外部 JSON 与设置页导入，复用同一 schema/渲染器。Pre-flight 洛漓（theme-central-preflight.md）报 2 Blocker/6 Major/5 Nit，已按建议落地。
- 配置/构建：新增 `theme.config.js`（`schemaVersion:1`、`defaultTheme`、`fonts.defaultScheme/schemes/fallbacks`、`themes[]`：name/swatch/seeds/light/dark/`styles.{light,dark,lightCode,bubble.light,bubble.dark,runningIcon}`）；新增零依赖 `scripts/build-client.mjs`（行锚点 `// @theme-config:start/end` 索引切片注入 `client.js`，支持 `--check`，校验 id/颜色/CSS 值/SVG data URL 白名单/动画格式）；`package.json` 加 `build:client`/`check:client` 与发布 `theme.config.js`。
- 运行时：保留 `buildThemeTokens()`（77 个 token/主题，重构前后逐字节一致并冻结 SHA-256 快照）；新增 `buildPaletteStyleCss(theme)` 生成当前主题的 `<style id="oh-my-jing-palette-style">`（无 `[data-dsh-jing-palette="id"]` CSS 选择器；明暗由 `body[data-ds-dark-theme]` 自动响应；浅色 Dark Hybrid 仍只在 `[data-code-wrap]` 局部覆写；气泡含 deepseek 默认值；`runningIcon` 支持 host 鲸尾 vs mask+twinkle/float；prefers-reduced-motion 关闭）。`applyPalette` 同步原子替换 `overrideTokens('oh-my-jing', ...)`，保留 `data-dsh-jing-palette`；主题关闭/卸载清空；删除 6 个零消费变量（light-art-color/code-top-glow/light-panel/light-shadow/light-shadow-card/light-composer-shadow）并清理静态 CSS 23 处按主题分支与默认气泡块。
- 字体/设置：`theme.config.js` 的 `fonts` 集中 host/serif/kai 与 fallback（`isHostDefault` 替代 `scheme === 'host'` 硬编码）；prefs 归一化按配置 scheme id 回退默认值；设置页字体选项/配色列表与名称由配置 + `THEME_SETTINGS_TEXT`（`ctx.locale.resolveText` 同源的动态 `palette.<id>`/`fontScheme.<id>`）生成；移除 `PALETTE_LABEL_KEYS` 与写死 theme/font locale 键；用户 prefs 覆盖语义与 `themeEnabled=false` 清理不变；A 不引入按主题默认字体。
- 测试：`node --test test/theme-config-unit.test.mjs` **5/5**（client 内联配置与 theme.config 深比较、顺序/default/回退、3×77 token 冻结哈希、生成 CSS 作用域/无 palette id/无死变量/Deep Hybrid gemini+kimi 精确值/运行图标 host vs mask、字体配置、校验负例：外部 URL/script/重复 id/坏动画）；`test/settings.mjs` 245/245；`test/fonts.mjs` 17/17；`test/light-code.mjs` **10/10**（新增三主题 Dark Hybrid 背景断言）；`test/running-color.mjs` **26/26**（新增 deepseek host 鲸尾保留 vs gemini mask+twinkle）；`test/dark-code.mjs` 8/8、`test/bubble.mjs` 18/18、`test/light-theme.mjs` 9/9、`test/dark-theme.mjs` 25/25、`test/system-monitor.mjs` 16/16、`test/embedded.mjs` 14/14、`test/mascot.mjs` 11/11；`theme-config-unit 5 + system-monitor-unit 5 + session-activity-unit 12 = 22/22` 单测全过。
- 文档：README、docs/features/{theme,fonts,settings}.md、docs/palettes.md（校准浅色 wash/sidebar 数值、代码块 8px/无阴影、气泡变量由配置生成）、docs/chat-dom-contract.md（palette-style/配置源/字体名称）、plan/handoff/DECISIONS 同步。
- 未验证：DSH 0.4 运行态（仅 0.3.0-rc.4 实测）；真实新增第四主题（仅以负例/配置结构验证）；B 外部 JSON/导入 UI 未开始；手机窄屏主题设置观感。

## 2026-12-26 第一百二十九轮：主题 A 阶段 Post-flight 修正

- 洛漓 Post-flight（theme-central-postflight.md）0 Blocker/3 Major/5 Nit，已修：
  - 配置校验收紧：hex 仅 `#rgb`/`#rrggbb`；校验 theme/scheme 的 `name` 非空字符串或含非空 zh/en；禁止 CSS 换行/反斜杠/注释/@import/image-set/image/src 函数；对 `data:image/svg+xml,` 解码后扫描 script/foreignObject/iframe/object/embed/javascript:/on*/href 注入；runningIcon mask 禁止双引号/反斜杠/换行；单测补 hex 位数/缺 name/编码 SVG/CSS 转义/mask 逃逸负例。
  - `buildPaletteStyleCss` 浅色变量选择器改为 `body[data-oh-my-jing]:not([data-ds-dark-theme])`，避免新主题/外部主题的浅色通用变量泄漏到暗色；单测补选择器断言。
  - 测试补缺：`test/running-color.mjs` 增至 **28/28**（新增 kimi float mask、`prefers-reduced-motion: reduce` 动画 none）；`theme-config-unit` 增至 **8/8**（unknown palette/fontScheme 回退且不写 localStorage、校验负例、隔离构建脚本 `--check` 失步/重复锚点/`$&` 保留/U+2028 转义）；删除未使用 `PALETTES`、swatch key 改用 index:color、applyPalette 在 palette style 尚未挂载时不缓存早退；构建脚本按整行匹配锚点并归一化写入 LF、chmod +x。
- 二轮 Post-flight 1 Nit：`checkDecodedSvg` 改为严格 mask 整段解码、普通 CSS 遍历所有 `url(data:image/svg+xml,...)` 段并解码；单测补单引号截断/第二段 url 隐藏 script 负例。
- 回归：`node --test test/theme-config-unit.test.mjs test/system-monitor-unit.test.mjs test/session-activity-unit.test.mjs` **25/25**（8+5+12）；`test/running-color.mjs` 28/28；其余前轮 e2e（settings 245、fonts 17、light-code 10、dark-code 8、bubble 18、light-theme 9、dark-theme 25、system-monitor 16、embedded 14、mascot 11）保持通过。`node scripts/build-client.mjs --check` 通过。

## 2026-12-26 第一百三十轮：主题配置按主题拆分为 themes/<id>.js

- `theme.config.js` 改为 import `themes/{deepseek,gemini,kimi}.js` 并保留 `schemaVersion`/`defaultTheme`/`fonts`/主题顺序；`themes/<id>.js` 各自导出完整主题对象；`scripts/build-client.mjs` 与运行时内联结果不变（`--check` 通过），`test/theme-config-unit.test.mjs` 8/8；`package.json.files` 增加 `themes`。
## 2026-12-26 第一百三十一轮：共享设计参数配置化 + 主题级覆盖

- 用户要求把共享类别（代码块、思考区、气泡、玻璃/模糊、形状、运行行、补充信息布局、底栏色阶、设置页外观、动效时序）全部进配置，除响应式断点外；并支持每个主题覆盖共享参数。
- `theme.config.js` 新增 `design.defaults`（`codeBlock`/`thinking`/`bubble`/`glass`/`shape`/`runningRow`/`sessionActivity`/`dock`/`settings`/`motion`）；`themes/<id>.js` 可选 `design` 局部覆盖；构建校验支持嵌套 schema、数值/颜色/数组/未知键/文本组合校验。
- 运行时：新增 `resolveDesign`/深合并、`activeDesign` 与 `getActiveDesign()`；`<style id="oh-my-jing-design-style">` 写 `:root` 默认 `--dsh-design-*`，`palette-style` 写主题覆盖；静态 CSS 的代码块圆角/边框/padding/阴影、思考文字 72/28 与 chip 9/26、气泡结构、玻璃模糊矩阵、面板/卡片圆角/边框/顶线、运行行尺寸与流光、补充信息 280px/行高/padding/流光、设置页卡片指标、summary/caret 动画全部改为变量；底栏 `CONTEXT_STOPS`/`STAT_TONE_COLORS`/阈值与 JS 动效常量改为 `getActiveDesign()`；主题切换时相关功能组按 `designSig` 重装。
- 测试：`theme-config-unit` **9/9**（新增 design 覆盖合并/生成 CSS 变量/校验正负例）；e2e 回归 settings 245、fonts 17、light-code 10、dark-code 8、bubble 18、light-theme 9、dark-theme 25、running-color 28、system-monitor 16、embedded 14、mascot 11；单测合计 **26/26**（theme 9 + system-monitor 5 + session-activity 12）。
- 未验证：真实主题级 design 覆盖的浏览器视觉截图（单测验证合并/生成 CSS，回归以默认值跑既有 e2e）；DSH 0.4 运行态；响应式断点按用户要求不配置化；B 阶段外部主题自定义 CSS 仍未开始。
## 2026-12-26 第一百三十二轮：共享设计配置化 Post-flight 修正

- 洛漓 Post-flight（shared-design-postflight.md）0 Blocker/5 Major/4 Nit，已修：
  - 配置接线：`motion.followGlideEase`/`reasoningStepEase`/`sessionActivity.rowLineHeight` 补入配置；fold `durationFor` 按 `GLIDE_MS/180` 缩放；reasoning 步进 CSS 改 `--dsh-design-motion-reasoning-step(-ease)`；`badgeTimer` 按 `badgeOutMs+80`（≥200）与 `startGrow` 兜底按 `sendGrowMs+500`（≥1500）缩放；`statRampPaint` 色阶索引夹紧；`.session-activity-flow-summary` 行高接设计变量。
  - 主题关闭：初始与 `applyPalette(null)` 的 `activeDesign` 改为 `resolveDesign(null)`（纯 `design.defaults`），避免默认主题覆盖在关闭时 CSS/JS 分裂。
  - 校验：`Object.hasOwn` 修原型链键穿透；`*Mix`/`bubble.maxWidth` 0..100；`*Opacity` 0..1；时长 >0；`textMix` 浮点容差；`*Ease`/`caretBlinkTiming` timing-function 白名单（cubic-bezier x1/x2 0..1、steps）；dock 需要 ≥2 个 stop/阈值、严格递增且 statToneColors 长度 ≥ 最长阈值；对每个主题合并后校验 dock。
  - Nit：composer/header 1px 边框、气泡角标 -1px 偏移、设置分隔线 0.5px 接入 `--dsh-design-*`；`docs/features/theme.md` 与 DECISIONS 两处表述校准；font/motion 组文档同步。
  - 顺带修正历史过时的 `test/composer.mjs` 断言：嵌入式 composer 自 `86e47b0` 起按 conversation 处理，测试改为断言 `data-dsh-jing-composer="conversation"`（非本次设计改动引入）。
- 测试：`theme-config-unit` **10/10**（新增 design 覆盖/负例/theme off 回退），三套单测合计 **27/27**（10+5+12）；`build-client --check` 通过；补跑此前漏的 7 个 e2e：dock-colors 32、session-activity-groups 7、caret 23、composer 45、question-card 20、follow 7、running-roll 7，以及 running-color 28、settings 245；其余前轮 e2e 保持（fonts 17、light-code 10、dark-code 8、bubble 18、light-theme 9、dark-theme 25、system-monitor 16、embedded 14、mascot 11）。
- 未验证：带真实 `theme.design` 覆盖的完整浏览器视觉切换（单测覆盖合并/变量生成与校验，默认值 e2e 全回归）；DSH 0.4 运行态；响应式断点按用户要求不配置化；B 外部主题自定义 CSS 未开始。
## 2026-12-26 第一百三十三轮：设置页分类 tab + B 阶段文档拆分

- 用户要求配置 Host 持久化从主题 B 阶段单独拆出（可独立实施），并把过长的设置页改成分类 tab。
- 设置页：`SettingsSection` 9 个分组拆成 3 tab（外观：主题外观/配色方案/字体；聊天与输入：输入框/聊天区动效/阅读与滚动；扩展：桌面角色/系统监控/补充信息）；根 `data-settings-tab`，tab 按钮 `role="tab"`/`data-settings-tab`/`aria-selected`，分组保留 DOM 并带 `hidden` 以保留状态；新增样式与中英文文案；`test/settings.mjs` 加 3 项 tab 断言（**248/248**），`caret` 23、`mascot` 11、`mobile` 16 适配后通过。
- 文档拆分：新增 `docs/prefs-host-plan.md`（Host prefs 持久化 + 设置页分类 tab，未落地，与主题独立）；`docs/theme-b-plan.md` 只保留主题 B1/B2（外部主题 Host/JSON 导入、B2 customCss/可视化编辑器）；README/settings/plan/handoff/DECISIONS 同步。prefs Host 迁移仍未实现。
## 2026-12-26 第一百三十四轮：Host 用户设置持久化（prefs）落地

- 洛漓 Pre-flight（prefs-host-preflight.md）4 Blocker/7 Major/4 Nit，按建议实现/修正：Host `$DSH_HOME/oh-my-jing/prefs.json` 主存、owner-only `GET/PATCH/PUT /oh-my-jing/prefs`（GET 无文件 200 + prefs null；PATCH 按键合并 revision+1；PUT onlyIfAbsent 409 快照；严格 owner 无 loopback 回退；content-type/128KiB/原型键/危险键校验；损坏文件 `.corrupt-*` 隔离；symlink/权限错误 500；串行队列与原子写/0600/0700）；客户端 localStorage 首屏缓存 + `oh-my-jing:prefs:pending` 未确认补丁 + leading flush 串行合并 + GET 叠加 pending + 首次迁移 PUT onlyIfAbsent（空本地不建文件）+ 旧键归一/未知 palette/fontScheme 保留 + focus/visibility/online 回读 + 设置页 12s 轮询 + pagehide keepalive；跨标签 storage 事件不回写 Host。
- 测试：新增 `test/prefs-unit.test.mjs` **6/6**（29 键与 client normalizePrefs 对齐、patch 合并/revision/权限/原型键、并发串行、PUT 409、损坏隔离、symlink、路由 owner/content-type/大小/冲突）；新增 `test/prefs-host.mjs` **10/10**（空本地不建文件、旧 localStorage 迁移归一/未知 ID 保留/冗余键丢弃、Host 覆盖 stale local、另一 context 读取 Host、focus 回读远端改动、离线失败保留 local+pending 恢复补同步、themeEnabled=false 跨 reload）；既有直接写 localStorage 的 19 个 e2e 改走 `test/prefs-helper.mjs` 的真实 Host 路由/seed，回归：settings 248、bubble 18、caret 23、composer 45、dark-code 8、dark-theme 25、dock-colors 32、embedded 14、follow 7、fonts 17、light-code 10、light-theme 9、mascot 11、mobile 16、process-column 7、question-card 20、running-color 28、session-activity-groups 7、system-monitor 16；`node --test test/prefs-unit.test.mjs` 6/6、theme-config-unit 10/10、monitor-unit 5/5、session-activity-unit 12/12（合计 33/33）。`node scripts/build-client.mjs --check` 通过。
- 文档：`docs/prefs-host-plan.md` 状态改为已实现并补实现落点；`docs/features/settings.md`、README、docs/theme-b-plan.md（仅标注 prefs 独立已实现，主题 B 仍未落地）、plan/handoff/DECISIONS 同步。
- 未验证：DSH 0.4 运行态；反代子路径部署；跨浏览器实时推送不做（聚焦/可见/轮询）；离线恢复 e2e 依赖 focus 回读（不是毫秒级）。
## 2026-12-26 第一百三十五轮：Host prefs Post-flight 修正

- 洛漓 Post-flight（prefs-host-postflight.md）1 Blocker/5 Major/6 Nit，已修：
  - 首次迁移 PUT 在途编辑：PUT 200 后按 `migration` 逐键比对，仅删除未变化 pending，保留新编辑并补发 PATCH；空本地/pending 不丢。
  - keepalive/跨端竞态：`visibilitychange(hidden)` 改入队 `flush`（响应会清 pending），`pagehide` 才走 keepalive 且仅空闲时发送、校验 ≤60KiB、响应回清理；`flush` 成功重置退避；hidden 时不再后台重试；pending 写缓存用归一化值；无本地无文件但 pending 仍 flush；设置页轮询引用计数。
  - 客户端字体字段清洗换行（与 Host 单行 schema 对齐，避免旧数据卡死迁移）；`writePrefs` 显式把未知外部 palette/fontScheme 切回默认时不再被 `prefsEqual` 早退挡住。
  - Host 校验/存储：activitySources/activityIconRules 元素拒绝未知键；`onlyIfAbsent` 判 `exists || revision>0`；超限错误改 413 `prefs-too-large`；content-type 拆主类型；route catch 防重复响应；corrupt 文件名加随机后缀。
  - 文档：修正 `prefs-host-plan.md` 未落地/鉴权/GET updatedAt/debounce 矛盾、`theme-b-plan.md` localStorage 旧表述；README 补 src/prefs。
  - 测试：`prefs-unit` 仍 6/6（增补 aborted/HEAD/嵌套未知键/rev0 onlyIfAbsent/超限等断言）；`prefs-host` **11/11**（新增未知 palette 显式切回默认、字体换行迁移归一）；单测合计 33/33；`node scripts/build-client.mjs --check` 通过。
- 未验证：DSH 0.4 运行态；反代子路径；Firefox/Safari 与弱网 keepalive 实机；主题 B 仍未落地。
## 2026-12-26 第一百三十六轮：session-activity 自动展开父分组滚动到底部 + 重启待办

- 修复 `renderSourceGroup`：自动展开（`targetOpen && override === undefined`，活跃来源组）在初次挂载与每次重绘/活跃切换后，对受限内部滚动容器 `.session-activity-flow-group-inner` 设置 `scrollTop = scrollHeight`，使新条目/运行中条目保持可见；手动展开与完成折叠行为不变。
- 测试：`test/embedded.mjs` 新增自动展开父分组滚底断言（`scrollTop + clientHeight >= scrollHeight - 2`），并因内容滚底把 hover/展开测试目标改为最后一条可见子项；`embedded` **15/15**。
- 重启待办：**已完成**（2026-12-26 用户已重启 DSH 宿主）；`/oh-my-jing/prefs` 路由已加载，实测 `$DSH_HOME/oh-my-jing/prefs.json` 已生成（mode 600）。
## 2026-12-26 第一百三十七轮：系统监控移动端适配 + 测试

- 用户询问监控移动端现状并确认补适配；原状仅 ≤980/≤560 基础布局、无监控移动测试。
- CSS：`SYSTEM_MONITOR_STYLE` 增补媒体规则：≤980 的 `grid3/grid2/tables` 用 `minmax(0,1fr)` 并给 `.dsh-jing-mon-tables > div` min-width:0 修复表格 min-content 撑破卡片（实测 390/320 页宽溢出 455px → 修复为无溢出）；≤560 范围按钮/过滤输入/开关 ≥32px、表格 cell max-width 180px、padding 收紧；横屏 ≤480 高压缩滚动区/卡片/Canvas/传感器/日志/表格高度；table-wrap 加滚动触控/overscroll-x 约束；范围按钮组允许换行。
- 测试：新增 `test/system-monitor-mobile.mjs` **18/18**（390 浅色/深色、320、844×390 横屏：监控 tab 通过「更多会话视图」菜单打开、8 卡片/5 Canvas/≥3 表格、无水平溢出、卡片单列、表格仅内部滚动、范围/输入/开关 ≥32px、根独立滚动、无 console error；390 设置页扩展 tab 系统监控关注前缀编辑器不溢出）；回归 `system-monitor` 16/16、`mobile` 16/16。
- 重启待办：**已完成**（2026-12-26 用户已重启 DSH 宿主）；`$DSH_HOME/oh-my-jing/prefs.json` 已生成（mode 600）。
## 2026-12-26 第一百三十八轮：主题 B1（Host 外部主题 JSON + 设置页导入/导出/复制/编辑/删除）

- 洛漓 Pre-flight（theme-b1-preflight.md）3 Blocker/8 Major/5 Nit，已按建议落地：共享 `src/themes/schema.js`（构建与 Host 共用；顶层/样式/颜色白名单、原型键拒绝、严格 URL 解析 + SVG 扫描、资源上限、`customCss` 拒绝、结构化错误码；build 漂移测试同步复制 schema）；`src/themes/{store,route}.js` + `index.js` prefix `/oh-my-jing/themes`（owner-only、GET 列表/坏文件 errors、POST `/import` 新建、PUT/DELETE 已有外部、内置与 `import` 保留、envelope `{schemaVersion,updatedAt,theme}`、排序 id、0600/0700、symlink/限额/路径穿越/413/409/404）；客户端外部注册表（内置顺序不变 + 外部 id 排序、内容签名重应用、`data-dsh-jing-theme-rev` 驱动 Monitor/Dock/Caret、动态本地化名称）、`oh-my-jing:theme-cache` 单主题缓存、Host 同步（启动/聚焦/可见/online/设置页 12s）、合法未知 palette 保留不写回 + 启动缺失提示/显式使用默认、删除当前外部主题回退默认并清缓存；设置页卡片/工具栏/JSON 编辑面板/文件与粘贴导入/导出下载/复制新 id/删除确认/本地化错误；B1 拒绝 customCss。
- 测试：`themes-unit` **4/4**（schema 安全反例、store envelope/排序/坏文件隔离/限额/symlink/保留 id/409，route owner/方法/路径/413/409/404/原型键）；`themes-b1` **15/15**（内置初始列表、文件导入 envelope + token/design + 缓存、导出裸 JSON、复制新 id、同 id 编辑重应用 CSS/rev、customCss 拒绝、删除当前回退、未知 palette 保留+提示+显式恢复、390 布局、跨浏览器 context 加载与 focus 同步、reload 持久化、无 console error）；单测合计 **37/37**（themes 4 + theme-config 10 + prefs 6 + session-activity 12 + system-monitor 5）；回归 `settings` 248/248、`mobile` 16/16、prefs-host 通过；`node scripts/build-client.mjs --check` 通过。
- 重启待办：**已完成**（2026-12-26 用户已重启 DSH 宿主加载 `/oh-my-jing/themes` 路由）。
- 未验证：DSH 0.4 运行态；真实 Firefox/Safari；B2 customCss/可视化编辑器未开始。
## 2026-12-26 第一百三十九轮：主题 B1 Post-flight 修正

- 洛漓 Post-flight（theme-b1-postflight.md）1 Blocker/4 Major/5 Nit，已修：
  - **Blocker**：`src/themes/store.js` 在 import/put/delete 前检查主题目录 `inspectDir()`，目录 symlink/非目录 500 且不穿透删除/覆盖；补 dir symlink 四项单测。
  - **客户端校验**：`isSafeExternalTheme` 对 `runningIcon.mask` 走 strictUrl（拒绝引号逃逸 + 解码 SVG 扫描）、拒绝保留 id `import`；`safeDesignValue` 补 timing-function、`Ms/Seconds>0`、`Opacity<=1`、`Mix/maxWidth<=100`、`textMix` 100 合计、dock 单调/长度、bubble 键数 ≤128；新增 markers 切片单测覆盖 6 项 Post-flight 负例。
  - **错误码**：Host/schema 错误码与客户端 `themeErr.*` 翻译补全（`theme-not-found`、`payload-too-large`、`invalid-svg/style/name/design`、`forbidden-key`、`invalid-id`、`unsupported-schema`、`invalid-envelope` 等），design 校验错误统一 `invalid-design` + field；新增错误码字典防漂移单测。
  - **schema/信封**：`checkDecodedSvg` 追加拦截 `<style`/`@import`/`url(`；`store.normalizeInput` 在解包前检查危险键并限制 envelope 外层键；`hasDangerousKeys` 对齐 prefs（ownPropertyNames/循环判危险）。
  - **storage/UI**：同浏览器 `storage` 事件监听 `THEME_CACHE_KEY` 触发 themesHost 刷新；`deleteTheme` 用 `getPrefs()` 判断当前选中；外部卡片编辑/删除按钮随 `themeBusy` 禁用；通知文案改 `{name}` 模板（不再硬编码全角冒号）。
  - 测试：`themes-unit` **8/8**（新增 dir symlink/坏 envelope/客户端校验负例/错误码字典）；单测合计 **41/41**；`themes-b1` **15/15** 复跑通过；`node scripts/build-client.mjs --check` 通过。文档修正 plan 重复计数；handoff 更新 B1/测试轮次/提交。
- 重启待办：**已完成**（2026-12-26 用户已重启 DSH 宿主加载 `/oh-my-jing/themes` 路由）；B2 未开始。未验证：DSH 0.4 运行态、真实 Firefox/Safari。
## 2026-12-26 第一百四十轮：外部主题改 `secondary` 后光标/运行行颜色不跟随

- 现象（用户实测）：复制外部主题后只改 `theme.secondary`，暗色下运行行与品牌光标颜色不变（prefs `runningColor: brand`、`caretColor: brand`）。
- 根因：`buildThemeTokens()` 的 `dBrand` 在暗色取 `D.primaryButton`，而亮色取 `p.secondary`；外部复制主题只改顶层 `secondary`，`dark.primaryButton` 保留旧值；运行行（`--dsh-jing-running-color: var(--dsw-alias-button-primary-fill)`）与品牌光标都读 `--dsw-alias-button-primary-fill`，故暗色不变。内置三套两值相同所以此前未暴露。
- 修复：`dBrand` 与亮色统一从顶层 `p.secondary` 派生（`darkFilled=false` 仍用 `D.primaryText`）；内置 token 快照哈希不变；`docs/palettes.md` 同步说明；`themes-b1` 新增暗色外部主题改 `secondary` 的 brand token 回归（**16/16**）；单测 **41/41**、`node scripts/build-client.mjs --check` 通过。
- 说明：`light/dark.primaryButton`、`secondaryButton` 等保留为外部主题 schema 兼容字段；品牌/按钮填充以顶层 `secondary` 种子为准。
## 2026-12-26 第一百四十一轮：跟主题走的设置审计 + chatReveal 颜色缓存修正

- 审计范围：运行状态颜色 `runningColor`（brand/link/warm/secondary）、光标 `caretColor`（native/brand/warm/secondary）与光标形态/动画、运行图标、底栏 `dockColors`、Monitor Canvas/迷你条、气泡/代码块/字体/主题卡片/设置页、外部主题同 ID 更新与 `themeEnabled=false`、`chatReveal`。
- 发现并修：`installChatReveal` 在 `markParent()` 把 `getComputedStyle(parent).color` 写入父元素 `--dsh-jing-run-color` 后永久缓存；原 `chatReveal` 组签名不含 `themeSig`，切换主题/外部主题同 ID 改色时流式文字高亮保留旧主题色。现组签名加 `withTheme(...)`（含 `themeSig`），主题变化时清理并重建高亮/颜色缓存；清理函数已移除 `RUN_COLOR`。其余 JS 取色点核对：Dock `installDockColors` 每次扫描读 `getActiveDesign()` 并监听 `data-dsh-jing-theme-rev`；Monitor `monCssColor()` 随 `useMonitorThemeTick`（监听主题 rev）重绘；光标原生取色随 caret 组（签名含 `themeSig`）重建；运行行/图标/气泡/代码/字体全走 CSS 变量；未发现其它主题色静态缓存。
- 语义确认（写进 docs/palettes.md）：brand 明暗都跟 `secondary`；link 浅色跟 `secondary`、暗色跟 `accent`（有意）；warm 跟 `warm`；`secondary` 选项是 `secondaryText` 次文字色（非顶层 `secondary`）；Dock 色阶来自 `design.dock`；`darkFilled=false` 时暗色 brand 用 `D.primaryText`。`light/dark.primaryButton`/`secondaryButton` 为兼容字段。
- 回归：`themes-b1` **16/16**（含暗色 secondary→brand token 检查）；`running-color`、`caret`、`dock-colors`、`dark-theme`、`light-theme`、`bubble` 均通过；单测 **41/41**；`node scripts/build-client.mjs --check` 通过。
## 2026-12-26 第一百四十二轮：session-activity 回合内默认展开滚底/回合结束折叠 + 子行右内边距 + 运行行右移对齐任务面板

- 用户需求：父分组默认展开并自动滚底，当前回合结束才折叠；子条目加右内边距（避免贴滚动条）；运行行右移与任务面板对齐（参考附图）。
- 实现：`renderSourceGroup` 自动展开条件改为 `turnActive || groupIsActive`，以回合级 `turnIsActive(turnKey)`（过程组 running shimmer / `[data-streaming]` / 最近回合的非 holding `[data-chat-running]` / 最近回合未出现 assistant 回答）为准；渲染 key 纳入 `turnActive`，并让流程 MutationObserver 关注 `data-chat-running`/`data-streaming`/`data-shimmer`/`data-holding`/`data-chat-flow-kind` 属性变化；回合内所有父分组默认展开并沿用自动滚底，回合结束统一折叠，手动覆盖仅在自动状态切换时清除；`group-inner` 加 `padding-right:12px`（窄屏 10px）。运行行容器改 `width/max-width: calc(100% - 32px)` + `max-width: min(var(--dsh-composer-card-max-width), calc(100% - 32px))`，左内边距 26px：实测 1400/658/390 宽下运行行图标/文字与 `[data-testid="todo-panel"]` 头部 lead/title 偏移 ≤3px，且盒子仍与输入卡左右对齐。
- 测试：`session-activity-groups` **10/10**（回合内默认展开、手动折叠/展开、子行右内边距 12px、回合结束自动折叠）；`embedded` **15/15**（回合内保持展开并更新断言/手动展开保护）；新增 `running-align` **5/5**（1400 桌面 + 390 手机：状态行与输入卡盒对齐、图标/文字对齐任务面板、无 console error）；`mobile` 16/16、`running-roll` 7/7、`caret` 23/23 回归通过；`node scripts/build-client.mjs --check` 通过；单测 41/41。
- 说明：回合结束判定依赖 DSH DOM 的运行/流式/回答信号；若宿主 DOM 契约变化需同步 `turnIsActive()` 与流程 observer 属性表。
## 2026-12-26 第一百四十三轮：任务面板与输入卡同宽 + 运行行内容随任务头对齐（对 142 的修正）

- 用户追问：改后运行行看起来不再贴近输入卡，且任务卡比输入卡窄；希望任务卡也能和输入卡对齐。
- 修改：任务卡（DSH 原生 `[data-testid="todo-panel"]`）覆盖为 `width: calc(100% - 32px); max-width: min(var(--dsh-composer-card-max-width), calc(100% - 32px)); margin-inline:auto;`，与输入卡同宽居中；运行行左内边距从 26px 改回 10px（图标 24px/任务 lead 16px 的宽度差取折中，实测 1400/390 icon 与 todoLead、text 与 todoTitle 偏差均 ≤2px），mascot 移动端覆盖同步 10px；会话/任务面板之间的 32px 原生宽度差保留在对话面板与 composer 之间（输入卡原生更宽，未改对话面板）。
- 验证：`running-align` **7/7**（新增任务卡与输入卡盒对齐断言；1400 + 390），`mobile` 16/16 回归通过；`node scripts/build-client.mjs --check` 通过；`docs/features/chat.md`、`mobile.md`、PLAN/handoff/DECISIONS 同步。
## 2026-12-26 第一百四十四轮：composer 区域其他卡片清点；目标卡/时间线卡纳入同宽对齐

- 清点 `conversation.input.dock` 原生占用：Todo `todo`（task panel）、Goal `goal`（`[data-goal-bar]`，order 10）、Queue `queue`（`[data-queue-dock]`，order 20）、插件可选 timeline `timeline`（`.timeline-dock`）、forge `forge-panel.worktree`（实验/当前 profile 未启用）；`conversation.composer.dock` 是输入卡下方 Activity/Usage pill，`conversation.input.overlay` 是卡内浮层。
- 修复：同宽覆盖扩展为 `[data-testid="todo-panel"]`、`[data-goal-bar]`、`.timeline-dock`；实测 create_goal 目标卡与输入卡同为 `x=312 / w=749`（1400 宽；`data-goal-bar` 原 native 公式与 todo 相同，窄 32px）；`running-align` 7/7、单测 41/41、build check 通过。QueueDock 保留原生附着样式未改，文档记录边界。
## 2026-12-26 第一百四十五轮：主题 B2a customCss

- 用户拍板：字体 C（不做主题字体编辑）；可视化编辑器覆盖颜色+全部 10 组 design+customCss，`styles.*` 保持 JSON。洛漓 Pre-flight（theme-b2-preflight.md）3 Blocker/7 Major/5 Nit；按建议定死：at-rule 仅许 `@media/@supports/@container/@layer`（禁 `@keyframes/@property/...`，避免全局动画/自定义属性泄漏）；`url()` 严格解析只允许安全 `data:image/svg+xml,`；禁止反斜杠转义、`</style`/`<script`/表达式等；`@scope (body[...]) to (.dsh-jing-settings)` Donut Scope 排除设置页；`:scope`/`&` 允许；Host/Editor 严格拒绝非法 customCss（`invalid-custom-css`/`custom-css-too-large`），客户端加载/缓存只剥离非法 customCss + warn、保留其余主题；不支持 @scope 时跳过注入+warn 一次+设置页提示；64KiB UTF-8 字节双边一致；`allowCustomCss` 仅外部；同步修复客户端/Host dock 数组上限 64 与 steps(≥1) 漂移。
- 测试：`themes-unit` 8/8（schema/store/route/client-marker 各误例，customCss 接受/拒绝/HTML URL/SVG/超限、错误码字典）；`themes-b1` 16/16（非法 customCss 改 @import 拒绝）；新增 `themes-css` 10/10（导入注入 + `@scope`/Donut 文本、`@media` 允许、切内置清除/切回重注、同 ID 更新、非法保存保留旧样式、theme off/on 清理恢复、`CSSScopeRule` 不支持降级+提示、删除清理、无 console error）。单测合计 41/41；build check 通过。
- 注意：`src/themes/schema.js`/`store.js` 修改需重启 DSH 宿主加载；B2a/B2b 文档与代码已落盘（B2a+B2b 合并提交）。

## 2026-12-26 第一百四十六轮：主题 B2b 可视化编辑器

- 实现：主题编辑器「表单 / JSON」双视图；表单覆盖名称/id/swatch、6 seed 色+darkFilled、明暗 8 基础色、全部 10 组 `design`（按 `DESIGN_DEFAULTS` 类型生成数字/文本/颜色/数组；`textMix` 和 100；`dock.contextStops`/`statToneColors`/`cacheHitStops`/`speedStops` 列表 + 联动提示；逐字段/组恢复默认；保持局部覆盖不物化默认值）、`customCss` 文本区；`styles.*` 提示走 JSON；不含字体（C）。JSON/表单同一草稿，非法 JSON 不允许切表单；颜色输入 #RGB 自动展开 #rrggbb；数字输入保留字符串态。
- 预览：独立 `previewTheme` 槽 + 90ms 防抖；不写 Host/prefs/cache；`buildThemeTokens(theme|id)` 支持草稿对象，applyPalette/设计签名/`data-dsh-jing-theme-rev`（`preview:` 前缀）/customCss 同步；取消/关闭/Esc/组件卸载恢复；Host 轮询不覆盖；themeEnabled=false 暂停并提示；保存成功 `refreshNow → 新 id writePrefs → 清预览 → 关编辑器`；400/413 清预览，409/网络保持预览；点击其他主题卡片先关编辑器。
- 测试：新增 `themes-b2` 13/13（后续第一百四十七轮补到 17/17）（表单默认视图、颜色实时预览不动 Host 文件、取消恢复、保存种子色、design 局部覆盖保存/恢复默认、JSON↔表单同步、表单 customCss 预览、390 展开 dock 表单不溢出、无 console error）；`themes-b1` 16/16、`themes-css` 10/10、单测 41/41、`settings` 248/248、`mobile` 16/16 回归通过；build check 通过。
- 待办：`src/themes/*` 修改需重启 DSH 宿主；Post-flight 待做。
## 2026-12-26 第一百四十七轮：主题 B2 Post-flight 修复

- 独立 Post-flight（theme-b2-postflight.md）报 1 Blocker/4 Major/多 Nit，已修：
  - Blocker：未加引号 `url(data:image/svg+xml,/*)` 被预剥离注释误吞、可使 `}` 逃出 `@scope` 并注入外链/`@property`；两端校验改为拒绝未加引号 `url()`（只允许引号 URL + 安全 data:image/svg+xml），注入前用 `CSSStyleSheet.replaceSync` 校验顶层仅单个 `CSSScopeRule`；themes-unit 加 payload 负例。
  - Major：`ThemeForm` id 仅 edit 模式锁定、copy/import 可改；非法 JSON 时禁切表单（tab disabled + switch 守卫）；design 嵌套对象（contextStops/statToneColors）显示分组标题、数组 aria-label 带完整路径、每组提供「恢复本组默认」；客户端拦截非法 customCss 保存失败也清预览；`isSafeExternalTheme` 补 customCss 校验；表单清空 customCss 时删键；文案「编辑主题」；`themeErr.custom-css-unsupported` 提示需重启旧宿主。
  - 文档：修正 plan/handoff/theme-b-plan/ui-glossary 的 B2 状态、测试数字、按钮/锚点/seed 6/Donut 实测限制（`*` 仍可能命中设置页祖先容器，属本地高级功能残留风险）；theme-b-plan 明确 `url()` 必须引号。
- 测试：`themes-unit` 8/8（新增 client/Host 逃逸 payload、isSafe 负例）；`themes-b2` **17/17**（新增非法 JSON 禁切表单、本地非法 customCss 清预览、copy 表单改 id、reset 按钮断言）；`themes-css` 10/10（新增 `.dsh-jing-settings` 不被 customCss 隐藏断言）；`themes-b1` 16/16 实跑通过；`settings` 248/248、`mobile` 16/16 已在主会话通过；build check 通过。
## 2026-12-26 第一百四十八轮：主题 B2 二次 Post-flight 修复（紧邻 url()）

- 二次 Post-flight（theme-b2-postflight-2.md）发现 `urlPattern` 消费前置边界 + `lastIndex=cursor+1` 会跳过紧邻闭合 `)` 后的第二个 `url(...)`，可使外链/未引号 `url(x/*)` 逃逸全部三层；已修：
  - Host/客户端正则为 `/url\s*\(/gi` + 手工检查前导字符（`^` 或非 `[a-z0-9_-]`），`lastIndex` 不再跳过相邻 `url(`；themes-unit 增加两条紧邻 URL 负例（Host + client）。
  - `buildCustomStyleCss` 的 `CSSStyleSheet` 纵深校验递归检查 `@scope` 内规则，仅允许 `CSSStyleRule`/`CSSMediaRule`/`CSSSupportsRule`/`CSSContainerRule`/`CSSLayerBlockRule`/`CSSLayerStatementRule`，拦住 `@keyframes`/`@font-face` 等偷渡；告警使用独立 `warnedScopedCss`。
  - Nit：删除重复 `themeErr.not-found`；编辑标题改「编辑主题」；design 字段 aria-label 用完整路径（shape.cardRadius vs settings.cardRadius 不再撞名）；文档修正「单遍」表述与「隐藏外层容器」文案。
  - 三轮 Post-flight 补修：`CSSNestedDeclarations` 加入 scope 内规则白名单（合法 CSS Nesting/`@scope` 顶层声明不再被误拦）；补 `myurl()/--url()/0url()` 正向边界单测 + `themes-css` 嵌套 `@media` 声明注入断言；文档同步。
- 测试：themes-unit 8/8、themes-b1 16/16、themes-css 10/10、themes-b2 17/17、全量单测 41/41、build check 通过；settings 248/mobile 16 在主会话通过（子代理沙箱同类 e2e 受阻，记录在复核笔记）。
## 2026-12-26 第一百四十九轮：主题 B2 终验

- 独立 Post-flight 终验（theme-b2-postflight-4.md，HEAD `53e422d`）：**成立**，0 Blocker / 0 Major / 仅 handoff 收口 Nit；Chromium 153 实跑合法 CSS Nesting/@scope 顶层声明 9/9、恶意规则 15/15 三层拒绝、Host/Client 38 项边界 0 漂移；`build-client --check`、单测 41/41、themes-b1 16/16、themes-css 10/10、themes-b2 17/17 通过；脱敏 0 命中。
- 收口：handoff/plan 状态改为终验通过；`src/themes/schema.js`/`store.js` 仍需用户重启 DSH 宿主加载；settings 248/mobile 16 主会话通过（终验轮 diff 未触及，沿用基线）。
## 2026-12-26 第一百五十轮：设置页主题颜色字段误触选色器

- 反馈：设置页主题编辑器里点颜色字段空白/标签区域也会弹出系统选色器。
- 原因：`ThemeForm` 把 seed/明暗基础色的颜色输入包在 `<label class="dsh-jing-theme-field">` 里，点击 label 任意位置会激活内部的 `input[type=color]`；改为 `div` 容器（输入保留 `aria-label`），`darkFilled` 也改为 `div` 以避免空白误触。
- 测试：`themes-b2` **18/18**（新增 `secondary`/`light.background` 不再被 `label` 包裹断言），`build-client --check` 通过；其余主题回归沿用第一百四十九轮基线（themes-unit 8、themes-b1 16、themes-css 10、单测 41）。
## 2026-12-26 第一百五十一轮：用户重启验收

- 用户重启 DSH 宿主加载 B2 Host 校验/`store.js` 后，实测 `customCss` 示例（`:scope` 变量 + `[data-composer-card]` 外发光 + 暗色 `:scope[data-ds-dark-theme]` 换色）通过，确认 B2 全链路可用；重启待办结清。
- B2 最终测试：themes-unit 8/8、themes-b1 16/16、themes-css 10/10、themes-b2 18/18、全量单测 41/41、settings 248、mobile 16、build check 通过。
## 2026-12-26 第一百五十二轮：回答首行锚定留出顶部间距

- 反馈：回答首行定位后首行贴着顶部栏；需求：滚动/流式锚定时往下一点点。
- 实现：`installAnswerAnchor.align()` 的 scrollTop 目标改为 `top - gap`，默认 12px；读取 `--dsh-jing-answer-anchor-gap`（0–96px）可覆盖；设置描述同步。
- 测试：新增 `test/answer-anchor.mjs` **3/3**（长历史后流式回答行距 scroller 顶部 12px±2、不贴底、无 console error）；`build-client --check` 通过；截图 `.dsh/tmp/e2e/shots/answer-anchor.png`。
## 2026-12-26 第一百五十三轮：展开思考底部模糊

- 反馈：展开的思考底部文字发虚，怀疑是下方 session-activity 造成。
- 定位：不是 session-activity（其样式无 mask/blur/gradient 叠加）；是 `[data-dsh-jing-reason-window]` 思考流窗口的底部 `mask-image` 淡出，且未封顶（uncapped）窗口也会套用 12px 底部渐隐，导致最后一行被模糊。
- 修复：基态窗口不再设 mask；仅 `[data-dsh-jing-reason-capped]`（思考流超过 280px 且运行中）保留顶部 28px 渐隐，底部/最新一行保持清晰。
- 测试：新增 `test/reason-mask.mjs` **3/3**（运行中展开思考窗口存在、计算样式无底部 transparent mask、无 console error）；`build-client --check` 通过。
## 2026-12-26 第一百五十四轮：session-activity 父分组回答开始输出即折叠

- 需求：父分组自动折叠触发从「回合结束」提前到「回答开始输出」。
- 实现：`turnIsActive()` 新增最先判定：当前 turn 出现非 process-member 的 assistant-step 且内含 `[data-streaming]` 或非空文本 → 返回 false；其余（过程 shimmer、其他流式、running、最近回合未回答）保持不变；任一条目 running/attention/waiting 仍由 `groupIsActive` 强制展开该组。
- 测试：`session-activity-groups` **10/10**（场景改为长流式输出，断言在 assistant 仍 streaming 时所有父分组已折叠）；`embedded` **15/15** 回归通过；`build-client --check` 通过。文档同步 session-activity/ui-glossary。
## 2026-12-26 第一百五十五轮：历史子会话 session-activity 消失（turn 归属回退）

- 反馈：子会话当时有 session-activity，之后再看整块不见；怀疑插件重载。
- 定位：活动条目持久化在 `$DSH_HOME/state/session-activity/<sessionId>.json` 且数据仍在；但条目本身不存 `turn`，由 Host `createTurnEnricher` 从内存 `ctx.sessions` 读取事件归属 turn。子会话关闭/非活跃或插件重载后重新拉取时，内存 session 不存在 → items 没有 `turn` → 客户端 `renderFlowBlock` 只渲染有 turn 的条目 → 整块消失。客户端重载只是触发重新拉取，不是数据丢失；此外块位于过程组内容内，历史回合作过程组默认收起时仍需展开才能看到。
- 修复：`src/session-activity/turns.js` 的 `turnsOf` 在 `sessions.get(sessionId)` 不可用时回退 `ctx.get('sessionPersistence').open(sessionId, 'read')` 读取持久化事件并重建 turns，缓存为 persisted 条目；活跃 session 路径不变；`turnKey` 同样受益。
- 测试：`session-activity-unit` **13/13**（新增 closed sub-session 持久化回退用例）；全量单测 42/42；`build-client --check` 通过；Host 改动需重启 DSH 宿主加载。
## 2026-12-26 第一百五十六轮：session-activity 历史子会话修复验收 + 文档最小档整理

- 用户重启 DSH 宿主后确认历史子会话的 session-activity 重新可见，turn 持久化日志回退修复生效；重启待办结清。
- 文档最小档：新增 `docs/README.md` 索引（27 个 Markdown、87 个链接、11 个索引条目，`doc-check` 通过）；修正 README/chat-dom-contract/features 的父分组触发描述、system-monitor 旧 Flask 已停用状态、prefs-host-plan 状态；`docs/testing.md` 顶部注明历史轮次为当时状态；`docs/plan.md` 与 `.dsh/handoff.md` 当前状态与测试基线对齐。完整整理选项（归档已实现设计稿/拆分 1064 行 testing.md）待用户拍板。

## 边界

- 模型是本地 mock（仅 token 来源替换）；Host、Web GUI、插件都是真实运行。仍然不替代用户真实页面的最终验收。
- 测试会写 `.dsh/tmp/e2e/home`（每次运行重建，gitignored）；不触碰用户 `~/.dsh/profiles/web`。
- 参考插件对照会从 npm 安装 `dsh-claude-style@0.23.5` 到临时 home（网络）。
