# 设置与偏好

> 设置页通过 `ctx.slots` 注册 `settings.section`（id `oh-my-jing`，order 35，locale `oh-my-jing`）；设置导航图标通过 `settings.section.icon`（同一 id）注册为鲸尾水花线条图标；页面样式在 `SETTINGS_STYLE` / `MASCOT_SETTINGS_STYLE`。插件包图标为仓库根 `icon.webp`（512×512 透明底，约 138KB；`exports["./icon"]`，宿主插件列表/详情页读取；DSH 包元信息限制图标 ≤256 KiB）；另保留约 184KB 的 `icon.svg`（内嵌同款 WebP 的兼容包装）。

## 分组

设置页当前共 10 组（另有页脚说明）：

1. 主题外观：应用主题（总开关）
2. 配色方案：内置深海蓝（默认）/星界紫/夜曲蓝 + Host 外部自定义主题（B1 JSON 导入/粘贴/导出/复制为自定义/编辑/删除；B2 编辑器支持「表单/JSON」双视图：颜色 seed/明暗基础色/swatch、全部 10 组 design 局部覆盖、`customCss`；`styles.*` 仍 JSON；字体不进入主题编辑。外部卡片带「自定义」徽章；错误按当前语言提示；草稿实时预览不写 Host）
3. 字体：字体风格（默认「内置默认」= 内置 Sarasa Mono SC 子集，另有跟随 DSH/衬线正文/楷体正文/跟随系统（`system`，系统字体栈））与正文/界面/代码自定义字体栈（界面/代码清空恢复内置 Noto Sans SC / Fira Code，正文清空跟随字体风格；见 [fonts.md](fonts.md)）
4. 输入框：重绘范围、底部间距、手机回车换行（`mobileEnterNewline`，默认开；触屏软键盘回车插入换行、发送走发送按钮；桌面键盘不受影响）、运行状态颜色（发送按钮色/链接色/暖金色/次文字）、光标动画（跟随滑动/直接跳到）、光标形状（竖线/方块）、光标颜色（跟随原生/发送按钮色/暖金色/次文字）；外部插件 `dsh-chat-ux`（非本项目提供、非依赖）同场或主题关闭时禁用
5. 聊天区动效：总开关、思考内容显示、新文字淡入、消息气泡动画、入场方式
6. 阅读与滚动：过程行布局、重绘提问卡片、回答首行定位
7. 桌面角色：启用、大小（小/中/大）、动作音效、本地目录/ZIP 导入、角色列表（使用/停用/移除/刷新），见 [mascot-packs.md](mascot-packs.md)
8. 系统监控：启用系统监控（总开关，默认关）、启用 journalctl 日志（默认关，受总开关禁用；文案说明 systemd-journal/adm 组与 `journalctl --user` 回退）、关注的服务前缀（`monitorFocusServices`，默认空；按前缀筛选活动系统服务，配置后出现全选复选框）
9. 补充信息：来源显示配置（按 source 配置**分组**标签与图标：auto/sparkle/terminal/file/memory/web/bolt；最多 16 条、source 去重；分组 auto 按首条「item.icon→工具图标规则→bolt」解析；子条目图标由生产方 `item.icon` 提供）；工具图标规则（`activityIconRules: [{match, icon}]`，按 `item.text` 首段工具名精确匹配或以 `*` 结尾前缀匹配，列表顺序先匹配先生效；最多 32 条；用于子行及分组 auto 回退），见 [session-activity-contract.md](../reference/session-activity-contract.md) 与 [session-activity.md](session-activity.md)
10. 调试：显示调试读数（`debugHud`，默认 false；在页面左上角显示窄条读数浮层（最宽 `min(64vw, 280px)`；位置/最大高度跟随 `--dsh-jing-vv-top/height`，键盘弹起时仍在可见带内），仅排障用；主题关闭时禁用；也可用 `#oh-my-jing-debug` 临时打开；点 HUD 自身的「关闭」会同步把该开关置回 off 并清掉 URL hash 标记）

## 设置页分类 tab

设置页 10 个分组按 3 个 tab 展示：

- **外观**：主题外观、配色方案、字体
- **聊天与输入**：输入框、聊天区动效、阅读与滚动
- **扩展**：桌面角色、系统监控、补充信息、调试

切换 tab 只改变可见分组；未激活分组保留在 DOM（`hidden`），输入状态不丢。

## 手机端设置导航

- ≤560px（手机档）隐藏 3 tab 行，首页按外观 / 聊天与输入 / 扩展三节列出 10 组入口行（标题、可用说明、当前值摘要、chevron，`[data-dsh-jing-settings-entry]`）；点击进入该组子页，顶部有返回按钮（`[data-dsh-jing-settings-back]`）与组名；根节点 `data-dsh-jing-mobile-page` 记录 `home` 或组 id；桌面保持 3 tab 布局；插件详情内联设置页同样使用手机导航。
- 手机档且主题启用时，枚举 `Segment` 隐藏分段按钮，改为行内当前值按钮 `[data-dsh-jing-mobile-select]`（≥40px），点击打开底部单选 sheet（id `oh-my-jing-option`，选项 `data-dsh-jing-sheet-option` 当前项带 ✓，选中写 prefs 并关闭）；主题关闭时保留原分段控件；字体/主题编辑器等文本或完整子页控件保持原样。
- 自建设置子页与选项 sheet 接入同 URL 历史栈（`dshJingSettingsPage` / `dshJingMobileSheet` state，`popstate` 逐层返回/关闭）；显式返回按钮/关闭按钮仍可用。

