# 接续：oh-my-jing 会话区动画补齐与运行状态同步
> 更新于 2026-12-25 13:25

## 现状

- 已完成：
  - 工作区 `oh-my-jing`（`main` 跟踪 `origin/main` → https://github.com/towachan/oh-my-jing ，公开 MIT）；已重装 profile 为 `oh-my-jing` 并移除旧包 `dsh-cetacean-ui`。
  - M3 会话区动画基本对齐参考：chat-fold（思考自动展开/收起、步进窗口、过程组摘要、长消息折叠、DisclosureRow 与 `button[data-turn-process]` 成员行折叠、宿主突然折叠 FLIP、展开淡入、运行中思考不做高度动画）、chat-follow（按真实 scrollTop 滑入、运行行反向滑入 + sticky 吸附、过程组内部追赶、回到底部按钮）、chat-reveal（Custom Highlight 新文字淡入）、chat-send（flight/grow 气泡入场）、chat-anchor（opt-in 回答首行定位）、chat-wait（状态词随行动 + 精确 detail + 超时「暂未响应」徽标）、过程摘要数字滚动、新行入场、小鲸尾 24px、旁文字下移 2px。
  - **M2 设置界面已完成（2026-12-25）**：`settings.section`（id `oh-my-jing`, order 35, locale `oh-my-jing`）+ 自写 React 控件（`role="switch"` / 分段 `aria-pressed`）+ `ctx.locale.register` 中英文案；偏好继续走 `localStorage['oh-my-jing:prefs']`，按 6 组签名差量重建（core/reasoning/chatSend/chatReveal/answerAnchor/runningStatus）实现热更新；`chatAnimations` 总开关同时门控 `chatReveal` 与 CSS 淡入，`answerAnchor` 归入「阅读与滚动」独立于总开关；检测到 `dsh-chat-ux` 显示接管提示并禁用受让位控件。
  - 偏好键：`chatAnimations`、`reasoningDisplay`、`chatReveal`、`chatSend`、`messageEnter`、`answerAnchor`（旧键 `dsh-cetacean-ui:prefs` 一次性迁移）。
  - **M2 配色已完成（2026-12-25）**：三套可切换配色——深海蓝（deepseek，默认）/ 星界紫（gemini）/ 夜曲蓝（kimi），种子来自用户提供的角色配色参考（替代原四候选）；`buildThemeTokens()` 映射到 DSH alias token（明暗对）、`ensureContrast()` 修正对比度；语义状态色与代码高亮保留宿主；设置页新增「配色方案」三卡切换（`palette` 偏好）；参考图不入库；详见 docs/palettes.md。按用户反馈与 Gemini「True Black / OLED」设计稿，三套暗色统一真黑底 + 主题点缀（主会话 bg-base 近黑 #07080B/#08060C/#07080C、侧栏深蓝 `mix(bg, primary, 0.30)` #0D111E/#0F0A19/#0E1020（压暗过）、对话列面板 `--dsh-jing-flow-bg` 回中性浅黑/近白（暗色 mix(base,surface,.45)：#0F1115/#0F0C15/#0E1017；亮色两度压暗：画布 #DDE3EE/#E1DCEC/#E0E2EC、面板/预览 #E3E8F2/#E6E2F0/#E5E7F0（mix 0.40）、surface #ECF0F7/#EEECF6/#EDEEF7），由 `installFlowPanel` 画在列外绝对定位兄弟层 `.dsh-jing-flow-panel`（修流式思考未封顶时卡片底边随列滑入反复弹出）；暗色主文字柔和 #B6BECC/#C1BBD2/#BBC2D2、次文 #98A1AF/#9F97B6/#9BA3B7；运行行 `::after` 缝隙遮罩仅在运行行为流末尾可见行时绘制（`data-dsh-jing-tail`，修插话气泡被盖）；右侧文件预览背景映射到 flow（`--dsw-alias-bg-document-preview` + `[data-sidebar-right-panel]/[data-document-preview]` 内重绑 bg-base/bg-layer-1）；代码块/行动体改调色板淡染背景 + 边框略加强（`markdown-code-block`=mix(flow,secondary,.12)：#131B26/#191428/#1B1C2A，`[data-code-wrap]` inset border-l2）；chat-follow 上滚 450ms 暂停滑入，选择器排除 `[data-step-process-content]`、`padding:16px 28px 20px` + 1px 边框 + `margin-bottom:24px`；运行行 pin 与思考展开粘性表头背景改跟 flow 面板（此前黑底），surface #181B22/#181420/#161A24 再亮一档、次文提亮；`darkFilled` 全部启用：主按钮/开关 = 主题饱和色 #3464A4 / #644BB4 / #746CAF 白字，链接/焦点/选中 = accent #4AB3D6 / #C846D4 / #5D9CEC；金色映射 `state-warn-*` 作徽章点缀；亮色主按钮改主题次色）。
  - e2e 设施与场景：`test/run.mjs <scenario>`（thinking/text/message-long/spanner-session/spanner-long/tool-bash/wait-long 等）；新增 `test/settings.mjs`（设置页 + 配色，164 项检查）；`docs/testing.md` 记录至第四十三轮；运行图标按主题切换（body data-dsh-jing-palette：深海蓝原鲸尾 / 星界紫空心四角星 / 夜曲蓝空心凸月（±45°、内弧 r4.1，介于月牙与满月之间），统一 link 色与 1 单位线宽）；设置页新增「应用主题」总开关（themeEnabled，关闭即撤 token/样式钩子/功能，设置页独立样式仍可用），测试 184 项；`test/steer.mjs` 覆盖插话遮挡。
  - 修复了过程摘要数字滚动与等待徽标缺失的 CSS；补齐多处卸载清理（foldGlide/chatFollow/runningStatus/processAutoFold/messageFold/processSummary）为热更新前置。
  - README、`docs/plan.md`、`.dsh/DECISIONS.md`（新增 M2 设置界面、chatReveal 门控、清理修复 3 条）、项目记忆已同步。
