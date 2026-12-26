# 归档：Host 设置持久化、监控移动端与收尾（2026-12-26）

- 结果：用户设置迁到 Host `$DSH_HOME/oh-my-jing/prefs.json`（owner-only `/oh-my-jing/prefs` GET/PATCH/PUT、29 键 schema、localStorage 缓存/pending/迁移/聚焦回读），既有 e2e 统一走 `test/prefs-helper.mjs`；提交 `b874b79` + Post-flight 修正 `800afa4`。
- 结果：`session-activity` 自动展开父分组滚到底部（`c8a5311`）；系统监控移动端单列/32px 触控/横屏/表格内部滚动，并新增 `test/system-monitor-mobile.mjs` 18/18（`9586592`）。
- 验证：用户重启 DSH 宿主后确认改配置手机端能同步、系统监控显示正常；`$DSH_HOME/oh-my-jing/prefs.json` 已生成（mode 600）。
- 会话：`session-4c28f0f2-87ae-4ac8-bb42-117d7fc7d852`（oh-my-jing）
- 遗留：主题 B（外部主题 JSON/导入 UI、customCss/可视化编辑器）仍仅设计文档；旧监控历史未迁移；DSH 0.4 运行态、Podman/nerdctl、真实 IME/Firefox/Safari 未实测。详见 `.dsh/handoff.md` 与 `docs/archive/testing/2026-12.md` 第一百三十四至一百三十七轮。
