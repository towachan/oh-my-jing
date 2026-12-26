# 主题 B 阶段设计（外部主题 + Host 设置迁移）

> 状态：**设计稿，未落地**（2026-12-26）。A 阶段（内置主题中央配置 + 主题级 design 覆盖）已完成并推送；本文只记录主题 B 阶段方案；用户设置 Host 持久化已拆到独立文档 [docs/prefs-host-plan.md](prefs-host-plan.md) 并已实现，与主题 B 分开。
> 相关：A 阶段见 [docs/features/theme.md](features/theme.md)；当前设置说明见 [docs/features/settings.md](features/settings.md)。

## 拍板结论

- 外部主题存 **Host**：`$DSH_HOME/oh-my-jing/themes/<id>.json`，不放浏览器 localStorage。
- 设置页 **可视化主题编辑器放到 B2**；B1 只做 JSON 导入/导出/复制/文本编辑/删除。
- 主题 `customCss` 放到 **B2**；B1 只开放与内置主题相同的结构化 `styles` / `design` 覆盖。
- 用户设置从 localStorage 迁移到 Host 持久化已拆到 [docs/prefs-host-plan.md](prefs-host-plan.md)（已实现）；不依赖主题 B。
- B 阶段先写文档、不落地；实现前按 Pre-flight 流程复核。

## 当前存储现状（2026-12-26 核对）

| 数据 | 当前存放 | 说明 |
| --- | --- | --- |
| 全部用户设置/偏好 | Host `$DSH_HOME/oh-my-jing/prefs.json`，浏览器 `localStorage['oh-my-jing:prefs']` 为首屏缓存/回退 | 29 个字段；Host 主存与 localStorage 缓存/迁移见 [docs/prefs-host-plan.md](prefs-host-plan.md)。 |
| 内置主题定义 | 仓库 `theme.config.js` + `themes/<id>.js`，构建内联进 `client.js` | 开发配置；运行时不从 Host 读取。 |
| 外部主题定义 | 尚无 | B1 计划存 `$DSH_HOME/oh-my-jing/themes/<id>.json`。 |
| 用户设置 Host 持久化 | 已实现（独立） | 见 [docs/prefs-host-plan.md](prefs-host-plan.md)；与主题 B 分开。 |
| 角色包 | Host `$DSH_HOME/oh-my-jing/mascots/<id>/` | 已由 `/oh-my-jing/mascots` owner-only 路由管理；prefs 只保存选中的 pack id/开关。 |
| 系统监控历史 | Host `$DSH_HOME/oh-my-jing/monitor/history.sqlite3` | 运行数据，不是设置。 |
| 补充信息条目 | Host `$DSH_HOME/state/session-activity/` | 运行数据，不是设置。 |
| Host 运行参数 | env / DSH plugin config（`monitor.*`、`sessionActivity`） | 部署级配置，不随浏览器 UI 变化；与用户 prefs 分开。 |

## B1：Host 外部主题 + 导入/导出 UI（JSON，不含 customCss）

### Host 存储与 API

- 目录：`$DSH_HOME/oh-my-jing/themes/<id>.json`；单文件上限 256 KiB；原子写 + 文件锁/重命名；拒绝路径穿越和符号链接；只允许外部 id。
- 校验：把当前 `scripts/build-client.mjs` 的主题/设计校验抽为共享 Node 模块（如 `src/theme/schema.js`），构建脚本与 Host 共用；Host 写前校验，客户端读后再做轻量防御检查。
- 路由（owner-only）：
  - `GET /oh-my-jing/themes` → `{ schemaVersion, themes: [...], errors: [{ file, message }] }`（只返回通过校验的外部主题；坏文件进 errors 不阻断列表）。
  - `POST /oh-my-jing/themes/import` → JSON 主题（或 `{ theme }`），校验、检查 id 不与内置冲突、原子落盘，返回保存后的主题。
  - `PUT /oh-my-jing/themes/<id>` → 更新已有外部主题（id 必须匹配路径，不能改内置）。
  - `DELETE /oh-my-jing/themes/<id>` → 仅删外部文件；不存在返回 404。
- 内置 id（当前 `deepseek/gemini/kimi`，即 `theme.config.js` 的 `themes` 顺序）保留，外部 id 冲突直接拒绝并提示改名；外部主题默认排在内置之后，按导入顺序或名称排序在实现时固定一种并写文档。
- `theme.config.js` 的默认主题概念仍只指内置；用户当前选中主题仍用 prefs `palette` 保存外部 id。

### 客户端加载与切换

- 注册表 = 内置主题 + Host 外部主题；启动流程与 Host prefs 设计对齐（见 [docs/prefs-host-plan.md](prefs-host-plan.md)）：
  - 先读本地 prefs；内置主题/外部已缓存主题可先应用；未知但格式合法的 `palette` id **不能回退写回 localStorage**，保留为待解析；
  - `GET /oh-my-jing/themes` 后合并、校验、重建设置页主题列表；若当前 prefs 命中外部主题则应用；找不到再回退默认并提示（是否写回默认由实现时确定，避免误删用户选择可先保留待解析标记）。
