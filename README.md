# dsh-cetacean-ui

DeepSeek Harness（dsh）Web GUI 的鲸豚主题插件：**层 1 原生主题（`ctx.theme.overrideTokens`）起步，按需叠加层 2 的 CSS/DOM 外观覆盖**。

- 参照 `dsh-claude-style` 的架构与功能清单自建；不搬用其非 MIT 代码与素材。
- 调研与规划：[docs/dsh-claude-style-reference.md](docs/dsh-claude-style-reference.md)、[docs/plan.md](docs/plan.md)
- 决策记录：[.dsh/DECISIONS.md](.dsh/DECISIONS.md)

## 当前状态

M1 最小可装载骨架：

- `package.json` 声明 `dsh.bundle.patch` 与 `dsh.client`（`platform: "web"`）；版本约束写在顶层 `engines.dsh`。
- `cordis.patch.yml` 插入 `ui-skin-cetacean` 一行；`index.js` 是空 host 入口壳。
- `client.js` 使用 `window.__ModuleLoader__.load` 注册客户端模块，经 `ctx.theme.overrideTokens` 覆写一组主题令牌（占位配色，待配色方案确定后替换）。
- `locale/zh.json`、`locale/en.json` 提供插件标题与描述；`icon.svg` 为原创鲸豚图标。

## 本地安装与重载

本地目录安装须用绝对路径，经插件管理的「添加插件」或 `plugin_manager` 的 `install_bundle` 完成；不要手改 profile 的 `package.json` 或 `cordis.patch.yml`。

改盘后重复 `install_bundle` 返回 `already-installed` 不重载；用 `set_plugin` 对已安装行重新启用（重组）或等 Client HMR 推送。

同一时刻只启用一个主题：启用本插件前先禁用其他主题插件（如 `dsh-claude-style`），避免两套主题样式互相覆盖。

## 许可边界

本插件代码原创，采用 MIT。参考仓库中不属于 MIT 的部分（Sodium 渲染引擎、Anthropic 字体、Clawd/Deepy/鲸娘素材、Gemini 预览与索引、品牌/厂商图形等）不得搬入；聊天区滚动动画若移植自 `dsh-chat-ux`（MIT）须保留其版权与许可声明。
