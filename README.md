# oh-my-jing

**Oh My Jing** — DeepSeek Harness（dsh）Web GUI 的主题与界面增强插件：以主题与配色、字体排版、聊天与输入增强为核心，另提供会话补充信息、系统监控、本地桌面角色包与手机端适配等可选能力。

> 项目参考 [dsh-claude-style](https://github.com/Nwflower/dsh-claude-style) 的架构与功能设计自建；聊天区动效与角色包模型均参考其 MIT 部分并重写/改写；未搬用其非 MIT 代码与素材。详见 [NOTICE.md](NOTICE.md)。

## 能力概览

- **主题与视觉（核心）**：三套内置配色 + Host 外部主题（JSON 管理、`@scope` customCss、可视化编辑器/实时预览）、明暗主题、字体排版与运行行/底栏/气泡/代码块样式；内置三款 OFL 字体子集（默认正文 `Sarasa Mono SC`、界面 `Noto Sans SC`、代码 `Fira Code`，Host 同源路由 `/oh-my-jing/fonts/` 供手机使用）；见 [字体](docs/features/fonts.md)、[主题与视觉](docs/features/theme.md)、[配色/token](docs/reference/palettes.md)。
- **聊天与输入（核心）**：滚动跟随、思考折叠/流式窗口、消息入场、回答首行定位、过程组/问题卡重绘、输入框胶囊与光标动画；见 [聊天区](docs/features/chat.md)、[输入框](docs/features/composer.md)、[DOM 契约](docs/reference/chat-dom-contract.md)。
- **可选扩展模块**：会话补充信息（Host `sessionActivity` 服务与 owner RPC；主会话/embedded 子代理按 source 父分组、处理中展开滚底、回答行流式输出时折叠，见 [会话补充信息](docs/features/session-activity.md)）、系统监控（Node 采集与监控 tab，见 [系统监控](docs/features/system-monitor.md)）、本地桌面角色包（本地目录/ZIP 导入，见 [角色包](docs/features/mascot-packs.md)）。
- **手机端适配**：见 [手机端](docs/features/mobile.md)。
- **设置**：10 组按「外观 / 聊天与输入 / 扩展」分类，prefs 由 Host 持久化 + 浏览器缓存/回退；见 [设置与偏好](docs/features/settings.md)。

## 快速开始 / 重载

在 DSH 插件管理里添加本目录（或 `plugin_manager install_bundle`，本地安装须用绝对路径；不要手改 profile 的 `package.json` / `cordis.patch.yml`）。本插件在 profile 以 linked 包安装：改客户端 `client.js` 后刷新页面即可生效；改 `index.js` 或 `src/**` 后需重启 DSH 宿主加载。同一时刻只启用一个主题插件。

## 外部依赖与运行环境

本项目是第三方社区插件，与 DeepSeek / DSH 官方无隶属或背书关系；DeepSeek Harness 仅是运行所需的宿主。本插件自身零第三方 npm 运行时依赖，下列外部工具/服务均为第三方提供（非本项目提供、不是本项目产物），按需安装并遵守各自许可。表中版本为核对环境（2026-12-27）记录，仅代表核对环境、不是最低要求：

| 外部组件 | 用途 | 是否必需 | 官方链接 | 版本 / 约束 |
| --- | --- | --- | --- | --- |
| DeepSeek Harness（dsh） | 宿主 Web GUI 与插件运行环境 | 必需 | <https://github.com/deepseek-ai/deepseek-harness> | DSH 0.4（精确 SemVer 范围以 [package.json](package.json) 的 `engines.dsh` 为准）；运行态验证版本与守卫测试见 [测试指南](docs/guides/testing.md) 与 [chat-dom-contract.md](docs/reference/chat-dom-contract.md) |
| Node.js | 宿主与构建/测试脚本运行时（本项目需内置 `node:sqlite`） | 必需（随宿主 DSH 提供） | <https://nodejs.org/> | 约束随宿主 DSH 的 `engines.node`（当前 DSH 包为 `^24.22.3` 或 `>=26.13.1`）；核对环境 `v24.23.0` |
| Playwright（Chromium/WebKit） | e2e 测试与录屏 | 可选（仅开发/测试） | <https://playwright.dev/> | `1.63.0`（[test/package.json](test/package.json)、[pnpm-lock.yaml](test/pnpm-lock.yaml)）；浏览器二进制/系统库由 Playwright 安装，版本未固定 |
| pnpm / npm / npm registry | 安装测试依赖、执行脚本命令与获取参考插件 | 可选（仅开发/测试） | <https://pnpm.io/>、<https://docs.npmjs.com/> | 核对环境 pnpm `12.18.0`、npm `11.21.3` |
| ffmpeg | 对照视频合成与抽帧；Playwright `recordVideo` 自带或系统 ffmpeg | 可选（仅开发/测试） | <https://ffmpeg.org/> | 核对环境系统 `7.1.6`；Playwright 缓存自带版本未固定，详见 [测试指南](docs/guides/testing.md) |
| fonttools（`pyftsubset`） | 重新生成内置字体子集 | 可选（仅维护字体时） | <https://fonttools.readthedocs.io/en/latest/> | 未验证（核对环境未安装）；步骤见 [字体](docs/features/fonts.md) |
| dsh-chat-ux | 同场检测后让位的外部插件（不作为依赖安装） | 可选（仅在已安装时交互） | <https://github.com/alm-allen/dsh-chat-ux> | 未固定（仅行为让位） |

系统监控用到的可选系统工具（Docker/Podman/nerdctl、systemd/journalctl、`/proc`、`/sys/class/hwmon`、`getconf`）见 [系统监控](docs/features/system-monitor.md)。设计参考、致谢项目与内置字体资产的归属和许可见 [NOTICE.md](NOTICE.md) 与文末「鸣谢」；它们同样不是本项目的运行依赖或官方背书。

## 文档入口

- 总索引：[docs/README.md](docs/README.md)
- 计划与当前状态：[docs/plans/plan.md](docs/plans/plan.md)、[测试指南与基线](docs/guides/testing.md)
- 功能文档：[docs/features/](docs/features/)；术语：[docs/reference/ui-glossary.md](docs/reference/ui-glossary.md)

## 工程结构与开发

- `theme.config.js` + `themes/<id>.js`：唯一主题配置源（字体方案、共享 `design.defaults`、各主题名称/配色/样式/SVG）；改后运行 `node scripts/build-client.mjs`（`--check` 防漂移）。
- `client.js`：客户端单文件 bundle（主题、聊天功能组、设置页、角色、监控等）。
- `index.js` + `src/`：Host 半边（角色路由、session-activity 服务/RPC/存储与 turn 归属、系统监控、prefs、themes）。
- `docs/`：按 `features/`、`reference/`、`guides/`、`plans/`、`archive/` 分类，见 [docs/README.md](docs/README.md)；`test/`：隔离 DSH + mock LLM + Playwright e2e。
- 常用检查：`node scripts/build-client.mjs --check`、`node --test test/*unit*.test.mjs`；e2e 用法与当前基线见 [测试指南](docs/guides/testing.md)。

## 许可

本项目代码采用 MIT（见 [LICENSE](LICENSE)）。第三方署名与许可、角色包来源许可边界见 [NOTICE.md](NOTICE.md)：本仓库**不打包**任何第三方角色素材，桌面角色仅由用户本地导入自用并遵守来源许可。

## 鸣谢

以下均为外部第三方项目或资产（非本项目提供，本项目与它们无隶属或官方背书关系）；参考类项目不是本插件依赖，也不随插件安装；内置字体为已随仓库分发的 OFL 1.1 资产，许可见 [NOTICE.md](NOTICE.md)。

- [dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)（MIT，© 2026 Nwflower）：架构、功能清单、聊天区动效与角色包模型参考。
- [dsh-chat-ux](https://github.com/alm-allen/dsh-chat-ux)（MIT，© 2026 Alm）：chat-fold / chat-reveal / chat-send / chat-follow 行为上游。
- [dsh-web-mobile](https://github.com/mexiaosqwq/dsh-web-mobile)（MIT，© 2026 mexiaosqwq）：手机端适配机制参考（viewport / 安全区、visualViewport 可见带、提问卡全屏、运行行进阶、DOM 契约与变异自检等思路）；未搬用其代码，原版仅支持宿主 `<0.4.0`，本项目按 DSH 0.4 重新实现。
- [Sarasa Gothic](https://github.com/be5invis/Sarasa-Gothic)（SIL OFL 1.1，© 2015–2025 Renzhi Li / Belleve Invis 及贡献者）：内置 `Sarasa Mono SC` 的 GB2312 + 拉丁与标点子集（Regular/Bold），许可见 [NOTICE.md](NOTICE.md)。
- [Fira Code](https://github.com/tonsky/FiraCode)（SIL OFL 1.1，© 2014 The Fira Code Project Authors）：内置官方可变字体 WOFF2（代码字体）。
- [Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC)（SIL OFL 1.1，© 2014–2021 Adobe / Google）：内置可变字体子集（GB2312 + 拉丁与符号，字重 100–900，界面/正文无衬线）。
- [Transitions.dev](https://transitions.dev/)（© 2026 Jakub Antalik）：文字状态切换与数字滚动等动效模式参考（外部参考，非依赖；许可与出处见 [NOTICE.md](NOTICE.md)）。
- 详细版权与许可声明见 [NOTICE.md](NOTICE.md)。
