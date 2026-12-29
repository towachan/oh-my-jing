# oh-my-jing

DeepSeek Harness（dsh）Web GUI 的公开 UI 插件仓库（monorepo）：插件以 `packages/<name>/` 独立成包，各自有 `package.json`、README、文档与测试。

## 包

| 包 | 说明 |
| --- | --- |
| [oh-my-jing](packages/oh-my-jing/README.md) | 主题与界面增强插件：主题与配色、字体、聊天与输入增强，以及会话补充信息、系统监控、本地桌面角色包、手机端适配等可选模块。 |
| [echo-jing](packages/echo-jing/README.md) | 可选输入建议插件（桌面手动 + 自动触发，手机端响应式）：在空输入框中预测下一条用户消息；默认关闭、默认手动，不会自动发送。 |

- 包文档索引：[packages/oh-my-jing/docs/README.md](packages/oh-my-jing/docs/README.md)
- 包的开发与检查命令在包目录执行（见包 README）；e2e 的隔离 `$DSH_HOME` 与截图等产物固定在仓库根 `.dsh/tmp/` 下各包自己的目录（oh-my-jing 为 `.dsh/tmp/e2e/`，echo-jing 为 `.dsh/tmp/echo-jing-e2e/`）。

## 许可

本仓库代码采用 MIT（[LICENSE](LICENSE)）；第三方署名与许可见各包 NOTICE（oh-my-jing：[NOTICE.md](packages/oh-my-jing/NOTICE.md)）。
