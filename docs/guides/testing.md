# 测试设施：e2e lane

> 测试设施、用法与当前基线；按轮次追加的历史结果已归档到 [docs/archive/testing/2026-12.md](../archive/testing/2026-12.md)。当前状态以 [plan.md](../plans/plan.md) 与 [.dsh/handoff.md](../../.dsh/handoff.md) 为准。

> 2026-12-24 落地。用来在真实 DSH Web 里重复触发「思考 / 流式输出 / 折叠」并截图断言，不用每次发真实对话、不消耗真实 token。开发期自动化测试，不替代交付前在用户真实页面上的最终验收（`dsh-doc` verification.md 的 mock 页不算验证）。


## 当前测试基线（2026-12-26）

- 单测：`node --test test/*unit*.test.mjs` **42/42**（prefs-unit 6、session-activity-unit 13、system-monitor-unit 5、theme-config-unit 10、themes-unit 8）
- 主题：`themes-b1` 16、`themes-css` 10、`themes-b2` 18；`themes-unit` 8
- 交互回归：settings 248、mobile 54（Chromium）/ 51（WebKit，CDP 安全区 3 项仅 Chromium）、mobile-stream 5、reason-mask 3、reason-reduced 3、composer 45、question-card 20、caret 23、bubble 18、dark-theme 25、running-color 28、dock-colors 32、fonts 21、light-theme 9、light-code 10、dark-code 8、process-column 8、follow 7、running-roll 7、running-align 7、answer-anchor 3
- 会话/监控：embedded 15、session-activity-groups 10、system-monitor 16、system-monitor-mobile 18、mascot 11、prefs-host 11
- 2026-12-26 手机端第一批（1–8，纯 CSS）：mobile 29（含触屏反馈/16px 输入/热区/消息区/选区/宽表/提问卡/900×700 鼠标窄窗不泄漏）、system-monitor-mobile 18（触控阈值 40px、过滤输入 16px）、question-card 20、settings 248 均通过；Chromium 全量 `--jobs 6` 30/31（`running-align` 并发时序超时，单独复跑 7/7），WebKit 移动子集 3/3（75.1s，`--jobs 2`）。
- 2026-12-26 手机端第二批（9/10/14/11/12/20）：mobile 54 Chromium / 51 WebKit（视口 meta 认领与主题关闭还原、CDP 竖屏 47/34 与横屏 44/21 安全区、底距公式与座位承接、模拟键盘 500/offsetTop 20 可见带与 composer 可见、pinch scale=2 冻结、选区顶栏/leading 退让与跨边/可编辑排除、900×700 鼠标窗口 meta/属性不泄漏、`#oh-my-jing-debug` 读数 HUD 与关闭、设置 `debugHud` 开关、HUD 随可见带/keyboard 偏移、手机 Enter 换行/发送按钮提交、长提问卡展开几何与占位、模拟键盘 420 下卡片留在可见带且回答框滚入、收起复位、最小化清理、390 设置实页行不塌陷、320 设置三 tab 不溢出、390 插件详情内联设置 tab 切换、发送按钮在输入胶囊内上下居中、dock 上边距收紧至 4px、运行行长活动词在剩余宽度内收缩并带自身省略号、390 手机端内置 Sarasa Mono SC 子集 Regular/Bold 从 /oh-my-jing/fonts 加载并命中别名栈）；fonts 21/21（新增内置 Sarasa 子集 font-face/栈展开/Regular+Bold 加载/路由 200/strong 命中/主题关闭移除）；question-card 20/20（桌面无展开按钮）；process-column 8/8（新增 390 单列卡片 36px 行高与无缝分隔）；Chromium/WebKit 移动子集 3/3（mobile 54/51、mobile-stream 5、system-monitor-mobile 18）；settings 248（10 组 + 3 tab）与 prefs-unit 6/6（31 键防漂移）通过。
- 历史轮次归档：[docs/archive/testing/2026-12.md](../archive/testing/2026-12.md)

