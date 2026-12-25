# 接续：oh-my-jing 主题氛围 / 浅色玻璃 / 混合代码块收尾
> 更新于 2026-12-25 22:45

## 现状

- 已完成（2026-12-25 晚收尾）：
  - 项目 `oh-my-jing`（公开 MIT，main 已推 origin），linked 包在 `web` profile；插件行 `ui-skin-oh-my-jing`，`dsh-claude-style` 禁用。
  - 暗色氛围：主画布真黑底 + 左侧主题微光（link 9% + glow1 50%）、首页/活跃区渐隐点阵与三套线绘（deepseek 鲸尾水波 / gemini 星轨星芒 / kimi 弦月五线谱）；毛玻璃侧栏（底部淡彩+点阵，alpha .56）、顶部标题栏（`header[data-window-drag]` 56% + blur20 + 底部阴影/16px `::after` blur12 渐隐）、玻璃会话面板（`rgba(bg-layer-2 58%)` + blur24 saturate160 + 顶光/阴影）、玻璃输入卡/菜单、主题色暗代码块（deepseek `#0D111D/#132130`、gemini `#0D0915/#1D0C21`、kimi `#0E0F1F/#18192D`，粉彩语法 + 金字符串/常量，顶部栏/1px 主题描边/顶光/圆角 12）。
  - 运行状态行：`installComposerRunningStatus` 把宿主 `[data-chat-running]` 的图标/文案/等待徽标镜像到输入卡上方左侧独立一行 `[data-dsh-jing-composer-status]`（宿主行加 `data-dsh-jing-composer-running` 隐藏但继续计时/轮换/徽标）；seat 有状态行时 padding-top 8px，面板在状态行上方收边；`installRunningPin` 跳过隐藏宿主行；`installFollowTail` 按钮避开状态行；列 padding-bottom 28px；输出区底部 24px 渐隐遮罩（暗色；浅色 `::before` 为 none，seat 透明+blur20）。
  - 浅色氛围：淡彩画布（root 顶部/右下/左下 wash + 全幅 link 10/6/10% 轻染）+ 20px 蚀刻微点阵 + 面板外右下角线绘（mask `right 28px bottom 148px`、340px、opacity .24、stroke-width 3.2；避开全宽 composer seat）；侧栏主题色磨砂玻璃（deepseek `rgba(196,221,243,.62)` / gemini `rgba(223,207,246,.62)` / kimi `rgba(204,218,246,.62)` + 纵向 link 11% 轻染 + 右下角线绘 opacity .22）；会话面板白瓷玻璃 `rgba(255,255,255,.48)` + blur24 saturate180 + 白色内描边/顶光/主题色弥散阴影；标题栏 `rgba(255,255,255,.54)` + blur24 saturate180 + 底部阴影/`::after` blur12 渐隐；输入卡/对话胶囊/问题卡白色磨砂（`.76` + blur20 + 白内高光 + 主题色阴影）；菜单 surface 浅色 `rgba(255,255,255,.78)` + 白内高光；输入区 seat 透明 + blur20（无 tint/saturate，避免灰带）。
  - 浅色混合代码块（Dark Hybrid）：所有 `[data-code-wrap]` 改为主题色暗模块（值同暗色代码块，局部覆盖 `--dsw-alias-markdown-code-block(-banner)` 与 `--shiki-*`）；思考 compact markdown 用 `!important` 恢复冷白前景与 9 类 token 色；思考行内代码浅色 chip（primary 字色 + link 9% 白底 + link 26% 边框）；思考非代码正文改 `color-mix(primary 72%, secondary 28%)` 深墨（覆盖宿主 tertiary）。
  - 全站微光扁平化（2026-12-25 晚）：窗口 `body::before` 全宽 2px 线性顶线（移除 header::before）；浅色根去底部径向 wash、暗色根/content 去径向 glow；侧栏去极光/点阵/sheen（平涂玻璃 + blur + 右侧 1px 线 + 右下线绘 + 激活 2px 左竖条）；面板/问题卡 zero shadow/无背景图；composer 静态无阴影、focus border link + 顶部 1px 线性 `::before` 线（去 3px/22px 光晕）；代码块 1px 实线边框 + 8px 圆角 + 无阴影；wait badge 1px 暖边；思考展开 2px 左竖线；空状态保留点阵/线绘。
  - M6 404 排障（2026-12-25 晚）：当前运行中的 DSH 进程启动于 12:19，早于 host index.js 路由（21:25 左右新增），因此 `/oh-my-jing/mascots` 在实际页面返回 404；`dsh-hmr` 只刷新 client.js，需重启 DSH 宿主进程加载新 index.js。客户端 404 无 JSON 时改为提示「角色包服务未加载（404）：请重启 DSH 宿主进程…」；docs/mascot-packs.md 增加排障节。
  - 光标颜色去重（2026-12-25 晚）：实测宿主原生光标 token 与 `--dsw-alias-link` 恒等（六组配色明暗），「跟随原生」与「链接色」重复；移除链接色改为「发送按钮色」`brand`，旧 `link` 归一化 native；test/caret 23/23。
  - 光标颜色/形状（2026-12-25 晚）：设置「输入框」组新增「光标形状」（竖线/方块）与「光标颜色」（跟随原生/链接色/暖金色/次文字）；方块宽度用 Range/mirror 测当前字符（空行 0.6em）半透明 72%；颜色用 token var + off 时 `body[data-dsh-jing-caret-tone]` 原生 caret 上色；prefs 增 `caretShape`/`caretColor`；test/caret 21/21、settings 226/226、mobile 16/16；docs 已同步。
  - 运行行滚动修复（2026-12-25 晚）：镜像运行行此前只复制宿主行 textContent，词段动画只发生在已隐藏的宿主行上；现镜像行拆前缀/词/后缀，词变化时 120ms 上移淡出 + 150ms 自下进入，时钟后缀静止，reduced-motion 直接换词；test/running-roll 5/5、running-color 18/18、dark-theme 25/25；docs/features/chat.md 与 chat-dom-contract 已同步。
  - 光标动画（2026-12-25 晚，输入框重绘扩展）：参考 dsh-claude-style caret(MIT，源自 dsh-chat-ux) 重写；prefs `caretMotion: typing(默认)/off`，设置「输入框 → 光标动画」两档（跟随滑动/直接跳到）；自绘 2px 层覆盖 `[data-composer-input]` 与 `[data-composer-seat] textarea`、问题卡 `[data-dsh-jing-question-surface] textarea`；非折叠选区/测量失败/reduced-motion/theme off/dsh-chat-ux peer/off 全部回退原生；按洛漓 Pre-flight（1 Blocker+6 Major+4 Nit）修正；test/caret 16、settings 226、question-card 20、composer 45、mobile 16 通过；docs/plan/testing/features/composer/settings、NOTICE、DECISIONS 已同步。
  - 图标（2026-12-25 晚）：
    - 21:52 根 `icon.svg` 换成用户提供的 471KB 鲸尾水花图；设置导航注册 `settings.section.icon`（id `oh-my-jing`）用 currentColor 线条鲸尾+水波+水滴图标；test/settings 222/222。
    - 22:00 插件页报 `icon exceeds 256 KiB`（DSH 包元信息图标上限 256KiB，支持 svg/png/jpeg/webp）：将原 SVG 以 512×512 透明底栅格化为 `icon.webp`（约 49KB），`package.json` exports 改指向 `icon.webp`；实测测试宿主插件页无「包元信息错误」，并出现 `data:image/webp` 图标；设置导航图标不变。
    - 22:03 用户端报 `ENOENT .../icon.svg`：运行中的 DSH 进程（12:19 启动）缓存了旧 `./icon → icon.svg` 解析，删文件后失效。恢复 `icon.svg` 兼容包装（内嵌同款 WebP，<256KiB），`icon.webp` 仍为导出主文件；旧进程无需重启即可恢复插件页图标；M6 `/oh-my-jing/mascots` 路由 404 仍需重启宿主进程加载新 index.js。
    - 22:10 用户反馈设置页导航图标有点小：将设置导航线条图标的尾鳍按 1.75×/1.45 放大、水波加宽加粗（stroke 1.8）、水滴重排，使 16px 槽内内容从 ~11.5×9.5 提到 ~14×12；test/settings 222/222。
    - 22:07 用户截图反馈图标显示不全：首次栅格化用 512 视口打开 width=1024 SVG 只截了左上 512 区域（alpha bbox x106..511/y108..511）。改用完整 1024×1024 透明渲染下采样到 512 → `icon.webp` 137,766 字节（完整鲸尾水花）、`icon.svg` 183,896 字节；实测插件 36px 方块内显示完整，插件页 probe 仍无 metaError。
  - README/功能文档（2026-12-25 晚）：README 精简为功能索引表；新增 `docs/features/{theme,chat,composer,mobile,fonts,settings}.md`，角色包仍指向 `docs/mascot-packs.md`；旧 README 内嵌的长条功能说明迁移到各功能文档。
  - M6 首版（2026-12-25 晚，最小闭环）：`index.js` 加 `/oh-my-jing/mascots` host 路由与 `$DSH_HOME/oh-my-jing/mascots/<id>/` 存储（GET/POST/DELETE，owner 鉴权+白名单校验）；客户端支持目录/ZIP（自写 ZIP 解析、GB18030 文件名）、aboutme-pets(`actions.json`) 与标准 pack 双格式、超大图集导入期转 160×200×10 列 WebP、设置页第 7 组「桌面角色」、桌面输入卡上方右侧 canvas 播放器（idle/thinking/点击/拖拽、reduced-motion、手机隐藏）；工坊/选段/跟随模型暂缓；发现角色/Gemini 预览与自动下载明确不做；许可写在 NOTICE.md「aboutme-pets / crosspet」章节 + docs/mascot-packs.md；test/mascot 11/11、settings 222/222、mobile 16/16；详见 docs/mascot-packs.md。
  - 运行行字号/流光（2026-12-25 晚）：字号 14px、行高 22、min-height 28；镜像文字用运行色渐变 + background-clip:text 2.2s 扫光恢复流光（reduced-motion 关闭）；`test/running-color.mjs` 18/18。
  - Secondary 强调色迁移（2026-12-25 晚）：新增 `--dsh-jing-secondary-accent`（固定取调色板 secondary、4.5 对比度修正）；思考正文 2px 左竖线、思考行内 chip、High effort、底栏统计/触发 svg 侧栏激活会话左竖条、顶部对话/轨迹激活标签（文字+2px 下划线）、输入卡聚焦边框与顶部 1px 高光也切到 secondary；`test/dock-colors.mjs` 32/32、`test/light-code.mjs` 7/7。
  - 运行状态颜色设置（2026-12-25 晚）：新偏好 `runningColor`（brand/link/warm/secondary，默认 brand=发送按钮色，旧 theme 归一 brand）；`body[data-dsh-jing-running-color]` + `--dsh-jing-running-color` 统一运行文字/图标/星轨弦月蒙版；设置页「输入框」分组四段选择（发送按钮色/链接色/暖金色/次文字）；`test/running-color.mjs` 18/10、`settings` 222/222。
  - 底栏动态配色（2026-12-25 晚）：`installDockColors` 给推理等级打 tier（Low secondary / Medium link mix / High link / Max warm gold）；上下文百分比/环按 40/62/80 绿→琥珀→红；cache 命中率按 90/92/94/96/98/99 红→绿（claude 默认色标），tok/s 按 20/40/70/100/130 同色序；cache/tok/s 用 Range + 文本裁剪渐变只染第二段（不动 React DOM）；`test/dock-colors.mjs` 32/24、mobile 16/16。
  - 用户气泡（2026-12-25 晚）：六套（deepseek/gemini/kimi × 明暗）`--dsh-jing-bubble-*`；`[data-message-bubble]` 78% 右对齐、1px 边、10/10/2/10 圆角、无阴影、1.6 行高；**左上角** 12×12px 2px 暖金 L 角标（贴 10px 圆角，避免右下折叠遮挡）；暗色文字最终压到主题 primaryText：#b6becc/#c1bbd2/#bbc2d2；`code` 行内码底；`test/bubble.mjs` 18/18、mobile 16/16、fonts 17/17。
  - 顶部接触模糊（2026-12-25 晚）：浅/暗 header `::after` 24px + blur12 + mask 渐隐到 bg-base，会话内容滚过标题栏下缘时模糊淡出；header 仍无阴影/无径向；light-theme 9/9、dark-theme 25/25、mobile 16/16。
  - 画布微光加回（2026-12-25 晚）：浅色 content 四层径向 wash + 暗色 root 左侧弱光/content 顶部三团 radial glow，置于内容层保持 header 扁平；dark-theme/light-theme 通过。
  - 顶部栏扁平化（2026-12-25 晚）：浅/暗 header 去除径向 glow/sheen、底部阴影与 `::after` blur，改平直 link 3%→2% 淡染 + `::before` 2px 水平顶光条 + 1px 实线底边；浅色 root 去掉顶部两团径向 wash（保留平直轻染+底部 wash）；dark-theme 25/25、light-theme 9/9、mobile 16/16。
  - 前序功能：M3 chat-fold / chat-follow / chat-reveal / chat-send / chat-anchor / chat-wait；M2 设置页与三套配色/总开关/偏好热更；M4 输入框重绘 v1.1、process-column、question-card、字体；M4 其余评估见 docs/plan.md §六点一（暂缓）。
  - 手机端适配（2026-12-25 晚三批已完成）：第一批 `@media (max-width:560px)` 列 `width:calc(100%+32px); max-width:none; margin-inline:-16px; padding:12px 14px 20px` 对齐面板/输入卡；active seat `padding-bottom: calc(12px + env(safe-area-inset-bottom))`；dock `margin-top:8px`、隐藏 `[data-composer-stat="activity"]`；状态行 `calc(100%-32px)` 居中；第二批：活跃会话线绘 `::after` opacity 0（hero/侧栏保留）、`_add`/`_primary` 32px、`_trigger` 32px、胶囊右 padding 52/88、双按钮避让 right 48；横屏 `(max-height:480px)` 压 header(76→68)/列/seat(122→96) 并隐藏 dock（面板可见 133→160）；390 设置页无溢出；`test/mobile.mjs` 14/14；第三批：≤560px 思考/运行/上下文过程条目紧凑（turn 标题 33→28、activity 标题 32→24+上距 16→8、disclosure 行高 24→20、成员 margin 4→2、thinkBody padding 4/22→2/16、compact 段落 margin 4→2），`test/mobile.mjs` 15/15；并修思考折叠根高度 24→20（修「思考行上窄下宽」）；运行态手机面板 bottom 设为 seat.top-1 并放开 `[data-chat-following-tail]` overflow-y，短/长底/长顶 gap 均 9px，test/mobile 16/16。
  - 测试基线（2026-12-25 晚）：`settings` 222、`composer` 45、`process-column` 7、`question-card` 20、`dark-theme` 25、`dark-code` 8、`light-theme` 9、`light-code` 7、`mobile` 16、`fonts` 17、`follow` 7、`steer` 6 通过；docs/testing.md 至第八十三轮；决策见 `.dsh/DECISIONS.md`；归档见 `docs/sessions/2026-12-25-theme-polish.md` 与 `docs/sessions/2026-12-25-theme-glass-and-code.md`。
