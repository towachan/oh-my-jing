# oh-my-jing

**Oh My Jing** — DeepSeek Harness（dsh）Web GUI 的鲸主题插件：主题与配色、聊天区滚动/折叠/动效、输入框重绘、会话补充信息、系统监控、本地桌面角色包与手机端适配。

> 项目参考 [dsh-claude-style](https://github.com/Nwflower/dsh-claude-style) 的架构与功能设计自建；聊天区动效与角色包模型均参考其 MIT 部分并重写/改写；未搬用其非 MIT 代码与素材。详见 [NOTICE.md](NOTICE.md)。

## 能力概览

- **主题与视觉**：三套内置配色 + Host 外部主题（JSON 管理、`@scope` customCss、可视化编辑器/实时预览）、明暗主题、字体排版与运行行/底栏/气泡/代码块样式；内置三款 OFL 字体子集（默认正文 `Sarasa Mono SC`、界面 `Noto Sans SC`、代码 `Fira Code`，Host 同源路由 `/oh-my-jing/fonts/` 供手机使用）；见 [字体](docs/features/fonts.md)、[主题与视觉](docs/features/theme.md)、[配色/token](docs/reference/palettes.md)。
- **聊天与输入**：滚动跟随、思考折叠/流式窗口、消息入场、回答首行定位、过程组/问题卡重绘、输入框胶囊与光标动画；见 [聊天区](docs/features/chat.md)、[输入框](docs/features/composer.md)、[DOM 契约](docs/reference/chat-dom-contract.md)。
- **补充信息**：Host `sessionActivity` 服务与 owner RPC；主会话/embedded 子代理按 source 父分组、处理中展开滚底、回答开始输出即折叠；见 [会话补充信息](docs/features/session-activity.md)。
- **系统监控、桌面角色与手机端**：Node 采集与监控 tab；本地目录/ZIP 角色包；移动端适配；见 [系统监控](docs/features/system-monitor.md)、[角色包](docs/features/mascot-packs.md)、[手机端](docs/features/mobile.md)。
- **设置**：10 组按「外观 / 聊天与输入 / 扩展」分类，prefs 由 Host 持久化 + 浏览器缓存/回退；见 [设置与偏好](docs/features/settings.md)。

## 快速开始 / 重载

在 DSH 插件管理里添加本目录（或 `plugin_manager install_bundle`，本地安装须用绝对路径；不要手改 profile 的 `package.json` / `cordis.patch.yml`）。本插件在 profile 以 linked 包安装：改客户端 `client.js` 后刷新页面即可生效；改 `index.js` 或 `src/**` 后需重启 DSH 宿主加载。同一时刻只启用一个主题插件。

## 文档入口

- 总索引：[docs/README.md](docs/README.md)
- 计划与当前状态：[docs/plans/plan.md](docs/plans/plan.md)、[测试指南与基线](docs/guides/testing.md)
- 功能文档：[docs/features/](docs/features/)；术语：[docs/reference/ui-glossary.md](docs/reference/ui-glossary.md)
- 决策/交接：[.dsh/DECISIONS.md](.dsh/DECISIONS.md)、[.dsh/handoff.md](.dsh/handoff.md)

## 工程结构与开发

- `theme.config.js` + `themes/<id>.js`：唯一主题配置源（字体方案、共享 `design.defaults`、各主题名称/配色/样式/SVG）；改后运行 `node scripts/build-client.mjs`（`--check` 防漂移）。
- `client.js`：客户端单文件 bundle（主题、聊天功能组、设置页、角色、监控等）。
- `index.js` + `src/`：Host 半边（角色路由、session-activity 服务/RPC/存储与 turn 归属、系统监控、prefs、themes）。
- `docs/`：按 `features/`、`reference/`、`guides/`、`plans/`、`sessions/`、`archive/` 分类，见 [docs/README.md](docs/README.md)；`test/`：隔离 DSH + mock LLM + Playwright e2e；`.dsh/`：决策与交接（不进公开包）。
- 常用检查：`node scripts/build-client.mjs --check`、`node --test test/*unit*.test.mjs`；e2e 用法与当前基线见 [测试指南](docs/guides/testing.md)。

## 许可

本项目代码采用 MIT（见 [LICENSE](LICENSE)）。第三方署名与许可、角色包来源许可边界见 [NOTICE.md](NOTICE.md)：本仓库**不打包**任何第三方角色素材，桌面角色仅由用户本地导入自用并遵守来源许可。

## 鸣谢

- [dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)（MIT，© 2026 Nwflower）：架构、功能清单、聊天区动效与角色包模型参考。
- [dsh-chat-ux](https://github.com/alm-allen/dsh-chat-ux)（MIT，© 2026 Alm）：chat-fold / chat-reveal / chat-send / chat-follow 行为上游。
- [dsh-web-mobile](https://github.com/mexiaosqwq/dsh-web-mobile)（MIT，© 2026 mexiaosqwq）：手机端适配机制与排期调研参考（viewport / 安全区、visualViewport 可见带、提问卡全屏、运行行进阶、DOM 契约与变异自检等思路）；未搬用其代码，原版仅支持宿主 `<0.4.0`，本项目按 DSH 0.4 重新实现。
- [Sarasa Gothic](https://github.com/be5invis/Sarasa-Gothic)（SIL OFL 1.1，© 2015–2025 Renzhi Li / Belleve Invis 及贡献者）：内置 `Sarasa Mono SC` 的 GB2312 + 拉丁与标点子集（Regular/Bold），许可见 [NOTICE.md](NOTICE.md)。
- [Fira Code](https://github.com/tonsky/FiraCode)（SIL OFL 1.1，© 2014 The Fira Code Project Authors）：内置官方可变字体 WOFF2（代码字体）。
- [Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC)（SIL OFL 1.1，© 2014–2021 Adobe / Google）：内置可变字体子集（GB2312 + 拉丁与符号，字重 100–900，界面/正文无衬线）。
- Transitions.dev（© 2026 Jakub Antalik）：文字状态切换与数字滚动等动效模式参考。
- 详细版权与许可声明见 [NOTICE.md](NOTICE.md)。