## 偏好键（Host 主存 + localStorage 缓存）

- 主题/外观：`themeEnabled`、`palette`、`fontScheme`、`fontProse`、`fontUi`、`fontCode`
- 动效/阅读：`chatAnimations`、`reasoningDisplay`、`chatReveal`、`chatSend`、`messageEnter`、`answerAnchor`、`processRows`、`questionCard`
- 输入框/运行行：`composerScope`、`composerBottomGap`、`mobileEnterNewline`（默认 true）、`runningColor`、`caretMotion`（`typing` 默认 / `off`）、`caretShape`（`line` 默认 / `block`）、`caretColor`（`native` 默认 / `brand` / `warm` / `secondary`；旧 `link` 归一化为 `native`）
- 桌面角色：`mascotEnabled`、`mascotPack`、`mascotHeight`、`mascotSound`
- 系统监控：`monitorEnabled`（默认 false）、`monitorJournal`（默认 false）、`monitorFocusServices`（默认 `[]`；最多 32 个前缀、去重、≤64 字符）
- 补充信息：`activitySources`（`[{source,label,icon}]`，默认空；最多 16 条；未配置来源显示 `<source>（N）`，分组图标取首条 `item.icon`/bolt）、`activityIconRules`（`[{match,icon}]`，默认空；最多 32 条；精确或尾 `*` 前缀匹配工具名）
- 调试：`debugHud`（默认 false；显示页面内手机调试读数 HUD，设置开关与 `#oh-my-jing-debug` 任一开启即显示）

偏好主存：Host `$DSH_HOME/oh-my-jing/prefs.json`（envelope `{ schemaVersion, revision, updatedAt, prefs }`），原子写（临时文件 + rename），目录/文件权限 0700/0600，单文件 ≤128 KiB；Host 路由严格 owner-only，响应 `cache-control: no-store` + `x-content-type-options: nosniff`：

- `GET /oh-my-jing/prefs` → 快照；文件不存在时返回 HTTP 200 `{ schemaVersion: 1, revision: 0, updatedAt: null, prefs: null }`。
- `PATCH /oh-my-jing/prefs` → body `{ baseRevision, patch }`；校验 patch 为普通对象/类型合法，按键合并进当前 prefs、`revision + 1`，返回完整快照；`baseRevision` 过旧仍按键合并（同一 key 最后写入生效，其它 key 不丢）。
- `PUT /oh-my-jing/prefs` → 首次迁移/导入整包；默认整包覆盖并使 revision + 1，仅当传 `onlyIfAbsent` 且文件已存在时返回 409（本项目客户端迁移调用传 `true`）。
- 损坏/非法文件写 `.corrupt-*` 隔离（保留备份），客户端保留缓存并 warn，不以损坏数据覆盖；拒绝原型键、符号链接与超限请求。

浏览器 `localStorage['oh-my-jing:prefs']` 保留为**首屏缓存/离线回退/首次迁移来源**，未确认写入暂存 `oh-my-jing:prefs:pending`。首次迁移：Host 无文件且 localStorage 有旧 prefs → 客户端 `PUT` 规范化 prefs，之后以 Host 为准；Host 已有文件时覆盖本地缓存。写入：`writePrefs(patch)` 立即写 localStorage 与 pending 并通知 UI，对 Host 做 leading flush 串行队列 PATCH，收到快照后按未变键清理 pending、更新缓存/prefs；失败保留 local/pending 并退避重试，不阻塞操作。跨浏览器在窗口聚焦/可见或设置页打开（12s 低频）时回读。旧版本 prefs 键首次读取时归一化并迁移。外部主题文件在 `$DSH_HOME/oh-my-jing/themes/<id>.json`（owner-only `/oh-my-jing/themes`，见 [theme.md](theme.md)）；浏览器 `localStorage['oh-my-jing:theme-cache']` 只缓存当前选中的单个外部主题。角色包文件本体存宿主 `$DSH_HOME/oh-my-jing/mascots/<id>/`（跨浏览器共享）。

## 生效与回退

- 设置改动即时生效，按偏好签名分组差量重建对应功能组（不重建无关状态）。
- `themeEnabled=false`：撤掉主题 token/样式/聊天增强与桌面角色，回退 DSH 默认外观；设置页仍可用。
- 检测到外部插件 `dsh-chat-ux`（非本项目提供、非依赖；检测契约见 [chat-dom-contract.md](../reference/chat-dom-contract.md)）时聊天动效让位并显示提示；桌面角色不受它影响。
- 角色包移除后若为当前选中包，同步清空 `mascotPack` 并停用；角色包同 ID 不覆盖（先移除再导入）。
