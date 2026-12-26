// Central theme configuration — shared fonts, theme order and schema.
// Theme presets live in ./themes/<id>.js and are imported below. Edit a preset
// (or add one and import it here), then run `node scripts/build-client.mjs`
// to inline the config into client.js. `--check` verifies client.js is in sync.
import deepseek from './themes/deepseek.js'
import gemini from './themes/gemini.js'
import kimi from './themes/kimi.js'

export default {
  "schemaVersion": 1,
  "defaultTheme": "deepseek",
  "fonts": {
    "defaultScheme": "host",
    "schemes": [
      {
        "id": "host",
        "name": {
          "zh": "跟随 DSH",
          "en": "Follow DSH"
        },
        "isHostDefault": true,
        "prose": "var(--dsw-font-family)"
      },
      {
        "id": "serif",
        "name": {
          "zh": "衬线正文",
          "en": "Serif prose"
        },
        "prose": "Georgia, 'Times New Roman', 'Noto Serif SC', 'Noto Serif CJK SC', 'Source Han Serif SC', 'Songti SC', STSong, 'PingFang SC', 'Microsoft YaHei', SimSun, serif"
      },
      {
        "id": "kai",
        "name": {
          "zh": "楷体正文",
          "en": "Kaiti prose"
        },
        "prose": "'LXGW WenKai', 'LXGW WenKai Screen', 'Kaiti SC', KaiTi, STKaiti, 'AR PL UKai CN', 'Noto Serif SC', 'Songti SC', 'PingFang SC', 'Microsoft YaHei', serif"
      }
    ],
    "fallbacks": {
      "ui": "var(--dsh-font-family-text, var(--dsh-font-family-text-default)), var(--dsh-font-family-text-default)",
      "code": "var(--dsh-font-family-code, var(--dsh-font-family-code-default)), var(--dsh-font-family-code-default)"
    }
  },
  "themes": [
    deepseek,
    gemini,
    kimi
  ]
}
