# 归档：移动端修复、WebKit lane 与 e2e 并发（2026-12-26）

- 结果：修复 iOS PWA 在 `prefers-reduced-motion: reduce` 下思考高度上限/自动跟随异常；手机端压缩 composer 上方固定留白并按运行行/输入卡顶边自适应面板延伸；新增 `mobile-stream` 与 `reason-reduced` 回归。
- 工具链：Playwright WebKit lane（`E2E_BROWSER=webkit`）跑通 mobile 17/17、system-monitor-mobile 18/18、mobile-stream 5/5，WebKit 全量 31/31 261s；新增 `test/run-e2e.mjs` 并发 runner，lane 隔离 home/runtime/shots，31 用例 Chromium jobs6 约 93–105s、双开 6+4 约 105s/151s（高并发偶发时序抖动，推荐 4+2）。
- 关键提交：`e4215a0`、`378d102`、`09be2ad`、`944c85a`、`0f8fe7c`、`0231c6a`、`5accc62`。
- 会话：`session-4c28f0f2-87ae-4ac8-bb42-117d7fc7d852`（oh-my-jing）
- 遗留：真机 iOS PWA 的 standalone/safe-area/键盘等仍靠人工验收；全量双开高并发下时序敏感测试需重跑。详见 `.dsh/handoff.md` 与 `docs/guides/testing.md`。