- 未完成 / 进行中：
  - 手机端剩余（未做）：插件详情行内设置页手机适配、320 设置页、横屏多行输入展开、process-column 单列模式手机行高、0.4 运行态。
  - M4 其余非动画功能：chat-files 同文件操作合并、row-skip 离屏行跳过排版、message-actions（需宿主半边路由）；composer-markdown 草稿 Markdown/公式原位渲染待评估。
  - 字体进阶（可选）：系统字体枚举、自带 webfont（需宿主半边路由/许可）、字号行高调节。
  - 0.4 运行态复核未做；docs/chat-dom-contract.md 新增选择器只按 0.3.0-rc.4 实测/源码登记，0.4 未逐一核对。
  - 未验证：英文界面设置页、插件详情行内设置页渲染（设置弹窗已验）；浅色侧栏折叠/抽屉态、长代码多语言/Diff fence 配色、多行输入时线绘固定 148px 避让、0.4 运行态。
- 卡在：无。

## 下一步

1. 用户已确认主题收尾：后续只做主观微调（玻璃透明度、线绘位置/透明度、代码/思考文字配色比例）；当前值以 docs/palettes.md 为准。若输入框多行增高导致线绘被 seat 压住，可改为绑定宿主 `--dsh-composer-height` 动态避让。
2. 0.4 运行态复核（升级 DSH 后按 `dsh-upgrade-plugin`），核对新增 DOM 契约并更新 docs/chat-dom-contract.md。
3. 若继续功能：从 M4 剩余项中由用户拍板；先评估 chat-files / row-skip / message-actions 成本，再按需 Pre-flight。

