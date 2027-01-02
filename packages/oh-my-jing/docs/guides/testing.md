# 测试指南

> 测试设施、用法与当前基线；当前状态以 [plan.md](../plans/plan.md) 为准。
>
> 面向真实 DSH Web 的开发期自动化测试：重复触发「思考 / 流式输出 / 折叠」并截图断言，不用每次发真实对话、不消耗真实 token；不替代交付前在用户真实页面上的最终验收。
>
> 路径基准：以下命令默认在包目录 `packages/oh-my-jing/` 下执行；e2e 临时产物与隔离 `$DSH_HOME` 固定在仓库根 `.dsh/tmp/e2e/`。

## 当前测试基线

- 单测（核对环境 2026-12-31）：`node --test test/*unit*.test.mjs` **46/46**（prefs-unit 6、session-activity-unit 13、system-monitor-unit 5、theme-config-unit 10、themes-unit 8、pwa-unit 4）。
- e2e 用例：runner 自动发现 `test/` 下 39 个 `.mjs` 用例文件（排除 helper/runner 与 `*.test.mjs`）：`answer-anchor`、`bubble`、`caret`、`composer`、`dark-code`、`dark-theme`、`dock-colors`、`embedded`、`follow`、`fonts`、`light-code`、`light-theme`、`lightbox`、`mascot`、`mobile`、`mobile-dedesk`、`mobile-session-jump`、`mobile-stream`、`prefs-host`、`process-column`、`ptc-smoke`、`question-card`、`reason-mask`、`reason-reduced`、`running-align`、`running-badge`、`running-color`、`running-roll`、`session-activity-autofold`、`session-activity-groups`、`session-activity-scroll`、`session-scroll`、`settings`、`steer`、`system-monitor`、`system-monitor-mobile`、`themes-b1`、`themes-b2`、`themes-css`。
- 最近一次全量 e2e 基线（2027-01-02，DSH `0.4.1-alpha.1`，含 `ptc-smoke`）：Chromium 全量 39 例 4 并发 39/39 通过（216s）；WebKit 移动子集（`mobile`、`mobile-dedesk`、`mobile-session-jump`、`mobile-stream`、`system-monitor-mobile`）2 并发 4/5，`mobile-stream` 的 `completed expanded thinking uses the phone height cap and scrolls internally` 在并发下偶发失败（`overflowY: hidden`，与高并发时序有关），隔离重跑 8/8 通过。
- 手机端真机反馈修复后复跑（2026-12-31，同上宿主）：Chromium `mobile` 57 项、`mobile-dedesk` 54 项、`mobile-stream` 6 项、`session-activity-groups` 11 项、`process-column` 8 项、`question-card` 20 项；WebKit `mobile-dedesk` 54 项、`mobile-stream` 6 项；`oh-my-jing` 单测 46/46；未重跑非移动全量。
- HIG 第二批 4–6 项收口复跑（2026-12-31，同上宿主）：Chromium `lightbox` 13 项、`mobile-session-jump` 18 项、`mobile` 60 项、`mobile-dedesk` 56 项、`follow` 7 项；WebKit `lightbox` 13 项、`mobile-session-jump` 18 项、`mobile` 57 项、`mobile-dedesk` 56 项；单测 46/46；未重跑全量。
- 手机消息操作入口（2027-01-02，同上宿主）：手机档改为回合尾部「⋯」更多按钮打开「回答操作」sheet，正文长按不再弹 sheet、保留系统选字；`mobile-dedesk` 66/66（Chromium + WebKit，新增长按不弹层/可选中样式与更多按钮入口断言）、`mobile` 60/60 Chromium / 57/57 WebKit；`doc-check` 通过。
- ptc 预设冒烟（2027-01-02，同上宿主）：新增 `test/ptc-smoke.mjs`，宿主默认预设切到 `ptc`（关闭 legacy 预设开关），mock 通过 `run_code` 调用 `tools.bash`；桌面 1280×900 与手机 390×844 检查运行行对齐、`run_code` 程序调用行、回合结束贴底与最终回答、请求只下发 `run_code` 工具 schema；Chromium 9/9、WebKit 9/9；未在 `ptc` 下复跑全量场景。
- 运行行改为会话状态驱动（2027-01-02，同上宿主）：`running-align` 7/7、`running-badge` 2/2、`running-color` 28/28、`running-roll` 7/7；`embedded` 15/15、`follow` 7/7；`mobile-dedesk` 64/64（Chromium + WebKit，含宿主行 holding/移除后自有运行行仍显示与计时、移除自有行宿主行恢复两条新断言）、`mobile` Chromium 60/60 / WebKit 57/57、`composer` 47/47、`dark-theme` 25/25、`session-scroll` 6/6、`question-card` 20/20、`steer` 6/6、`mobile-session-jump` 19/19（Chromium + WebKit）、`mobile-stream` WebKit 6/6、`answer-anchor` 通过；`doc-check` 通过。
- 运行行鲸尾动画（2027-01-02，同上宿主）：深海蓝改用内嵌宿主 APNG 蒙版 + 静态 SVG 回退；Chromium/WebKit 逐帧截图哈希确认图标随帧变化；`running-color` 28/28（新增蒙版动画断言）。
- 嵌套建议条避让（2027-01-03，同上宿主）：`composerFloatingBottom` 改为遍历 input dock 槽可见后代（槽位条目包在 display:contents 包装层，直接子元素无盒）；`mobile-session-jump` 19/19（Chromium + WebKit）、`composer` 47/47（Chromium）；测试夹具改为 display:contents 包装以复现真实槽位结构；`doc-check` 通过。
- 回合结束贴底（2027-01-02，同上宿主）：`mobile-stream` 7/7（Chromium + WebKit，新增带任务卡/时间线 dock 的发送后回合结束保持 `following-tail`、贴底且无可见回底按钮断言）；`follow` 7/7；回退旧折叠滑入实现时新断言失败（可复现）。
- 卡片内条对齐（2027-01-02，同上宿主）：`mobile-stream` 8/8（Chromium + WebKit，新增 1922 宽屏下 `.timeline-dock`/`.timeline-dock-bar`、`[data-goal-bar]`/其内层 `_bar` 与输入卡左右边对齐断言；回退内层样式时断言失败，内条 680 vs 卡片 712）。
- 输入建议条避让（2027-01-02，同上宿主）：`mobile-session-jump` 19/19（Chromium 重跑 19/19、WebKit 19/19）、`composer` 47/47（Chromium + WebKit）、`follow` 7/7、`mobile-dedesk` 61/61（WebKit）、`doc-check` 通过；未重跑全量。
- 手机停止按钮不聚焦（2027-01-02，同上宿主）：`mobile-dedesk` 61/61（Chromium + WebKit，新增「编辑器失焦后点停止不重新聚焦输入框且生成被中止」断言）；`mobile` 60/60、`mobile-session-jump` 18/18、`mobile-stream` 通过（Chromium）。
- 会话切换滚动还原（2026-12-31，同上宿主）：`session-scroll` 6/6（Chromium + WebKit，双回合两会话切换、常规与近尾部位置）；同时回归 `mobile` 60/60、`mobile-dedesk` 60/60、`mobile-session-jump` 18/18、`follow` 7/7、`composer` 46/46；WebKit 的 `ResizeObserver loop completed with undelivered notifications.` 为宿主宽度观察器的既有浏览器提示，测试仅忽略该条。
- HIG 第二批收尾复跑（2026-12-31，同上宿主）：Chromium `mobile` 60 项、`mobile-dedesk` 60 项（新增 hero 头部/底栏命中与 `+` 菜单 4 项）、`mobile-session-jump` 18 项、`composer` 46 项；WebKit `mobile` 57 项、`mobile-dedesk` 60 项；单测未重跑（上次 46/46）；`doc-check` 通过；未重跑非移动全量。
- session-activity 滚动回归（2026-12-31，同上宿主）：`session-activity-scroll` 3/3（Chromium + WebKit 多次复跑）；`session-activity-autofold` 13/13、`session-activity-groups` 11/11、`embedded` 15/15、`session-activity-unit` 13/13。
- 单测与 e2e 的具体用例数会随测试增删变化，以实跑输出为准；分文档只保留测试文件链接，不手抄计数。

