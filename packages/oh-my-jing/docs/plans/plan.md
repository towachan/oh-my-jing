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

- 手机端暂缓项：13 四键会话跳转、15 底部弹层化、16 图片灯箱缩放、17 返回键历史栈、18 长会话性能评估（后续再做）。
- 手机端 19 剩余项（全量历史依赖补登、全量变异自检）按需。
- 真机验收仍待人工：真实 iOS/Android 键盘与安全区（清单见 [测试指南](../guides/testing.md#手机真机验收)）。
- 无强制待办。

## 非目标

- 横屏键盘 composer 压实：不做；原「横屏多行输入展开」并入此项。
- 平板（≥768px 触屏）专项适配：暂不需要，不引入平板档。

## 未验证与风险

- DSH 版本：当前安装 `dsh --version` 为 `0.4.1-alpha.1`（2026-12-30 升级）；该版本下全量 Chromium e2e 33/33 通过（`0.4.0-rc.2` 同样 33/33），WebKit 移动子集本轮未复跑（见 [测试指南](../guides/testing.md)）。隔离 e2e 宿主固定 legacy `standard` 模式，alpha 默认 `ptc` 模式下 oh-my-jing 的界面未单独 e2e。宿主支持基线为 DSH 0.4（`engines.dsh` 以 [package.json](../../package.json) 为准，0.3 兼容已撤）；边界审计整改后 `dsh-chat-ux` 同场让位未运行态实测。
- Podman/nerdctl 真实 JSON 字段未验证；真实长 IME / Firefox / Safari（`@scope` 等）未实测。
- 系统监控多个 embedded 子代理同时打开的资源占用未实机验证。
- 文档检查脚本不校验标题锚点、外部链接、非 Markdown 引用；外链/真实页面观感仍需人工验收。

## 可选后续（未拍板）

- 桌面角色包：工坊（场景勾选/裁剪）/ 跟随模型；聊天与输入：chat-files、row-skip、message-actions；`composer-markdown` 草稿 Markdown/公式原位渲染评估；QueueDock textarea。
- 升级 DSH 时继续按 [chat-dom-contract.md](../reference/chat-dom-contract.md) 复核 `apply(ctx, pluginConfig)`、插件声明与新迁移指南。

## 文档地图

- 功能说明：[docs/features/](../features/)；参考与契约：[docs/reference/](../reference/)；测试指南：[docs/guides/testing.md](../guides/testing.md)；归档：[docs/archive/](../archive/)；总索引：[docs/README.md](../README.md)。
