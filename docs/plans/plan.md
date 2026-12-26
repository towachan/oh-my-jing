# 规划：oh-my-jing

> 活跃计划（2026-12-26）。已完成的里程碑与历史决策细节见 [历史计划归档](../archive/plan-2026-12.md)、[主题 B 记录](../archive/theme-b-plan.md)、[Host 设置记录](../archive/prefs-host-plan.md) 与 [.dsh/DECISIONS.md](../../.dsh/DECISIONS.md)；当前测试基线见 [测试指南](../guides/testing.md#当前测试基线)；接续上下文见 [.dsh/handoff.md](../../.dsh/handoff.md)。

## 当前状态

- 主题：A 阶段内置主题中央配置（`theme.config.js` + `themes/*.js` + 共享 `design.defaults`）与主题级 design 覆盖；B1 Host 外部主题 JSON 导入/导出/复制/文本编辑/删除；B2 scoped `customCss`（`@scope ... to (.dsh-jing-settings)`，词法校验与 `@scope` 降级）与可视化编辑器（颜色 + 全部 10 组 design 局部覆盖 + customCss 表单，JSON/表单双视图，独立防抖预览；字体不进入主题编辑）。
- 设置：9 组按「外观 / 聊天与输入 / 扩展」3 个 tab 展示；用户 prefs Host 持久化（`$DSH_HOME/oh-my-jing/prefs.json`，owner-only `/oh-my-jing/prefs`），localStorage 缓存/回退/迁移。
- 聊天与补充信息：chat-follow / chat-fold / chat-reveal / chat-send / chat-anchor（首行锚定留 12px 顶部间距，可用 `--dsh-jing-answer-anchor-gap` 调整）/ 思考流窗口（仅顶部渐隐）/ 过程组 / 问题卡；session-activity Host 服务 + owner RPC + JSON 存储，按 source 父分组，处理中自动展开滚底、回答开始输出即折叠，历史子会话用持久化 Session 日志回退 turn 归属。
- 输入框：重绘范围/底部间距、内联胶囊、工具栏与统计合并、底栏动态着色、光标动画。
- 其他：桌面角色包（本地目录/ZIP，不内置素材）；系统监控 Node 采集 + 系统监控 tab + 移动端适配；手机端适配；暗色/浅色主题与字体排版。
- 当前测试基线统一维护在 [测试指南](../guides/testing.md#当前测试基线)，本文件不重复抄写数字；e2e 并发 runner 与推荐并发数（Chromium 4 + WebKit 2 稳定档；6+4 速度档需重跑时序抖动用例）见同一指南。

## 未完成 / 进行中

- 无强制待办；最近交付均已由用户重启宿主后验收（主题 B2 `customCss`、历史子会话 session-activity）。

## 未验证与风险

- DSH 0.4.0-alpha.2 已上线并完成运行态全量回归（Chromium 31/31、WebKit 移动 3/3；G6 + 输入框 effort 兼容已修）；Podman/nerdctl 真实 JSON 字段；旧监控历史库未自动迁移；真实长 IME / Firefox / Safari（`@scope` 等）未实测。
- 系统监控多个 embedded 子代理同时打开的资源占用未实机验证。
- 文档检查脚本不校验标题锚点、外部链接、非 Markdown 引用；外链/真实页面观感仍需人工验收。

## 可选后续（未拍板）

- M6 工坊 / 跟随模型；M4 chat-files、row-skip、message-actions；`composer-markdown` 草稿 Markdown/公式原位渲染评估；手机端遗留（插件详情行内设置页、320 设置页、横屏多行输入、process-column 手机行高）；QueueDock textarea。
- 0.4 运行态复核已完成；后续升级 DSH 时继续按 DOM 契约复核 `apply(ctx, pluginConfig)`、插件声明与新迁移指南。

## 文档地图

- 功能说明：[docs/features/](../features/)；参考与契约：[docs/reference/](../reference/)；测试指南：[docs/guides/testing.md](../guides/testing.md)；归档：[docs/archive/](../archive/)；会话里程碑：[docs/sessions/](../sessions/)。
- 决策历史：[.dsh/DECISIONS.md](../../.dsh/DECISIONS.md)；交接：[.dsh/handoff.md](../../.dsh/handoff.md)；总索引：[docs/README.md](../README.md)。