## 组成
| 文件 | 作用 |
| --- | --- |
| `test/mock-llm.mjs` | 本地假模型服务（Messages 协议 SSE），按场景吐 `thinking_delta`/`text_delta`，控制分片与间隔；标题生成等辅助请求（无 `tools`）单独回固定文本 |
| `test/dsh-host.mjs` | 隔离 `$DSH_HOME`（`.dsh/tmp/e2e/home`）+ 预置 `workspace.json` + `dsh plugin --profile web add <插件>` + `--patch` 把 `llm-deepseek` 的 `baseURL` 指到 mock、静默 onboarding、按 `preset` 选项设置默认会话模式（默认 `standard` 且 `legacyEnabled: true`，供按原生工具调用编写的 mock 场景；`ptc-smoke` 传 `preset: 'ptc'` 并关闭 legacy 预设） + `dsh --profile web --port 0 --no-open --host 127.0.0.1`，从 stdout 取带 token 的 URL |
| `test/run.mjs` | 启动 mock + 隔离宿主 + 无头 Chromium（Playwright，zh-CN，1440×1000），发一条消息，逐帧采样与关键帧截图，结束后测试手动展开，输出 summary |

依赖（以下均为外部第三方工具/软件包，非本项目提供；仅开发/测试可选，不随插件运行）：[Playwright](https://playwright.dev/) `1.63.0`（`test/package.json` 固定版本；`cd test && pnpm install`，另需 pnpm——核对环境 `12.18.0`，官方文档 <https://pnpm.io/>；浏览器二进制/系统库由 Playwright 安装，版本未固定）；Chromium 在 `~/.cache/ms-playwright`（`pnpm exec playwright install chromium`）；系统字体包 [fonts-noto-cjk](https://packages.debian.org/fonts-noto-cjk)（中文渲染，随发行版、未固定版本；字体来自 [notofonts/noto-cjk](https://github.com/notofonts/noto-cjk)，SIL OFL 1.1）。WebKit 通道：`node node_modules/playwright/cli.js install webkit`（系统库不足时加 `--with-deps`），随后 `E2E_BROWSER=webkit node test/mobile.mjs` / `node test/mobile-dedesk.mjs` / `node test/mobile-session-jump.mjs` / `node test/system-monitor-mobile.mjs` / `node test/mobile-stream.mjs`；Playwright WebKit 覆盖引擎/触控/视口/`reducedMotion`，不等同于 iOS Safari 主屏 PWA（无真实 standalone、safe-area、键盘与前后台行为）。WebKit 系统库需先用 `install-deps webkit` 补齐。沙箱内跑时 `dsh-host.mjs` 把 `XDG_RUNTIME_DIR`、pnpm store 放在 `.dsh/tmp/e2e/` 下，避免 `/run/user` 锁文件权限问题。

`test/mobile-stream.mjs` 的回合结束贴底/宽屏卡片对齐用例还需要宿主自带的 `@deepseek-ai/dsh-timeline` 插件来构造任务卡场景：测试通过已安装 `dsh` CLI 的模块树解析该包（它是 `@deepseek-ai/dsh` 的直接依赖，不是本项目的依赖；缺失时该用例无法运行，其余插件功能不受影响）。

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
- 高并发下个别时序敏感用例（running-align/composer/follow/embedded hover/system-monitor）可能偶发超时或断言抖动，失败用例单独重跑；日常双开建议 Chromium 4 + WebKit 2。
- 测试文件不要直接用同一个 `.dsh/tmp/e2e/home` 并行启动；单独运行仍默认该目录，批量请用 runner 或设置不同的 `E2E_LANE`。
- 两个 runner 可同时跑不同浏览器：lane 前缀自动包含浏览器名与进程号，也可用 `--run-id` 指定；例如 `E2E_BROWSER=chromium node test/run-e2e.mjs --jobs 6 --run-id c1 & E2E_BROWSER=webkit node test/run-e2e.mjs --jobs 3 --run-id w1 & wait`。每个 lane 的产物写 `.dsh/tmp/e2e/lanes/<lane>/shots/`，双浏览器/多 run 同时跑不会覆盖截图。

## 读数说明（summary）
- `flags`：本次采到的节点（`open` 思考行自动展开、`capped` 窗口封顶、`stepped` 文本步进、`output` 输出开始）。
- `flowFrames` / `maxFlowY`：对话列 `transform` 位移的帧数与最大位移（聊天区滑入）。
- `cappedFrames` / `maxWindowY` / `stepChanges`：思考窗口封顶帧数、文本最大平移、目标位移变化次数（步进）。
- `afterTurn.thinks[].expanded`：回合结束后思考行是否自动收起；`afterTurn.windows` 应为 0。
- `manual`：手动点开已结束的思考行后（等 1.2s）仍保持展开。
- `okExpandedHeights`（在 summary 中未直接导出，可在 `-samples.json` 的 `think.h` 序列观察折叠/展开的高度动画过程）。
- `consoleErrors`：页面 console error 与 pageerror。

## 录屏与对照视频
- `E2E_VIDEO=1 node test/run.mjs <scenario>`：Playwright 的 `recordVideo`（Playwright 自带 ffmpeg，外部组件）录成 webm；`E2E_LABEL=ref E2E_PLUGIN=dsh-claude-style@0.23.5` 录外部参考插件。
- 对照合成（外部工具 [ffmpeg](https://ffmpeg.org/) hstack，非本项目提供、可选；核对环境 `7.1.6`，左 ours 右 claude-style）：`.dsh/tmp/e2e/videos/compare-thinking-long.mp4`、`compare-text-overflow.mp4`；`compare-thinking-long-sheet.png` 是逐秒抽帧拼图。两次录制各自从页面创建开始，起始时刻不完全对齐，横向时间轴不能逐帧严格对齐。
- 录屏命令：`ffmpeg -i ours.webm -i ref.webm -filter_complex "[0:v]scale=720:-2[a];[1:v]scale=720:-2[b];[a][b]hstack=inputs=2:shortest=1[v]" -map "[v]" -c:v libx264 -pix_fmt yuv420p out.mp4`。

## 会话场景文本
- `reply-long` 与 `reply-longer` 场景的文本由 `test/mock-llm.mjs` 内联合成，不读取外部会话文件。

## DSH 运行态与隔离验证

- 当前安装版本用 `dsh --version` 核对（2026-12-31 为 `0.4.1-alpha.1`）；最近一次全量运行态基线见上节（2026-12-31，DSH `0.4.1-alpha.1`）。升级前隔离验证方法：把 `npm install --prefix <临时前缀> @deepseek-ai/dsh@<版本> --ignore-scripts` 的 `<前缀>/node_modules/.bin` 放到 PATH 最前，不修改全局/生产 profile。
- 升级 DSH 后的回归顺序：`node --test test/*unit*.test.mjs` → `node scripts/build-client.mjs --check` → `node test/run-e2e.mjs --jobs 4`；WebKit 通道 `E2E_BROWSER=webkit node test/run-e2e.mjs --filter mobile --jobs 2`；同时按 [chat-dom-contract.md](../reference/chat-dom-contract.md) 逐项复核宿主结构。


## 结构门与验收矩阵

- **宿主依赖登记**：改到宿主选择器/结构时同次更新 [chat-dom-contract.md](../reference/chat-dom-contract.md)（用途 + 验证版本 + 守卫测试）；升级 DSH 按表复核。
- **结构门断言 + 变异自检**：关键宿主结构在 e2e 里做显式断言（如 `[data-phase]` 包含 header/content、frame 选择器存在、seat 包含输入卡、提问卡 expand 按钮位于 close 之前且卡头 3 个按钮、全屏 surface `z-index:10`/`max-height:none`）。新增或修改这类断言后做一次临时变异（例如把 `close` 选择器从 `last-of-type` 改成 `first-of-type` 让按钮插错位置），确认对应断言变红再还原；只对结构门做，不要求全量测试都跑变异。
- **验收矩阵**：390 手机（Chromium + WebKit）；桌面 1440 + 900×700 鼠标窄窗（不开触摸仿真）；iOS 真机 + CDP `setSafeAreaInsetsOverride` 注入（见下节）。自动化覆盖前三者的 Playwright 部分，真机项按真机验收节人工回报。

## 手机真机验收

> Playwright Chromium/WebKit 与 CDP 只能覆盖模拟；真实 iOS/Android 的软键盘、地址栏伸缩与刘海/Home Indicator 需按本节人工验收。

- **前置**：手机打开当前 DSH Web 地址并硬刷新；确认主题开启。**无 Mac 时**在设置「扩展 → 调试 → 显示调试读数」打开页面内读数 HUD（PWA 推荐，`debugHud: true` 持久化），或直接在地址后加 `#oh-my-jing-debug` 临时打开（显示 meta / mode / attrs / env / window / visual / css / frame / header / seat / card / dock；随视口与选区事件刷新，点「关闭」会同步把 `debugHud` 置 false 并清掉 hash 标记，关设置开关也会移除；HUD 最宽 `min(64vw, 280px)`，不遮设置右上关闭按钮；hash 参数不会在 token 303 跳转中丢失）。需要更多控制台能力时：Android 用电脑 `chrome://inspect`；iPhone 只有 macOS Safari「开发」菜单支持 Web 检查器，Windows/Linux 无可靠的现代 iOS 远程调试方案。
- **读数脚本**：`(() => { const f = document.querySelector('#root > [data-slot="root"] > div'); const r = f?.getBoundingClientRect(); const c = getComputedStyle(document.documentElement); return { meta: document.querySelector('meta[name="viewport"]')?.content, coarse: matchMedia('(pointer: coarse)').matches, safe: document.body.hasAttribute('data-dsh-jing-safe-area'), vv: document.body.hasAttribute('data-dsh-jing-vv'), inner: [innerWidth, innerHeight], visual: [visualViewport?.width, visualViewport?.height, visualViewport?.offsetTop, visualViewport?.scale], css: { vh: c.getPropertyValue('--dsh-jing-vv-height').trim(), top: c.getPropertyValue('--dsh-jing-vv-top').trim(), stable: c.getPropertyValue('--dsh-jing-vh-stable').trim() }, frame: r && { top: Math.round(r.top), height: Math.round(r.height) } } })()`。
- **判定基线**：`meta` 含 `viewport-fit=cover`，`coarse/safe/vv` 为 `true`；`scale≈1` 时 `frame.top ≈ round(visualViewport.offsetTop)`、`frame.height ≈ round(min(innerHeight, visualViewport.height))`，`css.vh/top` 与 `visualViewport` 对应值一致（收敛后）；`stable` 在键盘弹起时保持键盘前高度；底距按 `frame padB = 0`、`seat padB = min(16px, env) + max(0, 8px - env)`、`输入框根容器 padB = max(0, 8px + 底部间距(紧凑0/默认4/宽松16px) - max(8px, env))` 计算：浏览器 env=0 时为 8+间距（12/24px），standalone env=34 时合计封顶 16px 且不叠加间距，横屏 env=21 同样封顶 16px；底部条带属于 seat（含浅色毛玻璃）而非 frame 纯色底。
- **安全区**：竖屏刘海机（iOS Safari 与「添加到主屏幕」PWA 各测一次）与 Android 手势条：状态栏/Home Indicator 不压标题、抽屉行、设置页标题与关闭按钮、底部输入卡；抽屉打开与右侧全屏面板（文件/预览/终端）不被刘海或圆角裁切；横屏左右刘海时顶栏、抽屉、右侧全屏面板、设置弹窗不被裁；`<768` 设置全屏底部可滚到安全区之上。Android 浏览器 `env(safe-area-inset-*)` 常为 0 属正常，记录数值即可；iOS PWA 是否延伸到状态栏取决于宿主 `apple-mobile-web-app-status-bar-style`（当前未设置，可能表现为不延伸，记录现象）。已知未覆盖：Toast 顶部、图片灯箱顶部（已由 `test/lightbox.mjs` 手机 stage 安全区覆盖基础 padding，真机 standalone 仍待验收）与菜单底部安全区。
- **键盘与地址栏**：聊天页点输入框弹键盘 → 顶栏仍在屏内、输入卡/运行行/底部 dock 贴在键盘上方、无空白夹层；输入多行、点发送、收起键盘、切后台回来、旋转后再试；`frame.top/height` 与 `visualViewport` 一致。记录 `innerHeight`、`visualViewport.height/offsetTop/scale` 与 `--dsh-jing-vv-*` 的实测值；若顶栏被推出屏外，记下 `offsetTop` 与 `scrollY`。双指放大 2x → 页面不压扁、布局不塌，恢复 1x 正常；地址栏收起/展开滚动对话 → 底栏仍贴可见底、无白边。
- **选区**：长按选聊天正文 → 顶栏与左上 leading 按钮不应响应点击，拖动选区手柄越过顶栏不跳顶；清选区后按钮恢复。选中输入框/提问卡时不触发退让。
- **回报格式**：设备型号 + 系统 + 浏览器/PWA 模式 + 竖/横屏 + 场景，附截图/录屏与读数脚本输出；描述「预期 / 实际」。所有模拟用例已通过不等于真机通过，本节结果单独记录。

## 边界
- 模型是本地 mock（仅 token 来源替换）；Host、Web GUI、插件都是真实运行。仍然不替代用户真实页面的最终验收。
- 测试会写 `.dsh/tmp/e2e/home`（每次运行重建，gitignored）；不触碰用户 `$DSH_HOME/profiles/web`。
- 参考插件对照会从外部 npm registry（<https://docs.npmjs.com/>）安装外部参考插件 `dsh-claude-style@0.23.5` 到临时 home（网络；可选，非本项目提供、非依赖）。