## 关键约束

- 本插件在 `web` profile 为 linked 包 + dsh-hmr：改完保存刷新页面即可，**不要每轮 install/重载**；`dsh-claude-style` 保持禁用。
- 主题相关：
  - 所有主题样式挂 `body[data-oh-my-jing]`；浅色规则用 `:not([data-ds-dark-theme])` 门控；`themeEnabled=false` 必须清 token/功能组/body attrs 回退宿主。
  - 会话面板是列外兄弟层 `.dsh-jing-flow-panel`（`installFlowPanel`，RO 同帧跟高、`rect.top - translateY` 定位、父级临时 relative）；列只留 padding 16/28/28 + margin-bottom 24 + 透明边框；选择器排除 `[data-step-process-content]`；不要把背景/边框搬回列。
  - 运行行：宿主 `[data-chat-running]` 保持挂载，由 `installComposerRunningStatus` 镜像到 `[data-dsh-jing-composer-status]`；隐藏宿主行、不要在宿主行隐藏时再做 pin；状态行随 seat 顶部排布，面板底边 clamp 到 seat.top-1；`installFollowTail` 按钮需避让状态行。
  - 浅色线绘在 `[data-conversation-content][variant="main"]::after`，mask 用 `--dsh-jing-light-art`（三套线稿 stroke-width 3.2），`right 28px bottom 148px / 340px`，位于面板外背景、消息之下；不要再画回列背景（会被面板遮住）。
  - 浅色 seat `background: transparent` + `backdrop-filter: blur(20px)`（不要加 tint/saturate，会与画布产生色带）；`::before` 置 none；底栏不透明会切掉线绘。
  - 扁平化约束：窗口顶线用 `body::before`（fixed 2px）；header 无阴影/无 ::after/无径向；根/侧栏无径向极光；面板/问题卡/composer 无 `box-shadow`；focus 只靠 border link + 顶部 1px 线性 `::before`；代码块 `border:1px solid code-border; border-radius:8px; box-shadow:none`；wait badge 1px 暖边；思考展开 `thinkBody` 2px 左竖线（padding 20/手机14）；侧栏激活项 2px 左竖条；点阵/线绘保留。
  - 浅色代码块 Dark Hybrid 依赖 `[data-code-wrap]` 局部覆写 `--dsw-alias-markdown-code-block(-banner)` 和 `--shiki-*`；思考 compact markdown 必须显式恢复前景和 `span[style*="--shiki-token-*"]`（宿主 `color: inherit !important`）；思考行内代码 chip、非代码正文深墨分别独立控制。