- 未完成 / 进行中：
  - 其它非动画项：process-column 单列布局、chat-files 同文件操作合并、question-card 重绘、message-actions、row-skip；chat-wait 等待词轮换（可选）。
  - 0.4 运行态复核未做；DSH 升级后需按 `dsh-upgrade-plugin` 复核 DOM 契约。
- 卡在：无。

## 下一步

1. ~~chat-send / chat-anchor / chat-wait 剩余件 / 小尾巴 / 过程摘要数字滚动~~ 已完成 2026-12-25（第二十至二十四轮）。
2. ~~M2 设置界面~~ 已完成 2026-12-25（第二十五轮，`test/settings.mjs` 39/39 通过）。
3. ~~M2 配色~~ 已完成 2026-12-25（第二十六轮）：三套配色（深海蓝默认 / 星界紫 / 夜曲蓝），设置页「配色方案」切换。
4. 其它非动画：process-column 单列布局、chat-files 同文件操作合并、question-card 重绘、message-actions、row-skip。
5. 收尾待办：0.4 运行态复核；e2e 场景与选择器契约表随新功能同步；未验证项：英文界面设置页、插件详情行内设置页渲染（设置弹窗已验证）、真实用户页面的配色观感。
6. ~~命名与建仓~~ 已完成 2026-12-25：改为 oh-my-jing，GitHub 公开仓库已推送。

验证入口：`node test/run.mjs <scenario>`；`node test/settings.mjs`；对照 `E2E_LABEL=ref E2E_PLUGIN=dsh-claude-style@0.23.5 node test/run.mjs <scenario>`；宽列 `E2E_VIEWPORT_WIDTH=2400 E2E_CONTENT_WIDTH=1900 E2E_VIEWPORT_HEIGHT=700`。参考仓库克隆在 `.dsh/tmp/dsh-claude-style`（v0.23.5，提交 `596abe6`）。设置页 e2e 从账号菜单「更多 → 设置」打开设置弹窗（scratch profile 没有侧栏设置触发器）。

## 关键约束

- 本插件在 `web` profile 是 linked 包，dsh-hmr 纳入 linked 源码：改完保存后刷新页面即可生效，**不要每轮 install/重载**（用户 2026-12-24 明确）；仅首次安装走 `install_bundle`。profile `web`，`dsh-claude-style` 已禁用（两主题互斥）。
- 偏好热更新分组：core（9 个仅看 chatAnimations 的功能）、reasoning（autoFold+stream，看 chatAnimations+reasoningDisplay）、chatSend（看 chatSend+messageEnter）、chatReveal（看 chatAnimations+chatReveal）、answerAnchor（看 answerAnchor）、runningStatus（只看 !hasChatUxPeer）；签名不变不重建。设置页注册 `inject: ['theme','slots','locale']`；设置页在 `settings.section` 同时出现在设置弹窗与插件详情行。
- 运行状态同步依赖宿主结构：`[data-chat-running]`、`[data-shimmer]`、`[class*="_runningIcon"]`、`[class*="_runningText"]`；bash 运行行是 `[data-inspect-scope][data-sample="bash"][data-variant="bash"][data-state="running"]`（**没有** `data-tool`）；其他行 `[data-tool]`/`[data-program-call]`/`[data-variant="others"]`/`[data-team-command]`。宿主每秒重渲染，文本替换必须在 MutationObserver 微任务内完成。
- 折叠/展开：`durationFor(d)=clamp(180,380,260*sqrt(d/150))`；关闭时同时动画 padding/margin；宿主突然折叠用 FLIP + `lastScrollTops` 缓存；运行中思考行展开跳过高度动画；状态行吸附用 sticky + `foldIsBusy()`+180ms 轮询。
- chat-reveal 用 CSS Custom Highlight，不改流式 DOM；阈值 200/64/4096；每批错峰从 `performance.now()` 起算（**禁止跨批累积 cursor**，曾导致快速流式部分文字长时间透明）。
- 用户偏好：A 类（改代码、跑检查、本地提交）直接做完报告；commit 后同一轮 push 到 `origin`；决策记 `.dsh/DECISIONS.md`，交接/计划同步；文档/提交注意环境信息脱敏（公开仓库，勿写本地绝对路径/用户名）。
- 0.4 兼容约定：只用 0.3.0-rc.4 与 0.4.0-alpha.1 共有 API/DOM；未实测前不宣称 0.4 通过。
- 项目命名 `oh-my-jing` 已定；M2 设置界面与配色（三套，默认深海蓝）已完成；配色映射/对比度规则见 docs/palettes.md，改配色时同时跑 `node test/settings.mjs`（含三套 × 明暗对比度断言）。
