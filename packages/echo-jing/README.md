# Echo Jing

**Echo Jing** — DeepSeek Harness（dsh）Web GUI 的可选输入建议插件：在空输入框里手动请求一条模型生成的「下一条用户消息」建议，按 `Tab` 或点击只填入输入框，不会自动发送。

- 公开 UI 插件仓库的独立包（`packages/echo-jing`），不并入 `oh-my-jing` 主插件；单独安装、单独启停、**默认关闭**。
- 当前为第一阶段：桌面端、手动触发。自动触发与手机端支持在第二阶段实现。

> 外部依赖：DeepSeek Harness（dsh）是运行宿主（`engines.dsh: ^0.4.0-rc.1`）；辅助模型任务通过宿主提供的 `@deepseek-ai/dsh-auxiliary-model` 接入（可选，缺失时回退当前会话模型）。本包不附带第三方素材、不安装第三方运行时依赖。

## 行为与边界

- 输入卡工具行右侧有一个小按钮；仅主会话（子 agent 会话不显示该按钮与建议条）且插件启用、输入框为空、未在运行、无附件/排队时可用。点击后调用宿主的 `ctx.llm` 生成建议；生成中按钮图标变为旋转圈。同一条件满足且焦点在主会话空输入框时，按 `Ctrl+C` 也可触发（输入框有文字时不会拦截，原生复制不受影响；可在设置中改为 `off` 关闭）。
- 建议以输入卡上方的建议条显示：`Tab`（焦点在编辑器时）或点击接受，只把文本写入草稿；`×` / `Esc` 忽略。输入、切换会话、发送或关闭插件即清除并取消请求；过期的迟到结果丢弃。生成失败（超时、被截断、模型输出不可用或请求失败）时在建议条位置显示短暂提示（约 4 秒后自动消失），不再静默无反应，可直接重试。
- 只有最近一轮以 `completed` 结束且当前无进行中 turn 的会话才会生成；被中止、报错或 max-tokens 结束的轮次不生成。
- 上下文只取最近几轮的**真人 `user/message` 文本**与每轮最后一条 assistant 可见文本（`maxTurns`、`maxInputChars` 限制）；系统提示、开发者消息、工具调用/结果、reasoning、合成注入上下文与附件不发送。
- 输出约束写在提示词中（单行、≤ `maxChars`、同语言；无明确下一步输出 `NONE`）；返回超长、换行、控制字符或 `NONE` 都整条丢弃，不截断。
- 模型调用不写入会话历史、不进入 DSH 会话 token 统计；但**模型提供方会按实际 token 计费**，每次生成都会产生真实费用（访问辅助模型可能发往其他提供方）。
- 模型路由由 DSH 辅助模型任务 `input-suggestion` 控制：默认共享辅助模型最低推理档，可在插件详情页的模型设置中改为跟随当前会话主模型或固定 provider+model；辅助模型不可用时回退当前会话模型。

## 设置

自有设置页位于 DSH 设置中的 **Echo Jing**（同时显示在插件详情页），由 Host 保存到 `$DSH_HOME/echo-jing/prefs.json`（owner-only RPC `/echo-jing`，文件权限 0600）：

| 项 | 默认 | 说明 |
| --- | --- | --- |
| 启用输入建议 | `false` | 总开关；关闭时不发任何请求 |
| 建议长度上限 | `120` | 写进提示词；返回超长整条丢弃 |
| 上下文轮数 | `3` | 取最近几轮真人用户/助手对话 |
| 上下文字符预算 | `4000` | 超出时从最旧轮次裁剪 |
| 超时 | `15000` ms | 超时中止并丢弃结果 |
| 输出 token 上限 | `256` | 兼容最低推理档的 reasoning token |
| 请求换行停止 | `false` | 可选传 `stop: ["\n"]` |
| 触发快捷键 | `ctrl+c` | `ctrl+c` / `off`；仅焦点在**主会话**空输入框且可请求时触发，不拦截原生复制 |

提示词、解析与预算逻辑见 `src/context.js`；prefs 校验与原子写入见 `src/prefs.js`；turn 状态折叠见 `src/session-state.js`。

## 安装与重载

在 DSH 插件管理里添加 `packages/echo-jing` 目录（或 `plugin_manager install_bundle`，本地安装用绝对路径；不要手改 profile 的 `package.json` / `cordis.patch.yml`）。本包在 profile 以 linked 包安装：改 `client.js` 后刷新页面生效；改 `index.js` 或 `src/**` 后需重启 DSH 宿主加载。插件包还插入一个 `auxiliary-model-input-suggestion` 偏好行（`@deepseek-ai/dsh-auxiliary-model/slot`），供宿主设置页渲染模型选择。

## 开发与测试

在包目录运行（`packages/echo-jing/`）：

```bash
node --test test/*unit*.test.mjs          # 单测（纯逻辑）
node test/probe.mjs                       # 隔离 DSH + mock 模型：手动触发 → 建议条 → Tab 只填不发
node test/settings-probe.mjs              # 设置页默认关闭 → 启用保存 → 出现触发按钮
node test/gate-probe.mjs                  # 被中止的轮次不触发、不调用模型
node test/timeout-probe.mjs               # 超时取消（上游请求中止）且不显示迟到建议
node test/interaction-probe.mjs           # Esc 忽略、输入清除并中止、点击接受、条上 Esc、失败提示与重试
node test/shortcut-probe.mjs              # Ctrl+C 在空输入框触发、有文字时不触发
```

e2e probe 需要先在 `test/` 安装开发依赖（`cd test && pnpm install`，Playwright `1.63.0`，仅开发/测试可选，不随插件运行）；隔离 DSH 与 mock 模型由 `test/dsh-host.mjs`、`test/mock-llm.mjs` 提供，临时产物写仓库根 `.dsh/tmp/echo-jing-e2e/`（本地忽略）。当前未做自动触发、手机端、自动 token 计量或更细的 UI 测试。

## 许可

代码采用 MIT（见 [LICENSE](LICENSE)）。