## 组成
| 文件 | 作用 |
| --- | --- |
| `test/mock-llm.mjs` | 本地假模型服务（Messages 协议 SSE），按场景吐 `thinking_delta`/`text_delta`，控制分片与间隔；标题生成等辅助请求（无 `tools`）单独回固定文本 |
| `test/dsh-host.mjs` | 隔离 `$DSH_HOME`（`.dsh/tmp/e2e/home`）+ 预置 `workspace.json` + `dsh plugin --profile web add <插件>` + `--patch` 把 `llm-deepseek` 的 `baseURL` 指到 mock、静默 onboarding + `dsh --profile web --port 0 --no-open --host 127.0.0.1`，从 stdout 取带 token 的 URL |
| `test/run.mjs` | 启动 mock + 隔离宿主 + 无头 Chromium（Playwright，zh-CN，1440×1000），发一条消息，逐帧采样与关键帧截图，结束后测试手动展开，输出 summary |

依赖：`test/package.json` 的 `playwright@1.63.0`（`cd test && pnpm install`）；Chromium 在 `~/.cache/ms-playwright`（`pnpm exec playwright install chromium`）；系统已装 `fonts-noto-cjk`（中文渲染）。WebKit 通道：`node node_modules/playwright/cli.js install webkit`（系统库不足时加 `--with-deps`），随后 `E2E_BROWSER=webkit node test/mobile.mjs` / `node test/system-monitor-mobile.mjs` / `node test/mobile-stream.mjs`；Playwright WebKit 覆盖引擎/触控/视口/`reducedMotion`，不等同于 iOS Safari 主屏 PWA（无真实 standalone、safe-area、键盘与前后台行为）。已验证：Chromium 与 WebKit 的 mobile 54/54（Chromium）与 51/51（WebKit，跳过 3 项 CDP 安全区断言）、system-monitor-mobile 18/18、mobile-stream 5/5；WebKit 全量 31/31（2026-12-26 前测，`--jobs 2`，261s，本批未重跑全量）；WebKit 系统库需先用 `install-deps webkit` 补齐。沙箱内跑时 `dsh-host.mjs` 把 `XDG_RUNTIME_DIR`、pnpm store 放在 `.dsh/tmp/e2e/` 下，避免 `/run/user` 锁文件权限问题。

## 用法
```bash
node test/run.mjs thinking-long        # 当前插件
E2E_LABEL=ref E2E_PLUGIN=dsh-claude-style@0.23.5 node test/run.mjs thinking-long   # 参考插件对照
```

场景（`test/mock-llm.mjs` 的 `SCENARIOS`）：`thinking-short`、`thinking-long`、`thinking-uncapped`、`text-slow`、`text-long`、`text-overflow`、`text-fast`、`message-long`（长用户消息触发折叠）。`E2E_VIDEO=1` 录制 webm 到 `.dsh/tmp/e2e/videos/<label>-<scenario>.webm`（Playwright `recordVideo`）；`E2E_PREFS=<json>` 设置 `oh-my-jing:prefs`（如 `{"reasoningDisplay":"collapsed"}`、`{"reasoningDisplay":"continuous"}`、`{"chatAnimations":false}`）；`E2E_SYNTH_PROCESS=1` 在页面里追加一个合成过程组验证内部追赶。`E2E_LABEL` 给产物加前缀（`ours-*` / `ref-*`）；`E2E_VIEWPORT_HEIGHT=<px>`、`E2E_VIEWPORT_WIDTH=<px>` 改视口尺寸；`E2E_CONTENT_WIDTH=<px>` 写宿主 `dsh.conversation.contentWidth` 模拟拖宽后的对话列。

产物在 `.dsh/tmp/e2e/shots/`：`<label>-<scenario>-00-before.png`、`01-thinking-open`、`02-thinking-capped`、`03-thinking-step`、`04-output`、`05-after-turn`、`06-manual-open`、`07-manual-open-still`；`<label>-<scenario>-summary.json` 与 `-samples.json`（逐帧读数）。

## 并行运行全部 e2e

