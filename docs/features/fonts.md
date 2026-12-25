# 字体与排版

> 对应代码：`theme.config.js` 的 `fonts`（字体方案/fallback 中央配置，经 `node scripts/build-client.mjs` 内联）+ `client.js` 字体设置与 `--dsh-jing-font-*` 变量重绑；测试见 [test/fonts.mjs](../../test/fonts.mjs) 与 `test/theme-config-unit.test.mjs`。

- 设置页「字体」组：
  - `fontScheme`：当前 `theme.config.js` `fonts.schemes` 列出的方案（`host` 跟随 DSH 默认 / `serif` 衬线正文 / `kai` 楷体正文）；设置页选项按配置生成
  - `fontProse` / `fontUi` / `fontCode`：自定义字体栈（中英文逗号分隔，优先于方案；留空跟随）
- 字体名白名单归一化（最长 12 项、每项 ≤64 字符、仅字母/数字/空格/`._+-`），防 CSS 注入；IME 组合输入中不触发提交。
- 正文：把 `[data-conversation-scroll]` 内 8 个 `--dsw-font-markdown-*` 简写 token 重绑到 `--dsh-jing-font-prose`，不动 host 的 `[data-markdown-variant]` 结构；UI/code 分别通过 `--dsh-jing-font-ui` / `--dsh-jing-font-code` 两段式 fallback 覆盖。
- 字体风格只改正文/标题，界面与代码保留宿主字体栈；`themeEnabled=false` 或卸载时清空所有 `--dsh-jing-font-*` 与 body 属性，回退宿主。
- 思考区代码与浅色 Dark Hybrid token 不受正文字体设置影响（字体族由代码字体栈控制）。
