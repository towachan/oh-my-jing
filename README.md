# oh-my-jing

**Oh My Jing** — DeepSeek Harness（dsh）Web GUI 的鲸主题插件：三套配色 + 扁平玻璃外观 + 聊天区滚动/折叠/动效 + 输入框重绘 + 本地桌面角色包 + 手机端适配。

> 项目参考 [dsh-claude-style](https://github.com/Nwflower/dsh-claude-style) 的架构与功能设计自建；聊天区各类动效与角色包模型均参考其 MIT 部分并重写/改写；未搬用其非 MIT 代码与素材。详见 [NOTICE.md](NOTICE.md)。

## 文档

- 文档总索引：[docs/README.md](docs/README.md)
- UI 术语与组件名（口语 ↔ 规范名称 ↔ DOM 锚点）：[docs/ui-glossary.md](docs/ui-glossary.md)
- 规划与历史：[docs/plan.md](docs/plan.md)
- 主题 B（B1 外部主题 Host/JSON 管理 + B2 scoped customCss 与可视化编辑/预览）已实现：[docs/theme-b-plan.md](docs/theme-b-plan.md)
- Host 设置持久化 + 设置页分类 tab：[docs/prefs-host-plan.md](docs/prefs-host-plan.md)
- 测试设施与各轮验证：[docs/testing.md](docs/testing.md)
- 配色/token 精确值：[docs/palettes.md](docs/palettes.md)
- 宿主 DOM 契约：[docs/chat-dom-contract.md](docs/chat-dom-contract.md)
- 决策记录：[.dsh/DECISIONS.md](.dsh/DECISIONS.md)

## 功能

各功能的完整说明拆到 `docs/features/`，本表只做索引：

| 功能 | 一句话说明 | 详细文档 |
| --- | --- | --- |
| 主题与视觉 | 三套内置配色（深海蓝/星界紫/夜曲蓝）+ Host 外部主题（B1 JSON 管理；B2 `@scope` customCss、可视化表单/JSON 双视图与实时预览）、暗色真黑+微光点阵线绘、浅色淡彩画布+白瓷玻璃、扁平化（2px 顶部光条/零模糊投影/1px 实线）、用户气泡暖金角标、Dark Hybrid 代码块、运行行/底栏动态配色；配色/明暗/字体/主题样式集中 `theme.config.js` + `themes/<id>.js`（共享设计默认值 `design.defaults` + 主题级 `design` 覆盖；`node scripts/build-client.mjs` 内联，新增主题只改配置） | [docs/features/theme.md](docs/features/theme.md)、[docs/palettes.md](docs/palettes.md) |
| 聊天区动效 | chat-follow 滑入跟随、chat-fold/思考折叠、chat-wait 运行行、chat-send/reveal/anchor、过程组摘要、长消息折叠、提问卡片重绘、process-column | [docs/features/chat.md](docs/features/chat.md)、[docs/chat-dom-contract.md](docs/chat-dom-contract.md) |
| 输入框重绘 | 范围（首页/对话/全部，对话范围含右侧栏 embedded 子代理窗口）、底部间距、内联胶囊与双主按钮避让、工具栏与统计合并布局、底栏推理等级/上下文/缓存命中/tok/s 动态着色、**光标滑动动画**（跟随滑动/直接跳到、竖线/方块、原生/发送按钮/暖金/次文字颜色） | [docs/features/composer.md](docs/features/composer.md) |
| 会话补充信息（已整合） | Host `sessionActivity` 服务 + 自有 JSON + owner RPC（32KiB/条、500条/1MiB、按 source 公平淘汰、单调 revision + `unchanged` 短包）；主会话/embedded 子代理会话每轮过程区下方补充信息行（主会话右上角会话面板不再重复显示）（过程行样式、默认折叠、按 `turn` 归属；按 source 通用分组，分组标签/图标在设置页「补充信息 → 来源显示配置」按 source 配置，未配置显示 `<source>（N）`；子条目图标按「可选 `item.icon` → 设置页工具图标规则（精确/尾 `*` 前缀）→ 下落回 bolt」解析；处理中自动展开、回答开始输出即折叠、子行默认折叠、父分组 280px 内部滚动，无过程组轮次有兜底）；任意生产方通过 `sessionActivity.upsert` 写入 | [docs/features/session-activity.md](docs/features/session-activity.md) |
| 桌面角色（M6 首版） | 本地目录/ZIP 导入（支持 aboutme-pets `pets/<name>` 与标准 manifest/actions 包）、大图集导入期转 160×200×10 列 WebP、宿主存储、输入卡上方 canvas 播放（idle/thinking/点击/拖拽；单只跟随活动输入卡，含右侧栏 embedded 子代理输入卡）；**不内置素材、发现角色/Gemini 自动下载不做** | [docs/mascot-packs.md](docs/mascot-packs.md) |
| 系统监控（通用 System Monitor） | Node Host 采集器（`/oh-my-jing/monitor/api/{snapshot,history,processes,journal}`，owner 鉴权、只读、无第三方依赖、`node:sqlite` 历史；通用 hwmon 传感器扫描、可配置容器运行时/采样参数）；「对话 / 轨迹」旁新增「系统监控」React tab（主机/通用传感器/CPU/内存/磁盘/网络/服务/进程/日志/容器，主题 token + Canvas 亮暗重绘，composer overlay 布局）；左侧栏不可点击迷你状态条；插件设置第 8 组含「启用系统监控」「启用 journalctl 日志」两个开关（默认都关闭）与「关注的服务前缀」（默认空=全部）（日志开关说明 systemd-journal/adm 组权限与 user journal 回退）；监控 tab 激活时隐藏输入卡；字体/配色/背景跟随主题与自定义字体；`themeEnabled=false` 仍可用；窄屏单列/32px 触控/表格内部滚动/横屏紧凑已适配并有移动 e2e；通用命名，不依赖主机名 | [docs/features/system-monitor.md](docs/features/system-monitor.md) |
| 手机端适配 | 面板/输入卡对齐、安全区、32px 触控、过程条目紧凑、横屏紧凑、运行态面板贴运行行、390 设置页；角色在手机端隐藏 | [docs/features/mobile.md](docs/features/mobile.md) |
| 字体与排版 | 字体风格（跟随 DSH/衬线/楷体）与正文/界面/代码自定义字体栈、白名单归一化、theme off 回退 | [docs/features/fonts.md](docs/features/fonts.md) |
| 设置与偏好 | 9 个设置分组（按「外观 / 聊天与输入 / 扩展」3 个 tab 展示）、Host `$DSH_HOME/oh-my-jing/prefs.json` 主存 + localStorage 缓存/回退/迁移、差量热更新、主题总开关回退 | [docs/features/settings.md](docs/features/settings.md) |

## 工程结构

- `theme.config.js` + `themes/*.js`：唯一主题配置源。`theme.config.js` 放公共字体方案/共享设计参数 `design.defaults`/默认主题/主题顺序并 import 各主题；每个 `themes/<id>.js` 放一套主题的名称/swatch/种子/明暗基础色/主题样式变量与 SVG，并可用可选 `design` 只覆盖共享参数。改后运行 `node scripts/build-client.mjs`（`--check` 防漂移），再刷新页面。
- `client.js`：主题样式、聊天功能组、设置页、手机端、角色播放器、系统监控 React 视图与侧栏迷你条（单文件 bundle，经 `window.__ModuleLoader__.load` 注册；`theme.config.js` 内联在其中）。
- `index.js` + `src/session-activity/`：宿主半边，提供本地角色包存储路由 `/oh-my-jing/mascots`（GET/POST/DELETE，owner 鉴权、白名单校验、`$DSH_HOME/oh-my-jing/mascots/<id>/`），整合的会话补充信息服务 / owner-only RPC `/session-activity` / 自有 JSON 存储与 Turn 归属计算（`$DSH_HOME/state/session-activity/`），以及系统监控 Node 采集器与 `/oh-my-jing/monitor` owner-only 只读路由（历史 DB：`$DSH_HOME/oh-my-jing/monitor/history.sqlite3`）。
- `locale/`、`icon.webp`、`cordis.patch.yml`、`package.json`（`dsh.bundle.patch` + `dsh.client.platform: "web"`）。
- `docs/`：功能文档、计划、测试、配色、DOM 契约；`test/`：隔离真实 DSH + mock LLM + Playwright e2e；`.dsh/`：决策与交接（不进公开包）。

## 安装与重载

在 DSH 插件管理里添加本目录（或 `plugin_manager install_bundle`，本地安装须用绝对路径；不要手改 profile 的 `package.json` / `cordis.patch.yml`）。本插件在 profile 以 linked 包安装，`dsh-hmr` 会纳入 linked 源码：改完保存后刷新页面即可生效，无需重复安装。同一时刻只启用一个主题（启用本插件前先禁用其他主题插件）。

## 许可

本项目代码采用 MIT（见 [LICENSE](LICENSE)）。第三方署名与许可、aboutme-pets/crosspet 的本地角色包许可边界见 [NOTICE.md](NOTICE.md)：本仓库**不打包**任何第三方角色素材，桌面角色仅由用户本地导入自用并遵守来源许可。

## 鸣谢

- [dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)（MIT，© 2026 Nwflower）：架构、功能清单、聊天区动效与角色包模型参考。
- [dsh-chat-ux](https://github.com/alm-allen/dsh-chat-ux)（MIT，© 2026 Alm）：chat-fold / chat-reveal / chat-send / chat-follow 行为上游。
- Transitions.dev（© 2026 Jakub Antalik）：文字状态切换与数字滚动等动效模式参考。
- 详细版权与许可声明见 [NOTICE.md](NOTICE.md)。