- 运行：`node test/run-e2e.mjs --jobs 6`（或 `npm run test:e2e -- --jobs 6`）；`--filter mobile` 只选文件名含该片段的用例；`E2E_BROWSER=webkit` 可切换到 WebKit。
- 每个用例通过 `E2E_LANE` 使用独立的 `$DSH_HOME`/runtime/产物目录：`.dsh/tmp/e2e/lanes/<lane>/home`、`run`、`shots`；pnpm store 与 Playwright 浏览器缓存共享。单独运行测试（未设置 `E2E_LANE`）仍使用 `.dsh/tmp/e2e/shots/`。
- 实测（2026-12-26，16 核/30GiB）：31 个 e2e 用例 Chromium `--jobs 6` 总墙钟约 **93–105s**（各用例耗时之和约 515s；串行约 8–9 分钟）；WebKit 全量 `--jobs 2` 总墙钟 **261s（31/31）**；双浏览器同时跑（Chromium 6 + WebKit 4）墙钟分别约 105s / 151s，高并发下个别时序敏感用例（running-align/composer/follow/embedded hover/system-monitor）会偶发超时或断言抖动，单独复跑均通过；日常双开建议降到 Chromium 4 + WebKit 2，失败用例单独重跑。WebKit 移动子集（mobile/mobile-stream/system-monitor-mobile，`--jobs 3`）墙钟 47s。
- 测试文件不要直接用同一个 `.dsh/tmp/e2e/home` 并行启动；单独运行仍默认该目录，批量请用 runner 或设置不同的 `E2E_LANE`。
- 两个 runner 可同时跑不同浏览器：lane 前缀自动包含浏览器名与进程号，也可用 `--run-id` 指定；例如 `E2E_BROWSER=chromium node test/run-e2e.mjs --jobs 6 --run-id c1 & E2E_BROWSER=webkit node test/run-e2e.mjs --jobs 3 --run-id w1 & wait`。实测同一 answer-anchor 用例同时跑 Chromium/WebKit 均通过；每个 lane 的产物现在写 `.dsh/tmp/e2e/lanes/<lane>/shots/`（不再共享 `.dsh/tmp/e2e/shots/`），因此双浏览器/多 run 同时跑不会覆盖截图。

## 读数说明（summary）
- `flags`：本次采到的节点（`open` 思考行自动展开、`capped` 窗口封顶、`stepped` 文本步进、`output` 输出开始）。
- `flowFrames` / `maxFlowY`：对话列 `transform` 位移的帧数与最大位移（聊天区滑入）。
- `cappedFrames` / `maxWindowY` / `stepChanges`：思考窗口封顶帧数、文本最大平移、目标位移变化次数（步进）。
- `afterTurn.thinks[].expanded`：回合结束后思考行是否自动收起；`afterTurn.windows` 应为 0。
- `manual`：手动点开已结束的思考行后（等 1.2s）仍保持展开。
- `okExpandedHeights`（在 summary 中未直接导出，可在 `-samples.json` 的 `think.h` 序列观察折叠/展开的高度动画过程）。
- `consoleErrors`：页面 console error 与 pageerror。

## 录屏与对照视频
- `E2E_VIDEO=1 node test/run.mjs <scenario>`：Playwright 的 `recordVideo`（Chromium 自带 ffmpeg）录成 webm；`E2E_LABEL=ref E2E_PLUGIN=dsh-claude-style@0.23.5` 录参考插件。
- 对照合成（ffmpeg hstack，左 ours 右 claude-style）：`.dsh/tmp/e2e/videos/compare-thinking-long.mp4`、`compare-text-overflow.mp4`；`compare-thinking-long-sheet.png` 是逐秒抽帧拼图。两次录制各自从页面创建开始，起始时刻不完全对齐，横向时间轴不能逐帧严格对齐。
- 录屏命令：`ffmpeg -i ours.webm -i ref.webm -filter_complex "[0:v]scale=720:-2[a];[1:v]scale=720:-2[b];[a][b]hstack=inputs=2:shortest=1[v]" -map "[v]" -c:v libx264 -pix_fmt yuv420p out.mp4`。

