# 桌面角色包

> 本地角色包导入、选择与页面播放；仓库**不内置任何角色素材**。工坊选段/场景编辑与跟随模型暂未支持；**「发现角色」/ Gemini 预览与自动下载不做**。许可边界见 [NOTICE.md](../../NOTICE.md) 与下文。

## 支持的角色包

一次只导入一个角色包（目录或 ZIP）。ZIP 可带一层顶层目录；目录导入会按 `manifest.json` 所在前缀裁剪包根。以下两种格式都支持：

1. **aboutme-pets 原生格式**（`pets/<name>/`）：`manifest.json`（`id`、`name`、`idleAnimationId`、可选 `movement`/`regions`）+ `actions.json`（完整 `animations[]`；`sources.webp` + 顶层 `audio` 字段、`spritesheet` 帧几何、`category` 等）+ `avatar.webp` + `spritesheet/*.webp` + 可选 `audio/*` + 可选 `LICENSE`。`manifest.animations` 只是预览子集，导入以 `actions.json` 为准；`README.md`、`spritesheet/*.json`、`__MACOSX`、`.DS_Store` 会被忽略。
2. **标准 manifest/actions 格式**：`manifest.json`（`schemaVersion:1`、`id`、`name`、`models`、`idleAnimationId`）+ `actions.json`（`animations[]`，`sources.webp`/可选 `sources.audio`）+ 可选 `mappings.json`（场景 → 动作 ID 数组，支持 `clips`）+ `avatar.webp` + `spritesheet/*.webp` + `audio/*`。

限制与校验：

- 单文件 ≤ 12 MiB、总大小 ≤ 448 MiB、条目数 ≤ 1100、动作数 ≤ 512；ID 为 `^[a-z0-9][a-z0-9_-]{0,47}$`，重复 ID 会被拒绝（先移除再导入）。
- 帧几何：单帧宽高 ≤ 1280、列数 ≤ 128、帧数 ≤ 480、fps 1–60；精灵图总尺寸 ≤ 16383、总像素 ≤ 90,000,000。
- ZIP 限 stored/deflate；不支持加密、分卷、ZIP64；路径穿越/控制字符/重复路径拒绝；非 UTF-8 标记的 ZIP 文件名先按 UTF-8 严格解码，失败回退 GB18030（兼容 Windows 中文文件名）。ZIP 解压有逐块上限，避免压缩炸弹。
- 中文/空格文件名在导入时重命名为 `spritesheet/<index>.webp`、`audio/<index>.<ext>`，动作 ID/名称/分类保持原样；`LICENSE`/`LICENSE.txt` 原样保存。

## 大尺寸精灵图转换

aboutme-pets 的动作通常是 `640×360 × 8 列 × 15 行`（`5120×5400`，解码约 105 MiB），若直接播放会触发移动端纹理上限并导致角色忽大忽小。导入时对单帧 > 240px 或单张 > 2560px 的动作做一次转码：

- 解码源图，采样最多约 24 帧扫描透明像素包围盒；
- 按包围盒等比缩放居中贴底，输出 `160×200`、`10 列`、`rows = ceil(frames / 10)` 的紧凑 WebP 图集（质量 0.82）；同时保留原 fps、mode、still、durs；
- 图集按 `spritesheet/<index>.webp` 上传；音轨原样复制为 `audio/<index>.<ext>`；
- 转换在浏览器内进行，100 个动作约需几十秒到一分钟量级（每个动作有进度提示，期间请勿关闭标签页；暂不支持取消）；
- 浏览器需支持 `createImageBitmap`/`OffscreenCanvas` 或 canvas WebP 编码；不支持 WebP 编码时导入大尺寸动作会失败并给出提示（小尺寸标准包无需转换，可直接导入）。

## 存储与接口

- 存储位置：宿主 `$DSH_HOME/oh-my-jing/mascots/<id>/`（`manifest.json`、`actions.json`、`mappings.json`、`avatar.webp`、`spritesheet/`、`audio/`、可选 `LICENSE`）。删除角色包会删除该目录；跨浏览器/设备共享，清站点数据不影响（数据在宿主磁盘）。
- 宿主路由（`index.js`，默认 DSH 鉴权 `peer.principal.kind === 'owner'`，并做方法/长度/路径/媒体魔数校验）：
  - `GET /oh-my-jing/mascots` → `{ ok, packs:[{id,name,models,count,rev,hasAvatar,hasLicense}], problems }`
  - `GET /oh-my-jing/mascots?id=<id>&rev=<rev>` → `{ ok, pack }`
  - `GET /oh-my-jing/mascots?id=<id>&rev=<rev>&file=avatar|<actionIndex>|[&sound=1]|license` → 对应媒体/文本
  - `POST /oh-my-jing/mascots` → `multipart/form-data` 上传规范化包（限 256 MiB；单文件 12 MiB；白名单路径）
  - `DELETE /oh-my-jing/mascots?id=<id>&rev=<rev>` → 移除本地导入包