- 首屏防闪：缓存当前选中外部主题的 JSON 快照到 localStorage（带版本/校验摘要）；启动先用缓存渲染，Host 返回后以 Host 为准；缓存缺失/失效才短暂显示默认。删除主题时清理对应缓存。
- 主题更新/同 id 替换：主题注册表加 revision/内容签名，`applyPalette` 不能只比较 id；同一 id 内容变化时重建 palette 样式、design 变量和 JS 功能组（复用 A 阶段 `designSig`/重装机制）。
- 删除当前选中主题：回退默认主题，清理自定义样式（B2）和缓存；不删除 Host 中其它主题。

### B1 设置页 UI

- 「配色方案」组合并列出内置 + 自定义主题卡片（swatch/名称来自主题配置；外部卡片有「自定义」标记）；选中仍写 prefs `palette`。
- 操作按钮（B1 范围，不做可视化编辑器）：
  - **导入 JSON**：文件选择或粘贴文本；解析→校验→显示错误或保存；
  - **导出 JSON**：当前主题（内置/外部都可）导出，便于复制改；
  - **复制为自定义**：以内置或外部主题为模板，生成新 id（用户可改）并保存；
  - **编辑 JSON**：文本编辑已有外部主题，保存前校验；
  - **删除**：仅外部主题，删除当前项时回退默认。
- 所有错误用当前语言提示；导入/保存成功立即刷新列表并应用；不改动内置主题文件。
- B1 **不实现**可视化颜色/字段编辑器、不实现 `customCss`；`customCss` 字段在 B1 校验中拒绝或忽略（实现时选一种并写明，建议 schema 预留但明确提示仅 B2 支持）。

### 测试计划（实现时）

- Host：导入合法/非法 JSON、id 冲突/路径穿越/超限、更新/删除/列表坏文件隔离、原子写、owner 鉴权。
- 客户端：内置+外部合并、未知 palette 待解析不写回、缓存快启动、同 id 更新重应用、删除回退默认、导入/导出/复制/编辑/删除 UI、错误提示。
- e2e：外部主题生效（token/CSS/design 覆盖）、主题切换/删除/重载、屏蔽非法主题不影响内置。

## B2：自定义 CSS + 可视化编辑器

### customCss

- 仅外部主题可带 `customCss`；随主题 JSON 保存，单主题上限约 64 KiB。
- 运行时只在当前激活主题且主题启用时注入 `<style id="oh-my-jing-custom-style" data-plugin="oh-my-jing">`；切成内置/其它主题、主题关闭、卸载、删除主题时清空并移除。
- 作用域与安全：
  - 规则包裹在 `@scope (body[data-oh-my-jing][data-dsh-jing-palette="<id>"]) { ... }`（实现前在目标浏览器实测 `@scope` 支持；不支持时明确禁用/提示，不可裸注入全局）；
  - 校验拒绝 `@import`、外链 `http(s)://`、`javascript:`、`<script`、`expression()`、`-moz-binding`、`behavior` 等，只允许安全的 `data:image/svg+xml`；
  - `body`/`:root`/`html` 等越界选择器由 scope 阻挡；仍声明为本地高级功能，可能覆盖布局，提供删主题/清空即可恢复。
- 客户端防御：非法/超长 `customCss` 整段忽略并 warn，不阻断主题其余部分；样式注入失败不影响主题 token/设计。

### 可视化编辑器

- 在 B1 的 JSON 编辑/复制能力之上，再提供颜色（明/暗 seed/基础色）、字体、design 各组与 customCss 的表单/预览；保存仍走同一 schema 校验和 Host 写接口。
- 实时预览：在设置页临时应用草稿（仅当前页面），取消/关闭恢复已保存主题；失败回滚。
- 后续可选：主题包 zip/分享导入导出、`extends` 模板继承；明确不纳入 B2 除非后续另拍板。

## 实施顺序与风险

1. 配置 Host 持久化独立推进（[docs/prefs-host-plan.md](prefs-host-plan.md)）；主题 B 按 B1（外部主题 JSON + UI）→ B2（customCss + 可视化编辑器）推进。
2. 主要风险：启动异步/首屏闪主题、prefs 迁移覆盖、并发写入 revision、Host 与构建校验漂移、外部主题删除时当前选中回退、B2 `@scope` 兼容与 CSS 注入面、DSH 0.4 API 未实测。
3. 主题 B1/B2 实现前需按项目规则做 Pre-flight 复核；完成后做 Post-flight 验收与全量主题/设置回归。

## 待确认（实现前）

- B1 外部主题 `customCss` 是拒绝还是忽略（推荐：schema 预留字段但保存时提示「B2 才支持」并拒绝，避免用户以为已生效）。
