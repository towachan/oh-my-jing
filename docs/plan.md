# 规划：dsh-cetacean-ui

> 状态：已拍板（2026-12-24），M1 骨架已落盘并装入 `web` profile，等待用户浏览器确认。
> 2026-12-24 初稿已经洛漓 Pre-flight 复核并按复核结论修正；复核笔记见 `.dsh/review-notes/preflight-plan-and-license.md`；拍板记录见 `.dsh/DECISIONS.md`。
> 背景调研见 `docs/dsh-claude-style-reference.md`。

## 一、目标与约束

参照 `dsh-claude-style` 做一个属于自己的 DSH Web GUI 主题插件（工作区名 `dsh-cetacean-ui`，暂定包名 `dsh-cetacean-ui`）。

- 不复用参考仓库中非 MIT 的代码与素材：Sodium 引擎、Anthropic 字体、Clawd 像素蟹（含 `draw-crab.py`）、Deepy 素材、鲸娘表情、Gemini 预览图与索引、`brand/` 与 `icons/` 根目录的品牌/厂商图形（详见调研文档第三节）。
- 当前运行环境：DSH 0.3.0-rc.4，profile `web`，`DSH_HOME` 已配置；当前会话无 `cordis_inspect` 与浏览器控制工具。
- 许可默认立场：代码原创或只复用 MIT 部分（保留声明）；美术素材自绘或取得明确授权。

## 二、两条正交的决策轴

### 轴 1：技术形态

| 层 | 做法 | 收益 | 代价 / 风险 |
| --- | --- | --- | --- |
| **层 1：原生主题与挂件**（推荐起步） | `ctx.theme.overrideTokens(source, { '--dsw-alias-*': { light, dark } })` 改配色令牌；`ThemeDefinition.icons` 换图标；`ctx.slots` 挂 React 挂件；设置用宿主 `Config`（volatile 自动同步到浏览器）或 `localStorage` | 遵循 DSH 现行规范，抗升级；明暗自动跟随系统；不改宿主 DOM | 只能改配色/图标/挂载新组件，做不了整页重排与细粒度改造 |
| **层 2：CSS/DOM 外观覆盖**（按需叠加） | 参考仓库的做法：附加自己的 `<style>` 改写宿主 DOM 外观、`data-*` 根属性开关、选择器契约表、同行插件让位机制 | 能做到整页重排、像素级改造（参考仓库 50 个功能大多依赖它） | 依赖宿主 DOM 选择器，升级会碎；与同场主题插件冲突；规范（`practices.md`）不鼓励操作外部 DOM，需自担维护成本 |

推荐：**层 1 起步**，先做一个用原生 API 就能成立的鲸豚主题；确实需要层 2 效果时，再按单个功能叠加并带开关。层 1 做不出来的东西（如参考仓库的首页重排、消息回退、吉祥物动画）再逐一评估。

### 轴 2：工程起步路线

| 路线 | 做法 | 代价 | 风险 |
| --- | --- | --- | --- |
| **A. 自建精简骨架**（推荐） | 从零写最小 bundle：`package.json`（顶层 `engines.dsh`、`dsh.bundle.patch`、`dsh.client`、`exports`）+ `cordis.patch.yml` + 空 host 入口壳 `index.js` + `client.js` + locale + 原创 icon + README；按阶段长出功能 | 每个功能自己实现；要自己摸清宿主 DOM/API；要搭最小构建与验证 | 后期若要大面积整页覆盖，需补选择器契约与冲突处理 |
| B. 裁剪式 fork 参考仓库 | 复制 MIT 部分，剔除全部非 MIT 内容，重命名包/id/根属性 | 逐文件许可审计；544 文件/50 功能/多层引擎学习成本；构建与测试强耦合（硬编码 `claude-mark-clay.svg`、`/dsh-claude-style/assets/` 路由、Sodium 测试）；15 处直接导入 `@deepseek-ai/dsh-client-ui-primitives` 违反现行规范需改写；私有路由前缀、`--dsh-claude-*` 变量、缓存目录都要重写否则与已装插件冲突；上游同步或脱钩两难 | 漏删非 MIT 文件（含内联进 `lib/` 的产物）；改到半截难以与上游合并 |
| C. 单点先行 | 先只做某一个可见功能（例如吉祥物挂件或配色） | 后续扩展可能要重构骨架；早写代码可能返工 | 单点技术路径与整页主题不通用 |
| D. 维持现状 | 只保留调研文档，不开发 | 无产出 | 无 |

推荐 A；C 可作为 A 的 M1 里程碑而非独立路线；不推荐 B（许可审计 + 维护成本 + 若干现行规范冲突）。

## 三、分阶段计划（推荐路线 A + 层 1 起步）

