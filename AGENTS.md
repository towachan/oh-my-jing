# AGENTS.md — oh-my-jing 仓库约定

本文件是仓库级约定，适用于 `packages/` 下的插件包；与更高优先级规则并存时，以更具体、更严格者为准。

## 仓库结构

- 轻量 monorepo（无 workspace 工具）：每个公开 UI 插件是 `packages/<name>/` 下的独立包，自带 `package.json`、`README.md`、`docs/` 与测试；当前包含 `packages/oh-my-jing` 与 `packages/echo-jing`（可选输入建议，默认关闭）。
- 各包宿主支持范围以该包 `package.json` 的 `engines.dsh` 为唯一来源；新增可选功能（尤其主动计费模型调用、外发数据）须默认关闭、配置化，并在设置与文档中说明数据范围与费用，经用户拍板后记录决策。
- 不把新插件并入已有包；共享内容等出现第二个使用方后再评估抽取。

## 定位与边界（packages/oh-my-jing）

- **定位**：DSH Web GUI 的主题与界面增强插件；主题/配色/字体与聊天、输入增强是核心，会话补充信息、系统监控、本地桌面角色包、手机端适配是可选能力。
- **支持版本**：以该包 `package.json` 的 `engines.dsh` 为唯一来源（0.4 基线，不再声明 0.3 兼容）。
- **边界**：默认不发起主动计费的模型调用、不向外部服务发送数据。

## UI 术语（讨论/修改 packages/oh-my-jing UI 前先读）

- **UI 区域与组件的规范名称、用户口语别名、对应 DOM/代码锚点统一写在 [packages/oh-my-jing/docs/reference/ui-glossary.md](packages/oh-my-jing/docs/reference/ui-glossary.md)**（唯一术语来源）。
- 用户说「运行行」「过程区」「过程行」「输入框」「底栏」「子agent那里」「角色」「光标」等口语时，先按术语表映射到规范名称与锚点，再定位代码/写方案，不要凭旧印象猜。
- 例如：默认真实可见的「运行行」= **镜像运行行** `[data-dsh-jing-composer-status]`（不是过程行里的命令行，也不是被隐藏的宿主 `[data-chat-running]`）；「过程区」= **过程组** `[data-step-process]`；「输入框」需先区分 **输入卡 / 输入区 / 输入胶囊**；「底栏」需区分 **输入卡工具行** 与 **dock 统计栏**。
- 新增 UI 区域、自有 `data-dsh-jing-*` / `dsh-jing-*` 标记、或用户开始使用的别名时，同步更新 `packages/oh-my-jing/docs/reference/ui-glossary.md`；精确 DOM 契约仍写 `packages/oh-my-jing/docs/reference/chat-dom-contract.md`，功能说明写 `packages/oh-my-jing/docs/features/`。

## 文档入口

- 功能索引：[packages/oh-my-jing/README.md](packages/oh-my-jing/README.md) → `packages/oh-my-jing/docs/features/`；计划/测试：[packages/oh-my-jing/docs/plans/plan.md](packages/oh-my-jing/docs/plans/plan.md)、[packages/oh-my-jing/docs/guides/testing.md](packages/oh-my-jing/docs/guides/testing.md)。

## 设计原则

- 设计和落地功能时应考虑泛化、通用和配置化，不要把能力做成只服务单一来源、单一场景的专属功能；确需特例时说明边界，并尽量用配置代替硬编码。
