# oh-my-jing

**Oh My Jing** — DeepSeek Harness（dsh）Web GUI 的鲸主题插件：原生主题令牌起步，按需叠加聊天区 CSS/DOM 动效。

> 项目参考 [dsh-claude-style](https://github.com/Nwflower/dsh-claude-style) 的架构与功能设计自建，聊天区各类动效均以它为实现参考并独立重写；未搬用其非 MIT 代码与素材。详见[鸣谢](#鸣谢)与 [NOTICE.md](NOTICE.md)。

- 规划与调研：[docs/plan.md](docs/plan.md)、[docs/palettes.md](docs/palettes.md)、[docs/mascot-packs.md](docs/mascot-packs.md)、[docs/dsh-claude-style-reference.md](docs/dsh-claude-style-reference.md)、[docs/chat-dom-contract.md](docs/chat-dom-contract.md)
- 测试设施：[docs/testing.md](docs/testing.md)（隔离真实 DSH + 本地 mock LLM + Playwright e2e，支持用 dsh-claude-style 对照）
- 决策记录：[.dsh/DECISIONS.md](.dsh/DECISIONS.md)

## 功能

实现主要在 `client.js` 单文件；M6 起 `index.js` 提供本地角色包存储路由（`/oh-my-jing/mascots`）。`package.json` 声明 `dsh.bundle.patch` 与 `dsh.client`（`platform: "web"`），`cordis.patch.yml` 插入插件行 `ui-skin-oh-my-jing`；`client.js` 经 `window.__ModuleLoader__.load` 注册。

- **配色方案**：三套可切换配色——**深海蓝**（默认）、**星界紫**、**夜曲蓝**，经 `ctx.theme.overrideTokens` 映射到 DSH 主题 token（明暗两套）；切换即时生效。2026-12-25 晚完成扁平化收尾：运行状态行字号 14px + 流光扫过，图标+文字颜色可在设置页从配色里选（发送按钮色 / 链接色 / 暖金色 / 次文字）输入卡底栏推理等级按档位变色（Low/High/Max）、上下文百分比与环按占用率绿→琥珀→红渐变、缓存命中率与 tok/s 按阈值红→绿渐变用户气泡按主题平涂+1px 边+右下暖金 L 角标（无阴影）窗口顶 2px 线性光条（无径向光晕）、零模糊投影，面板/问题卡/输入卡/代码块只靠 1px 实线边框与纯色/玻璃底区分，focus 仅用主题色边框 + 顶部 1px 线性高光，侧栏平涂玻璃 + 1px 分割线 + 激活项 2px 左竖条，思考展开 2px 左竖线，徽章 1px 线框；保留 20px 点阵、三套线绘与玻璃模糊。暗色真黑底 + 主题点缀，浅色淡彩画布 + 白色磨砂玻璃标题栏/面板/侧栏/输入卡 + 浅色混合深色代码块（Dark Hybrid）与思考区高对比行内代码/深墨正文；对话列面板、右侧文件预览、行动体、侧栏都有对应配色；“深度求索中”图标随主题切换（深海蓝鲸尾 / 星界紫空心四角星 / 夜曲蓝空心凸月），图标统一取链接色；错误/成功等语义状态色与代码高亮保留宿主；对比度修正与映射表见 [docs/palettes.md](docs/palettes.md)。
- **chat-fold**：思考行自动展开/收起；思考流窗口（上限 280px，2 行/步、840ms 节奏、500ms 过渡）；过程组自动折叠 + 计数摘要（分项数字 160ms 上下滚动，放不下转紧凑式）；长消息折叠（320px + 渐隐 + 展开全文/收起）；`reasoningDisplay` 三档；所有 `DisclosureRow` 与 `button[data-turn-process]` 成员行折叠动画（`durationFor(d)=clamp(180,380,260*sqrt(d/150))`，同时动画 padding/margin）；宿主突然折叠 FLIP + 缓存 scrollTop；展开 120ms 淡入；运行中思考行展开不做固定高度动画；会话流新行 180ms 淡入 + 4px 上移。
- **chat-follow**：流式列滑入按真实 `scrollTop` 位移补偿；运行状态行（「深度求索中」/ 正在运行命令）镜像到输入卡上方左侧独立一行（不随会话面板滚动，宿主行隐藏但仍负责计时/文案/等待徽标），反向 transform 处理保留；过程组内部追赶；「回到底部」按钮结构定位；`dsh-chat-ux` 装载时让位。
- **chat-send**：发送后用户气泡入场——`flight`（默认，从输入框区域飞到目标位置）或 `grow`（原地 scale 0→1 回弹）。
- **chat-reveal**：`[data-streaming]` 新文字 CSS Custom Highlight 淡入（240ms / 8 步 / 错峰 ≤24ms；容器级文本 diff，阈值 200/64/4096，不改写流式 DOM）。
- **chat-wait**：宿主运行行负责计时、活动词与扫光（活动词随当前行动切换，支持精确 detail 如「正在运行命令：sleep 2 && echo ok」；上下滚动切换 120/150ms、用时后缀静止、跨 step 重建行延续；空闲 ≥10s 显示「暂未响应」徽标），运行状态会镜像到输入卡上方左侧独立一行（宿主行隐藏但仍持续更新）；小鲸尾 24px、旁文字下移 2px。
- **chat-anchor（opt-in）**：`answerAnchor: true` 时，回答开始生成且读者跟随尾部 → 把回答首行对齐到对话区顶部并保持阅读，用户滚动即释放。
- **输入框重绘（v1.1）**：设置页新增「输入框」组——重绘范围（关闭 / 仅首页 / 仅对话 / 全部，默认关闭）与底部间距（紧凑 / 默认 / 宽松，仅对话页生效）。首页保持卡片式（18px 圆角 + 1px 边框 + 主题阴影、字号 +1、输入框加高 86px）；对话页改为内联布局：输入区独立胶囊（14px 圆角 + 1px 边框 + focus 环）、发送/停止按钮内嵌胶囊右下、工具栏（+ / 权限 / 模型选择器等）移到胶囊下方画布上，无工作区触发态虚线框也移到胶囊上；添加/发送/停止按钮统一 28px 圆角方形（8px 圆角）；模型选择器的推理等级用主题链接色，输入框下方统计（轮/步·tok/s、缓存命中、上下文百分比）用次文色 + 主题色图标/百分比；卡片宽度足够时这行统计会与模型选择器并入工具条同一行（空间不足时自动回到输入框下方）；停止提示的重复 Esc 折叠为「Esc ×2」；触屏字号 ≥16px，跟随按钮/运行行随底部间距同步；纯客户端 CSS/DOM，不改宿主编辑器/粘贴/IME，不改占位文案；主题关闭时禁用并回退。
**字体**：设置页新增「字体」组——字体风格（跟随 DSH / 衬线正文 / 楷体正文）与自定义正文/界面/代码字体栈（逗号分隔，优先于方案；留空跟随 DSH），纯客户端 CSS 变量覆盖，不改宿主字体设置；关闭主题时整体回退。正文覆盖 Markdown 正文与标题、表格单元格、引用，界面/代码分别覆盖 `--dsw-font-family` / `--ds-font-family-code`，字体名做白名单归一化防 CSS 注入。
**设置页**：在 DSH 设置面板的「Oh My Jing」分区（`settings.section`，id `oh-my-jing`）里集中调整：主题总开关（「应用主题」，关闭后不应用配色/皮肤与聊天增强，恢复 DSH 默认外观，设置页仍可用；开关状态会保存）、配色方案、字体、输入框重绘与以上动效：聊天区动效总开关、思考内容显示（两行步进 / 逐字跟随 / 保持折叠）、新文字淡入、消息气泡动画与入场方式（飞入 / 原地长出）、过程行布局（平铺 / 单列）、重绘提问卡片、回答首行定位。改动即时生效，无需刷新；若检测到 `dsh-chat-ux` 同场接管会显示提示。
- **process-column（M4）**：设置页「过程行布局」选「单列」时，展开的过程组绘制成带 1px 边框、8px 圆角与行间细分隔线的单列卡片（行内边距 12px、展开行 36px 节奏）；「平铺」保持宿主原布局；纯 CSS + body 属性，跟随「应用主题」开关。
- **question-card（M4）**：默认开启；把模型提问卡片从输入框区搬到对话流末尾并重绘为卡片（14px 圆角、标题带、选项行/单选圆圈与多选勾、自定义「其他」行、跳过/提交按钮与 Enter 提示），已回答的提问块同步重绘；保持头部最小化/关闭/倒计时控件可用，不抢读者滚动位置，关闭开关或卸载时把宿主卡片原样交回输入框区；纯客户端 DOM/CSS（由 `data-dsh-jing-question-card` 门控）。
- **手机端适配**：≤560px 时对话列/面板与输入卡对齐（正文侧边距 60→30px）、输入区保留底部安全区与统计行间距、窄屏隐藏轮/步·tok/s 统计（保留 token/缓存与上下文百分比）、运行状态行与输入卡左右对齐、320px 下消息操作栏不再与时间戳重叠、composer 触控目标 32px；活跃会话隐藏线绘（首屏与侧栏保留）；思考/运行/上下文过程行更紧凑（行高 24→20、行距 4→2、turn/activity 标题收缩）；横屏 ≤480 高时压缩标题栏/输入区并隐藏统计行，多留出会话阅读高度；设置页在手机宽度下不溢出。
- **桌面角色（M6 首版，不内置素材）**：设置页新增「桌面角色」组——本地目录/ZIP 导入（支持 aboutme-pets 的 `pets/<name>` 原生格式与标准 manifest/actions 包）、角色列表与启用/停用/移除、大小三档、动作音效；导入文件存宿主 `$DSH_HOME/oh-my-jing/mascots/<id>/`，不在仓库内分发任何第三方素材；640×360 等大图集在导入时转成 160×200×10 列紧凑 WebP；桌面端在输入卡上方右侧显示 canvas 角色，随运行状态/点击/拖拽切换动作（手机与短横屏隐藏，尊重 reduced-motion）。不实现「发现角色」/ Gemini 预览与自动下载；导入第三方打包（如 aboutme-pets：无根 LICENSE，`pets/dsh` 禁商用+公开二创署名上游，其余为 crosspet CC BY-NC-SA 4.0）请仅按来源许可自用，许可记录见 [NOTICE.md](NOTICE.md) 与 [docs/mascot-packs.md](docs/mascot-packs.md)。
- **偏好**：存在 `localStorage['oh-my-jing:prefs']`（`themeEnabled`、`palette`、`fontScheme`、`fontProse`、`fontUi`、`fontCode`、`composerScope`、`composerBottomGap`、`processRows`、`questionCard`、`chatAnimations`、`reasoningDisplay`、`chatReveal`、`chatSend`、`messageEnter`、`answerAnchor`、`mascotEnabled`、`mascotPack`、`mascotHeight`、`mascotSound`），自动从旧键 `dsh-cetacean-ui:prefs` 迁移一次；设置页读写同一来源，按浏览器保存。聊天区动效总开关同时门控新文字淡入；回答首行定位属于阅读定位，独立于总开关。

## 安装与重载

在 DSH 的插件管理里添加本目录（或 `plugin_manager install_bundle`，本地安装须用绝对路径；不要手改 profile 的 `package.json` / `cordis.patch.yml`）。本插件在 profile 以 linked 包安装，`dsh-hmr` 会纳入 linked 源码：改完保存后刷新页面即可生效，无需重复安装。同一时刻只启用一个主题（启用本插件前先禁用其他主题插件）。

## 鸣谢

- **[dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)**（MIT，Copyright (c) 2026 Nwflower）：本项目的架构、功能清单与聊天区动效行为（chat-fold / chat-follow / chat-reveal / chat-send / chat-wait / chat-anchor 等）均参考它搭建与实现，感谢作者把整套主题方案开源。参考仓库中不属于 MIT 的部分（Sodium 渲染引擎、Anthropic 字体、Clawd/Deepy/鲸娘素材、Gemini 预览与索引、品牌/厂商图形等）未被搬入本项目。
- **[dsh-chat-ux](https://github.com/alm-allen/dsh-chat-ux)**（MIT，Copyright (c) 2026 Alm）：chat-fold、chat-reveal、chat-send、chat-follow 等行为源自它（参考仓库注明移植关系），本项目重新实现并保留声明。
- **Transitions.dev**（© 2026 Jakub Antalik / Transitions.dev）：文字状态切换与数字滚动等过渡动效参考其公开的动效模式（Transitions.dev License，允许用于产品；本项目不重打包其动效库）。
- 详细版权与许可声明见 [NOTICE.md](NOTICE.md)。

## 许可

本项目代码采用 MIT（见 [LICENSE](LICENSE)）；第三方署名与许可见 [NOTICE.md](NOTICE.md)。
