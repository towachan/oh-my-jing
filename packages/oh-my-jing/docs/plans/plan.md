# 规划：oh-my-jing

> 活跃计划。手机端适配计划归档见 [手机端适配计划归档](../archive/plan-2026-12-mobile.md)（冻结）；当前测试基线见 [测试指南](../guides/testing.md#当前测试基线)。

## 当前状态

- 主题：A 阶段内置主题中央配置（`theme.config.js` + `themes/*.js` + 共享 `design.defaults`）与主题级 design 覆盖；B1 Host 外部主题 JSON 导入/导出/复制/文本编辑/删除；B2 scoped `customCss`（`@scope ... to (.dsh-jing-settings)`，词法校验与 `@scope` 降级）与可视化编辑器（颜色 + 全部 10 组 design 局部覆盖 + customCss 表单，JSON/表单双视图，独立防抖预览；字体不进入主题编辑）。
- 设置：10 组按「外观 / 聊天与输入 / 扩展」3 个 tab 展示；用户 prefs Host 持久化（`$DSH_HOME/oh-my-jing/prefs.json`，owner-only `/oh-my-jing/prefs`），localStorage 缓存/回退/迁移。
- 聊天与补充信息：chat-follow / chat-fold / chat-reveal / chat-send / chat-anchor（首行锚定留 12px 顶部间距，可用 `--dsh-jing-answer-anchor-gap` 调整）/ 思考流窗口（仅顶部渐隐）/ 过程组 / 问题卡；session-activity Host 服务 + owner RPC + JSON 存储，按 source 父分组，处理中自动展开滚底、回答行流式输出时折叠，历史子会话用持久化 Session 日志回退 turn 归属。
- 输入框：重绘范围/底部间距、内联胶囊、工具栏与统计合并、底栏动态着色、光标动画。
- 其他：桌面角色包（本地目录/ZIP，不内置素材）；系统监控 Node 采集 + 系统监控 tab + 移动端适配；手机端适配；暗色/浅色主题与字体排版。
- 当前测试基线统一维护在 [测试指南](../guides/testing.md#当前测试基线)，本文件不重复抄写数字；e2e 并发 runner 与推荐并发数见同一指南。

## 未完成 / 进行中

- 手机端暂缓项 13/15/16/17/18 已随第一批与第二批 HIG 小项落地（15/17 并入第一批第 3 项，16/13/18 在第二批完成），移动端排期无待做项。
- 手机端 19 剩余项（全量历史依赖补登、全量变异自检）按需。
- 真机验收仍待人工：真实 iOS/Android 键盘与安全区（清单见 [测试指南](../guides/testing.md#手机真机验收)）。
- 无强制待办。

## 手机端排期（2026-12-30；第一批已落地待真机验收，第二批 1–6 已完成）

> 第一批实施方案已定稿：[mobile-dedesk.md](mobile-dedesk.md)（切片顺序、验收与约束以该文为准；下方为排期摘要）。进展（2026-12-31）：第一批 S4a/S0/S1/S2/S3a+S3a-2/S3b/S3c/S4b/S4c/S5/S6 已落地（真机 iOS/Android 待验收）；真机反馈后续修复已落地（缓存命中精度与统计/模型菜单动态配色、turn-tail 间距、顶栏避让与环境按钮、设置子页滚动、对话面板满宽去框、思考/补充信息上限、顶栏过渡与去位移、输入占位符字号等，细节见 [mobile.md](../features/mobile.md)）；第二批 1–3 已落地（触控热区 ≥44×44、echo-jing 提示保留到用户操作、设置/监控/echo-jing 键盘类型提示，提交 `370d2fc`）；4 图片灯箱缩放已落地（`installLightboxZoom` + `test/lightbox.mjs`），5 四键会话跳转已落地（`installMobileSessionJump` + `test/mobile-session-jump.mjs`），6 长会话性能测量完成（40 轮/7208 节点夹具，4x 节流滚动 p95 16.8ms、单次 longtask 最大 54ms，未触发预注册阈值，不启用 `content-visibility`/毛玻璃降级；数据见 [mobile.md](../features/mobile.md) 长会话性能基线）。
> HIG 第二批收尾（2026-12-31）：真机反馈的会话活动完成上滚、四键跳转/回底控件居中、顶栏收起推动滚动、hero 头部双侧栏按钮与底栏触控热区遮挡等已修复并补守卫测试（提交 `a91b6be`/`4d03a16`/`3319d88`/`85e6316`/`98eb977`）；第二批 1–6 无待做项，真机平台项（standalone/安全区/软键盘/返回键/状态栏）仍按测试指南人工验收。
> 参考：Apple HIG（Designing for iOS / Materials / Color / Typography / Motion / Sheets / Settings）、[Material Design 3](https://m3.material.io/)、[Chrome Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance/guides)（Maximize content and reduce noise / Implement natural interactions / Adapt to the form factor / Stack Drill Down）、[MDN PWA 最佳实践](https://developer.mozilla.org/zh-CN/docs/Web/Progressive_web_apps/Guides/Best_practices)、[WebKit: Designing Websites for iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)。Accessibility 相关项不在本轮范围（2026-12-30 决定）。
> 第一批（1–6）为手机端视觉「去桌面化」，优先于第二批；第二批保留原 HIG 对照小项。序号为建议顺序。

### 第一批：手机端视觉去桌面化（优先）

1. **精简常驻栏（收益最大）**：顶栏单行化并在向下滚动时收起、向上滚动回来（Chrome：固定/粘性栏保持单行、<12% 视口高度、不要叠多条）；底部只留主输入栏，把模型选择、工具行、`1.2K tok · 缓存命中 0%` 统计收进「更多」/底部 sheet 或折叠；保留镜像运行行但压缩。
2. **消息与过程区降密度**：回答底部常驻操作行（复制/赞踩/分享/数据库/时间）默认隐藏，长按或选中后以 context menu/底部 sheet 出现；上下文注入、思考、运行命令默认折叠为「处理过程 · N 步」摘要行，点开再展开。
3. **设置与弹层改原生范式**：手机端设置改 grouped list + 子页钻取（Stack Drill Down：推入视图、滑动返回、history 同步）；选项选择用底部 sheet；合并暂缓 15（底部弹层化：grabber、中/大 detent、下滑关闭 + 显式关闭按钮、单弹层、未保存确认）、17（返回键历史栈）、原排期 9（设置入口与上下文选项）。
4. **视觉 token 收敛**：8pt 间距节奏、统一圆角层级；内容层减少/去掉毛玻璃与重阴影，材质只用于导航和控制层（HIG Materials）；字体提供「跟随系统」选项（默认仍内置主题字体，可选切换）；顶栏/大标题考虑滚动缩小。
5. **动效与手感**：弹层从触发点展开（transform-origin 对齐触发角）、sheet/滑动返回跟手（Pointer Events + rAF）、press 反馈与 hover/focus 区分、物理 easing；尊重 `prefers-reduced-motion`。
6. **PWA 壳层（需宿主配合）**：manifest/standalone、`theme-color`/`background_color`、`apple-mobile-web-app-status-bar-style`、`prefers-color-scheme`；插件侧负责 color-scheme/safe-area/页面内视觉，不直接改 dsh 宿主。按 2026-12-30 拍板，动态 manifest 与状态栏样式也列为本期必须完成项，受阻按 blocked 报告。

### 第二批：HIG 对照小项（1–6 已完成）

1. **触控热区 ≥44×44px**（Buttons / Gestures）：不改视觉尺寸，用伪元素把 oh-my-jing 手机端添加/发送/停止（32px）、提问卡展开/收起（24×24）、设置/监控控件（约 40px）与 echo-jing 触发/关闭/接受条（34/40px）的命中区扩到 44px，相邻控件留约 12px 间隔。验收：手机 e2e 补边界命中断言，不改现有布局与截图预期。
2. **反馈提示保留到用户操作**（Feedback）：echo-jing 手动失败/超时提示现 4 秒自动消失（`packages/echo-jing/client.js:535`），改为保留到用户忽略/下次触发或提供显式关闭；自动消失只留给低重要度信息。验收：`timeout-probe` / `interaction-probe`。
3. **键盘类型提示**（Virtual keyboards / Text fields）：设置页数字/步进输入补 `inputmode="numeric"`、`enterkeyhint` 等。
4. **图片灯箱缩放（暂缓 16）**：全屏媒体查看——1–4x 缩放、双击 2.5x、平移边界夹取、单击/显式关闭、不越安全区。
5. **四键会话跳转（暂缓 13）**（Layout）：上一条/下一条/回顶/回底，落点按可见带顶对齐、先 `loadOlder`，控件放拇指可达区。
6. **长会话性能（暂缓 18）**（Loading）：已先测量滚动/打开面板的 longtask 与帧耗时；实测活跃会话毛玻璃仅 1–2 个控件节点（非旧文案“38 处”），4x 节流下未触发预注册阈值，不启用子块 `content-visibility: auto` 或毛玻璃降级；后续超阈值再评估并回归滚动跟随、面板延伸与高度估算。

## 非目标

- 横屏键盘 composer 压实：不做；原「横屏多行输入展开」并入此项。
- 平板（≥768px 触屏）专项适配：暂不需要，不引入平板档。

## 未验证与风险

- DSH 版本：当前安装 `dsh --version` 为 `0.4.1-alpha.1`（2026-12-30 升级）；2027-01-02 全量 Chromium e2e 39/39（含 `ptc-smoke`），WebKit 移动子集 4/5（`mobile-stream` 既有的 completed-thinking 断言并发下偶发失败，隔离重跑 8/8；见 [测试指南](../guides/testing.md)）。常规 e2e 宿主默认固定 legacy `standard` 模式；新增 `test/ptc-smoke.mjs` 覆盖默认 `ptc` 下的输入卡/运行行/`run_code` 过程行/贴底跟随（Chromium+WebKit 9/9），但未把全量场景在 `ptc` 下复跑。宿主支持基线为 DSH 0.4（`engines.dsh` 以 [package.json](../../package.json) 为准，0.3 兼容已撤）；边界审计整改后 `dsh-chat-ux` 同场让位未运行态实测。
- Podman/nerdctl 真实 JSON 字段未验证；真实长 IME / Firefox / Safari（`@scope` 等）未实测。
- 系统监控多个 embedded 子代理同时打开的资源占用未实机验证。
- 文档检查脚本不校验标题锚点、外部链接、非 Markdown 引用；外链/真实页面观感仍需人工验收。

## 可选后续（未拍板）

- 桌面角色包：工坊（场景勾选/裁剪）/ 跟随模型；聊天与输入：chat-files、row-skip、message-actions；`composer-markdown` 草稿 Markdown/公式原位渲染评估；QueueDock textarea。
- 升级 DSH 时继续按 [chat-dom-contract.md](../reference/chat-dom-contract.md) 复核 `apply(ctx, pluginConfig)`、插件声明与新迁移指南。

## 文档地图

- 功能说明：[docs/features/](../features/)；参考与契约：[docs/reference/](../reference/)；测试指南：[docs/guides/testing.md](../guides/testing.md)；归档：[docs/archive/](../archive/)；总索引：[docs/README.md](../README.md)。
