// Central theme configuration — shared fonts, design defaults, theme order
// and schema. Theme presets live in ./themes/<id>.js and are imported below.
// Edit a preset (or add one and import it here), then run
// `node scripts/build-client.mjs` to inline the config into client.js.
// `--check` verifies client.js is in sync.
import deepSapphire from './themes/sapphire.js'
import celestialViolet from './themes/violet.js'
import nocturneBlue from './themes/nocturne.js'

export default {
  "schemaVersion": 1,
  "defaultTheme": "sapphire",
  "legacyThemeIds": {
    "deepseek": "sapphire",
    "gemini": "violet",
    "kimi": "nocturne"
  },
  "fonts": {
    "defaultScheme": "builtin",
    "defaults": {
      "ui": "Noto Sans SC",
      "code": "Fira Code"
    },
    "schemes": [
      {
        "id": "builtin",
        "name": {
          "zh": "内置默认",
          "en": "Built-in"
        },
        "prose": "'OhMyJing Sarasa Mono SC', 'Sarasa Mono SC', var(--dsw-font-family)"
      },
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
      },
      {
        "id": "system",
        "name": {
          "zh": "跟随系统",
          "en": "Follow system"
        },
        "prose": "system-ui, -apple-system, 'PingFang SC', 'Noto Sans SC', 'Noto Sans CJK SC', Roboto, 'Microsoft YaHei', sans-serif"
      }
    ],
    "fallbacks": {
      "ui": "var(--dsh-font-family-text, var(--dsh-font-family-text-default)), var(--dsh-font-family-text-default)",
      "code": "var(--dsh-font-family-code, var(--dsh-font-family-code-default)), var(--dsh-font-family-code-default)"
    }
  },
  "design": {
    "defaults": {
      "codeBlock": {
        "radius": 8,
        "borderWidth": 1,
        "padding": "12px 22px 18px",
        "bannerBorderWidth": 1,
        "shadow": "none"
      },
      "thinking": {
        "textMix": [
          72,
          28
        ],
        "ruleWidth": 2,
        "ruleMix": 72,
        "rulePadding": 20,
        "chipBgMix": 9,
        "chipBorderMix": 26
      },
      "bubble": {
        "maxWidth": 78,
        "padding": "10px 14px",
        "radius": "10px 10px 2px 10px",
        "accentWidth": 2,
        "accentSize": 12,
        "accentRadius": 10
      },
      "glass": {
        "headerFadeHeight": 24,
        "headerFadeBlur": 12,
        "headerFadeSaturate": 140,
        "panelLightOpacity": 0.48,
        "panelLightBlur": 24,
        "panelLightSaturate": 180,
        "panelDarkMix": 58,
        "panelDarkBlur": 24,
        "panelDarkSaturate": 160,
        "headerLightBgOpacity": 0.54,
        "lightGlassBlur": 20,
        "lightGlassSaturate": 180,
        "darkGlassBlur": 20,
        "darkGlassSaturate": 150,
        "sidebarDarkBlur": 18,
        "sidebarDarkSaturate": 140,
        "stickyLightBlur": 18,
        "stickyLightSaturate": 160,
        "stickyDarkBlur": 18,
        "stickyDarkSaturate": 150,
        "seatBlur": 20
      },
      "shape": {
        "panelRadius": 18,
        "cardRadius": 14,
        "borderWidth": 1,
        "topLine": 2
      },
      "runningRow": {
        "lineHeight": 22,
        "minHeight": 28,
        "shimmerSeconds": 2.2
      },
      "sessionActivity": {
        "groupMaxHeight": 280,
        "rowMinHeight": 28,
        "rowPadding": "4px 0",
        "rowRadius": 4,
        "subRowMinHeight": 24,
        "subRowPadding": "2px 0",
        "shimmerSeconds": 2.2,
        "rowLineHeight": 22
      },
      "dock": {
        "contextStops": {
          "light": [
            {
              "at": 40,
              "color": "#46784e"
            },
            {
              "at": 62,
              "color": "#af784e"
            },
            {
              "at": 80,
              "color": "#af514d"
            }
          ],
          "dark": [
            {
              "at": 40,
              "color": "#6faf73"
            },
            {
              "at": 62,
              "color": "#cb936c"
            },
            {
              "at": 80,
              "color": "#d5746a"
            }
          ]
        },
        "statToneColors": {
          "light": [
            "#af514d",
            "#af784e",
            "#8b6d42",
            "#779756",
            "#6da173",
            "#46784e"
          ],
          "dark": [
            "#d5746a",
            "#cb936c",
            "#c09f66",
            "#b0c988",
            "#a2dda4",
            "#6faf73"
          ]
        },
        "cacheHitStops": [
          90,
          92,
          94,
          96,
          98,
          99
        ],
        "speedStops": [
          20,
          40,
          70,
          100,
          130
        ]
      },
      "settings": {
        "cardPadding": "0 16px",
        "cardBorder": "0.5px",
        "cardRadius": "var(--dsw-radius-xl)",
        "rowGap": 16,
        "rowPadding": "14px 0",
        "titleSize": 13,
        "titleLineHeight": 20,
        "titleWeight": 500,
        "descSize": 12,
        "descLineHeight": 18,
        "disabledOpacity": 0.45
      },
      "motion": {
        "followSlideMs": 240,
        "followDenseGapMs": 40,
        "followCalmGapMs": 100,
        "reasoningHoldMs": 840,
        "reasoningStepMs": 500,
        "foldGlideMs": 180,
        "foldGlideEase": "cubic-bezier(0.4, 0, 0.2, 1)",
        "revealFadeMs": 240,
        "revealStaggerMs": 4.8,
        "summaryRollMs": 160,
        "summaryRollEase": "cubic-bezier(0.4, 0, 0.2, 1)",
        "rowEnterMs": 180,
        "rowEnterEase": "cubic-bezier(0.22, 0.61, 0.36, 1)",
        "sendGrowMs": 320,
        "sendGrowEase": "cubic-bezier(0.34, 1.3, 0.64, 1)",
        "sendFlightMs": 400,
        "sendFlightEase": "cubic-bezier(0.22, 0.61, 0.36, 1)",
        "sendLandMs": 150,
        "sendLandEase": "ease-out",
        "sendRescueMs": 2200,
        "wordOutMs": 120,
        "wordInMs": 150,
        "wordEase": "ease-in-out",
        "badgeOutMs": 120,
        "badgeOutEase": "ease-in",
        "badgeInMs": 180,
        "badgeInEase": "cubic-bezier(0.34, 1.3, 0.64, 1)",
        "focusSettleMs": 120,
        "caretSlideMs": 80,
        "caretSlideEase": "cubic-bezier(0.2, 0, 0, 1)",
        "caretBlinkMs": 1000,
        "caretBlinkTiming": "step-end",
        "overtimeMs": 10000,
        "followGlideEase": "cubic-bezier(0.22, 0.61, 0.36, 1)",
        "reasoningStepEase": "cubic-bezier(0.22, 0.61, 0.36, 1)"
      }
    }
  },
  "themes": [
    deepSapphire,
    celestialViolet,
    nocturneBlue
  ]
}