## 真实会话夹具
- `test/fixtures/spanner-session.json`：从用户会话「查询 Google Spanner CG 的作用」抽取的 7 轮 `prompt` / `reasoning` / `text`（只取文本，不含工具调用与路径）。
- 对应场景：`spanner-session`（第 7 轮：reasoning 809 字、text 1339 字，4/8 字分片 20ms）、`spanner-long`（第 3 轮：reasoning 1850 字、text 2746 字）。宽列 1900 下 `spanner-session`：flowFrames 93、运行期 think 顶部每帧 ≤7px、结束收合 278→…→32 平滑（180ms）。

## DSH 0.4 运行态与隔离验证

- 当前实机已升级到 **DSH 0.4.0-alpha.2**；0.3.0-rc.4 的测试基线保留在历史轮次。升级前隔离验证方法：把 `npm install --prefix <临时前缀> @deepseek-ai/dsh@0.4.0-alpha.2 --ignore-scripts` 的 `<前缀>/node_modules/.bin` 放到 PATH 最前，不修改全局/生产 profile。
- 2026-12-26 G6（去掉 `data-conversation-composer-overlay`、监控 root 改 `flex:1 1 0`/`overflow:hidden`）：0.4 下 `system-monitor` 16/16、`system-monitor-mobile` 18/18、`embedded` 15/15、`session-activity-groups` 10/10；0.3 下 `system-monitor` 16/16、`system-monitor-mobile` 18/18、单测 42/42。
- 升级后运行态：0.4 全量 Chromium **31/31（93.3s，jobs 6）**、WebKit 移动子集 3/3（47s）；适配 0.4 输入框推理等级 DOM（`_triggerEffort` / `_triggerCaption` 双选择器）后 `composer` 45/45、`dock-colors` 32/32；单测 42/42、`build-client --check` 通过。
- `system-monitor` 测试等待 8 张卡片与 4 张表格全部渲染后再断言（避免 0.3 下容器表数据晚到造成偶发 tables=3）。

## 结构门与验收矩阵（第 19 项，2026-12-26）

- **宿主依赖登记**：改到宿主选择器/结构时同次更新 [chat-dom-contract.md](../reference/chat-dom-contract.md)（用途 + 验证版本 + 守卫测试）；升级 DSH 按表复核。
- **结构门断言 + 变异自检**：关键宿主结构在 e2e 里做显式断言（如 `[data-phase]` 包含 header/content、frame 选择器存在、seat 包含输入卡、提问卡 expand 按钮位于 close 之前且卡头 3 个按钮、全屏 surface `z-index:10`/`max-height:none`）。新增或修改这类断言后做一次临时变异（例如把 `close` 选择器从 `last-of-type` 改成 `first-of-type` 让按钮插错位置），确认对应断言变红再还原；只对结构门做，不要求全量测试都跑变异。
- **验收矩阵**：390 手机（Chromium + WebKit）；桌面 1440 + 900×700 鼠标窄窗（不开触摸仿真）；iOS 真机 + CDP `setSafeAreaInsetsOverride` 注入（见下节）。自动化覆盖前三者的 Playwright 部分，真机项按真机验收节人工回报。

## 手机真机验收（第二批 9/10/14：安全区、可见带、选区）

> Playwright Chromium/WebKit 与 CDP 只能覆盖模拟；真实 iOS/Android 的软键盘、地址栏伸缩与刘海/Home Indicator 需按本节人工验收。

