# 字体与排版

> 对应代码：`theme.config.js` 的 `fonts`（字体方案/fallback 中央配置，经 `node scripts/build-client.mjs` 内联）+ `client.js` 字体设置与 `--dsh-jing-font-*` 变量重绑 + `src/fonts/route.js`（内置字体静态路由）；测试见 [test/fonts.mjs](../../test/fonts.mjs) 与 `test/theme-config-unit.test.mjs`。

- 设置页「字体」组：
  - `fontScheme`：当前 `theme.config.js` `fonts.schemes` 列出的方案（默认 `builtin` 内置默认 = Sarasa Mono SC + 宿主回退；`host` 跟随 DSH 默认 / `serif` 衬线正文 / `kai` 楷体正文）；设置页选项按配置生成
  - `fontProse` / `fontUi` / `fontCode`：自定义字体栈（中英文逗号分隔，优先于方案）；正文清空跟随字体风格（默认内置 Sarasa Mono SC），界面/代码清空恢复 `theme.config.js` `fonts.defaults` 的内置默认（`Noto Sans SC` / `Fira Code`）；`normalizePrefs` 对空串/缺失/非法输入按上述默认归一化，清空全部字体配置后主体字体即为内置 Sarasa（正文）+ Noto（界面）+ Fira（代码），选择「跟随 DSH」字体风格可让正文回到宿主字体
- 字体名白名单归一化（最长 12 项、每项 ≤64 字符、仅字母/数字/空格/`._+-`），防 CSS 注入；IME 组合输入中不触发提交。
- 正文：把 `[data-conversation-scroll]` 内 8 个 `--dsw-font-markdown-*` 简写 token 重绑到 `--dsh-jing-font-prose`，不动 host 的 `[data-markdown-variant]` 结构；UI/code 分别通过 `--dsh-jing-font-ui` / `--dsh-jing-font-code` 两段式 fallback 覆盖。
- 字体风格（`fontScheme`）只改正文/标题；界面与代码由 `fontUi`/`fontCode` 控制，默认内置 `Noto Sans SC`/`Fira Code`（清空恢复默认，不自动切换已有自定义字体）；`themeEnabled=false` 或卸载时清空所有 `--dsh-jing-font-*` 与 body 属性，回退宿主。
- 思考区代码与浅色 Dark Hybrid token 不受正文字体设置影响（字体族由代码字体栈控制）。
## 排版细节（桌面与手机共用）

- 断行：Markdown 标题（`h1`–`h6`）用 `text-wrap: balance`，段落与列表项、引用用 `text-wrap: pretty`；`h1`–`h3` 加 `letter-spacing: -0.01em`；`h4`–`h6` 改为上 20px / 下 8px 间距（紧凑思考 `[data-markdown-variant="compact"]` 不套用）。
- 行宽：正文块（`p`、标题、`blockquote`、`ul`/`ol`，含图片/表格/代码块的块除外）限宽 `min(100%, 60em)`（约 60 个汉字，随字号缩放；仅列宽超过 60em 时收窄，默认列宽与手机不出现右侧空白）；代码块、表格、图片保持整列宽度。
- 链接：Markdown 链接与 fileLink 使用 `--dsw-alias-link`，下划线用其 55% 透明混色（覆盖宿主默认的 `color: inherit`），明暗主题各自取主题 link 色。
- 数字：Markdown 表格单元格、消息时间 `[data-clock]`、运行行 `[data-dsh-jing-composer-status]`、底栏统计、会话信息 sheet、session activity 时间元信息使用 `font-variant-numeric: tabular-nums`。
- 测试：`test/fonts.mjs`（桌面排版计算值、正文限宽与代码满宽、等宽数字）与 `test/mobile.mjs`（手机段落 pretty、标题 balance、表格 tabular-nums）；断行属性为渐进增强，旧浏览器自动回退。
## 内置字体（OFL 1.1：Sarasa Mono SC / Fira Code / Noto Sans SC）

> 以下三款字体是已随仓库分发的第三方资产（SIL OFL 1.1，非外部运行依赖，非本项目提供；版权、来源与许可见 [NOTICE.md](../../NOTICE.md) 与随附 `OFL.txt`）。重新生成子集另需外部工具 fonttools / `pyftsubset`（可选、非本项目提供；<https://fonttools.readthedocs.io/en/latest/>；核对环境未安装、版本未验证）。

- 打包：`assets/fonts/sarasa-mono-sc/` 内置 Sarasa Gothic v1.0.44 的 `Sarasa Mono SC` Regular（400，1,596,412 B）与 Bold（700，1,627,660 B）WOFF2 子集（fonttools `pyftsubset`，`--layout-features='*'`，保留 hinting），字符集 = ASCII + Latin-1、通用标点 U+2000–206F、CJK 标点 U+3000–303F、全角 U+FF00–FFEF、箭头/数学符号 U+2190–22FF + GB2312（共 8,216 字形，缺字如「龘」回退）；随附 `OFL.txt`，`NOTICE.md`/README 署名。
- Host 路由：`src/fonts/route.js` 只读 `GET/HEAD /oh-my-jing/fonts/<白名单文件>.woff2`（沿用 owner/loopback 校验；`content-type: font/woff2`、`nosniff`、`cache-control: private, max-age=31536000, immutable`；文件名含内容哈希，重新子集化需换文件名）；新增路由后需重启 DSH 宿主一次。
- 客户端：主题开启时注入 `<style id="oh-my-jing-font-face-style" data-plugin="oh-my-jing">` 的 `@font-face`（别名 `'OhMyJing Sarasa Mono SC'`，`font-display: swap`，URL 基于 `document.baseURI` 拼 `/oh-my-jing/fonts/...`；主题关闭/卸载移除）。设置里字体栈写原 family `Sarasa Mono SC`（或别名）时，`expandBundledFonts` 在原名前插入别名，形成 `'OhMyJing Sarasa Mono SC', 'Sarasa Mono SC', …原栈`：手机/无本地字体走打包子集，装了完整 Sarasa 的设备可用本地字补齐子集缺字；正文/UI/代码三个自定义栈都适用。字重 400/700 由 `@font-face` 声明；宿主 strong 600 匹配到 700 粗体。
- `assets/fonts/fira-code/`：官方 `FiraCode-VF.woff2` 原样内置（113,088 B，可变字重 300–700，含连字/编程符号），别名 `OhMyJing Fira Code`，字体栈写 `Fira Code` 时自动前插别名；附 `OFL.txt`。
- `assets/fonts/noto-sans-sc/`：Google Fonts `NotoSansSC[wght].ttf` 子集为可变 WOFF2（2,080,024 B，8,126 字形，可变字重 100–900），字符集 = ASCII/Latin-1、通用/CJK 标点、箭头/数学、带圈/几何/杂项符号、全角 + GB2312，别名 `OhMyJing Noto Sans SC`，字体栈写 `Noto Sans SC` 时自动前插别名；附 `OFL.txt`。
- 测试：见 [docs/guides/testing.md](../guides/testing.md)（`test/fonts.mjs`、`test/mobile.mjs`）。手动重做子集：downloaded TTF → `pyftsubset --unicodes-file=charset.txt --flavor=woff2 --layout-features='*'` → 更新文件名哈希与 `src/fonts/route.js` 白名单/客户端 `BUNDLED_FONTS`。