- 手机端（`@media (max-width:560px)` + 横屏 `max-height:480px`）：运行态 `installFlowPanel.place()` 将面板 bottom 设 `seat.top-1` 并放开 `[data-chat-following-tail]` overflow-y（gap 9px）；列宽 `calc(100% + 32px)` + `margin-inline:-16px` 抵消宿主 scroll 的 32px 左右 padding，使面板与输入卡同宽；active seat 底部 `12px + env(safe-area-inset-bottom)`，dock `margin-top:8px`，隐藏 `[data-composer-stat="activity"]`；状态行 `width/max-width: calc(100% - 32px)` 居中；active 线绘 `content::after` opacity 0（hero/侧栏保留）；composer `_add`/`_primary`/`_trigger` 32px（胶囊右 padding 52/双按钮 88、左按钮 right 48）；横屏 `(max-height:480px)` 压 header（`_tabs` 片段）/列/seat 并隐藏 dock；改相关布局需同步 `test/mobile.mjs` 与 docs/chat-dom-contract.md 手机节。
- 设置/偏好：`themeEnabled`、`palette`、`fontScheme`、`fontProse`、`fontUi`、`fontCode`、`composerScope`、`composerBottomGap`、`processRows`、`questionCard`、`chatAnimations`、`reasoningDisplay`、`chatReveal`、`chatSend`、`messageEnter`、`answerAnchor`；改动按分组签名差量重建，样式拆 `SETTINGS_STYLE`。
- 输入框 v1.1：对话页内联胶囊 + 绝对定位发送/停止；**不要给 row/trailing 设 `display:contents`**；RO(border-box) 跟踪 row 高；双主按钮避让；tooltip 重复键帽折叠 Esc×2。
- question-card：`[data-question-key] > section` 搬到对话流 `.dsh-jing-question-flow-item`，原 frame 标记隐藏；composer fallback 用纯 CSS `:has`；不要监听 aria-checked；不写滚动。
- process-column：body 属性 `data-dsh-jing-process-column` 纯 CSS；不改宿主折叠 DOM。
- 字体：正文重绑 `[data-conversation-scroll]` 的 `--dsw-font-markdown-*` 简写 token；UI/code 保留宿主两段式 fallback；主题关闭清 typography。
- 0.4 兼容：只用 0.3.0-rc.4 与 0.4.0-alpha.1 共有 API/DOM，未实测前不宣称 0.4 通过。
- A 类操作（改代码、跑检查、本地 commit）做完报告；commit 后同一轮 push；公开仓库文档/提交注意脱敏（勿写本地绝对路径/用户名）；决策记 `.dsh/DECISIONS.md`。