- **前置**：手机打开当前 DSH Web 地址并硬刷新；确认主题开启。**无 Mac 时**在设置「扩展 → 调试 → 显示调试读数」打开页面内读数 HUD（PWA 推荐，`debugHud: true` 持久化），或直接在地址后加 `#oh-my-jing-debug` 临时打开（显示 meta / mode / attrs / env / window / visual / css / frame / header / seat / card / dock；随视口与选区事件刷新，点「关闭」会同步把 `debugHud` 置 false 并清掉 hash 标记，关设置开关也会移除；HUD 最宽 `min(64vw, 280px)`，不遮设置右上关闭按钮；hash 参数不会在 token 303 跳转中丢失）。需要更多控制台能力时：Android 用电脑 `chrome://inspect`；iPhone 只有 macOS Safari「开发」菜单支持 Web 检查器，Windows/Linux 无可靠的现代 iOS 远程调试方案。
- **读数脚本**：`(() => { const f = document.querySelector('#root > [data-slot="root"] > div'); const r = f?.getBoundingClientRect(); const c = getComputedStyle(document.documentElement); return { meta: document.querySelector('meta[name="viewport"]')?.content, coarse: matchMedia('(pointer: coarse)').matches, safe: document.body.hasAttribute('data-dsh-jing-safe-area'), vv: document.body.hasAttribute('data-dsh-jing-vv'), inner: [innerWidth, innerHeight], visual: [visualViewport?.width, visualViewport?.height, visualViewport?.offsetTop, visualViewport?.scale], css: { vh: c.getPropertyValue('--dsh-jing-vv-height').trim(), top: c.getPropertyValue('--dsh-jing-vv-top').trim(), stable: c.getPropertyValue('--dsh-jing-vh-stable').trim() }, frame: r && { top: Math.round(r.top), height: Math.round(r.height) } } })()`。
- **判定基线**：`meta` 含 `viewport-fit=cover`，`coarse/safe/vv` 为 `true`；`scale≈1` 时 `frame.top ≈ round(visualViewport.offsetTop)`、`frame.height ≈ round(min(innerHeight, visualViewport.height))`，`css.vh/top` 与 `visualViewport` 对应值一致（收敛后）；`stable` 在键盘弹起时保持键盘前高度；底距按 `frame padB = 0`、`seat padB = min(16px, env) + max(0, 8px - env)`、`输入框根容器 padB = max(0, 8px + 底部间距(紧凑0/默认4/宽松16px) - max(8px, env))` 计算：浏览器 env=0 时为 8+间距（12/24px），standalone env=34 时合计封顶 16px 且不叠加间距，横屏 env=21 同样封顶 16px；底部条带属于 seat（含浅色毛玻璃）而非 frame 纯色底。
- **安全区**：竖屏刘海机（iOS Safari 与「添加到主屏幕」PWA 各测一次）与 Android 手势条：状态栏/Home Indicator 不压标题、抽屉行、设置页标题与关闭按钮、底部输入卡；抽屉打开与右侧全屏面板（文件/预览/终端）不被刘海或圆角裁切；横屏左右刘海时顶栏、抽屉、右侧全屏面板、设置弹窗不被裁；`<768` 设置全屏底部可滚到安全区之上。Android 浏览器 `env(safe-area-inset-*)` 常为 0 属正常，记录数值即可；iOS PWA 是否延伸到状态栏取决于宿主 `apple-mobile-web-app-status-bar-style`（当前未设置，可能表现为不延伸，记录现象）。已知未覆盖：Toast 顶部、图片灯箱顶部与菜单底部安全区。
- **键盘与地址栏**：聊天页点输入框弹键盘 → 顶栏仍在屏内、输入卡/运行行/底部 dock 贴在键盘上方、无空白夹层；输入多行、点发送、收起键盘、切后台回来、旋转后再试；`frame.top/height` 与 `visualViewport` 一致。记录 `innerHeight`、`visualViewport.height/offsetTop/scale` 与 `--dsh-jing-vv-*` 的实测值；若顶栏被推出屏外，记下 `offsetTop` 与 `scrollY`。双指放大 2x → 页面不压扁、布局不塌，恢复 1x 正常；地址栏收起/展开滚动对话 → 底栏仍贴可见底、无白边。
- **选区**：长按选聊天正文 → 顶栏与左上 leading 按钮不应响应点击，拖动选区手柄越过顶栏不跳顶；清选区后按钮恢复。选中输入框/提问卡时不触发退让。
- **回报格式**：设备型号 + 系统 + 浏览器/PWA 模式 + 竖/横屏 + 场景，附截图/录屏与读数脚本输出；描述「预期 / 实际」。所有模拟用例已通过不等于真机通过，本节结果单独记录。

## 边界
- 模型是本地 mock（仅 token 来源替换）；Host、Web GUI、插件都是真实运行。仍然不替代用户真实页面的最终验收。
- 测试会写 `.dsh/tmp/e2e/home`（每次运行重建，gitignored）；不触碰用户 `~/.dsh/profiles/web`。
- 参考插件对照会从 npm 安装 `dsh-claude-style@0.23.5` 到临时 home（网络）。
