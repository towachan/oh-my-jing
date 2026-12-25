# 归档：补充信息泛化与系统监控整合（2026-12-26）

- 结果：把原独立只读监控面板整合为 `oh-my-jing` Host Node 采集 + React「系统监控」视图（`071783c` 起），补齐监控设置开关/主题/字号/通用传感器/配置化；补齐信息按 source 通用分组并支持来源显示与工具图标规则配置（`7764d5c`、`b7027b0`、`0a82c27`）；新增 AGENTS 泛化/通用/配置化原则（`f83165a`）；清理私有仓库名与旧来源特指（`f6bdc9d`）。
- 会话：`session-4c28f0f2-87ae-4ac8-bb42-117d7fc7d852`（oh-my-jing）
- 遗留：旧 Flask 监控服务/9091/UFW 由 dev-server-setup 收尾；旧历史库未迁移；Podman/nerdctl、DSH 0.4 运行态、手机窄屏未实机验证；M6/M4 可选功能暂缓。详见 `.dsh/handoff.md` 与 `docs/testing.md` 第一百二十五至一百二十七轮。