- **M0 对齐**（已完成）：拍板见第四节；`plugin_manager list_bundles` 已核对 `web` profile——`dsh-claude-style` 已启用，为免两套主题互斥，安装本插件前已将它禁用（`set_bundle enabled: false`，可随时恢复）。
- **M1 最小可装载骨架**（已完成，待用户页面确认）：`git init`；`package.json`（`"private": true`、顶层 `"engines": { "dsh": "^0.3.0-rc.4" }`、`dsh.bundle.patch`、`dsh.client.platform: "web"`、`exports` 含 `.`/`./client`/`./locale/*.json`/`./icon`、`files`）；`cordis.patch.yml` 插入 `ui-skin-cetacean` 一行；`index.js` 空 `export function apply() {}`；`client.js`（`window.__ModuleLoader__.load({ id: '<包名>', factory })`，用 `ctx.effect` 清理，先放占位配色令牌覆盖）；`locale/zh.json`+`en.json`（`meta.title`/`meta.description`，省略 `meta.detail`，详情自动回退 README）；原创 `icon.svg`；`README.md`。用 `plugin_manager install_bundle`（绝对路径）安装，返回 `application: applied`、`warnings: []`。
  - 验收（Agent 自证）：JS 语法与 manifest/locale/icon 静态核验通过；`install_bundle` 返回 `application: applied`；profile `package.json` 的 `dsh.profile.bundles` 已含 `dsh-cetacean-ui`。
  - 验收（用户浏览器确认）：Plugins 页标题/描述/图标渲染正确；页面呈现首个可见变化（brand-primary 与侧栏底色）；禁用后 `<style>`/token/DOM 零残留；Console 无报错。
- **M2 主题令牌与设置**：主题配色（五色种子 → 明暗派生）与 `ctx.theme.overrideTokens` 接入（配色方案待讨论）；设置持久化先用宿主 `Config` 或 `localStorage`；品牌沿用 DSH 原生（不换 logo/名称）。
- **M3 首个层 2 功能：聊天区滚动动画（`chat-follow`，优先做）**：源自 `dsh-chat-ux`（MIT，© 2026 Alm），保留其版权与许可声明；该功能依赖对话滚动容器监听与 `scroll` 控制，属层 2，需建立最小宿主选择器契约与独立开关；与 `dsh-chat-ux` 同场时让位。实现前先核对 0.3.0-rc.4 的对应 DOM 结构。
- **M4 其余核心外观与交互增强**：按需逐项做（输入区、侧栏、首页等；消息操作/搜索/会话面板等），每项独立开关、独立设置行、自己的样式表（带唯一 id / `data-plugin`，装在 `ctx.effect` 里）。
- **M5 宿主半边能力**：只在需要读文件/私有路由时加（角色包路由等）；复用参考仓库「每条路由前同一道校验」的做法。
- **M6 角色包（不内置角色）**：只做本地角色包导入与工坊/播放（参考仓库的 `pack-*`、`workshop`、`studio` 等为 MIT，`fflate` 为 MIT）；不搬内置 Clawd/Deepy/鲸娘素材，不做「发现角色」Gemini 预览（`gemini-preview.webp` 为 CC BY-NC-SA 4.0，`gemini-index.json` 为其素材索引，均排除）。
- **M7 验证与收尾**：类型检查与纯逻辑单测（配色派生、状态机、开关清理）；视觉验证只在已装真实 Web GUI 上做（不自建 mock 页面或截图脚本代替）；交付前按 dsh-doc `verification.md` 做一次 UX 复核；README 与实际能力逐条对齐。

## 四、已拍板结论（2026-12-24）

1. **技术形态**：层 1 原生主题起步、按需再叠加层 2（不直接整页覆写、不裁剪 fork）。
2. **功能范围**：先做「外观主题 + 少量精选交互」；聊天区滚动动画优先做。许可核实结论：
   - 聊天区滚动动画 `chat-follow`：**MIT**（移植自 `dsh-chat-ux`，MIT © 2026 Alm）；保留上游与参考仓库的版权许可声明。属层 2 功能（需监听/控制对话区滚动）。
   - 吉祥物角色包（本地目录/ZIP 导入、工坊、播放）：**MIT**（`packages/client/src/features/mascot/pack-*`、`workshop.ts`、`studio.ts`、host 侧 `mascot-catalog.ts`/`mascot-routes.ts`，加 `fflate` MIT）；排除 Gemini「发现角色」的 CC BY-NC-SA 4.0 预览图与索引（`gemini-preview.webp`、`gemini-index.json`、`gemini-install.ts`）。
3. **主题方向**：鲸豚主题，包名 `dsh-cetacean-ui`；品牌沿用 DSH 自带（不搬参考品牌图形）；不内置吉祥物角色，只做角色包功能；配色方案待讨论（M1 用的是占位海青色）。

## 五、未验证与风险

- `ctx.theme.overrideTokens` 在真实 Web GUI 的实际视觉覆盖上限未实测（依据停在源码 `file:line` 级），M1 装机后由页面观察确认。
- 已装到 `web` profile 且 `dsh-claude-style` 已禁用；用户刷新页面即可确认插件行、首个可见变化，以及禁用后的零残留。禁用 `dsh-claude-style` 会改变当前界面（可在 Plugins 页重新启用）。
- 层 2 的宿主 DOM 选择器随 DSH 升级可能失效；需要维护一张选择器契约表与失败归还原生布局的保底逻辑。
- 参考仓库 v0.17.0 历史树未核验（本地为浅克隆）；走 A 且不用 Sodium 时不影响。