- 偏好（Host prefs，见 [settings.md](settings.md)）：`mascotEnabled`、`mascotPack`、`mascotHeight`（small/medium/large → 110/150/200px）、`mascotSound`。主题总开关 `themeEnabled=false` 时桌面角色停用并卸载。

## 播放与默认场景映射

- 桌面端（>768px 且非横屏短屏）在输入卡上方右侧显示角色，默认中等高度 150px；状态文字行右侧预留空间避免重叠；手机端/横屏 ≤480 高隐藏（`display:none`），角色仍保留在存储中。
- 多输入框单体跟随：桌面角色仍只有一只，跟随**当前活动输入卡**——打开右侧栏的子代理聊天（`variant="embedded"`）时自动以其实例为活动目标；点击/聚焦主会话或子代理输入卡（`focusin`/`pointerdown`）会把角色移到对应输入卡上方；子代理窗口关闭后回到剩余可见输入卡（无活动目标时取面积最大的可见输入卡）。
- 运行时状态：无运行行 → `idle`；有 `[data-chat-running]:not([data-holding])` 或 `[data-dsh-jing-composer-status]` → `thinking`；点击 → 从 `poke-left/poke-right/tickle/happy` 中随机播一次后回到基础场景；拖拽（>4px）→ `drag` 循环，松手回位并回到基础场景。
- aboutme-pets 默认映射：`idle=[idleAnimationId]`；`thinking/writing` = 分类含「工作状态/工作/职业/办公」的动作（最多 6 个）；`poke-left/poke-right/tickle/happy` = 分类含「点击回应/点击/情绪反应/情绪/玩耍/互动」的动作（最多 8 个）；`drag` = `movement.dragAnimationId` 或「拖拽」分类；标准包以自带 `mappings.json` 为准，缺少的场景回退 `idle`。
- 动效：`requestAnimationFrame` 驱动，尊重 `prefers-reduced-motion`（定格 `still` 帧）、页面隐藏暂停；解码图集 LRU 缓存 ≤128 MiB（单张超出时只保留当前）；`mascotSound=true` 且动作有音轨时以 0.35 音量播放（浏览器自动播放限制可能要求先点击页面）；暂不裁剪音轨。
- 限制：工坊（场景勾选/裁剪）、跟随模型 `models` 路由、多角色切换/随机、内置角色暂未支持；**「发现角色」/ Gemini 预览与自动下载不做**。

## 排障

- **设置里提示「角色包请求失败（404）」或「角色包服务未加载（404）」**：`/oh-my-jing/mascots` 是宿主半边路由（`index.js`），由 DSH 宿主进程启动时加载；`dsh-hmr` 只热更新 `client.js`。首次启用插件或更新 Host 侧代码后需要**重启 DSH 宿主进程**（例如重新启动 `dsh web`），再刷新页面；之后客户端改动仍只需刷新。重启会短暂中断当前 Web 会话/连接，不影响已有设置与 `$DSH_HOME/oh-my-jing/mascots` 中已导入的文件。
- 若重启后仍 404，检查 307/代理路径与 DSH 启动日志中是否有 `oh-my-jing: mascot routes unavailable` 警告，并确认 profile 中本插件为 linked/已启用。
- 导入时若提示 ID 已存在：先移除旧包再导入；大图集转换期间不要关闭标签页。

## 许可提醒

完整声明见 [NOTICE.md](../../NOTICE.md)。本插件不随包分发任何第三方角色素材，「发现角色」/ Gemini 预览与自动下载不做。

- 来源属性：aboutme-pets、PC2005-cloud/dsh-pet 与 crosspet 均为外部第三方项目（非本项目提供，本项目与它们无隶属或官方背书关系，也不把它们作为依赖）；本项目仅兼容其角色包格式并支持用户本地目录/ZIP 导入，**不自动下载、不打包**其素材。

- 来源：[hunmer/aboutme-pets](https://github.com/hunmer/aboutme-pets)。核对于 2026-12-25：仓库**没有根 LICENSE 文件**（GitHub 显示 `license: null`，`/license` 404），README 是唯一授权说明。
- `pets/dsh` 来自 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet)：**素材禁止商用；二创在公开渠道须署名上游仓库**；上游 LICENSE 是代码 MIT，不覆盖素材限制。
- 其余角色包（dsh1/gpt/claude/gemini/qwen/glm/grok/kimi）的基础立绘来自 [lokicorvus/crosspet](https://github.com/lokicorvus/crosspet)，按 **CC BY-NC-SA 4.0**（署名、非商用、相同方式共享）授权；动作/音轨由 aboutme-pets 作者生成，README 末尾也重申仓库按 CC BY-NC-SA 4.0 授权（禁止商用、公开使用须署名）。
- 我们的做法：用户自行下载并通过本地目录/ZIP 导入，文件仅保存到宿主 `$DSH_HOME/oh-my-jing/mascots/<id>/`；不改按 MIT 再分发，不打包预览图，不提供自动下载。请保留包内 LICENSE/署名并仅按来源许可自用。
