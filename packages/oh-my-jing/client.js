window.__ModuleLoader__.load({
  id: 'oh-my-jing',
  factory(require) {
    let React = null
    try {
      if (typeof require === 'function') React = require('react')
    } catch {}
    const h = React !== null && typeof React.createElement === 'function' ? React.createElement : null
    // @theme-config:start
    const THEME_CONFIG = {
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
    {
      "id": "sapphire",
      "name": {
        "zh": "深海蓝",
        "en": "Deep Sapphire"
      },
      "swatch": [
        "#1B274B",
        "#3464A4",
        "#4AB3D6",
        "#D0A150"
      ],
      "primary": "#1B274B",
      "secondary": "#3464A4",
      "accent": "#4AB3D6",
      "warm": "#D0A150",
      "darkSurface": "#15181E",
      "darkText": "#B6BECC",
      "darkFilled": true,
      "light": {
        "background": "#DDE3EE",
        "surface": "#ECF0F7",
        "primaryText": "#121726",
        "secondaryText": "#6E82A5",
        "primaryButton": "#1B274B",
        "secondaryButton": "#3464A4",
        "accent": "#4AB3D6",
        "divider": "#E2E8F0"
      },
      "dark": {
        "background": "#07080B",
        "surface": "#181B22",
        "primaryText": "#B6BECC",
        "secondaryText": "#98A1AF",
        "primaryButton": "#3464A4",
        "secondaryButton": "#181B22",
        "accent": "#4AB3D6",
        "divider": "#23262E"
      },
      "styles": {
        "light": {
          "--dsh-jing-light-wash-1": "rgba(74, 179, 214, 0.17)",
          "--dsh-jing-light-wash-2": "rgba(52, 100, 164, 0.10)",
          "--dsh-jing-light-dot": "rgba(27, 39, 75, 0.10)",
          "--dsh-jing-light-border": "rgba(27, 39, 75, 0.08)",
          "--dsh-jing-light-highlight": "rgba(255, 255, 255, 0.90)",
          "--dsh-jing-light-glass": "rgba(255, 255, 255, 0.76)",
          "--dsh-jing-light-sidebar": "rgba(196, 221, 243, 0.62)",
          "--dsh-jing-light-panel-solid": "color-mix(in srgb, #FFFFFF 78%, var(--dsh-jing-flow-bg))",
          "--dsh-jing-light-art": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%223.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M600%20360C560%20300%20500%20250%20420%20230C410%20300%20450%20370%20520%20420C550%20440%20580%20460%20600%20520%22%2F%3E%3Cpath%20d%3D%22M600%20360C640%20300%20700%20250%20780%20230C790%20300%20750%20370%20680%20420C650%20440%20620%20460%20600%20520%22%2F%3E%3Cpath%20d%3D%22M480%20480c30-14%2060-14%2090%200s60%2014%2090%200%2060-14%2090%200%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M250%20120c34-16%2068-16%20102%200s68%2016%20102%200%22%20opacity%3D%22.4%22%2F%3E%3Cpath%20d%3D%22M700%2090c26-12%2052-12%2078%200s52%2012%2078%200%22%20opacity%3D%22.35%22%2F%3E%3Ccircle%20cx%3D%22880%22%20cy%3D%22180%22%20r%3D%223%22%2F%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22220%22%20r%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%22840%22%20cy%3D%22420%22%20r%3D%222.5%22%2F%3E%3C%2Fsvg%3E\")"
        },
        "dark": {
          "--dsh-jing-dark-glow-1": "rgba(52, 100, 164, 0.22)",
          "--dsh-jing-dark-glow-2": "rgba(74, 179, 214, 0.14)",
          "--dsh-jing-dark-glass": "rgba(21, 24, 30, 0.72)",
          "--dsh-jing-dark-dot": "rgba(244, 247, 252, 0.15)",
          "--dsh-jing-top-highlight": "rgba(244, 247, 252, 0.12)",
          "--dsh-jing-code-border": "rgba(74, 179, 214, 0.32)",
          "--dsh-jing-code-header-text": "#8AA0C2",
          "--shiki-foreground": "#DCE6F5",
          "--shiki-token-constant": "#EBCB96",
          "--shiki-token-string": "#D9B06A",
          "--shiki-token-string-expression": "#E2BC7F",
          "--shiki-token-comment": "#7E90AD",
          "--shiki-token-keyword": "#93C7FF",
          "--shiki-token-parameter": "#F0A98C",
          "--shiki-token-function": "#7FD2EC",
          "--shiki-token-punctuation": "#9AA9C4",
          "--shiki-token-link": "#7FD0F0",
          "--dsh-jing-hero-art": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22330%22%20rx%3D%22170%22%20ry%3D%2238%22%2F%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22330%22%20rx%3D%22280%22%20ry%3D%2262%22%20opacity%3D%22.6%22%2F%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22330%22%20rx%3D%22400%22%20ry%3D%2290%22%20opacity%3D%22.35%22%2F%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22330%22%20rx%3D%22530%22%20ry%3D%22122%22%20opacity%3D%22.18%22%2F%3E%3Cpath%20d%3D%22M265%20190c30-14%2060-14%2090%200s60%2014%2090%200%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M770%20175c26-12%2052-12%2078%200s52%2012%2078%200%22%20opacity%3D%22.4%22%2F%3E%3Ccircle%20cx%3D%22820%22%20cy%3D%22225%22%20r%3D%223%22%2F%3E%3Ccircle%20cx%3D%22365%22%20cy%3D%22255%22%20r%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%22930%22%20cy%3D%22410%22%20r%3D%222.5%22%2F%3E%3C%2Fsvg%3E\")"
        },
        "lightCode": {
          "--dsw-alias-markdown-code-block": "#0D111D",
          "--dsw-alias-markdown-code-block-banner": "#132130",
          "--dsh-jing-code-border": "rgba(74, 179, 214, 0.32)",
          "--dsh-jing-code-header-text": "#8AA0C2",
          "--shiki-foreground": "#DCE6F5",
          "--shiki-token-constant": "#EBCB96",
          "--shiki-token-string": "#D9B06A",
          "--shiki-token-string-expression": "#E2BC7F",
          "--shiki-token-comment": "#7E90AD",
          "--shiki-token-keyword": "#93C7FF",
          "--shiki-token-parameter": "#F0A98C",
          "--shiki-token-function": "#7FD2EC",
          "--shiki-token-punctuation": "#9AA9C4",
          "--shiki-token-link": "#7FD0F0"
        },
        "bubble": {
          "light": {
            "--dsh-jing-bubble-bg": "#e1ecf9",
            "--dsh-jing-bubble-border": "#bdd4ee",
            "--dsh-jing-bubble-text": "#121726",
            "--dsh-jing-bubble-code-bg": "rgba(27, 39, 75, 0.08)",
            "--dsh-jing-bubble-accent": "#D0A150"
          },
          "dark": {
            "--dsh-jing-bubble-bg": "#131e36",
            "--dsh-jing-bubble-border": "#284575",
            "--dsh-jing-bubble-text": "#b6becc",
            "--dsh-jing-bubble-code-bg": "#0b1222",
            "--dsh-jing-bubble-accent": "#D0A150"
          }
        },
        "runningIcon": {
          "kind": "host"
        }
      }
    },
    {
      "id": "violet",
      "name": {
        "zh": "星界紫",
        "en": "Celestial Violet"
      },
      "swatch": [
        "#1E1438",
        "#644BB4",
        "#C846D4",
        "#ECA938"
      ],
      "primary": "#1E1438",
      "secondary": "#644BB4",
      "accent": "#C846D4",
      "warm": "#ECA938",
      "darkSurface": "#1A1624",
      "darkText": "#C1BBD2",
      "darkFilled": true,
      "light": {
        "background": "#E1DCEC",
        "surface": "#EEECF6",
        "primaryText": "#110B22",
        "secondaryText": "#7B7099",
        "primaryButton": "#1E1438",
        "secondaryButton": "#644BB4",
        "accent": "#C846D4",
        "divider": "#E6E1F2"
      },
      "dark": {
        "background": "#08060C",
        "surface": "#181420",
        "primaryText": "#C1BBD2",
        "secondaryText": "#9F97B6",
        "primaryButton": "#644BB4",
        "secondaryButton": "#181420",
        "accent": "#C846D4",
        "divider": "#241F31"
      },
      "styles": {
        "light": {
          "--dsh-jing-light-wash-1": "rgba(200, 70, 212, 0.12)",
          "--dsh-jing-light-wash-2": "rgba(100, 75, 180, 0.10)",
          "--dsh-jing-light-dot": "rgba(17, 11, 34, 0.10)",
          "--dsh-jing-light-border": "rgba(17, 11, 34, 0.08)",
          "--dsh-jing-light-highlight": "rgba(255, 255, 255, 0.90)",
          "--dsh-jing-light-glass": "rgba(255, 255, 255, 0.76)",
          "--dsh-jing-light-sidebar": "rgba(223, 207, 246, 0.62)",
          "--dsh-jing-light-panel-solid": "color-mix(in srgb, #FFFFFF 78%, var(--dsh-jing-flow-bg))",
          "--dsh-jing-light-art": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%223.2%22%20stroke-linecap%3D%22round%22%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22310%22%20rx%3D%22360%22%20ry%3D%22105%22%20transform%3D%22rotate%28-16%20600%20310%29%22%2F%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22310%22%20rx%3D%22220%22%20ry%3D%2274%22%20transform%3D%22rotate%2824%20600%20310%29%22%20opacity%3D%22.55%22%2F%3E%3Cpath%20d%3D%22M600%20258l6%2046%2046%206-46%206-6%2046-6-46-46-6%2046-6z%22%20opacity%3D%22.55%22%2F%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22250%22%20r%3D%223%22%2F%3E%3Ccircle%20cx%3D%22900%22%20cy%3D%22360%22%20r%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%22760%22%20cy%3D%22180%22%20r%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M320%20330l4%2012%2012%204-12%204-4%2012-4-12-12-4%2012-4z%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M880%20250l3%209%209%203-9%203-3%209-3-9-9-3%209-3z%22%20opacity%3D%22.45%22%2F%3E%3C%2Fsvg%3E\")"
        },
        "dark": {
          "--dsh-jing-dark-glow-1": "rgba(100, 75, 180, 0.22)",
          "--dsh-jing-dark-glow-2": "rgba(200, 70, 212, 0.14)",
          "--dsh-jing-dark-glass": "rgba(26, 22, 36, 0.72)",
          "--dsh-jing-dark-dot": "rgba(244, 240, 255, 0.15)",
          "--dsh-jing-top-highlight": "rgba(244, 240, 255, 0.12)",
          "--dsh-jing-code-border": "rgba(200, 70, 212, 0.32)",
          "--dsh-jing-code-header-text": "#9E92B8",
          "--shiki-foreground": "#E7E0F5",
          "--shiki-token-constant": "#EBC890",
          "--shiki-token-string": "#D9B67A",
          "--shiki-token-string-expression": "#E6C289",
          "--shiki-token-comment": "#9186A8",
          "--shiki-token-keyword": "#D6B4FF",
          "--shiki-token-parameter": "#F2A69E",
          "--shiki-token-function": "#E7A6EE",
          "--shiki-token-punctuation": "#B5AAC6",
          "--shiki-token-link": "#DDA6F2",
          "--dsh-jing-hero-art": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22310%22%20rx%3D%22360%22%20ry%3D%22105%22%20transform%3D%22rotate%28-16%20600%20310%29%22%2F%3E%3Cellipse%20cx%3D%22600%22%20cy%3D%22310%22%20rx%3D%22220%22%20ry%3D%2274%22%20transform%3D%22rotate%2824%20600%20310%29%22%20opacity%3D%22.55%22%2F%3E%3Cpath%20d%3D%22M600%20258l6%2046%2046%206-46%206-6%2046-6-46-46-6%2046-6z%22%20opacity%3D%22.55%22%2F%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22250%22%20r%3D%223%22%2F%3E%3Ccircle%20cx%3D%22900%22%20cy%3D%22360%22%20r%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%22760%22%20cy%3D%22180%22%20r%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M320%20330l4%2012%2012%204-12%204-4%2012-4-12-12-4%2012-4z%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M880%20250l3%209%209%203-9%203-3%209-3-9-9-3%209-3z%22%20opacity%3D%22.45%22%2F%3E%3C%2Fsvg%3E\")"
        },
        "lightCode": {
          "--dsw-alias-markdown-code-block": "#0D0915",
          "--dsw-alias-markdown-code-block-banner": "#1D0C21",
          "--dsh-jing-code-border": "rgba(200, 70, 212, 0.32)",
          "--dsh-jing-code-header-text": "#9E92B8",
          "--shiki-foreground": "#E7E0F5",
          "--shiki-token-constant": "#EBC890",
          "--shiki-token-string": "#D9B67A",
          "--shiki-token-string-expression": "#E6C289",
          "--shiki-token-comment": "#9186A8",
          "--shiki-token-keyword": "#D6B4FF",
          "--shiki-token-parameter": "#F2A69E",
          "--shiki-token-function": "#E7A6EE",
          "--shiki-token-punctuation": "#B5AAC6",
          "--shiki-token-link": "#DDA6F2"
        },
        "bubble": {
          "light": {
            "--dsh-jing-bubble-bg": "#eae3fa",
            "--dsh-jing-bubble-border": "#d0c2f0",
            "--dsh-jing-bubble-text": "#110b22",
            "--dsh-jing-bubble-code-bg": "rgba(30, 20, 56, 0.08)",
            "--dsh-jing-bubble-accent": "#ECA938"
          },
          "dark": {
            "--dsh-jing-bubble-bg": "#1b1333",
            "--dsh-jing-bubble-border": "#3f2e73",
            "--dsh-jing-bubble-text": "#c1bbd2",
            "--dsh-jing-bubble-code-bg": "#100a20",
            "--dsh-jing-bubble-accent": "#ECA938"
          }
        },
        "runningIcon": {
          "kind": "mask",
          "mask": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23000' stroke-width='1' stroke-linejoin='round' d='M8 1.8 9.7 6.3 14.2 8 9.7 9.7 8 14.2 6.3 9.7 1.8 8 6.3 6.3Z'/%3E%3C/svg%3E",
          "animation": "dsh-jing-icon-twinkle 2.2s ease-in-out infinite"
        }
      }
    },
    {
      "id": "nocturne",
      "name": {
        "zh": "夜曲蓝",
        "en": "Nocturne Blue"
      },
      "swatch": [
        "#1F244D",
        "#7A72B8",
        "#5D9CEC",
        "#D9BE7A"
      ],
      "primary": "#1F244D",
      "secondary": "#7A72B8",
      "accent": "#5D9CEC",
      "warm": "#D9BE7A",
      "darkSurface": "#181C27",
      "darkText": "#BBC2D2",
      "darkFilled": true,
      "light": {
        "background": "#E0E2EC",
        "surface": "#EDEEF7",
        "primaryText": "#121429",
        "secondaryText": "#7E84A3",
        "primaryButton": "#1F244D",
        "secondaryButton": "#7A72B8",
        "accent": "#5D9CEC",
        "divider": "#E4E7F2"
      },
      "dark": {
        "background": "#07080C",
        "surface": "#161A24",
        "primaryText": "#BBC2D2",
        "secondaryText": "#9BA3B7",
        "primaryButton": "#7A72B8",
        "secondaryButton": "#161A24",
        "accent": "#5D9CEC",
        "divider": "#222736"
      },
      "styles": {
        "light": {
          "--dsh-jing-light-wash-1": "rgba(93, 156, 236, 0.14)",
          "--dsh-jing-light-wash-2": "rgba(122, 114, 184, 0.10)",
          "--dsh-jing-light-dot": "rgba(18, 20, 41, 0.10)",
          "--dsh-jing-light-border": "rgba(18, 20, 41, 0.08)",
          "--dsh-jing-light-highlight": "rgba(255, 255, 255, 0.90)",
          "--dsh-jing-light-glass": "rgba(255, 255, 255, 0.76)",
          "--dsh-jing-light-sidebar": "rgba(204, 218, 246, 0.62)",
          "--dsh-jing-light-panel-solid": "color-mix(in srgb, #FFFFFF 78%, var(--dsh-jing-flow-bg))",
          "--dsh-jing-light-art": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%223.2%22%20stroke-linecap%3D%22round%22%3E%3Cpath%20d%3D%22M795%20150a95%2095%200%201%200%2070%20155%20112%20112%200%201%201-70-155z%22%2F%3E%3Cpath%20d%3D%22M160%20300c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M160%20326c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.42%22%2F%3E%3Cpath%20d%3D%22M160%20352c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.34%22%2F%3E%3Cpath%20d%3D%22M160%20378c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.26%22%2F%3E%3Cpath%20d%3D%22M160%20404c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.18%22%2F%3E%3Ccircle%20cx%3D%22500%22%20cy%3D%22352%22%20r%3D%2214%22%2F%3E%3Cpath%20d%3D%22M514%20352V292%22%2F%3E%3Cpath%20d%3D%22M514%20292c20%206%2034%2016%2040%2030%22%2F%3E%3Ccircle%20cx%3D%22810%22%20cy%3D%22378%22%20r%3D%2211%22%2F%3E%3Cpath%20d%3D%22M821%20378v-48%22%2F%3E%3Cpath%20d%3D%22M821%20330c16%209%2026%2022%2030%2038%22%2F%3E%3C%2Fsvg%3E\")"
        },
        "dark": {
          "--dsh-jing-dark-glow-1": "rgba(122, 114, 184, 0.22)",
          "--dsh-jing-dark-glow-2": "rgba(93, 156, 236, 0.14)",
          "--dsh-jing-dark-glass": "rgba(24, 28, 39, 0.72)",
          "--dsh-jing-dark-dot": "rgba(240, 244, 255, 0.15)",
          "--dsh-jing-top-highlight": "rgba(240, 244, 255, 0.12)",
          "--dsh-jing-code-border": "rgba(93, 156, 236, 0.32)",
          "--dsh-jing-code-header-text": "#8D9BB8",
          "--shiki-foreground": "#DFE7F5",
          "--shiki-token-constant": "#E8CE9A",
          "--shiki-token-string": "#D9BF8A",
          "--shiki-token-string-expression": "#E4CD9A",
          "--shiki-token-comment": "#8090AC",
          "--shiki-token-keyword": "#A8B9FF",
          "--shiki-token-parameter": "#F0AD91",
          "--shiki-token-function": "#9BC8F5",
          "--shiki-token-punctuation": "#A6B0C8",
          "--shiki-token-link": "#8DC4F2",
          "--dsh-jing-hero-art": "url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20600%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%3E%3Cpath%20d%3D%22M795%20150a95%2095%200%201%200%2070%20155%20112%20112%200%201%201-70-155z%22%2F%3E%3Cpath%20d%3D%22M160%20300c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.5%22%2F%3E%3Cpath%20d%3D%22M160%20326c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.42%22%2F%3E%3Cpath%20d%3D%22M160%20352c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.34%22%2F%3E%3Cpath%20d%3D%22M160%20378c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.26%22%2F%3E%3Cpath%20d%3D%22M160%20404c90-18%20180-18%20270%200s180%2018%20270%200%20180-18%20270%200%22%20opacity%3D%22.18%22%2F%3E%3Ccircle%20cx%3D%22500%22%20cy%3D%22352%22%20r%3D%2214%22%2F%3E%3Cpath%20d%3D%22M514%20352V292%22%2F%3E%3Cpath%20d%3D%22M514%20292c20%206%2034%2016%2040%2030%22%2F%3E%3Ccircle%20cx%3D%22810%22%20cy%3D%22378%22%20r%3D%2211%22%2F%3E%3Cpath%20d%3D%22M821%20378v-48%22%2F%3E%3Cpath%20d%3D%22M821%20330c16%209%2026%2022%2030%2038%22%2F%3E%3C%2Fsvg%3E\")"
        },
        "lightCode": {
          "--dsw-alias-markdown-code-block": "#0E0F1F",
          "--dsw-alias-markdown-code-block-banner": "#18192D",
          "--dsh-jing-code-border": "rgba(93, 156, 236, 0.32)",
          "--dsh-jing-code-header-text": "#8D9BB8",
          "--shiki-foreground": "#DFE7F5",
          "--shiki-token-constant": "#E8CE9A",
          "--shiki-token-string": "#D9BF8A",
          "--shiki-token-string-expression": "#E4CD9A",
          "--shiki-token-comment": "#8090AC",
          "--shiki-token-keyword": "#A8B9FF",
          "--shiki-token-parameter": "#F0AD91",
          "--shiki-token-function": "#9BC8F5",
          "--shiki-token-punctuation": "#A6B0C8",
          "--shiki-token-link": "#8DC4F2"
        },
        "bubble": {
          "light": {
            "--dsh-jing-bubble-bg": "#e4e8fa",
            "--dsh-jing-bubble-border": "#c5cce8",
            "--dsh-jing-bubble-text": "#121429",
            "--dsh-jing-bubble-code-bg": "rgba(31, 36, 77, 0.08)",
            "--dsh-jing-bubble-accent": "#D9BE7A"
          },
          "dark": {
            "--dsh-jing-bubble-bg": "#161b38",
            "--dsh-jing-bubble-border": "#3a3f73",
            "--dsh-jing-bubble-text": "#bbc2d2",
            "--dsh-jing-bubble-code-bg": "#0d1024",
            "--dsh-jing-bubble-accent": "#D9BE7A"
          }
        },
        "runningIcon": {
          "kind": "mask",
          "mask": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23000' stroke-width='1' stroke-linejoin='round' d='M12 4.1A5.6 5.6 0 1 0 12 11.9A4.1 4.1 0 0 1 12 4.1Z'/%3E%3C/svg%3E",
          "animation": "dsh-jing-icon-float 2.6s ease-in-out infinite"
        }
      }
    }
  ]
};
    // @theme-config:end
    // Central theme registry lives in theme.config.js and is inlined by
    // scripts/build-client.mjs. Each seed set is turned into DSH alias tokens
    // below; values that fail text contrast are adjusted by ensureContrast.
    const THEME_LIST = Array.isArray(THEME_CONFIG.themes) ? [...THEME_CONFIG.themes] : []
    const PALETTE_IDS = THEME_LIST.map((theme) => theme.id)
    const THEME_BY_ID = new Map(THEME_LIST.map((theme) => [theme.id, theme]))
    const BUILTIN_THEME_LIST = [...THEME_LIST]
    const BUILTIN_THEME_IDS = new Set(BUILTIN_THEME_LIST.map((theme) => theme.id))
    const THEME_ID_PATTERN = /^[a-z0-9][a-z0-9_-]{0,47}$/
    const LEGACY_THEME_IDS = THEME_CONFIG.legacyThemeIds !== null && typeof THEME_CONFIG.legacyThemeIds === 'object' && !Array.isArray(THEME_CONFIG.legacyThemeIds) ? THEME_CONFIG.legacyThemeIds : {}
    const normalizeThemeId = (id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(LEGACY_THEME_IDS, id) ? LEGACY_THEME_IDS[id] : id
    const RESERVED_THEME_IDS = new Set([...BUILTIN_THEME_IDS, ...Object.keys(LEGACY_THEME_IDS)])
    const DEFAULT_THEME_ID = THEME_BY_ID.has(THEME_CONFIG.defaultTheme) ? THEME_CONFIG.defaultTheme : (PALETTE_IDS[0] ?? 'sapphire')
    const resolveTheme = (id) => THEME_BY_ID.get(normalizeThemeId(id)) ?? THEME_BY_ID.get(DEFAULT_THEME_ID)
    const FONT_CONFIG = THEME_CONFIG.fonts ?? {}
    const FONT_SCHEMES = Array.isArray(FONT_CONFIG.schemes) ? FONT_CONFIG.schemes : []
    const FONT_SCHEME_BY_ID = new Map(FONT_SCHEMES.map((scheme) => [scheme.id, scheme]))
    const FONT_DEFAULT_SCHEME = FONT_SCHEME_BY_ID.has(FONT_CONFIG.defaultScheme) ? FONT_CONFIG.defaultScheme : (FONT_SCHEMES[0]?.id ?? 'host')

    // Shared design tokens live in theme.config.js under design.defaults; each
    // theme may override any subset through theme.design. Merge is deep for
    // plain objects and replaces arrays wholesale.
    const DESIGN_DEFAULTS = THEME_CONFIG.design?.defaults ?? {}
    const mergeDesign = (base, override) => {
      if (override === undefined) return base
      if (Array.isArray(base) || Array.isArray(override)) return override
      if (base !== null && typeof base === 'object' && override !== null && typeof override === 'object') {
        const out = { ...base }
        for (const [key, value] of Object.entries(override)) {
          if (value === undefined) continue
          out[key] = key in base ? mergeDesign(base[key], value) : value
        }
        return out
      }
      return override
    }
    const resolveDesign = (theme) => mergeDesign(DESIGN_DEFAULTS, theme?.design)
    let activeDesign = resolveDesign(null)
    const getActiveDesign = () => activeDesign
    const designCssVariables = (design) => {
      const d = design
      return {
        '--dsh-design-code-radius': `${d.codeBlock.radius}px`,
        '--dsh-design-code-border': `${d.codeBlock.borderWidth}px`,
        '--dsh-design-code-padding': d.codeBlock.padding,
        '--dsh-design-code-banner-border': `${d.codeBlock.bannerBorderWidth}px`,
        '--dsh-design-code-shadow': d.codeBlock.shadow,
        '--dsh-design-think-text-p': `${d.thinking.textMix[0]}%`,
        '--dsh-design-think-text-s': `${d.thinking.textMix[1]}%`,
        '--dsh-design-think-rule-width': `${d.thinking.ruleWidth}px`,
        '--dsh-design-think-rule-mix': `${d.thinking.ruleMix}%`,
        '--dsh-design-think-rule-padding': `${d.thinking.rulePadding}px`,
        '--dsh-design-think-chip-bg': `${d.thinking.chipBgMix}%`,
        '--dsh-design-think-chip-border': `${d.thinking.chipBorderMix}%`,
        '--dsh-design-bubble-max-width': `${d.bubble.maxWidth}%`,
        '--dsh-design-bubble-padding': d.bubble.padding,
        '--dsh-design-bubble-radius': d.bubble.radius,
        '--dsh-design-bubble-accent-width': `${d.bubble.accentWidth}px`,
        '--dsh-design-bubble-accent-size': `${d.bubble.accentSize}px`,
        '--dsh-design-bubble-accent-radius': `${d.bubble.accentRadius}px`,
        '--dsh-design-fade-height': `${d.glass.headerFadeHeight}px`,
        '--dsh-design-fade-filter': `blur(${d.glass.headerFadeBlur}px) saturate(${d.glass.headerFadeSaturate}%)`,
        '--dsh-design-panel-light-bg': `rgba(255, 255, 255, ${d.glass.panelLightOpacity})`,
        '--dsh-design-panel-light-filter': `blur(${d.glass.panelLightBlur}px) saturate(${d.glass.panelLightSaturate}%)`,
        '--dsh-design-panel-dark-mix': `${d.glass.panelDarkMix}%`,
        '--dsh-design-panel-dark-filter': `blur(${d.glass.panelDarkBlur}px) saturate(${d.glass.panelDarkSaturate}%)`,
        '--dsh-design-header-light-bg': `rgba(255, 255, 255, ${d.glass.headerLightBgOpacity})`,
        '--dsh-design-light-glass-filter': `blur(${d.glass.lightGlassBlur}px) saturate(${d.glass.lightGlassSaturate}%)`,
        '--dsh-design-dark-glass-filter': `blur(${d.glass.darkGlassBlur}px) saturate(${d.glass.darkGlassSaturate}%)`,
        '--dsh-design-sidebar-dark-filter': `blur(${d.glass.sidebarDarkBlur}px) saturate(${d.glass.sidebarDarkSaturate}%)`,
        '--dsh-design-sticky-light-filter': `blur(${d.glass.stickyLightBlur}px) saturate(${d.glass.stickyLightSaturate}%)`,
        '--dsh-design-sticky-dark-filter': `blur(${d.glass.stickyDarkBlur}px) saturate(${d.glass.stickyDarkSaturate}%)`,
        '--dsh-design-seat-blur': `blur(${d.glass.seatBlur}px)`,
        '--dsh-design-panel-radius': `${d.shape.panelRadius}px`,
        '--dsh-design-card-radius': `${d.shape.cardRadius}px`,
        '--dsh-design-border-width': `${d.shape.borderWidth}px`,
        '--dsh-design-top-line': `${d.shape.topLine}px`,
        '--dsh-design-running-line-height': `${d.runningRow.lineHeight}px`,
        '--dsh-design-running-min-height': `${d.runningRow.minHeight}px`,
        '--dsh-design-running-shimmer': `${d.runningRow.shimmerSeconds}s`,
        '--dsh-design-session-group-max': `${d.sessionActivity.groupMaxHeight}px`,
        '--dsh-design-session-row-min-height': `${d.sessionActivity.rowMinHeight}px`,
        '--dsh-design-session-row-line-height': `${d.sessionActivity.rowLineHeight}px`,
        '--dsh-design-session-row-padding': d.sessionActivity.rowPadding,
        '--dsh-design-session-row-radius': `${d.sessionActivity.rowRadius}px`,
        '--dsh-design-session-sub-min-height': `${d.sessionActivity.subRowMinHeight}px`,
        '--dsh-design-session-sub-padding': d.sessionActivity.subRowPadding,
        '--dsh-design-session-shimmer': `${d.sessionActivity.shimmerSeconds}s`,
        '--dsh-design-settings-card-padding': d.settings.cardPadding,
        '--dsh-design-settings-card-border': d.settings.cardBorder,
        '--dsh-design-settings-card-radius': d.settings.cardRadius,
        '--dsh-design-settings-row-gap': `${d.settings.rowGap}px`,
        '--dsh-design-settings-row-padding': d.settings.rowPadding,
        '--dsh-design-settings-title-size': `${d.settings.titleSize}px`,
        '--dsh-design-settings-title-line': `${d.settings.titleLineHeight}px`,
        '--dsh-design-settings-title-weight': String(d.settings.titleWeight),
        '--dsh-design-settings-desc-size': `${d.settings.descSize}px`,
        '--dsh-design-settings-desc-line': `${d.settings.descLineHeight}px`,
        '--dsh-design-settings-disabled-opacity': String(d.settings.disabledOpacity),
        '--dsh-design-motion-follow-glide-ease': d.motion.followGlideEase,
        '--dsh-design-motion-reasoning-step': `${d.motion.reasoningStepMs}ms`,
        '--dsh-design-motion-reasoning-step-ease': d.motion.reasoningStepEase,
        '--dsh-design-motion-summary-roll': `${d.motion.summaryRollMs}ms`,
        '--dsh-design-motion-summary-ease': d.motion.summaryRollEase,
        '--dsh-design-motion-caret-slide': `${d.motion.caretSlideMs}ms`,
        '--dsh-design-motion-caret-ease': d.motion.caretSlideEase,
        '--dsh-design-motion-caret-blink': `${d.motion.caretBlinkMs}ms`,
        '--dsh-design-motion-caret-blink-timing': d.motion.caretBlinkTiming,
      }
    }
    const buildDesignRootCss = (design) => {
      const vars = designCssVariables(design)
      return `:root {\n${Object.entries(vars).map(([key, value]) => `  ${key}: ${value};`).join('\n')}\n}`
    }
    const hexToRgb = (hex) => {
      const value = String(hex).replace('#', '')
      const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value
      return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)]
    }
    const rgbToHex = (rgb) => ('#' + rgb.map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, '0')).join('')).toUpperCase()
    const mix = (a, b, t) => {
      const ca = hexToRgb(a)
      const cb = hexToRgb(b)
      return rgbToHex([ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t, ca[2] + (cb[2] - ca[2]) * t])
    }
    const rgba = (hex, alpha) => {
      const c = hexToRgb(hex)
      return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})`
    }
    const luminance = (hex) => {
      const c = hexToRgb(hex).map((v) => {
        const s = v / 255
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    }
    const contrastRatio = (a, b) => {
      const la = luminance(a)
      const lb = luminance(b)
      return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
    }
    // Move a colour toward black (on light backgrounds) or white (on dark
    // backgrounds) until it meets the required contrast ratio.
    const ensureContrast = (fg, bg, min) => {
      if (contrastRatio(fg, bg) >= min) return fg
      const target = luminance(bg) > 0.4 ? '#000000' : '#FFFFFF'
      for (let step = 1; step <= 20; step += 1) {
        const candidate = mix(fg, target, step / 20)
        if (contrastRatio(candidate, bg) >= min) return candidate
      }
      return target
    }

    // Font feature helpers: normalize user-entered family names so they can be
    // safely serialized into CSS font-family lists (no quotes, commas, or
    // declaration punctuation), and compose role stacks for the theme.
    const FONT_STACK_MAX = 12
    const FONT_GENERIC_FAMILIES = new Set([
      'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif',
      'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong',
      '-apple-system', 'blinkmacsystemfont',
    ])
    const FONT_NAME_RE = /^[\p{L}\p{N} ._+\-]+$/u
    const normalizeFontFamilyName = (raw) => {
      if (typeof raw !== 'string') return ''
      const collapsed = raw.replace(/["']/g, '').replace(/\s+/g, ' ').trim()
      if (collapsed.length === 0 || collapsed.length > 64) return ''
      if (!FONT_NAME_RE.test(collapsed)) return ''
      return collapsed
    }
    const parseFontStackText = (text) => {
      if (typeof text !== 'string') return []
      const out = []
      const seen = new Set()
      for (const part of text.split(/[,，]/)) {
        const name = normalizeFontFamilyName(part)
        if (name === '') continue
        const key = name.toLowerCase()
        if (seen.has(key)) continue
        seen.add(key)
        out.push(name)
        if (out.length >= FONT_STACK_MAX) break
      }
      return out
    }
    const formatFontFamily = (name) => FONT_GENERIC_FAMILIES.has(name.toLowerCase()) ? name : `'${name.replace(/'/g, "")}'`
    const formatFontStack = (list) => list.map(formatFontFamily).join(', ')
    const normalizeFontStackPref = (value, fallback) => {
      const text = typeof value === 'string' ? value.replace(/[\r\n]+/g, ' ').slice(0, 400) : ''
      const list = parseFontStackText(text)
      return list.length > 0 ? list.join(', ') : fallback
    }
    const FONT_CUSTOM_DEFAULTS = {
      ui: normalizeFontStackPref(FONT_CONFIG.defaults?.ui, ''),
      code: normalizeFontStackPref(FONT_CONFIG.defaults?.code, ''),
    }
    // Mirror the host body declarations exactly: the user list leads, then the
    // built-in stack repeats so CJK fallbacks survive a Latin-only user list.
    const FONT_UI_FALLBACK = FONT_CONFIG.fallbacks?.ui ?? 'var(--dsh-font-family-text, var(--dsh-font-family-text-default)), var(--dsh-font-family-text-default)'
    const FONT_CODE_FALLBACK = FONT_CONFIG.fallbacks?.code ?? 'var(--dsh-font-family-code, var(--dsh-font-family-code-default)), var(--dsh-font-family-code-default)'
    // Subsetted OFL web fonts shipped with the plugin (assets/fonts, served by
    // the Host at /oh-my-jing/fonts). A stack naming the original family also
    // gets the bundled alias first, so phones without the local font use the
    // subset while desktops with the full font can still cover rare glyphs via
    // the original family name that follows.
    const BUNDLED_FONTS = [
      {
        family: 'Sarasa Mono SC',
        alias: 'OhMyJing Sarasa Mono SC',
        faces: [
          ['400', 'sarasa-mono-sc-400-52308bdd.woff2'],
          ['700', 'sarasa-mono-sc-700-f9ba6eb7.woff2'],
        ],
      },
      {
        family: 'Fira Code',
        alias: 'OhMyJing Fira Code',
        faces: [
          ['300 700', 'fira-code-vf-408e876a.woff2'],
        ],
      },
      {
        family: 'Noto Sans SC',
        alias: 'OhMyJing Noto Sans SC',
        faces: [
          ['100 900', 'noto-sans-sc-vf-e60598ef.woff2'],
        ],
      },
    ]
    const FONT_FACE_STYLE_ID = 'oh-my-jing-font-face-style'
    const bundledFontFaceCss = () => {
      const base = typeof document !== 'undefined' && typeof document.baseURI === 'string' && document.baseURI !== ''
        ? document.baseURI
        : (typeof location !== 'undefined' ? location.href : '')
      const rules = []
      for (const entry of BUNDLED_FONTS) {
        for (const [weight, file] of entry.faces) {
          const href = new URL(`oh-my-jing/fonts/${file}`, base).href
          rules.push(`@font-face { font-family: '${entry.alias}'; font-style: normal; font-weight: ${weight}; font-display: swap; src: url("${href}") format("woff2"); }`)
        }
      }
      return rules.join('\n')
    }
    const applyBundledFontFaces = (enabled) => {
      if (typeof document === 'undefined') return
      const host = document.head ?? document.documentElement
      if (host === null) return
      const existing = document.getElementById(FONT_FACE_STYLE_ID)
      if (!enabled) {
        existing?.remove()
        return
      }
      const css = bundledFontFaceCss()
      if (existing !== null) {
        if (existing.getAttribute('data-base') !== document.baseURI || existing.textContent !== css) {
          existing.setAttribute('data-base', document.baseURI)
          existing.textContent = css
        }
        return
      }
      const style = document.createElement('style')
      style.id = FONT_FACE_STYLE_ID
      style.setAttribute('data-plugin', 'oh-my-jing')
      style.setAttribute('data-base', document.baseURI)
      style.textContent = css
      host.append(style)
    }
    const expandBundledFonts = (list) => {
      const out = []
      const seen = new Set()
      const push = (name) => {
        const key = name.toLowerCase()
        if (seen.has(key)) return
        seen.add(key)
        out.push(name)
      }
      for (const name of list) {
        const entry = BUNDLED_FONTS.find((item) => item.family.toLowerCase() === name.toLowerCase())
        if (entry !== undefined) out.push(entry.alias)
        push(name)
      }
      return out
    }
    const clearTypography = () => {
      if (typeof document === 'undefined' || document.body === null) return
      applyBundledFontFaces(false)
      const body = document.body
      body.removeAttribute('data-dsh-jing-font-prose')
      body.removeAttribute('data-dsh-jing-font-ui')
      body.removeAttribute('data-dsh-jing-font-code')
      body.style.removeProperty('--dsh-jing-font-prose')
      body.style.removeProperty('--dsh-jing-font-ui')
      body.style.removeProperty('--dsh-jing-font-code')
    }
    const clearComposerRestyle = () => {
      if (typeof document === 'undefined' || document.body === null) return
      document.body.removeAttribute('data-dsh-jing-composer-scope')
      document.body.removeAttribute('data-dsh-jing-composer-gap')
      for (const card of document.querySelectorAll('[data-dsh-jing-composer]')) card.removeAttribute('data-dsh-jing-composer')
      for (const root of document.querySelectorAll('[data-dsh-jing-composer-root]')) {
        root.removeAttribute('data-dsh-jing-composer-root')
        root.removeAttribute('data-dsh-jing-composer-dock-inline')
        root.style.removeProperty('--dsh-jing-composer-dock-shift')
      }
      for (const card of document.querySelectorAll('[data-composer-card]')) card.style.removeProperty('--dsh-jing-composer-row-h')
    }
    const applyTypography = (prefs) => {
      if (typeof document === 'undefined' || document.body === null) return
      if (prefs.themeEnabled === false) {
        clearTypography()
        return
      }
      applyBundledFontFaces(true)
      const body = document.body
      const proseCustom = expandBundledFonts(parseFontStackText(prefs.fontProse))
      const uiCustom = expandBundledFonts(parseFontStackText(prefs.fontUi))
      const codeCustom = expandBundledFonts(parseFontStackText(prefs.fontCode))
      const schemeEntry = FONT_SCHEME_BY_ID.get(prefs.fontScheme) ?? FONT_SCHEME_BY_ID.get(FONT_DEFAULT_SCHEME) ?? FONT_SCHEMES[0]
      const scheme = schemeEntry?.id ?? FONT_DEFAULT_SCHEME
      const proseBase = schemeEntry?.prose ?? 'var(--dsw-font-family)'
      const hostDefault = schemeEntry?.isHostDefault === true
      if (proseCustom.length > 0 || !hostDefault) {
        const stack = `${proseCustom.length > 0 ? `${formatFontStack(proseCustom)}, ` : ''}${proseBase}`
        body.setAttribute('data-dsh-jing-font-prose', '')
        body.style.setProperty('--dsh-jing-font-prose', stack)
      } else {
        body.removeAttribute('data-dsh-jing-font-prose')
        body.style.removeProperty('--dsh-jing-font-prose')
      }
      if (uiCustom.length > 0) {
        body.setAttribute('data-dsh-jing-font-ui', '')
        body.style.setProperty('--dsh-jing-font-ui', `${formatFontStack(uiCustom)}, ${FONT_UI_FALLBACK}`)
      } else {
        body.removeAttribute('data-dsh-jing-font-ui')
        body.style.removeProperty('--dsh-jing-font-ui')
      }
      if (codeCustom.length > 0) {
        body.setAttribute('data-dsh-jing-font-code', '')
        body.style.setProperty('--dsh-jing-font-code', `${formatFontStack(codeCustom)}, ${FONT_CODE_FALLBACK}`)
      } else {
        body.removeAttribute('data-dsh-jing-font-code')
        body.style.removeProperty('--dsh-jing-font-code')
      }
    }

    function buildThemeTokens(id) {
      const p = (id !== null && typeof id === 'object') ? id : (resolveTheme(id) ?? THEME_LIST[0])
      const L = p.light
      const D = p.dark
      const white = '#FFFFFF'
      const pair = (light, dark) => ({ light, dark })
      const popBg = p.darkSurface
      const popText = p.darkText
      // The conversation flow panel is a theme-tinted surface (light wash /
      // deep theme blue); text colours are checked against it as well.
      // Light mode keeps the outer canvas on the palette background and lifts
      // the flow panel toward the surface tone (after both seeds were dimmed).
      const lCanvas = L.background
      const lFlow = mix(L.background, L.surface, 0.40)
      const dFlow = mix(D.background, D.surface, 0.45)
      // The left sidebar is a deep palette-tinted blue in dark mode; text
      // colours must also hold contrast on it (and on the canvas and panel).
      const lSidebar = mix(L.background, p.secondary, 0.12)
      const dSidebar = mix(D.background, p.primary, 0.30)
      const lCode = mix(L.background, p.secondary, 0.10)
      const lCodeBanner = mix(L.background, p.secondary, 0.16)
      // Corrected text / link colours (WCAG AA for body text), valid on the
      // base canvas, the conversation panel and the sidebar.
      const ensureOnBoth = (fg, panel, base, min) => ensureContrast(ensureContrast(fg, panel, min), base, min)
      const ensureOnAll = (fg, base, panel, sidebar, min) => ensureContrast(ensureContrast(ensureContrast(fg, panel, min), base, min), sidebar, min)
      const lSecondary = ensureContrast(ensureOnAll(L.secondaryText, lCanvas, lFlow, lSidebar, 4.5), lCodeBanner, 4.5)
      const dSecondary = ensureOnAll(D.secondaryText, D.background, dFlow, dSidebar, 4.5)
      const lTertiary = ensureOnAll(mix(L.secondaryText, L.background, 0.16), lCanvas, lFlow, lSidebar, 3.0)
      const dTertiary = ensureOnAll(mix(D.secondaryText, D.background, 0.16), D.background, dFlow, dSidebar, 3.0)
      const lLink = ensureOnAll(p.secondary, lCanvas, lFlow, lSidebar, 4.5)
      const dLink = ensureOnAll(p.accent, D.background, dFlow, dSidebar, 4.5)
      const lSecondaryAccent = ensureOnAll(p.secondary, lCanvas, lFlow, lSidebar, 4.5)
      const dSecondaryAccent = ensureOnAll(p.secondary, D.background, dFlow, dSidebar, 4.5)
      // Brand fills are the theme's saturated secondary hue with white text in
      // both modes (darkFilled keeps this polarity for dark too); the bright
      // accent hue is reserved for highlights, links, focus and selection.
      const lBrand = ensureContrast(p.secondary, white, 4.5)
      const dBrand = p.darkFilled ? ensureContrast(p.secondary, white, 4.5) : D.primaryText
      const lBrandHover = ensureContrast(mix(lBrand, '#000000', 0.10), white, 4.5)
      const dBrandHover = p.darkFilled
        ? ensureContrast(mix(dBrand, white, 0.14), white, 4.5)
        : ensureContrast(mix(dBrand, D.background, 0.12), D.background, 4.5)
      const infoFill = ensureContrast(p.secondary, white, 4.5)
      const infoHover = ensureContrast(mix(infoFill, white, 0.12), white, 4.5)
      // Warm gold is for small highlights/badges (warn label, status accents),
      // adjusted for text contrast on each base.
      const warm = p.warm
      const lWarnLabel = ensureOnAll(warm, lCanvas, lFlow, lSidebar, 4.5)
      const dWarnLabel = ensureOnBoth(warm, dFlow, D.background, 4.5)
      const lWarnPrimary = ensureOnAll(warm, lCanvas, lFlow, lSidebar, 3.0)
      const dWarnPrimary = ensureOnBoth(warm, dFlow, D.background, 3.0)
      const popSecondary = ensureContrast(mix(popText, popBg, 0.32), popBg, 4.5)
      const popTertiary = ensureContrast(mix(popText, popBg, 0.48), popBg, 3.0)
      const popAction = ensureContrast(p.accent, popBg, 4.5)
      // Shared surfaces. Dark code blocks are palette-tinted (never neutral
      // grey): body just above the near-black canvas, banner one step lighter.
      const dCode = mix(D.background, p.primary, 0.28)
      const dCodeBanner = mix(dCode, p.accent, 0.10)
      const dInlineCode = mix(D.background, p.secondary, 0.30)
      return {
        '--dsw-alias-bg-base': pair(lCanvas, D.background),
        '--dsw-alias-bg-document-preview': pair(lFlow, dFlow),
        '--dsh-jing-flow-bg': pair(lFlow, dFlow),
        '--dsw-alias-bg-layer-1': pair(L.surface, D.surface),
        '--dsw-alias-bg-layer-2': pair(mix(L.surface, L.background, 0.55), mix(D.surface, p.darkText, 0.04)),
        '--dsw-alias-bg-layer-3': pair(mix(L.surface, L.background, 0.35), mix(D.surface, p.darkText, 0.08)),
        '--dsw-alias-card-fill': pair(mix(L.surface, L.background, 0.5), mix(D.background, D.surface, 0.65)),
        '--dsw-alias-card-fill-hover': pair(mix(L.surface, p.secondary, 0.05), mix(D.surface, p.darkText, 0.07)),
        '--dsw-alias-bg-module-platform': pair(mix(L.background, p.secondary, 0.07), mix(D.background, D.surface, 0.5)),
        '--dsw-specific-sidebar-fill': pair(lSidebar, dSidebar),
        '--dsw-specific-sidebar-nav-item-active': pair(mix(lSidebar, p.secondary, 0.14), mix(D.surface, p.accent, 0.12)),
        '--dsw-specific-sidebar-nav-item-active-accent': pair(mix(lSidebar, p.accent, 0.30), mix(D.surface, p.accent, 0.32)),
        '--dsw-alias-markdown-code-block': pair(lCode, dCode),
        '--dsw-alias-markdown-code-block-banner': pair(lCodeBanner, dCodeBanner),
        '--dsw-alias-markdown-inline-code': pair(lCode, dInlineCode),
        '--dsw-alias-markdown-tag': pair(lCode, dInlineCode),
        '--dsw-alias-markdown-citation': pair(mix(L.surface, L.background, 0.55), mix(D.background, D.surface, 0.6)),
        '--dsw-alias-markdown-placeholder': pair(mix(L.surface, L.background, 0.55), mix(D.background, D.surface, 0.6)),
        '--dsw-specific-bubble': pair(mix(L.surface, p.secondary, 0.10), mix(mix(D.background, D.surface, 0.7), p.accent, 0.08)),
        '--dsw-specific-bubble-highlight': pair(mix(L.surface, p.accent, 0.30), mix(mix(D.background, D.surface, 0.7), p.accent, 0.26)),
        '--dsw-specific-input-major': pair(L.surface, mix(D.surface, p.darkText, 0.03)),
        '--dsw-specific-selector': pair(mix(L.surface, L.background, 0.75), mix(D.surface, p.darkText, 0.07)),
        '--dsw-menu-surface-fill': pair(rgba('#FFFFFF', 0.78), rgba(D.surface, 0.78)),
        '--dsw-specific-menu': pair(rgba('#FFFFFF', 0.78), rgba(D.surface, 0.78)),
        '--dsw-alias-label-primary': pair(L.primaryText, D.primaryText),
        '--dsw-alias-label-primary-bluish': pair(L.primaryText, D.primaryText),
        '--dsw-alias-label-secondary': pair(lSecondary, dSecondary),
        '--dsw-alias-label-tertiary': pair(lTertiary, dTertiary),
        '--dsw-alias-label-caption': pair(lTertiary, dTertiary),
        '--dsw-alias-label-dimmed': pair(mix(L.secondaryText, L.background, 0.5), mix(D.secondaryText, D.background, 0.5)),
        '--dsw-alias-link': pair(lLink, dLink),
        '--dsh-jing-secondary-accent': pair(lSecondaryAccent, dSecondaryAccent),
        '--dsw-alias-border-l1': pair(rgba(L.primaryText, 0.07), rgba(D.primaryText, 0.11)),
        '--dsw-alias-border-l2': pair(rgba(L.primaryText, 0.13), rgba(D.primaryText, 0.17)),
        '--dsw-alias-border-l2-darkmode-thin': pair(rgba(L.primaryText, 0.10), rgba(D.primaryText, 0.10)),
        '--dsw-alias-border-l3': pair(rgba(L.primaryText, 0.18), rgba(D.primaryText, 0.23)),
        '--dsw-alias-border-l4': pair(rgba(L.primaryText, 0.24), rgba(D.primaryText, 0.29)),
        '--dsw-alias-border-selected': pair(lLink, dLink),
        '--dsw-alias-appearance-selected-border': pair(lLink, dLink),
        '--dsw-alias-brand-primary': pair(lBrand, dBrand),
        '--dsw-alias-brand-text': pair(L.primaryText, D.primaryText),
        '--dsw-alias-brand-primary-invert': pair(L.primaryText, D.primaryText),
        '--dsw-alias-brand-primary-new-colorprimary-new-color': pair(lLink, dLink),
        '--dsw-alias-label-primary-foreground': pair(white, p.darkFilled ? white : D.background),
        '--dsw-alias-button-primary-fill': pair(lBrand, dBrand),
        '--dsw-alias-button-primary-hover': pair(lBrandHover, dBrandHover),
        '--dsw-alias-button-primary-dimmed': pair(mix(lBrand, L.background, 0.55), mix(dBrand, D.background, 0.55)),
        '--dsw-alias-button-contrast-fill': pair(L.primaryText, D.primaryText),
        '--dsw-alias-button-info-fill': pair(infoFill, infoFill),
        '--dsw-alias-button-info-hover': pair(infoHover, infoHover),
        '--dsw-alias-button-ghost-active-fill': pair(mix(L.background, p.secondary, 0.10), mix(D.background, p.accent, 0.16)),
        '--dsw-alias-button-ghost-active-hover': pair(mix(L.background, p.secondary, 0.16), mix(D.background, p.accent, 0.24)),
        '--dsw-alias-button-ghost-active-border': pair(mix(L.background, p.secondary, 0.55), mix(D.background, p.accent, 0.5)),
        '--dsw-alias-button-floating-fill': pair(L.surface, mix(D.surface, p.darkText, 0.06)),
        '--dsw-alias-button-floating-hover': pair(mix(L.surface, L.background, 0.55), mix(D.surface, p.darkText, 0.10)),
        '--dsw-alias-button-elevated-fill': pair(L.surface, mix(D.surface, p.darkText, 0.05)),
        '--dsw-alias-interactive-bg-hover': pair(rgba(L.primaryText, 0.06), rgba(D.primaryText, 0.08)),
        '--dsw-alias-interactive-bg-active': pair(rgba(L.primaryText, 0.10), rgba(D.primaryText, 0.14)),
        '--dsw-alias-interactive-bg-hover-accent': pair(rgba(p.secondary, 0.14), rgba(p.accent, 0.22)),
        '--dsw-alias-interactive-bg-hover-solid': pair(mix(L.surface, L.background, 0.4), mix(D.surface, p.darkText, 0.06)),
        '--dsw-alias-state-business-primary': pair(lLink, dLink),
        '--dsw-alias-state-business-tertiary': pair(mix(L.background, p.secondary, 0.12), mix(D.background, p.accent, 0.18)),
        '--dsw-alias-state-warn-label': pair(lWarnLabel, dWarnLabel),
        '--dsw-alias-state-warn-primary': pair(lWarnPrimary, dWarnPrimary),
        '--dsw-alias-state-warn-secondary': pair(lWarnPrimary, mix(warm, '#FFFFFF', 0.15)),
        '--dsw-alias-state-warn-tertiary': pair(mix(L.background, warm, 0.14), mix(D.background, warm, 0.16)),
        '--dsw-alias-trajectory-accent': pair(lLink, dLink),
        '--dsw-alias-hovercard-bg': pair(popBg, popBg),
        '--dsw-alias-hovercard-label-primary': pair(popText, popText),
        '--dsw-alias-hovercard-label-secondary': pair(popSecondary, popSecondary),
        '--dsw-alias-hovercard-label-tertiary': pair(popTertiary, popTertiary),
        '--dsw-alias-tooltip-bg': pair(popBg, popBg),
        '--dsw-alias-tooltip-label': pair(popText, popText),
        '--dsw-alias-tooltip-key-bg': pair(mix(popBg, white, 0.16), mix(popBg, white, 0.16)),
        '--dsw-alias-toast-bg': pair(popBg, popBg),
        '--dsw-alias-toast-label': pair(popText, popText),
        '--dsw-alias-toast-action': pair(popAction, popAction),
      }
    }

    // Animated whale mask frames from the DSH Host (MIT, see NOTICE.md);
    // embedded so the plugin's own running row keeps the host whale animation
    // without cloning or reading [data-chat-running].
    const RUNNING_WHALE_APNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAcCAQAAADYBBcfAAAACXBIWXMAAAAAAAAAAQCEeRdzAAAACGFjVEwAAAA8AAAAAO2clZcAAAAaZmNUTAAAAAAAAAAcAAAAHAAAAAAAAAAAAAEAFAAA0ML43AAAAZ1JREFUeNrdU80rRFEU/z0fjUhNLNRrMiYmNhbCZmxZm5WFZmVjISULKRul7A3+AKRGTcmsNEq9hY9SYxSjhHwkZESjkPH1m/G688ybxx1Lv9d959xzzu++c849T8EfUSi0FizBjk185HtEEG8kraMLFfnQCpDAIaZITT0bGIFLNuUXrFI6MQgNSZKTmEa5DHUbj7DpeikTjpG8zEx+xRwDh77lsEhLn1W4IrQmVpZ67wuLHdc4wiyaeUAUIexaHdLDgDPUGSzzerO+nggGUJWbOkz3LVrFvpKpNrLianRiEnFxhIaSbGovza/otijLg1EE0lS32e3FHR0+yyb66R3L7arBFR5yVuPAAmlhQ0uz0E+319BdN9poC+CZdr+5vgwmGOChdHPwE4a+XqDDfI8ZFOOSA6cycI30GI7ZzzhvdAs7bNwP8JEyTlmEdwbngTCJTsoyypA8TeV3NF2/wZ71f2hOVMGMrh+g1qr1ZmI714qun/JHU2WJ9bjHua6fcLnkiDYOdETs4ulBlyI2cEXF7il9KVJQOI8O/C98Ag5meU925KTLAAAAGmZjVEwAAAABAAAAAQAAAAEAAAAAAAAAAAABABQAANe0VH4AAAAPZmRBVAAAAAJ42mNkYAAAAAYAArYgHbAAAAAaZmNUTAAAAAMAAAABAAAAAQAAAAAAAAAAAAEAFAAAOiKHlwAAAA9mZEFUAAAABHjaY2RgAAAABgACWR24UAAAABpmY1RMAAAABQAAAAEAAAABAAAAAAAAAAAAAQAUAADX6PXtAAAAD2ZkQVQAAAAGeNpjZGAAAAAGAAK1JibPAAAAGmZjVEwAAAAHAAAAAQAAAAEAAAAAAAAAAAABABQAADp+JgQAAAAPZmRBVAAAAAh42mNkYAAAAAYAAlwX9dEAAAAaZmNUTAAAAAkAAAABAAAAAQAAAAAAAAAAAAEAFAAA1w0XWAAAAA9mZEFUAAAACnjaY2RgAAAABgACsCxrTgAAABpmY1RMAAAACwAAAAEAAAABAAAAAAAAAAAAAQAUAAA6m8SxAAAAD2ZkQVQAAAAMeNpjZGAAAAAGAAJfEc6uAAAAGmZjVEwAAAANAAAAAQAAAAEAAAAAAAAAAAABABQAANdRtssAAAAPZmRBVAAAAA542mNkYAAAAAYAArMqUDEAAAAaZmNUTAAAAA8AAAAZAAAAFwAAAAMAAAABAAEAFAAAeSllpQAAAY1mZEFUAAAAEHjajZM7LARRFIa/tRHZLRQ0Yi0hktVQUIhChVJEIqql0iGiFYVGpSFRUHlUJBQS1dIQBSHxCoVE1iMhYoVQENbj39nJ7NjX7LmZ3HvPmW9yzn/OuIB6Zlhlgh9ytiW++WWXbopzRR4JMyUotvYYpcoJyOODbe3lDLPFl7AosxRmhw74xGuevXRxLiyEOxsyp1dGbHc3K/IMZXrdpadWFbil25nlLeSBa+ZpEHrKGiepYFChWwI2z4IpR3wdqc6SZGhYgWcarXsRA9SpMj8dUvPRgrfwJKA+Q6tghvSbGFP/YpA9F9p5kqs3o0yTio4nO/3c85aatayMZQEb6mKKDSrQaVOuWin1K6UP+aet7v2z2OA0a6/QV19tmt3RZu9LwvIViuLTTG/SoikIE9G6ZF8yR9MXGDQLzNds7+Q20yEhFdo92tdzAUqV0LZ5jiitjKOfsB5VtmieL6SVyxlpNVKL25Xq8TkjAV64sRCodEIK1PtD6xYxRtMBqdFzbN3ejV8trf0BBGF5Pl9j8egAAAAaZmNUTAAAABEAAAAZAAAAFwAAAAMAAAABAAEAFAAAlSjStQAAAYlmZEFUAAAAEnjajZJLKERRGMd/IzIpKUoZI6KwYEWzk5SFjVlPZEWk7GWhlBRFdpOUYmlNeRQpFJFHJGVBjbwVFkqY699t3LnG3LnznU7ne/3P9/QANUyzygifpE0zGDqHtFGYLiTCPWNETeAeQ1S6Q54UAYrpY40PwaKKm58ass43eTHeS1AfGGyRlQoyKZcRm+xhVpoBJ3ePbgUH5BJg39J6ueOFMPWyn7BgJp5AQf16S61NEzab8XtO6cefCOqS4ZVGS85lkBA+ObYywbUJvOaCHatqUbuaYNDtUECAYbb5kkeDXd3Cg1S9jm0alXWDjL9Kn8b6/j9rsyFTAkSSzatHhlCCrpJOVWFoB+uSBR+XqUmvn3nebD170/TK4nOJUw43WpkircySKjtTIo86l+xqMg57HtJ/Y3oz1Zud9HZ6WZBys1iDxXQAPiW0GePvOXdys3e5Q5XNxfgLRfO4Q5p1V2L8lZbf7w6p0vZGLAiUukGyKeHIkp51C9wg1brHlvRhtjop/QCG1HijvqY2swAAABpmY1RMAAAAEwAAABgAAAAXAAAABAAAAAEAAQAUAACGZ5SHAAABlGZkQVQAAAAUeNqNU00oRFEU/t74SaFJDSlpZOGnUbKYhfzssDA7NUpZKBsiRUrKRhaaZmkr2VkYGysbpESIKCG/k4yhTAyhKcM3t/euN7yZ987tvXfuN+e793znnFGQjx0cYRCPsGhd+OZ6wjBc1ghzDJ/As6AFMYMmM0KAgXlcnVjCi6CtoTodYZIh7apvQz0WuQ+jJDWhAl/YSEKmSAmkCs+g3GJ0IIR9ia3DCzcu0YIG5CLORP+YA1F8yLQS1ie0aCsEH2q1nxTxbsQy7OjBvNQyxLuv6bmpqllgZyxGFkY1YiWueJbPMO0yTONBva33Fy7EKQF/Cq0KdcbwhnI9aMchKXWG4f141ZVfmofgiG5fgBq0YQCbIp3x/yeNEfbyW0T5kaRKbWmnK7rwTM5SDnv8iQUOygXu2IEw7omeYNtImEfWKYpjK3ObGEOXuDWOVfNwB8u2q/q3ommGZpNeN/s4q/rncHJnQmjls6L6N0yr1IxQhXeZSJCPMz0hmxOzJ9GIaFpaQuJPeSDRmOiKof0ApjR2SJVHJYoAAAAaZmNUTAAAABUAAAAYAAAAFwAAAAQAAAABAAEAFAAAa63m/QAAAY9mZEFUAAAAFnjajZNLKIRRFMd/w3hkogxSlEekkI1nWbGxkAUbEwuSkpSNJUVqLGdB7IRSWCIpZcHaKwvKq4iyUGTh/Rh/4+ubh3mdr9P933P//3vPPed+FsBFN9MM8k5UZhPxGzcn9JIcjaBZ5CnGeNP4xhqdJIYXtIs4oDGNIY6F3ZxSGU5QIMqSOctiXPNXysNJtngh32feqjtdER+cHCvfo58S5s3YEXYa+KSMeqF7nv/LppTGJBZzXuW5y9/3zYbqZ/cXJLGppVmfsjrUlzaacHLhkX2yThcVXkkcKwpvqiv/rY5FPozzRr1hKyMKbPsk5mvptOhubp3rZ06FGkPUskdrq4Hb5So4HYRcyIJWDn8TtvotVMvvjF441Ps/y9NGz8rexVPgTvt8UaSxzyzqA7ssM0xGsCxrRJjzoBMR8yO/2xkJaj3oUftGtBQ9uTMDn3MbihZjog4SmDDwJZmh/gqv4Lf+6wa+Vr2zIwlK9cgvDHwjjyCwkcOOGX2Qp4YXFMsPzOgrgS017QfmPW/FcBQEJgAAABpmY1RMAAAAFwAAABgAAAAYAAAABAAAAAAAAQAUAAB0xP09AAABiGZkQVQAAAAYeNqNkzlIA0EUhv+I4hG2UBFTSBQhGDUSURAstRK0UGwUAhY2ESuxsbCwFQuxiGm0srM1rQYUBUXEQhSWSAoP8EZUgnisf8Zhs1n2esPsvpn5vzc77836kLcWqNDg2UYpPkCzd+CUgIY3LHmDKinewQhuBXaIeQSdgRrK0nyXYZzy/70mnZEnShTpd2AdP4RmnIA1CuYM4whDfPNpa2H8IoeoYWaMIRbRih7UWSOzFGTRpI/9DKDJlsUKP1Q3n3xvIIYHdONKjuPoYt6quG8U9RzvYRlHuDGCSUY7R8Bi/14k8Cp2+8KCcSHO/Kisi5WVYxhbRHaLp6c4NW2TmhCecWcuagWBbQtxgNfmHR/oBEqLFvrEzcrbECb0lNainWdMsZgZc6Q0KxKSdSi0HPYxYPWVbVzcFN4xXgToYgkC/cK7x5m7XOGxVOlf4NFOVqJ7MV6IVelf8qCKGzDInpL+NXvQDYgwGxkD0OAM+NHI3BR+KaDaGQizn+iznzCXVLc/tKFt0oCr+UAAAAAaZmNUTAAAABkAAAAYAAAAGAAAAAQAAAAAAAEAFAAAmbfMYQAAAYlmZEFUAAAAGnjaY2QAATWGZwxfGIgGSQz/gcqTiddwneEzw2+gpr0MBsQoFwQqXcdgx/AASP9n2M3gx8CMX4McUNkWMMucoYfhHZB3E6gJD2Bi+MHwloENymMF+ugZUFMYPi1rgAqykPiiDK+BkA+3BlOghs8MqkgimUCRXAY9BmMGXuxa2oAKrjNIwvkS4ACAwCsMvQwqmP7YAZS6CwwxGKgAhtcMhgkM+xjeg7WtZXAHGoMEWBlWAoVPMwhgsd+eYTHDd7C2b0DHwgEjQxlYCxNWR/MDw+0sUH4FqnANUCgER9AUAuUuAzWiACGg4EosipXBQX8X5AsWFAlQWroCZgUzRDEIQ0VlGZSA5AKGEmAEo4GjDL8YpIB0MlKw/mf4wHCQwRqbK02AkgvBrCsMr8CmEgBzgBogJr1jOEdYOR8wEd6Gsm8yvMCdVmEgjoGdYSKUfZ9BnIGTkAYvIN4KZT8C5xMCGnSAEX8fyn5MWAM3MLTPwEVfA7Ewfg2aQIwImV8M6FEKBwCS9m5cEcDlsQAAABpmY1RMAAAAGwAAABgAAAAYAAAABAAAAAAAAQAUAAB0IR+IAAABn2ZkQVQAAAAceNqNk0sohFEUx39DI4wFIuVdFoSSWNqJUkQmC03KwoIyFrZKlFI2FqRslLCxIdkoxUbJbJSU5NEwKZRHInmN/3w+nxnN69y+e8/93/M/93znnGsD8mhgiXfilm387JAer3mxzAPjhD4c8RCGZNzKOK9an5ihNBZhSoZOram4WOVLu3nyoxF6ZDJq7QqY5YMbciITsnnmNuSXu+ViPZJ5Ii+aW0Rbs7B9mqjFQzPVpHHF539SikA//UHIoJm5wHhhkXo5NsVmzNVs6A430yaaRC+ZWouooEo7uGdFYZ7rdlNKOJO3yTBBJ6s+e9Z9rr+DHI4ETET413JGVKkPaoLBDA5Vh8qwhFy8ctf5H3YKHAhJeZUy5mZBqQ9NiynDgtuN8BZ5DMqUny3qgrP0I3Z8OirkjWU61Iw+7rhWyn0K1RMuzjaZj2lNUAAH8fTtqghlBuGLzdjmWWqBXVO/5DSSWYKldUmfM/VjPSt7LEKjvg1TvxCeH4tQyYOK8yNeo4+iEhzyaDWW0hmoe1RCufEOfuXdeClh5RtgrHdK0qK40wAAABpmY1RMAAAAHQAAABkAAAAYAAAAAwAAAAAAAQAUAABnMvgpAAABimZkQVQAAAAeeNqdk8krR1EUxz8/87ggkqEMmZfCysKws5CNhPwBbJQVKdkoG2XFhpKFHVmwIUqmLCgLO34SIbNChgxfD8+l9/x+nNvpnHvv+dx3zj33efiXVHPOJKl/QaZ55oUruv3FonlklhoOhb2wTDtJvpBkBU7IBtPIIk+aXcrzIRfs2X4UTdwK6/od6VNItTHP4VgrlW7hHmkMXu7J09c+pYQFJTlHge5ynXEjC1tadOo68cbKinUZn2OKOiK/IwEMasNLpr2STidV+n4+DYxY1b2PYRPr1cI1FY7ph6iyHvXvLSLM3GjmTj2qcKk6kPkf12RJIQ/sEu4A5LMqoMPprAFtFFteKEWUapTTyphafKaqHKVfSJZsLTfGjV2o7DizL18SxgFHSsLDidIbYodTtXWLbfd30KwT22QTZcf9e9VLCk2QjfAXSVPgzId/yKZbWIDh10tHP3wv2T/qdETKpDM2EuT2q5lIrn6ufRuBDF9IKCms2bMzaawvJE+6Yc8erVflKK8wQHZ7t6IvXQAAABpmY1RMAAAAHwAAABkAAAAXAAAAAwAAAAEAAQAUAgBKbYFrAAABgWZkQVQAAAAgeNqNks0rhFEUhx+mGUlsSL5KieQjSoMVWchYWFgIYWnJgqWNFVnZyMaSJmp8/AfCwoZsSEJIUSgihPD6uV5jxny953a75573PPee37lvEm5muGVM07G184HFDcNUOEWmBHzfYWmcadeQGJlVqps0uliwwVWq4iOjSvLafpI8v/aPNMZDepUyHhbplLrzeEg6p3zSHFHsCts8c8AyA+T8h+qF3NESEqkzml4FPRjP4pCAmjRC0W9KK/emb64g5NXwGHXVTHBigxaLf+eWcqTADKkxyq/CZ/rZHxrMYEOhPTKjItmsh9/xYx7mFPYTGfdxoS8napWpNdTc7FBuK2qlllydnmurCqhz19EK2OTNrJNBwRbHzNMW640KzXtAgdZruiU6XzfHtSGl9mmt0TodKyk5bNfBu7nlwYh2YHk6e8l4LinacoIMCumx/X1enBTWpLlm+0ekRP6MkUglT1wGEShJhHgo1kP+2pVmViKkTP5ucPdomhDVvgBvi3PNnkEo4AAAABpmY1RMAAAAIQAAABoAAAAXAAAAAgAAAAEAAQAUAQDtfDBJAAABl2ZkQVQAAAAieNqVkssrRVEUxn9c7+QZeXYHMpFMGMjEwEiKIsrM/2DAVCEjSvgDqJtHHqVkQDFBBsg7eRSDq4hSXl0c3zndrvu+x7dbZ6+91vrO2nutFQcU08kC1/wLLgw+6SXHLiFOckUB8aRI22eHA1a5jUXLUp51nIyyi0e6oe94rKxpvPOAw9JTaGBAmQ1OKYpOm1VQc4BlWJbF6KQK3nCTF2A7FG2GPd3ikSOmaCc3mNalkA0y/SwdsnxwwxYXqqxhrTs2OaP2L6hbxhtqAvI7vFoCjfSzJtKPoob8s7Xqj18MKiQSSnnhOegZ1CmXoU6lhaWUcS5vS6gjnRU5JkLsyQp+kmfybyL8kcoJ2VommqimkHx1rJpEVbiPETU+LA7UahNj3pqZa5sejVpElCvEpb1Iu1uFr5IWUppgQ6tkSeKUTGtWwiI+6Nymuy9rf7SebwslutScpSXyrZdgJ1O7ZN7SPFxqJmyR6iWbXv2CDJXbBqlSLXT7SGYtY5KSNCrHvtO9JC82yXzDke/0KnGEJ/0CiMJwi2GQPT4AAAAaZmNUTAAAACMAAAAZAAAAFgAAAAIAAAACAAEAFAEAK6+kfAAAAZJmZEFUAAAAJHjajZPLK4RRGIefcZlxj8h9QUlCSsRSbCxICinkv8DGylYJiVixsHFJiZUkO0LKRBmUIrmU24I0+Pya+Wb6jDEz7+l0zvl973O+c973PTZglWqmGeeJiMyGg3fc2PnmmnMO1Ta4Dw2VYTBBM7McCzPUPlkmNxSSLac1c26nmG5OpZyQGgra077WXaMYFDSlWQK1VJD+F2mUwx7xv7QjXqQZZrtikjYKpfu3Hpa8TrIF6ZXyyhYjiuWmwmP4W4/XIZZ9Lc6otEAFOqDP4mnQYedxcUe/T0xjTpCbIaL/vXMGj1wQZ5VauRS2Q2JQIF8ZM6gPlJNUCQYzf9wdytsDH9572AI+xuFUpryBaKKKHDIVpSrd9oYWDoKfeN+stVFLlHYYEPqPFcphQWOWiueWTiUyl5jQFdcnpEtjjcax4C5RAet23ljR+Oy5dASWp70XzeR+sRvJXzrUlzwztzJdEglSp75tzl2kKNxhkXKVxK0fQa8nDGKnSC/TZ3eeqgqDlKo7/av3IPH02A8cmXHtCPvvJAAAABpmY1RMAAAAJQAAABgAAAAXAAAAAwAAAAEAAQAUAABBAXmqAAABjGZkQVQAAAAmeNqNkksrRGEYx3+MQk0YUVNuC+OShcuGYoOsfAJpFGWlWDD5CBY+gJKyQtjIwkpNycKCJmWyQe6KJpFLBtP4n3E6nTHjzPxPb+9znvf5P/ccoJpbYmSNYRlfMUZ5toRN4uZ3xCLjtGYiHHOPj1l2ebOI/U6EHaJ4ElIOlfSwLsonvf8TpmQwnqQZUFW35JFPM/Vy8wdFXCiZliTdnJyE+Uok+EKQyeT3Dr65ptGm8fGutPZFXOLOrOyFPVFHfg2mpXjFb6NUUWzJbcxwbjXEhF+9irNBiUN75mURsNdiTORaZaZHl15DuOyqXE0jrkxdKcZ5KvtZlbaQ0rRt+qjRqkChZl6hhfHSTqfiXzKk4aZgVTFKdY/yYa1MnEfl78acrh0eNTGkbAtkEmNBkSI8cKIe/YOAvE3ortW9nM3mHsivkVCZCCuZzQ2/W6b8JHJa5NrkQZ01Uz6lKTOhWydoymdqqzcToUFbe2NFMFJ0JLg1pkPrL5Io3ZFQpxO2/qI6rnSEHwtTeKfI/H/kAAAAGmZjVEwAAAAnAAAAGQAAABcAAAADAAAAAQABABQBAGJuG1oAAAGPZmRBVAAAACh42o2TyytEcRTHP+M1kpApFoY8NrIkskPy2ChTFh4bioWNhT9BJJStjfJKkpWFyMRSykKzQooRE0WNBZHS9Z3br3GHeZ3br3Puud/Pr3N+53ddQCdlbPJF2pYrscWFwKx0kSYBL1oW7xwygw93KmRc4jH62OHWBi0eGU2O+CRaMnEJg6zypsxkMiRbZT1T6MiUqDOL+mTQsAQHZDgyzcqc4leJYY5ZpJvMv9C6JGsxbZ/YXQW5NP2FWKCfVlVgzM2W0udU8ZtpwWNHHgbY5dOgXxT87junxBsdCYrPU3GzUoQ1R4cNCfmmJ2HPR0J8f5N1GucTRXHkNToGi5V4O03rQ5cd5dCgdltpY4Jt+1LNayBxLNJRo3yvqrYcT0iwMVcMkMO99quQ5I5SljXkiD1yRkBdxrURiafk8+X307vVkTMply+Q30sH8Ep4bOIw14lkGTFzgQ0TX1Gd6JdzIu1afhMH9cWbGqnllQcT32hVpkLcavw8+hY53uJUSK1WIPr28W9mUfsBteV4Y87UdkEAAAAaZmNUTAAAACkAAAAYAAAAFwAAAAQAAAABAAEAFAAAaN+OnAAAAYtmZEFUAAAAKnjajZLLK0RRHMc/M14LpTw35LHxiqzJgo0oJfLYWVjIRqTEQlEekX9AyYaVLGShiJKyUBYS8kjyGJKFRxrk/Z3rumOYOzPndM/5ne/9fs85v+/vOIhnjB1GeCbE1skHnxzRRGpognnRB3jR+Mk2wxQEE6xyrTGOZkndhmwm8FljomSYcTglLGh9QIy9oF2EUR+kT8i4vSCRSxEqfLB9HulgkjkGKcbxV1IqwYNGb+sycvnp57Iix1dSpXRfabDWkTK7hVxZUU6/quSRXbOmfK3cCnAJ7LW5dibdLPEkRp0XTOXEqIhdK+KNPaJ/Q7Hs8k6eX3q8bvBI1l+4Wme0+dDy5V8rU9zrT+3/fXoE12hOMinevkLhN+W3xxGcqdbJelfT1Os5XnDLlarkkk8b/u5ZqZ2GjE3cooTQZiXI1uzUg18OTk+QQ+tm7OLYjua0okbFE2Z8SJoyCiIo07doxqfCU4IJsriTSz8CdEZAQRTpbFrojVH3gAJP0bcs9FVfmH/BF8qidimHwwo/AAAAGmZjVEwAAAArAAAAGAAAABcAAAAEAAAAAQABABQAAIVJXXUAAAGOZmRBVAAAACx42o2TSyhFURSGv+uVZzJQyGuiSEkyUyjKVBkwvCnFRMrAwKOUicTEUB4DxVwiyqPEgFsGYuBNHlGiPPL2n+M493Rv515rt9tr//v/11pn7X08wBwlDDDIN/+yIhGNsUE90f8RdIrcxiRfWh+YohZPaEG/iBVacxnm2sy1Sk4oQb0oHfaukFntr0l3FyTq+JA4B9InyYIbPZI37vASw6KNLVFONecqtIxkrngPFHnwKWazA/FanTPGOzMqO9ZPNixH8fPoVjG/FkGTYh+JXkIpVarjiRV22WfiT5hqZhkXNdjS6OLYytfuh5PYMiVulscNrxQ7oXjWJal0ac6yzuoC4XKBvQFYFPm0cKCTnuA4rYIbtaYwpmZ/O8YlDc4u/fnH6k0GL4xKdqSbMMwg7+jZPAbHr9bhkOndqoGe8O92WoIi0/tgLTw9WY/EZ/lnXLjR/BfVqN9nxPL39CVx4QQ1mvN2BsgKJyjkmRPLP9XMDi1IIJNNG703vymkoEBz20Y/A27IYT/B6HVDLs7LpAAAABpmY1RMAAAALQAAABgAAAAYAAAABAAAAAAAAQAUAACafOcmAAABkWZkQVQAAAAueNqNk0sohFEUx3/jUTMUFkTRbAnRYGNhYxZSlrJToySyUBa2HilZ2skjKTVlZUXKTnmUWFAUeS4opUnGM8Z/bt88mMc353a/e+7/nP+595xzPwfgoJ5jvslYlglxTlOm7gW8ixDSCbOUZELolvMEwzxrfWeJRjvCkByHtObSwQqf2q1TlY7QLJe56K6Icd54pTY1IZtTAhTHIR6CKkIaadMZi3+QGb7w0kAdruSUTVFG4vYdpm7h8cMuU3TijJgc5lvClqJNM8qHhfbg1lqmXDzkSXtTKdY44CyW7J7irZKTJMcuhYuc6IsZ8tkR4E+Rp5t+XmTvigedbAtqTUpwsi/b2H+4ReBkwpUqGeA2oZJGBgX3mYwWeIreOzweVAZHrEqRip1TSrle1Ty9XHJn0BD3nKgzwcT4XhlnjPbIxZ9QKcQvQr3RPlUxWymU26GlX+saKSQrqvn0wBcs/Uw9dtkR2jU3LP3OtMqGUKO/4MrSb+wJ+VToaUUkYHJKS6jWPIqi3/86FCe/J0tyewurm6sAAAAaZmNUTAAAAC8AAAAYAAAAGAAAAAQAAAAAAAEAFAEAbvEFjgAAAatmZEFUAAAAMHjalZMxaFNRGIW/NGmstMVKzVDaWLMpGYMdxEFEAgbp0KlEFGoXwaGZgrgI4lJxEqqT0uIgIoV2ErqUDkKpUEQ0EEHQVKJ0SEwVFCk8T25e8l7SvJf0v1zef88757/3nv+9ANBHhB0OEZ/4x12C3dInsMzY5irhbgTzIt/hvRH95iVTBPwFT0S8qAMlWaRiZBtE/QTXRcnY+RFu6EaWLBj2FgyyS57+xjrIQ0lWvehBOVRmhlFWbMRijctc4AuXSDDAD/ZbRQHeiXbPhczZzlXHH16RIuSQqxEzF70tx2rRy021M6/650hzXEiZN3wQ8rwuHOGjqj1ua2mM+xTt/WYdeNhIHnmac5Zfen/eDR0zd0m0pfeb1mZa4ZTArGs9RFwNvcVT3cFi4WCdrOC0nhGWKLmcsnjLpNulWoTk/VHGZOQLpvnMN/bUhSIFcmy2O+cVVXpgsooM6CKWJYibXS3WO9NP6CPZsvPvOpxH9DSya+rvMzvPcdLrZ3IESc3Xdl7QsaKdBKf5ydeGAMb9BWFOqc/1KJmm+QrOaDqCv017N8V/wFN5Jj/lbF4AAAAaZmNUTAAAADEAAAAYAAAAFwAAAAQAAAABAAEAFAAAaRRL9gAAAZBmZEFUAAAAMnjajVNPKARhFP+tYcOBJCkrf+JAIcnBvxymtii1B0opDo5OUmoP5LpHqeWoXHCRItYeONlSyH03rbCby2btQUP+/PYzMztrZ2bnfX3zvfd77/fmvffNuNCAc3xhCWdwKAv4xg/XPkadEUIMHsOlIMWxgYFihAg+IfEcxh4yghZEpR1hkyHdqi5BRpT2hUhhIf0MCBjscpwQWbN7xw4DZINdgRQeMYNlDkSGp5DggYI0RgzIluhFW1GsoFVzucTTiwO4MY1DFa1ibgUxVKMXQxgU2AvtG/g1Yg+SzOU3LbmLc8uob5vIwS14tqRkxUfvE2qNUD3ueSdtJsGlWKXnHX3/HbPMMq9bEho5dB8WWXu2nMnCTAHC42Juu3jLm1SIVMOUtCtLisI+cMTmokgINI0rhHFt1tYUM62LUhTcOvluj0lo51nG87R4eB1/o4iqJ1iQhZTo2hz1bVWPoTmvO1OClzus6g8sq6kYoQOvDPyTuLh5W4KbRdzpaIq7xp7QyZ0jKGK4pvILhIhzUM33x5YAAAAaZmNUTAAAADMAAAAZAAAAFwAAAAMAAAABAAEAFAAAelsNxAAAAZJmZEFUAAAANHjajZPLK0RRHMc/4/0oKaFEXomlpOSx8w+QlIStksdaiYXIwoKSsjQLNhLKRkohhSmPQsmbsjAiykgYX9e4cxsz7vxup3N+j889537P7zqASuYYZYh3wrZJvHpcNJAaLnLLFcN8GuAWveTZAQ5eWNecSRcrvAl7Z4Kk/yGXCuN96wTqOBS2RMR/iFMl3RY/khlFOkIfC0rY0FzMkRlN4o5zyVKqQ+6ywMFfsFVvvaLQEpkyxPh9XHSSFgj1KnFPmemnKFKvsmxqGcNtgJecSaAYP9RmaNUY4vgVDLLJh2ryrYlaHhRqCinTuLJ9gcEcHeGZ9CDlmcwKWDTkCrAeJWpML5kCdWA707wqPkJcsM37lSrXXMA8TxbNbqi23ovfErnGo0N4WaNKXXAqFd2csM1+qD5vVvGA5mhpsxVeTy8LyTZ28+rOw7AM/QCrvvVdsCb5MWu/tujLnL71sa7MYY98a7LkW18Sq11tkUIe1Zw/dqGRa4fEksWO6bmN1rRBijT2TM+jERUc+QK/OXmLuMt7VQAAABpmY1RMAAAANQAAABkAAAAXAAAAAwAAAAEAAQAUAQCOik7/AAABk2ZkQVQAAAA2eNqVk0soRVEUhr/rcS8GiJIiQp4TEiMpSWGAUkYGBkQykZSJiaTMzMy8BoxMKAOJicw8EhN5DdBNESHkdf2Oe46De9xr7fZea5/9/3vt9TguoI42RlnkH3LAKz6mqCY6NEKK4Cssa/XxxAKdxAej5Ao6IF3MINsG8YpeXH9RIvWsrzgS6cIr2tDffvb0oGzbPsHwVuYED9d8oZ5SJgT7lAfWaSeWfHpoIE+xnQjzQ2YFn8Rj+7JpRGWOOyOfyRQQZQJimNPBBmkWJYtWAaLJpIkxbizygWL3S5iK6eOWKocU1TLMmhCnuO0HHdzzTI1D1FHs8vY7KYU86p5APVDEjnz0BbprRAflhuWmhAqNSrqVnlcVuCWw+w9KgXSj4vrK2A3TJJmQ743h5ky35cjyEsc4R1xwrnXfuQ/adWO/dJL0fGhdvSpoilGnECnpAi75ba86z0HCbHaz5ozfPlTdXcEplZqml2MibO3jSMnlWoU0KZARjOIhlS1rd2n8N0EoHwXctnbPv2pmyTvVzHbUP0MzBgAAABpmY1RMAAAANwAAABgAAAAXAAAAAwAAAAEAAQAUAACt5SwPAAABj2ZkQVQAAAA4eNqNk8srRVEUxn8XxfXKuzyKSEqZGFBCYs6AmcSAopQBAwOlJDP/AZGJx8hAUjLASEmEgTwSkuSREHkdn+067uWee+/a7bPXXuv71lp773VcQANuJnkjRCnA0tikgvDQCC2CL/Oq7z2ztJESjNAmaLXyDLFvcr0zQmYgQqlAAx49h1bWtX+gzJngFuCEGC9Ls7I8kORMGRZlzMfSK8siK9xxxgKDFPkSIuSy6MNlW6IF/DrPLudmtdiQv5YeFW0kwVDmSbQpyZQTb7RsOoz3e5z8ACKZ1naVDIey06hjSYiZX5NLSd+4odiBks+zCk3wNVbxwY7O9FfC6eRK8Sv/x5mQudBoUZRQTzv9zCmvpeg1/hKPy5WltYkn+6AWt4wS91O5t8RxwZ5OEaGYYQIdq5BLDjh0esIuRevWmuV7H86ypqZINe8SEiFXsAWPfs2Wf1CYl96oOeXR93XvrmCEKs0lj36kLk4PRijgkVObAHmBCbH6z37rvjINGJCQr7lt715MQ/iRT76VdounKcE1AAAAGmZjVEwAAAA5AAAAGAAAABcAAAADAAAAAQABABQAAECWHVMAAAGYZmRBVAAAADp42o2TyyuEYRTGf4NIolwmI4kFoRRZWBA2SlnY2ykrxE6sWFj5D1yycsmChQVhclkobIhioRnKXe5CKJdnvvl84/bNzHl7e893ep73nOec93PgoBEPc4RttXxoTVIQLqFb8AuDdMYEHZSHIkwLmkE7s9wZtA9WKQlGGBKk2vQLaGGeNx4ptifUiDD+I1LBE0dE2xEcuEVp+hHrVGSBZe45ZIouioSy4OBkk1Sa6bUIqeySoHOLCDKJl3fDCts8MOMH5LOnO0eJsyhplFlfhfTgNRuy8wVIZEmfUyTZanUyKER/IBDFiAKn5NoQ8nll/1sNhp4eUdaI/AOOksIr3lVmQL1pbqok80BerHqTrkJcGmOpWnBAPYt/E48ph09HA8+mTN+6ps/oFb8zJHLCuhJHqwAY0K1XnOst79l1ok23terM0jkczstd1zvyFZRiTCWk5RiT8NstG/+DIr75dYZov3k0D0coQqX2gul71VZXKEKu/oNjKwNkByfEaEyBui+1k4MT8ozn/GUv2pH/ET4ByyhxT3GjkCMAAAAaZmNUTAAAADsAAAAZAAAAFwAAAAMAAAABAAEAFAAAeuJO4gAAAZlmZEFUAAAAPHjajZRNKERhFIafEeOnyE9JlJAmCxulLPyEKclKyobYzELJwsYWGxZsWNixHFJWSik1WZAdZSNkSAmFGI1i0njvzJ2ZO2P+zu2bOffc83z3nPd8Mzagjxrc/JC1FSs5yAVOcrNFugVc861PP/ssMIg9EzKj5BHqmedMnnHdM5oecSlp0fSrGdObDMyVDiklgJd8S8TJE7840kFz2nUrLtKvyBEe3njmgGU6scUjORwqZc2imI3zUHlX3Jr9eSXMkKSqiBXnUfhEvcSk7zIfVzLOnooPo34KIil5bCjwTkeK4ksYYFsZD6rJYpN8aT49KaAyiRKkNzHcopNwT2ESoE3jDrKUbK9VPWgPeXZa1W639p1mR6L7mErULWwrQpr1Pcyn2bBx+dikKian1exq74NGRZ+k2Tp3vGgyXhWV0ia042xI2CC72Z3qY6UasynKFqlT4oHpP3KZKs06mDEtt+nf0JBcn3jEGGLkLbc6cbWZEYcOzEMUQT+7DEi+/jROo3evWuWZkCat8+hd4N/MovYHndB3OCW2xN8AAAAaZmNUTAAAAD0AAAAZAAAAFwAAAAMAAAABAAEAFAEAjjMN2QAAAY9mZEFUAAAAPnjalZJJKEVRGMd/z1wkkY1MRVEiSSytxMKClERKrJSUrCgsbCTshbKRhaUylI2FTEki08ZQhshYT3rh+ns91/Xc6z3ndO/9hvM73/3+57iAYjro4YB/jBkMPHQRHzxyxwWHwgw26VNNVyDAhZtZIqhmkBVeBe5RGQha5Z5Qnx1NjRCDkb9rjWpJo8UPZVqRVuffghw29C5i14zGcKX+xslT1R1VXZLnN+q16yW5lsiIV46v+c4idWT8/Nk2JR4pMf1YRfIlewIVDHBswhvEfUMN2uudZocGCuhmUnmDQmu4jGuFWhxl6lR2zD+YxCnPpNgsj2BIwC5Rv1NNSjSYXhipUrKKdvYVd5NlV7xfqVJ9k5niyaLZE8PCzXP5HlHS302a2pyjXOdxzo3mCWu6fR77Bmu1X6/3/D2sB3en54Rkeps1mA8GSOSNZZ99xZHTshCL3Shvwmcfke50l63Ip1ILPvuEcNvz8UOyeODMRJByAZBI6b5lerd64gMh2Xq2Te/FK7Xt+AC1hHe5GCgxAwAAABpmY1RMAAAAPwAAABgAAAAXAAAABAAAAAEAAQAUAACEZ3qqAAABiWZkQVQAAABAeNqNk80rRGEUxn9jJPKRDZFIKaIsfJeSMhsL+QewMCFZWSoLsbGxohQ2MmWWllJiIwsL+YjyvZDIUEQ+EuPxutedZrpmztutc59znnPOe855PXhZ44teTklQGgjrvDBKDZ5ECMNyn+DK0O4I0BaPNi7HWlJoZ4FbQ9ul6T9Ch1wG//4qmeFTBVa5E7JVyIkyONJtsriIlzee6RJh9Q/boYV63aqJZjJV5ns0KZkjxeyPymGfD4J0kmabfjtSygrFjDBmoUmaSzYXil2jXD6FfGGdA86Yt4m5bCtaQK6xksMQ51a+IQfOYEvAomtzSrhReXWRUCobovhcCEuy+aPBRoHjMX0so49DWaZjowwI7jOzmeM+olNhQsI9Tpfsjh2TTwGPcu/RNS8NGlbt+0zxFBu/RcZJo4W07AlsblCEaqO9sxnfPUtN27P0C67d3JxB+TXPWUs/Is9ZBjdCq75lS/+5blE8QgWv2pWECekUajVseTCz+JdQbt6BLR9RE4qQb1QjdczlhZW3AAAAGmZjVEwAAABBAAAAGAAAABgAAAAEAAAAAAABABQAAJ22EDsAAAGXZmRBVAAAAEJ42pVTTShEURT+xk+aQfkZiikWNAuEBYsplCgLhYVsqCkW1mLBxlpZ2EjNihKykTTKVrFQfkZNLEgaFoOZlP+J5vnmuvO8GW/eG9/rvnvOuec757xzz7Mghhqc4R8YgwIvStN1z8IdCQrCmEZZOoRqOi9jhAQFUexiHHZjQj0dPdytGIVf5HpAnxHBShefqrmwJkj9RpQdOrRo9FZ84CXV92RyXWMYzVjCl7QF8IwevKKYbzuCiPylzTLHOnJUvVyU9fO8YQ7OX1eLbK0XXThGJx6lfQoOhJCHBjShgPoWFnDKPRgnZmOV0Q5RqFO2C4t4l/lmtLkmaDhhNj3kYwAHeGLhCZgkZShFLwd5doWSRGMRjZs6zhXsYZTf50RSAe1cfiH1MlM8mgNVLHiDQxpIjrSPT0YD3Jq2KryVPXToVdnIwxUh+XDPqKbwkNAmpJBmulLCxmG4kPI5M6RAhiq5SZmXcqx9uWaEbq5tKd+KVpoQ6nj9l1K+MSfYUMlJiiMsLtGQUMt1pFoj8k/RwTcRwXC5TVph5AAAABpmY1RMAAAAQwAAABgAAAAYAAAABAAAAAAAAQAUAABwIMPSAAABgmZkQVQAAABEeNqNkk0oBGEYx/+zVpKIkF3hYJuDklJcJCelHKQcOIkcOKCU5ODmJBc5OeyFm6+DAxdFziJlqY3WhnxlV0o+D+M/747X7DRfz/TOPO/z/H8z8z7Po0A3Ffd4g28bgEb5iH/glPIfQvto9CMvonQLLUjwqWEX3chxB6oo2xFeM+aR5i6OLjdAwQdSyDd2uRjEHaFeN2SVglHTvgxPeEaxM9AkqqSaIsOMTKCBmUJ7ZJaCc4TkPiQKkLnOeDLVCgR4bA2XKJGRadZrCQvYw4vANtGBsBkJipMcmZB/G0PS+No7f9ZUrSmGjm27oKAdc7hlfi07MeNS0HHmYtY/CDO4biOOYIOZpF6WYFaiTUyWbj3oQ7mchQjvy5hkdyx2iG9U8jlkKquGVxyg1amBK8KL4RG13nMbJZB5U5rV8jHmn7gw/DgenGQB6fUjD4uGf4UKOb+OQCfXtuFfc9V4AfVsfMLwb7yBAlRzkv4sxVXqDtRxncjoF6wtlfYLHx5vd5cupPQAAAAaZmNUTAAAAEUAAAAYAAAAGAAAAAQAAAAAAAEAFAAAneqxqAAAAZNmZEFUAAAARnjajVLPKwRhGH5mybIrLn6kKMVBWgkHN0rkx4UcXRBFOXBxdFJKlAtWe3Fwcd4k/gCSlMM6UFplI4vNqM2vTePZb2fGzM7OzD7TzPd9z/c87/vO+30SAB/GEMYz8sYGFLyiLV95IeJI0pLENkZQ5G6oojiIITxyVFjYCiqcDaWUhThK6GaOdK44BpwMEiWn+sqHBSTI9DlZwhT0GNZN+GIT/PaGBvzgFl4Ds8oQ42hHC0pyW6YoOGA5GjpFAzLPOZZQ+S8tEN9LRppEL3YpSOOBkneWGmFxAfRjHvVcy/g2/vo+xccoztGUUWb/FdleaNbhxRqpQ5v/rMEsYtxfNtNBUsM2lhD3jngvTGgluZ4l9KCRTYlw58Ra8DTpOY7ljJcwdErBGxYz90wyGa5Ry0fGDmZwh3uVfcIVtmixoIuRNlVJNCtUTuzR0CFmnzhzl5chxdQZRJnDBh59NsGWBdX5DaoNF8XGMMhXO7YY3zo3QwAf7EzeBj/beaGzsjgLR0OzuLMaUpYT0vEH2yF0qFx53McAAAAaZmNUTAAAAEcAAAAYAAAAGAAAAAQAAAAAAAEAFAEAaWdTAAAAAZ9mZEFUAAAASHjajZRLKERhFMd/nkMijyR5TFhQWCCykIWSsiMLsbFQykIkS7Y02bG0sJXySFFKNpRHiY3IwiOPmCw8kueM/4w7D9O9M3O+vnvOPd/5f+ee/zndGCAFO8dELQnc4WaJjGgBbQr3LCcDxEcDmFdwA3P8SN8wRk4kwKYC86Qz6WNb9icTpIYDTCqoxf9W7s14gM0aUIlLJQfLoCCTVuFxPIjUTo448ft26KZO3LUqn41bwUMkl3eeVHhApgzmPOuJaWoDRzHeZzMLJNLBiuFNo1+XnOqqChqpkeeCPc7YZ9kHrNKnuRkx/ex6Zngx8jUG3CXqgpthi1pjGeVLOdKDnTlc8kGBSXgi4+LykeLQg17l6AqaMrvYamdI1bh5pdq8iU3SxSzy/I8ph3ca/Cz9SbI4/xQzLjYEO+ZaA+nknF11/sussE7d5fA285vDaOZ2TQBPWUnSq5HDszXgW4Z9rzIt+fVJj+xZwz6j6F91poBm7XXDvhCl+ZEApbxx5QegHoQF2CjUaPnkUTsrPKBMO0Dlh7bFD+EXwN54ZXHSrK0AAAAaZmNUTAAAAEkAAAAYAAAAFwAAAAMAAAABAAEAFAAARsuOtwAAAZdmZEFUAAAASnjajZNLKERxFMZ/4zWU9yORBTHMRkLJxiNlZWGhlGxkpxCRlCzEUrJXNvLIwsprwcLaozx2CCmvxqsoeY3PdO81w8yYczudxz3f+Z/z/e+1AYP0Mk0fT4Qk4dzziZszukgMBVCh4kn6eZZ9Y4U2EoID6lTYJxtHB3vy3bjoDAbIUsm8FaUxzIfRIqCsa4s0r7iaF21VEGhl2KSbXK9TTrmgngyKlK/FQSwnOtNHxpUYwWbFkVx6tjGfc0apEhmpngMk0SwqvUqyBSmlSb3tFNLCgtgzoRtmQQRTCm8o9jt4LA2Mse+5LUtsDPCu2ygJQE0Oj+Kv0jdZox675pw+1HRyq3ftf/vMKu3weDGUa5A2hlgW7W6uafR38Ixepcu26i5+WLpjgiRzcm+J54oDyojSAOgLO5G95lA2gPSoW5dstuxsKF/utnj4votUAeb+L89X2ZLhP7DjvyjMy2+Wmn0Pcf7azw+gSrpm+MeiNeM/gEODXBr+kTQvOMBOJltW5JKmBAc4pXtW9Gr8K3/kC/6peAMvV5UTAAAAGmZjVEwAAABLAAAAGAAAABgAAAADAAAAAQABABQCAM3j/EEAAAGcZmRBVAAAAEx42o2TOyxkYRTHfyODyWQkNGI9spqdFY9o7EYhElrFyha2UmyrHpWCRCHRSBQrgiBRKNYgEq/EColCIbEoPDIKBYkNGuLt+s91Z7hr5t45X27O+c75/3O+87gefAywxAgpSxOGziKVqRJ6BV8wSacM8x2/G2FQUB9faGOGc9mXtBNwIoQEqrFsD1WM8sQeBckJDSL02DyNPLCZnOBjS5RvNl+fPBOsc8UBU3pD0E75pHdf2igV3IrywAYXZjsMjpmkS3V+fgF85cx8mDdOKaaaDNMqo1N5DOvMxwCF/NV1LGl/SqnnSIjQq8uv4RlE+JCQkM2son/UxzfiZUjO6XdgL3UcKvKPvP9DaSozOsaoBKilhV+scmMtz8dEqZd5JF26VT2KFRphnB+JS8tXeE46R/BzumlW/xx3q0OEn9KV0v2pbO4u92SZUzC0ua5SLljYKv6OtcSgNNuvBL9NK7qvJe4ZVpQhNraw7Gy3DEF15sSy982ldCQENMed+O1UX64zIbrz2/Hbtb5M5wo82tgi90KfAZqUdzp1Ss69AAAAGmZjVEwAAABNAAAAGQAAABcAAAACAAAAAQABABQBAEngQf0AAAGXZmRBVAAAAE542pWUzStEYRTGfz7GpJQINUghWSAxYytsULKxUZKFsqL8A2wslWJhIytkISwslCRfyUIzpJQQKSFFhHxfT7c708WdD+d2Ouc97/O87znnPd04IJFKdvjiHzKCwTldpMcGj5P6yeeZbHkBttllibPIpATe2cJNG3MiGvo+GCMz8j03PJBs+m5qGOBItGPyIpHGBOn8EelTZFk2BR+5TpRCHpWS90dsRSS/maahLGboMGu1Sbs2rqmwRer55Il1hpjn1qJescEhjUHIlEJPNNtIxbgsL55q+lnkVMcYjAcBSQyaJw2rBeEklQteKLCH6nStwR5pjgSPJsSg53fYbSY4+QeeRAOX2lkLvr5dXOpTqRWtp0p9ytL5PpFgQnfcOyWwyZsKRr0yQt8J0zSFKzFPgAXZHPM9WimX54o8cb2Cdsh6ZUedIfG/1i0aylnZO7PoGMSjs+et+X5VU2OQblHaLP9AzxZDYrXSVcs/0it5olPKNGcXIQoURaO4BAmEVtfSjGiUEul+aPVo/nsc5BsnLnO0qKGG/QAAABpmY1RMAAAATwAAABgAAAAYAAAAAwAAAAEAAQAUAgDNv13SAAABk2ZkQVQAAABQeNqNk80rhFEUxn8zhYh8Ng2REBM2FlNYCAv5DywolmLBVhb+AFHWNopSQhZkY6GGhXyEfJWUzxJlY/IV4vHOO68Xr3nn3E733HPPc+49zz3Xg5cgW7wTtwzwwTW9+OIFLAoQGQeM0UOFG+CMG4oYJMSTCZyiOBZgjRcyDMtDPo3MCHKnuv6VXgV0/fC0iYJTkZFEFSV/ASkcEf5181El2ePVuOA9S0paGd3ySCvYVB1NnFiAALva2WaDbBrINXxh9lXlWCSgVoB7WmxnFJJm2UGGuDAJ2Yw681jXcpb0GPRMKKL7e5nIvByX/1LarN3Vny4vI3KGHIIT6OdRoyhStF1C1Ol61wZ7VbJ8+KlWjWnK3snh31xzOuPrGbv0nNGWOWeadud7ZvHGiuZknsXaMB3U2NhykD6Th1LN4/F07o6aIlOzX4BJ9/CAwhZMO6xP5Shem90qnTLtY8rdAfXSZdM+UeE+N0CAB64sAE6tbQekqtQda3UrzYkNKJPuWasXoyFiytcHLXCn8hO/am9fWDftHAAAABpmY1RMAAAAUQAAABgAAAAXAAAAAwAAAAEAAQAUAABHAEvdAAABk2ZkQVQAAABSeNqNk0sohFEUx38zQ1iIPBOykIZJKQtRZGEvJStZ2chKpIgoa0rJwkLZecRCWXjNwkay0xQJJSKPYcorij7/mfnMGDPfmHO7nXPP9/+fc+6557MBlVzwRMJSh8E7k7gSJQzywZlIBjesMEDjf4R5QUuoZ0qFGYG1p6xxZFqQVtN20c0mn1pt1oQmEbYiPLW8iJJjRbAppsFQhK9Xnl128HHNOmMq0RGGQz4eculnPETIUBuypQ+VqUQnlHNXqGe2g4AKThRzlcwQJZcG0k3byQhHZkOufgCZbOjoVjYryWJCiMWww86MHF6qLAiFmoZ78iKdw6J4SI4CO+jU9Q2ao+Msyx0cklRq9D5djLLGo7y3tMRKPKdPRdIdvJnX9C8fsz8NsUXA0zVPx1STpJh2gc51pztO1WQL6VG0Puli6aVEJnefL72Av8kJEUoFWzftBw5ig+y/7HbtBdM+pezP/WIQ/L+OO0RIo+A/gpNXLk37LFBiXEKKHj9ct1c7Oz6hXNsTOn0GBiKGfAMTT3QRacc+9QAAABpmY1RMAAAAUwAAABkAAAAXAAAAAwAAAAEAAQAUAAB9dBhsAAABlmZkQVQAAABUeNqNkssrRVEUxn/eUa6QR0g3RZh7RIQBA0VGJCllIBNlwsBIKP8AJmYYYkYoGVAGFHklj0SEuAzUzev6nM65nXu7r7Vb56z9ne9bZ++1VhTQSC7zfBKxJfONh1OaiI1UUi/BGW49P1hlnBbiwkmGRO6ggFEOFf2va+1DWp9IM2acQzcbhqwrlCSdH1zk25BWleILZyjRhLLuk2hDeoVssalUD6wxSZW/JJZdUTZx2JBT43gn3Jj3O2eMNupIsygZ7Ag+Is8rclBLqhFl08OK0Yj/9UqMRYlnQYCLiiCHT6GZZW658IUH1B03NUFEOUr4S6U/XK5aXfkUwrJq41YjgXJN60O5ESVQpuvW0cAgi8r/pjpGBZJMSVKod7vGx+Nd78yRaVF8dYncqxOlQp9IYlaj88Ijl/6Xtlu/Mg4bhfWwFNlUb4uaZXTFo5JGYE4R1834meNgtGhb3ClfMONzigLXx1dSL7f+cqU5yw0vKVbt78z4Ul4QTpKgodzz7l7kaeEkJfID7+5LHhNY8geQFXgMIqA+bgAAABpmY1RMAAAAVQAAABkAAAAXAAAAAwAAAAEAAQAUAQCJpVtXAAABlWZkQVQAAABWeNqVlEsoRGEUx39D3s/YSQ02iKSwR0pNWchKFlasSNZKdpIFtiIbJTZSZiGRycJbSLFCeS0QeU15jb9r3Bncccf5+u55fOd/vu88ug6gmhaGmOIftMUrPsZxkRAeIE3uy7j19fHMDK2k20Ey5TogXkQn67xJu6ODiL8gDh5ZMrVUmjkVrP/vezaVS1GQnsiKQFWh74AGRtmhjCfTmsceHuYowcuu1rwe+4NGFHWMuCDLolGOr+XVqYsM3W/WNEYl9rFNjgnJUk4FCpJNHYNcm+BjYgMP7DOiVVs+P1KZdbPABS8qUBA1ci9TTYiso9hQ0Paf5kIeOCfJApDPqgCTVrF6dFBpSNGUUq5VQRsTmgsfByRbQXp1VCxey+23ml1pNlICfQlQNCcqgVPSudIc5tKwnrGmvr1ap9ikeF3+UXWHN9UeuWaKx4tPhwNwynHeL1+yH8oteMjrtUf98oEmwWEP+ZjdWb98pNY57SG53GiGPulQO9sOEqPEN03twqibDSTf+HF8kfdXz0x6B1MKeh6KQiN+AAAAGmZjVEwAAABXAAAAGAAAABcAAAAEAAAAAQABABQAAIPxLCQAAAGXZmRBVAAAAFh42o1STStEURh+7viYfJVSPga58pGFlViwouykyIZS1ha+/oBsfKysFIqF7GxklmQySsIkZCw0psFikhFDlAnj6bj3zr1j7p37ns553/uc93nvOc95JTRjGz4M4wY2bQlxjg/Mo84e4Q5hzOFH0E4whdp0hFcccC3HCDyIkfSNVRRaEY7xDocS56AHVyR5kGFOWGPCgO47E14iY2bpEppwiE+uAQ2rpGJBFmrhEc/hhj+ZNM6KIcNl14UE6vBhFCVGygzhJ1ZUrQiT6EcpZPRiARFBu6U4e8jW/+XLcBf9sdtY8oj6xdGYgPvwTGDQVJxl7m4aIRkPeENximQZW0z3Iz95Y4Jwt4iyqFs7RwcfdIMqxvn/mv+VFrnRSt9FCfQ6RTGNMvVCCSvgkaJwMSHAt1jBo0DD7LALCpLChpg6S59Lv2+nb3eZWEWfR+9On+5ii3uVOIJLszSH7kAS++fPrtkoUjpCJ+eOEofgVFUxJ9TjBfdKHOSstiY4UYFTDY2IBrQkNHCeaWhMvHVK+wXnpnsqgZYO7gAAABpmY1RMAAAAWQAAABgAAAAXAAAABAAAAAEAAQAUAABugh14AAABlWZkQVQAAABaeNqNk0srhGEUx3+DSBRFyRSNCEkkFJMVO0p8AKQsWMzCcuwsfAOSZGNlYeGyERulWFDDwqUphtxvk1sR04y/8c7FmNt5Ou85z3nO/7zPuTwmmljkkCFxkjSFFx+fTFCVHOCSN1pxCuRjlzEqEgGe2dPXRAcrfAj0hZ3UeIB1PGQaegbd3Ag0Hw/SI4f+sH0eDllGYrmbxFvU0MhB0FaIi3NGMfOi2h1xGwmqV8QrKsMsM/4SBJaDYQUJ+wMMMK3k29k0rLnYeNJ/8qmjmlpdEy60dzEYAPYpkpfeGNduVrm3VBwfDSFzJ48R6f+lSZ0uGzcyyMI1rxREcS7S+PjYJzvywCZzV3CXQxlW2eb8DXVT8j/SuA6skmUsqKShOrmVQ0F4lX4pmzv1uVQOG7SoLyc8aB2zreHxxOq5XTJdcieZuV2To0UyS3IpsbtZfdgw9HtVJAalBLVe5TNr6E5lYkoEaBOvGvqZBt2cCFCu6Tkz9FNxSXxABsV6oAF68L+LuICflxwCvIvTogO+AcMheSeEVUckAAAAGmZjVEwAAABbAAAAFwAAAA4AAAAEAAAAAQABABQAAPKb0H8AAAEcZmRBVAAAAFx42mNk0GQ4wHCdIROIiQJdDP8Y/jP8YpjEoEWM8isMnxlcGG4BtfxnuMDQwqCGX/lToCIGBkYGb4adDD+AWn4zlDMw4Va+H6iAA8pmZwhieAHUsoqBGZfy6UDpBCS+MMNFoEgZdsWMDDoMZxj+Mhgx3ISLSTHcBzpxFoMZMAAuMWwBYhSQCTTtMYMGkshcsMdh8BxDAYMEsoYGoOB7Bis4X5ChjiECqESBIRAYwG/Amh4xHGRYCFOQDRT4xxCLw8FWDK0Mxxn+ANXAQQDDWyA3kQFfkGxBFlBgeA6MMnEsSmUZNgIVX2PgQRXOBQoGwHn8DKpAZ+QyrABH33sGZXRTpgCFQR5WYdjA8AkpbN4B3Q4OGwDLSFpHN70W8wAAABpmY1RMAAAAXQAAABgAAAAWAAAABAAAAAEAAQAUAADXJWcDAAABi2ZkQVQAAABeeNqNk00oRGEUhp8RIVOSREOGTEPZyMJCdqxFWdiM2ElNWVpRFlNWCitZYMVOshoLMYUyESIU+UmK8TNs/F9vY2bMMNfMuX33nO/73vd0znvPtVDNErv0cEiKNswnBs+MUJUa4ZA7mjgWyWCTQSqTEa7x622hGS8vIn0yRf5/BB9vZIbjLNqUwGCVDHPChACdMfsCSWDQZwa3UMM6H9TGqFSiji4Zp45XdljQ+mXdyngRp9FkSILIs0UvRfGUAR3fUx/d59FPu0B2WiV3IEQ7Z1lyZEcgPSF9XCZl1+NhTYUbKj1qrdzqoMtUnFHdLogcY2Vc8URhAnAJs4IfYP194dZxS3SXi0PFuJnR4BgEcf7NNKaLBnkHczzG6BRkCFukoR+z6isHKVbzPtH2OZE+AX2TDbZ5T9SWS7k88umi+FOZ20UR7PI58vPJ4TblXQnHN+yZwdKiUYf6mQ7HR1TEK56I0KjlDcdnGnhbMoKTB83Lt51qlf9PyKRUUxmxgJbJX/cFGE150h8UTg0AAAAaZmNUTAAAAF8AAAAXAAAADQAAAAQAAAABAAEAFAAA47oblQAAAQpmZEFUAAAAYHjaY2TQZdjPcIEhg+EOA1FgCsN/IPzBMIFBnRjl9xleM7Qx/ANrOsfQREjTe4YzQFKKIYdhD8NPoJZ/DAsZhHArP8bwm4EdyuZg8GM4D9RyiIEZl/K5QOkEJD4j0Jb/DCXYFTMyGDCcYPjLYMRwEy4mBfTPI6Axpgx/GC4ybGG4hKolA2jaYwYNJJH5YI/D4DmGQgYJZA31QMH3DFZwvgBDHUMU0BZ5hkCGSQxvwJoeMRxlOAxTkAMU+MMQg8PBVsCgPs7wDhgocBAINP8/Qyze6NyCLKDA8ILhM6oroUCWYQ1Q8Q0GHlThXKBgAJzHz6AKdEYuwwpgEvnP8JFBjYEBAPpnUQ7C9pg6AAAAGmZjVEwAAABhAAAAGAAAAA4AAAAEAAAAAQABABQAAF+8XKoAAAEmZmRBVAAAAGJ42mNkMGXYxjCDoYnhNwORYAbDfyC8zBDHIEachocMzxk6GP6BtZ1haGRQI6ThA8NJICnNkMuwl+EnUNNfhrkMgvg0HAO6nhvK5mQIADruP8MBBmbcGuYBFVQj8ZkY9gNFinEpZ2QwYDgBVGQMNBkGpBnuA302Fxh+fxguMmxhuISuKR1o4mMGdSSRReAggMFzDAUMEqhaaoHC7xks4XxhhjqGMGAwyzMEMkxieAPW9ojhKMMhoC+hIBMo9IchBoezrRjaGI4Dw+8/gyFC2B9ox39g9OECU4GyW4GakYACwwuGz+iuBQNZhjVA5bcYeNAlcoHCAXAeP4Mq0DG5DCsYfgDFPzFoYJo0BShhA6RVGDYAFSDC6SNDJzCwwQAAa3RaNqC90Q4AAAAaZmNUTAAAAGMAAAAXAAAADAAAAAQAAAABAAEAFAAAWTOoHAAAAPBmZEFUAAAAZHjaY2SwYNjMMI2hheE3A1FgLsN/IDzPEMUgRozyxwxPGLoY/oE1nWaoZ1DBr/wjwzEgKcOQz7Cf4RdQy1+gfQK4lR8DupobyuZkCGC4DNSyj4EZl/I5QOlqJD4Tw0qgSD52xYwMegwngUoMGa7BxXgYXgH9M4/BlOEPw0WGLQyXULWkAk17xKCOJLIQ7HEYPMdQwCCOrKEWKPiewRzOF2aoYwgDBqw8QyDDJIY3YE0PGe4yHIQpyAIK/GOIxeFgK4Y2oJP/AtXAQSDDWyA3EWcITgHKbkUWUGB4zvAZ1ZVQIAMOrVsMPAAIpUl1+bIKBAAAABpmY1RMAAAAZQAAABkAAAAPAAAAAwAAAAEAAQAUAQAB2YJLAAABPGZkQVQAAABmeNqNkjtLA1EQhb+QJmKQIPhAgwRUtFRBhOiPMI2FxMpOCEmtYGmh3WJjp51io6CdIMHCRyCgYBpRiCA+SBAfiGg0OSy6u7jZmLnF7MyZc3fumfEBo2xjsECJum2Nsk6WSVrqpdxywxLfJvGEebr/I/h440g+TJJ9PkQrsUKoNinDJ40/3w3EyIm2h78WZVUlc47Yz6YySe+2YJBD+SHOrWwT9+R11bCaPGWHMzdxWrde0+dS8fdkSdH2lzQroMiIFTdLuQla6dLbDAomMc8laQI2acbUKu7RflSjPuZLNQNOIMajUlOeMhlCd83XOyzCHS+0VykPsyHCBUE3lBAwbkUherWBCdZ5V/6V/mo/XxYUle9hi2eHZk8s0mnPxbYgDwI7VHLAmLbgSloVpFNG07H2vAJfaGUwsD2/EwAAABpmY1RMAAAAZwAAABkAAAAXAAAAAwAAAAEAAQAUAAB+vzMrAAABjWZkQVQAAABoeNqNkkkoRVEYx3/PkKkQoWSel6QsrCxYoyTJzsJK7JRiYSE7vd7KDlmQLNgZFijJkChDKfJIyBNRyPzvut13Pa73vtPpG3/nfvc7xwVUMYmbAd4IWcb41FqniZRQkStOGDSwT9boIS8Y4OKRZelMOlnkVdgbQyT+D23yQoxpx9LAvrAFwv9DhlXSZfPDmVKkw7ktKGNVupQDKxqv//PqqHI+2GGG3d9gq049pcAWGTXH8b229J9pgVC3EjdUWH4SvTSSShb1ePAZoJdjloj2Q23GrJod2q+kXxfwrpoie6KWW4VaHMfkUbYvMJjDJQ+/u5ZkMCFg1hhXgLQrUWd5CRSqpXbGeVbcbf8Pv7iVqpQuZJp728zOqbHfi18iudCTSVfJisB9TcindcSGbsfhnbeouF86Qle4EdqbnhOSLR0nPRMKkK6zl0z7mj2nsrAfbbkYMe1D8v8aaCBSrT1v2l6i9NWgSDF3nJn2iXZuMCRKT3DL8nzaycGQEu1ty3syRv2nfAG5/3mGpcodXwAAABpmY1RMAAAAaQAAABkAAAANAAAAAwAAAAEAAQAUAACwoeAuAAABB2ZkQVQAAABqeNpjZGBgcGZYxdDF0M3wj4FosJLhPxCeZAhjECZOAxPDO4b7DBPB2v4zHGeoYVAkrOUXw0EgLcdQBKR/A7X9YZjKwIdf0zmGnwwcUDYXQyjDNaC2XUCj8IBFQCVlSHxmhjVAkWxcyhmB2JDhGJA2ZLgOF+VjeM1wj2EhgzFQ6wWGLQyXMDUmAaUeMaggiSyBBgcEnmMoYBBH11QBlHjLYArnCzPUAQNdAhgogQyTGd7ANR+E+xoI0sFhFYnD+VYMDQwrwJpUkSUCGN4DhWJwBtMkoGwzuqACw0uGzwxiWJTLgNPILnBwoYE8oEQAnCcAdIY1Qy7QST+A4pMg/gAAodxPKwH8AyIAAAAaZmNUTAAAAGsAAAASAAAADQAAAAMAAAABAAEAFAAA98Co6wAAAN1mZEFUAAAAbHjaY2RgYDBhmM6wiqGX4R8DHrCG4S/Df4ZjDGEMQriUMDF8YrjDMAWoDASPM1QzKGIqYmb4xbAPSMszFDEcZPgNVPibYSoDL7qy8wzfGNihbC6gpdeACncAbUABi4GCZShmrweKZCMEGIHYEOgSEHkdLirA8JLhLsMiBmOg4gsMmyCCSUDOIwYVJNOWQj0CgVBQAWS+ZTCFKxIGWqcLdKEcgz/DZITedKCyPwxRDARAAMN7oMIYQsoUGF4wfGYQxwxKZPCB4SfQDUcZbsB9KcugyRAAAM+jPZaw4UfAAAAAGmZjVEwAAABtAAAAAQAAAAEAAAAAAAAAAAABABQAANB+o2MAAAAPZmRBVAAAAG542mNkYAAAAAYAApt4PDkAAAAaZmNUTAAAAG8AAAABAAAAAQAAAAAAAAAAAAEAFAAAPehwigAAAA9mZEFUAAAAcHjaY2RgAAAABgACflEC2wAAABpmY1RMAAAAcQAAAAEAAAABAAAAAAAAAAAAAQAUAADR6ceaAAAAD2ZkQVQAAAByeNpjZGAAAAAGAAKSapxEAAAAGmZjVEwAAABzAAAAAQAAAAEAAAAAAAAAAAABABQAADx/FHMAAAAPZmRBVAAAAHR42mNkYAAAAAYAAn1XOaQAAAAaZmNUTAAAAHUAAAABAAAAAQAAAAAAAAAAAAEAFAAA0bVmCQAAAA9mZEFUAAAAdnjaY2RgAAAABgACkWynOwAAAABJRU5ErkJggg=='
    // Build the theme-scoped palette stylesheet from the central theme config.
    // Rules are scoped to the active theme only (no per-palette CSS selectors) and
    // respond to [data-ds-dark-theme] without re-running JS when the host toggles
    // light/dark; light Dark-Hybrid code overrides stay local to [data-code-wrap].
    function buildPaletteStyleCss(theme) {
      if (theme === null || typeof theme !== 'object') return ''
      const styles = theme.styles ?? {}
      const rules = [buildDesignRootCss(resolveDesign(theme))]
      const declarations = (selector, vars) => {
        if (vars === null || typeof vars !== 'object' || Array.isArray(vars)) return
        const entries = Object.entries(vars).filter(([key, value]) => /^--[a-zA-Z0-9_-]+$/.test(key) && typeof value === 'string' && value !== '')
        if (entries.length === 0) return
        rules.push(`${selector} {\n${entries.map(([key, value]) => `  ${key}: ${value};`).join('\n')}\n}`)
      }
      declarations('body[data-oh-my-jing]:not([data-ds-dark-theme])', styles.light)
      declarations('body[data-oh-my-jing][data-ds-dark-theme]', styles.dark)
      declarations('body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap]', styles.lightCode)
      declarations('body[data-oh-my-jing]', styles.bubble?.light)
      declarations('body[data-oh-my-jing][data-ds-dark-theme]', styles.bubble?.dark)
      const running = styles.runningIcon
      if (running !== null && typeof running === 'object' && running.kind === 'mask' && typeof running.mask === 'string' && running.mask.startsWith('data:image/svg+xml,')) {
        const icon = ':is([data-chat-running], [data-dsh-jing-composer-status]) [class*="_runningIcon"]'
        const animation = typeof running.animation === 'string' && /^[a-zA-Z0-9_-]+\s+\d+(?:\.\d+)?s\s+ease-in-out\s+infinite$/.test(running.animation) ? running.animation : 'none'
        rules.push(`body[data-oh-my-jing] ${icon} > * { display: none !important; }`)
        rules.push(`body[data-oh-my-jing] ${icon} { --dsh-jing-running-mask: url("${running.mask}"); }`)
        rules.push(`body[data-oh-my-jing] ${icon}::before { content: ''; position: absolute; inset: 0; display: block; background-color: var(--dsh-jing-running-color, var(--dsw-alias-link, currentColor)); -webkit-mask: center / contain no-repeat var(--dsh-jing-running-mask); mask: center / contain no-repeat var(--dsh-jing-running-mask); animation: ${animation}; }`)
        rules.push(`@media (prefers-reduced-motion: reduce) { body[data-oh-my-jing] ${icon}::before { animation: none; } }`)
      } else if (running !== null && typeof running === 'object' && running.kind === 'host') {
        // The host palette keeps the animated whale. Draw the same APNG mask
        // inside our own status row so the animation survives without the host
        // row being mounted; reduced motion / unsupported browsers keep the
        // static outline SVG fallback.
        rules.push(`@supports (mask-mode: alpha) and (mask-image: url('')) { @media (prefers-reduced-motion: no-preference) and (forced-colors: none) { body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-whale-animated { display: block !important; position: absolute; inset: 0; background: currentColor; -webkit-mask: url("${RUNNING_WHALE_APNG}") center / 100% 100% no-repeat; mask: url("${RUNNING_WHALE_APNG}") center / 100% 100% no-repeat; mask-mode: alpha; will-change: transform; } body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-whale-still { display: none !important; } } }`)
      }
      return rules.join('\n')
    }

    // A fold is rolling: the stream window holds its height and the stream slide stays off.
    let foldBusyUntil = 0
    const markFoldBusy = (ms) => {
      foldBusyUntil = Math.max(foldBusyUntil, performance.now() + ms)
    }
    const foldIsBusy = () => performance.now() < foldBusyUntil
    // Answer-first-line anchoring owns the scroll position while it is active.
    let answerAnchorHold = false

    // Preferences are Host-backed (see src/prefs/*); localStorage keeps a
    // first-paint cache and an offline fallback under one browser-scoped key.
    // The settings page reads and writes this store; features subscribe and
    // adopt changes live. A storage failure keeps the in-memory value.
    const PREF_STORAGE_KEY = 'oh-my-jing:prefs'
    const ACTIVITY_ICON_KINDS = ['auto', 'sparkle', 'terminal', 'file', 'memory', 'web', 'bolt']
    const normalizeActivitySources = (raw) => {
      if (!Array.isArray(raw)) return []
      const result = []
      const seen = new Set()
      for (const entry of raw) {
        if (result.length >= 16) break
        if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) continue
        const source = typeof entry.source === 'string' ? entry.source.trim() : ''
        if (source === '' || source.length > 64 || /[\r\n]/.test(source) || seen.has(source)) continue
        const label = typeof entry.label === 'string' ? entry.label.trim().slice(0, 60) : ''
        const icon = ACTIVITY_ICON_KINDS.includes(entry.icon) ? entry.icon : 'auto'
        seen.add(source)
        result.push({ source, label, icon })
      }
      return result
    }
    const activitySourcesEqual = (left, right) => Array.isArray(left) && Array.isArray(right)
      && left.length === right.length
      && left.every((entry, index) => entry.source === right[index].source && entry.label === right[index].label && entry.icon === right[index].icon)
    const stringArrayEqual = (left, right) => Array.isArray(left) && Array.isArray(right)
      && left.length === right.length && left.every((value, index) => value === right[index])
    const normalizeIconRuleMatch = (value) => {
      if (typeof value !== 'string') return undefined
      const match = value.trim()
      if (match === '' || match.length > 64 || /[\r\n]/.test(match)) return undefined
      const star = match.indexOf('*')
      if (star !== -1 && (star !== match.length - 1 || match.length === 1)) return undefined
      return match
    }
    const normalizeIconRules = (raw) => {
      if (!Array.isArray(raw)) return []
      const result = []
      const seen = new Set()
      for (const entry of raw) {
        if (result.length >= 32) break
        if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) continue
        const match = normalizeIconRuleMatch(entry.match)
        const icon = typeof entry.icon === 'string' ? entry.icon : ''
        if (match === undefined || !ACTIVITY_ICON_KINDS.includes(icon) || icon === 'auto' || seen.has(match.toLowerCase())) continue
        seen.add(match.toLowerCase())
        result.push({ match, icon })
      }
      return result
    }
    const normalizePrefixList = (raw) => {
      if (!Array.isArray(raw)) return []
      const result = []
      const seen = new Set()
      for (const entry of raw) {
        if (result.length >= 32) break
        const value = typeof entry === 'string' ? entry.trim() : ''
        if (value === '' || value.length > 64 || /[\r\n]/.test(value) || seen.has(value.toLowerCase())) continue
        seen.add(value.toLowerCase())
        result.push(value)
      }
      return result
    }
    const normalizePalettePref = (value) => {
      const palette = normalizeThemeId(value)
      return typeof palette === 'string' && THEME_ID_PATTERN.test(palette) ? palette : DEFAULT_THEME_ID
    }
    const normalizePrefs = (stored) => ({
      chatAnimations: stored.chatAnimations !== false,
      reasoningDisplay: stored.reasoningDisplay === 'continuous' || stored.reasoningDisplay === 'collapsed'
        ? stored.reasoningDisplay
        : 'stepped',
      chatReveal: stored.chatReveal === 'off' ? 'off' : 'on',
      chatSend: stored.chatSend !== false,
      messageEnter: stored.messageEnter === 'grow' ? 'grow' : 'flight',
      answerAnchor: stored.answerAnchor === true,
      palette: normalizePalettePref(stored.palette),
      themeEnabled: stored.themeEnabled !== false,
      fontScheme: FONT_SCHEME_BY_ID.has(stored.fontScheme) ? stored.fontScheme : FONT_DEFAULT_SCHEME,
      fontProse: normalizeFontStackPref(stored.fontProse, ''),
      fontUi: normalizeFontStackPref(stored.fontUi, FONT_CUSTOM_DEFAULTS.ui),
      fontCode: normalizeFontStackPref(stored.fontCode, FONT_CUSTOM_DEFAULTS.code),
      composerScope: stored.composerScope === 'hero' || stored.composerScope === 'conversation' || stored.composerScope === 'all'
        ? stored.composerScope
        : 'off',
      composerBottomGap: stored.composerBottomGap === 'compact' || stored.composerBottomGap === 'roomy'
        ? stored.composerBottomGap
        : 'theme',
      processRows: stored.processRows === 'column' ? 'column' : 'flat',
      questionCard: stored.questionCard !== false,
      runningColor: ['link', 'warm', 'secondary'].includes(stored.runningColor) ? stored.runningColor : 'brand',
      mascotEnabled: stored.mascotEnabled === true,
      mascotPack: typeof stored.mascotPack === 'string' && /^[a-z0-9][a-z0-9_-]{0,47}$/.test(stored.mascotPack) ? stored.mascotPack : '',
      mascotHeight: stored.mascotHeight === 'small' || stored.mascotHeight === 'large' ? stored.mascotHeight : 'medium',
      mascotSound: stored.mascotSound === true,
      caretMotion: stored.caretMotion === 'off' ? 'off' : 'typing',
      caretColor: ['brand', 'warm', 'secondary'].includes(stored.caretColor) ? stored.caretColor : 'native',
      caretShape: stored.caretShape === 'block' ? 'block' : 'line',
      monitorEnabled: stored.monitorEnabled === true,
      monitorJournal: stored.monitorJournal === true,
      activitySources: normalizeActivitySources(stored.activitySources),
      monitorFocusServices: normalizePrefixList(stored.monitorFocusServices),
      activityIconRules: normalizeIconRules(stored.activityIconRules),
      debugHud: stored.debugHud === true,
      mobileEnterNewline: stored.mobileEnterNewline !== false,
    })
    const readStoredPrefs = () => {
      let raw = null
      try {
        raw = window.localStorage.getItem(PREF_STORAGE_KEY)
      } catch {}
      let stored = {}
      try { stored = JSON.parse(raw || '{}') || {} } catch {}
      return normalizePrefs(stored)
    }
    let currentPrefs = null
    let prefsHost = null
    let themesHost = null
    const PREF_PENDING_KEY = 'oh-my-jing:prefs:pending'
    const readRawLocalPrefs = () => {
      try {
        const raw = window.localStorage.getItem(PREF_STORAGE_KEY)
        if (raw === null) return null
        const parsed = JSON.parse(raw)
        return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
      } catch { return null }
    }
    const readPendingPrefs = () => {
      try {
        const raw = window.localStorage.getItem(PREF_PENDING_KEY)
        if (raw === null) return {}
        const parsed = JSON.parse(raw)
        return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
      } catch { return {} }
    }
    const writePendingPrefs = (pending) => {
      try {
        if (Object.keys(pending).length === 0) window.localStorage.removeItem(PREF_PENDING_KEY)
        else window.localStorage.setItem(PREF_PENDING_KEY, JSON.stringify(pending))
      } catch {}
    }
    const prepareStoredPrefs = (raw, normalized) => {
      const out = { ...normalized }
      if (raw !== null && typeof raw === 'object') {
        for (const key of ['palette', 'fontScheme']) {
          if (typeof raw[key] === 'string' && THEME_ID_PATTERN.test(raw[key])) {
            out[key] = key === 'palette' ? normalizeThemeId(raw[key]) : raw[key]
          }
        }
      }
      return out
    }
    const prepareMigrationPrefs = (raw) => prepareStoredPrefs(raw, normalizePrefs(raw))
    const prefsListeners = new Set()
    const prefsEqual = (a, b) => a.chatAnimations === b.chatAnimations
      && a.reasoningDisplay === b.reasoningDisplay
      && a.chatReveal === b.chatReveal
      && a.chatSend === b.chatSend
      && a.messageEnter === b.messageEnter
      && a.answerAnchor === b.answerAnchor
      && a.palette === b.palette
      && a.themeEnabled === b.themeEnabled
      && a.fontScheme === b.fontScheme
      && a.fontProse === b.fontProse
      && a.fontUi === b.fontUi
      && a.fontCode === b.fontCode
      && a.composerScope === b.composerScope
      && a.composerBottomGap === b.composerBottomGap
      && a.processRows === b.processRows
      && a.questionCard === b.questionCard
      && a.runningColor === b.runningColor
      && a.mascotEnabled === b.mascotEnabled
      && a.mascotPack === b.mascotPack
      && a.mascotHeight === b.mascotHeight
      && a.mascotSound === b.mascotSound
      && a.caretMotion === b.caretMotion
      && a.caretColor === b.caretColor
      && a.caretShape === b.caretShape
      && a.monitorEnabled === b.monitorEnabled
      && a.monitorJournal === b.monitorJournal
      && activitySourcesEqual(a.activitySources, b.activitySources)
      && stringArrayEqual(a.monitorFocusServices, b.monitorFocusServices)
      && a.debugHud === b.debugHud
      && a.mobileEnterNewline === b.mobileEnterNewline
      && Array.isArray(a.activityIconRules) && Array.isArray(b.activityIconRules)
      && a.activityIconRules.length === b.activityIconRules.length
      && a.activityIconRules.every((entry, index) => entry.match === b.activityIconRules[index].match && entry.icon === b.activityIconRules[index].icon)
    const getPrefs = () => {
      if (currentPrefs === null) currentPrefs = readStoredPrefs()
      return currentPrefs
    }
    const publishPrefs = (next) => {
      const previous = getPrefs()
      if (prefsEqual(previous, next)) return
      currentPrefs = next
      for (const listener of [...prefsListeners]) {
        try { listener(next) } catch (error) { console.error('[oh-my-jing] prefs listener failed', error) }
      }
    }
    const subscribePrefs = (listener) => {
      prefsListeners.add(listener)
      return () => { prefsListeners.delete(listener) }
    }
    const writePrefs = (patch) => {
      const previous = getPrefs()
      const next = normalizePrefs({ ...previous, ...patch })
      const rawLocal = readRawLocalPrefs()
      const explicitReset = ['palette', 'fontScheme'].some((key) => Object.prototype.hasOwnProperty.call(patch, key)
        && (rawLocal === null || rawLocal[key] !== next[key]))
      if (prefsEqual(previous, next) && !explicitReset) return
      const stored = prepareStoredPrefs(rawLocal, next)
      for (const key of Object.keys(patch)) {
        if (Object.prototype.hasOwnProperty.call(next, key)) stored[key] = next[key]
      }
      try { window.localStorage.setItem(PREF_STORAGE_KEY, JSON.stringify(stored)) } catch {}
      const changed = {}
      for (const key of Object.keys(patch)) {
        if (Object.prototype.hasOwnProperty.call(next, key)) changed[key] = next[key]
      }
      if (Object.keys(changed).length > 0) writePendingPrefs({ ...readPendingPrefs(), ...changed })
      publishPrefs(next)
      if (prefsHost !== null) prefsHost.kick()
    }
    const adoptStoredPrefs = () => {
      // Same-browser storage events only refresh the local view. Host writes
      // happen exclusively through writePrefs/pending sync, never in response
      // to a storage event (prevents two tabs echo-patching each other).
      publishPrefs(readStoredPrefs())
    }

    const createPrefsHostSync = () => {
      const state = {
        disposed: false,
        initialized: false,
        revision: 0,
        retryMs: 2000,
        retryTimer: 0,
        lastPullAt: 0,
        pollingTimer: 0,
        queue: [],
        working: false,
      }
      const prefsUrl = () => new URL('oh-my-jing/prefs', document.baseURI).href
      const request = async (method, payload, keepalive = false) => {
        const init = { method, credentials: 'same-origin', cache: 'no-store', keepalive }
        if (payload !== undefined) {
          init.headers = { 'content-type': 'application/json' }
          init.body = JSON.stringify(payload)
        }
        try {
          const response = await fetch(prefsUrl(), init)
          let body = null
          try { body = await response.json() } catch {}
          return { status: response.status, body }
        } catch {
          return { status: 0, body: null }
        }
      }
      const adoptHostSnapshot = (snapshot) => {
        if (snapshot === null || typeof snapshot !== 'object') return
        if (typeof snapshot.revision === 'number' && Number.isFinite(snapshot.revision)) state.revision = snapshot.revision
        const raw = snapshot.prefs !== null && typeof snapshot.prefs === 'object' && !Array.isArray(snapshot.prefs) ? snapshot.prefs : {}
        const pending = readPendingPrefs()
        const normalized = normalizePrefs({ ...raw, ...pending })
        const stored = prepareStoredPrefs(raw, normalized)
        for (const key of Object.keys(pending)) {
          if (Object.prototype.hasOwnProperty.call(stored, key)) stored[key] = normalized[key]
        }
        try { window.localStorage.setItem(PREF_STORAGE_KEY, JSON.stringify(stored)) } catch {}
        publishPrefs(normalized)
      }
      const scheduleRetry = () => {
        if (state.disposed || state.retryTimer !== 0 || document.visibilityState === 'hidden') return
        const delay = state.retryMs
        state.retryMs = Math.min(30000, Math.round(state.retryMs * 2.5))
        state.retryTimer = window.setTimeout(() => {
          state.retryTimer = 0
          if (!state.disposed) enqueue(pull)
        }, delay)
      }
      const handleFailure = (response, { dropPending = false } = {}) => {
        if (response.status === 400 || response.status === 413 || response.status === 415) {
          if (dropPending) writePendingPrefs({})
          try { console.warn(`[oh-my-jing] prefs sync rejected (${response.status}); keeping localStorage cache`) } catch {}
          return
        }
        if (response.status === 403) return
        scheduleRetry()
      }
      const flush = async () => {
        if (state.disposed || !state.initialized) return
        const pending = readPendingPrefs()
        if (Object.keys(pending).length === 0) return
        const sent = { ...pending }
        const response = await request('PATCH', { baseRevision: state.revision, patch: sent })
        if (response.status === 200 && response.body !== null && typeof response.body === 'object') {
          state.revision = typeof response.body.revision === 'number' ? response.body.revision : state.revision
          state.retryMs = 2000
          const after = readPendingPrefs()
          for (const [key, value] of Object.entries(sent)) {
            if (Object.prototype.hasOwnProperty.call(after, key) && JSON.stringify(after[key]) === JSON.stringify(value)) delete after[key]
          }
          writePendingPrefs(after)
          adoptHostSnapshot(response.body)
          if (Object.keys(after).length > 0) enqueue(flush)
          return
        }
        if (response.status === 409 && response.body !== null && typeof response.body === 'object') {
          state.revision = typeof response.body.revision === 'number' ? response.body.revision : state.revision
          adoptHostSnapshot(response.body)
          enqueue(flush)
          return
        }
        handleFailure(response, { dropPending: response.status === 400 || response.status === 413 || response.status === 415 })
      }
      const pull = async () => {
        if (state.disposed) return
        const response = await request('GET')
        if (response.status !== 200 || response.body === null || typeof response.body !== 'object') {
          handleFailure(response)
          return
        }
        state.initialized = true
        state.retryMs = 2000
        if (state.retryTimer !== 0) {
          window.clearTimeout(state.retryTimer)
          state.retryTimer = 0
        }
        const body = response.body
        if (typeof body.revision === 'number' && Number.isFinite(body.revision)) state.revision = body.revision
        if (body.prefs === null || body.prefs === undefined) {
          const raw = readRawLocalPrefs()
          if (raw !== null && Object.keys(raw).length > 0) {
            const pending = readPendingPrefs()
            const migration = prepareMigrationPrefs({ ...raw, ...pending })
            const put = await request('PUT', { prefs: migration, onlyIfAbsent: true })
            if (put.status === 200 && put.body !== null && typeof put.body === 'object') {
              state.revision = typeof put.body.revision === 'number' ? put.body.revision : state.revision
              const after = readPendingPrefs()
              for (const [key, value] of Object.entries(migration)) {
                if (Object.prototype.hasOwnProperty.call(after, key) && JSON.stringify(after[key]) === JSON.stringify(value)) delete after[key]
              }
              writePendingPrefs(after)
              adoptHostSnapshot(put.body)
              if (Object.keys(after).length > 0) enqueue(flush)
              return
            }
            if (put.status === 409 && put.body !== null && typeof put.body === 'object') {
              state.revision = typeof put.body.revision === 'number' ? put.body.revision : state.revision
              adoptHostSnapshot(put.body)
              if (Object.keys(readPendingPrefs()).length > 0) enqueue(flush)
              return
            }
            handleFailure(put)
            return
          }
          // Fresh browser with no local data: never create a file with defaults.
          if (Object.keys(readPendingPrefs()).length > 0) enqueue(flush)
          return
        }
        adoptHostSnapshot(body)
        if (Object.keys(readPendingPrefs()).length > 0) enqueue(flush)
      }
      function enqueue(task) {
        if (state.disposed) return
        state.queue.push(task)
        if (state.working) return
        state.working = true
        Promise.resolve().then(async () => {
          while (!state.disposed && state.queue.length > 0) {
            const next = state.queue.shift()
            try { await next() } catch {}
          }
          state.working = false
        })
      }
      const pullSoon = (minInterval = 1500) => {
        if (state.disposed) return
        const now = Date.now()
        if (now - state.lastPullAt < minInterval) return
        state.lastPullAt = now
        enqueue(pull)
      }
      const flushKeepalive = () => {
        if (state.disposed || state.working || state.queue.length > 0) return
        const pending = readPendingPrefs()
        if (Object.keys(pending).length === 0) return
        const payload = state.initialized && state.revision > 0
          ? { baseRevision: state.revision, patch: pending }
          : (() => {
              const raw = readRawLocalPrefs()
              return raw !== null && Object.keys(raw).length > 0 ? { prefs: prepareMigrationPrefs({ ...raw, ...pending }), onlyIfAbsent: true } : null
            })()
        if (payload === null) return
        const encoded = new TextEncoder().encode(JSON.stringify(payload))
        if (encoded.byteLength > 60 * 1024) return
        const method = state.initialized && state.revision > 0 ? 'PATCH' : 'PUT'
        void request(method, payload, true).then((response) => {
          if (state.disposed || response.status !== 200 || response.body === null || typeof response.body !== 'object') return
          state.revision = typeof response.body.revision === 'number' ? response.body.revision : state.revision
          const after = readPendingPrefs()
          if (method === 'PATCH') {
            for (const [key, value] of Object.entries(pending)) {
              if (Object.prototype.hasOwnProperty.call(after, key) && JSON.stringify(after[key]) === JSON.stringify(value)) delete after[key]
            }
          } else {
            for (const [key, value] of Object.entries(payload.prefs ?? {})) {
              if (Object.prototype.hasOwnProperty.call(after, key) && JSON.stringify(after[key]) === JSON.stringify(value)) delete after[key]
            }
          }
          writePendingPrefs(after)
        })
      }
      const onFocus = () => pullSoon(1500)
      const onVisibility = () => {
        if (document.visibilityState === 'hidden') enqueue(flush)
        else pullSoon(1500)
      }
      const onOnline = () => pullSoon(0)
      const onPageHide = () => flushKeepalive()
      const start = () => {
        window.addEventListener('focus', onFocus)
        document.addEventListener('visibilitychange', onVisibility)
        window.addEventListener('online', onOnline)
        window.addEventListener('pagehide', onPageHide)
        enqueue(pull)
      }
      const dispose = () => {
        state.disposed = true
        if (state.retryTimer !== 0) window.clearTimeout(state.retryTimer)
        state.retryTimer = 0
        if (state.pollingTimer !== 0) window.clearInterval(state.pollingTimer)
        state.pollingTimer = 0
        window.removeEventListener('focus', onFocus)
        document.removeEventListener('visibilitychange', onVisibility)
        window.removeEventListener('online', onOnline)
        window.removeEventListener('pagehide', onPageHide)
      }
      let pollingUsers = 0
      return {
        start,
        dispose,
        kick: () => {
          if (state.disposed) return
          if (!state.initialized) enqueue(pull)
          else enqueue(flush)
        },
        beginPolling: () => {
          pollingUsers += 1
          if (state.disposed || state.pollingTimer !== 0) return
          state.pollingTimer = window.setInterval(() => {
            if (document.visibilityState === 'visible') pullSoon(0)
          }, 12000)
        },
        endPolling: () => {
          pollingUsers = Math.max(0, pollingUsers - 1)
          if (pollingUsers > 0) return
          if (state.pollingTimer !== 0) window.clearInterval(state.pollingTimer)
          state.pollingTimer = 0
        },
      }
    }

    // ---- External themes (B1): Host JSON files + localStorage single-theme cache ----
    // Built-in themes stay the only compiled source; Host-side external themes
    // are validated by the shared Node schema and re-checked lightly here before
    // entering the runtime registry or the first-paint cache.
    const THEME_CACHE_KEY = 'oh-my-jing:theme-cache'
    // @theme-client-validation:start
    const EXTERNAL_THEME_KEYS = new Set(['id', 'name', 'swatch', 'primary', 'secondary', 'accent', 'warm', 'darkSurface', 'darkText', 'darkFilled', 'light', 'dark', 'styles', 'design', 'customCss'])
    const EXTERNAL_COLOR_KEYS = ['background', 'surface', 'primaryText', 'secondaryText', 'primaryButton', 'secondaryButton', 'accent', 'divider']
    const EXTERNAL_STYLE_KEYS = new Set(['light', 'dark', 'lightCode', 'bubble', 'runningIcon'])
    const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
    const themeListeners = new Set()
    const externalThemeMap = new Map()
    const themeSignatureMap = new Map()
    let themeNameResolver = null
    let previewTheme = null
    const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
    const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
    const hasUnsafeKeys = (value, seen = new Set()) => {
      if (value === null || typeof value !== 'object') return false
      if (seen.has(value)) return true
      seen.add(value)
      let found = false
      if (Array.isArray(value)) {
        if (value.some((entry) => hasUnsafeKeys(entry, seen))) found = true
      } else {
        for (const key of Object.getOwnPropertyNames(value)) {
          if (DANGEROUS_KEYS.has(key) || hasUnsafeKeys(value[key], seen)) { found = true; break }
        }
      }
      seen.delete(value)
      return found
    }
    const themeContentSig = (theme) => {
      let raw
      try { raw = JSON.stringify(theme) } catch { raw = String(theme?.id ?? '') }
      let hash = 2166136261
      for (let index = 0; index < raw.length; index += 1) {
        hash ^= raw.charCodeAt(index)
        hash = Math.imul(hash, 16777619)
      }
      return `${theme?.id ?? '?'}:${(hash >>> 0).toString(16)}:${raw.length}`
    }
    const localizedThemeName = (theme, lang = 'zh') => {
      const name = theme?.name
      if (typeof name === 'string') return name
      if (isPlainObject(name)) return name[lang] ?? name.zh ?? name.en ?? theme?.id ?? ''
      return theme?.id ?? ''
    }
    const getThemeDisplayName = (theme) => {
      if (themeNameResolver !== null) {
        try {
          const text = themeNameResolver(theme)
          if (typeof text === 'string' && text !== '') return text
        } catch {}
      }
      return localizedThemeName(theme, typeof document !== 'undefined' && document.documentElement?.lang?.startsWith('en') ? 'en' : 'zh')
    }
    const subscribeThemes = (listener) => {
      themeListeners.add(listener)
      return () => { themeListeners.delete(listener) }
    }
    const notifyThemes = () => {
      for (const listener of [...themeListeners]) {
        try { listener() } catch {}
      }
    }
    const safeThemeCssValue = (value, { strictUrl = false } = {}) => {
      if (typeof value !== 'string' || value.length === 0 || value.length > 20000) return false
      if (/[{};\\\r\n]/.test(value) || value.includes('/*') || value.includes('*/') || /@import/i.test(value)) return false
      if (/<\/?(?:script|style)|<!--|javascript:|\bon[a-z]+\s*=|expression\s*\(/i.test(value)) return false
      if (/(?:^|[^a-z0-9_-])(?:-webkit-image-set|image-set|image|src)\s*\(/i.test(value)) return false
      if (strictUrl) {
        if (!value.startsWith('data:image/svg+xml,')) return false
        const body = value.slice('data:image/svg+xml,'.length)
        if (/["\\\r\n]/.test(body)) return false
        let decoded = body
        try { decoded = decodeURIComponent(body) } catch { return false }
        if (/<\/?(?:script|style|foreignObject|iframe|object|embed)|@import|url\s*\(|javascript:|\bon[a-z]+\s*=|(?:xlink:)?href\s*=/i.test(decoded)) return false
        return true
      }
      const scanner = /url\s*\(/gi
      let match
      while ((match = scanner.exec(value)) !== null) {
        let index = scanner.lastIndex
        while (index < value.length && /\s/.test(value[index])) index += 1
        let url = ''
        if (value[index] === '"' || value[index] === "'") {
          const quote = value[index]
          index += 1
          const start = index
          while (index < value.length && value[index] !== quote) index += 1
          if (index >= value.length) return false
          url = value.slice(start, index)
          index += 1
          while (index < value.length && /\s/.test(value[index])) index += 1
          if (value[index] !== ')') return false
        } else {
          const start = index
          while (index < value.length && value[index] !== ')') {
            if (/["'\s(]/.test(value[index])) return false
            index += 1
          }
          if (index >= value.length) return false
          url = value.slice(start, index)
        }
        if (!/^data:image\/svg\+xml,/i.test(url)) return false
        let decoded = url.slice('data:image/svg+xml,'.length)
        try { decoded = decodeURIComponent(decoded) } catch { return false }
        if (/<\/?(?:script|style|foreignObject|iframe|object|embed)|@import|url\s*\(|javascript:|\bon[a-z]+\s*=|(?:xlink:)?href\s*=/i.test(decoded)) return false
        scanner.lastIndex = index + 1
      }
      return true
    }
    const safeTimingValue = (value) => {
      if (typeof value !== 'string') return false
      if (['linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out', 'step-start', 'step-end'].includes(value)) return true
      const cubic = /^cubic-bezier\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)$/.exec(value)
      if (cubic !== null) {
        const nums = cubic.slice(1).map(Number)
        return nums.every(Number.isFinite) && nums[0] >= 0 && nums[0] <= 1 && nums[2] >= 0 && nums[2] <= 1
      }
      const steps = /^steps\(\s*(\d+)\s*(?:,\s*(?:start|end))?\s*\)$/.exec(value)
      return steps !== null && Number(steps[1]) >= 1
    }
    const safeDockValue = (dock) => {
      if (!isPlainObject(dock)) return false
      if (!isPlainObject(dock.contextStops) || !isPlainObject(dock.statToneColors)) return false
      for (const mode of ['light', 'dark']) {
        const stops = dock.contextStops[mode]
        if (!Array.isArray(stops) || stops.length < 2 || stops.length > 64) return false
        for (let index = 0; index < stops.length; index += 1) {
          const stop = stops[index]
          if (!isPlainObject(stop) || typeof stop.at !== 'number' || !Number.isFinite(stop.at) || stop.at < 0 || stop.at > 100 || typeof stop.color !== 'string' || !HEX_COLOR_RE.test(stop.color)) return false
          if (index > 0 && !(stop.at > stops[index - 1].at)) return false
        }
        if (!Array.isArray(dock.statToneColors[mode]) || dock.statToneColors[mode].length > 64) return false
        if (dock.statToneColors[mode].some((color) => typeof color !== 'string' || !HEX_COLOR_RE.test(color))) return false
      }
      for (const key of ['cacheHitStops', 'speedStops']) {
        const list = dock[key]
        if (!Array.isArray(list) || list.length < 2 || list.length > 64) return false
        for (let index = 0; index < list.length; index += 1) {
          if (typeof list[index] !== 'number' || !Number.isFinite(list[index]) || list[index] < 0) return false
          if (index > 0 && !(list[index] > list[index - 1])) return false
        }
      }
      return ['light', 'dark'].every((mode) => dock.statToneColors[mode].length >= Math.max(dock.cacheHitStops.length, dock.speedStops.length))
    }
    const safeDesignValue = (base, value, depth = 0, key = '') => {
      if (depth > 8) return false
      if (Array.isArray(base)) {
        if (!Array.isArray(value) || value.length === 0 || value.length > 64) return false
        if (key === 'textMix') {
          if (value.length !== 2 || value.some((entry) => typeof entry !== 'number' || !Number.isFinite(entry) || entry < 0 || entry > 100)) return false
          return Math.abs(value[0] + value[1] - 100) < 1e-6
        }
        if (base.length === 0) return true
        if (isPlainObject(base[0])) {
          return value.every((entry) => {
            if (!isPlainObject(entry) || hasUnsafeKeys(entry)) return false
            return Object.keys(entry).every((entryKey) => Object.prototype.hasOwnProperty.call(base[0], entryKey)
              && safeDesignValue(base[0][entryKey], entry[entryKey], depth + 1, entryKey))
          })
        }
        return value.every((entry) => safeDesignValue(base[0], entry, depth + 1, key))
      }
      if (typeof base === 'number') {
        if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1e9) return false
        if (/Opacity$/.test(key) && value > 1) return false
        if (/(?:Mix$|maxWidth$)/.test(key) && value > 100) return false
        if (/(?:Ms|Seconds)$/.test(key) && value <= 0) return false
        return true
      }
      if (typeof base === 'string') {
        if (HEX_COLOR_RE.test(base)) return typeof value === 'string' && HEX_COLOR_RE.test(value)
        if (/(?:Ease|Timing)$/.test(key)) return safeTimingValue(value)
        return safeThemeCssValue(value)
      }
      if (isPlainObject(base)) {
        if (!isPlainObject(value) || hasUnsafeKeys(value)) return false
        for (const entryKey of Object.keys(value)) {
          if (!Object.prototype.hasOwnProperty.call(base, entryKey)) return false
          if (!safeDesignValue(base[entryKey], value[entryKey], depth + 1, entryKey)) return false
        }
        return true
      }
      return false
    }
    const MAX_CUSTOM_CSS_BYTES = 64 * 1024
    const CUSTOM_CSS_AT_RULES = new Set(['media', 'supports', 'container', 'layer'])
    const CUSTOM_CSS_FORBIDDEN_FUNCTIONS = /(?:^|[^a-z0-9_-])(?:-webkit-image-set|image-set|image|src|cross-fade|-webkit-cross-fade|element)\s*\(/i
    const warnedCustomCss = new Set()
    const customCssBytes = (css) => {
      try { return typeof TextEncoder === 'function' ? new TextEncoder().encode(css).byteLength : css.length } catch { return css.length }
    }
    const customCssError = (css) => {
      if (typeof css !== 'string') return 'invalid-custom-css'
      if (customCssBytes(css) > MAX_CUSTOM_CSS_BYTES) return 'custom-css-too-large'
      if (css.trim() === '') return null
      if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(css)) return 'invalid-custom-css'
      if (css.includes('\\')) return 'invalid-custom-css'
      if (/<\/?style\b|<\/?script\b|<!--|-->|javascript:|vbscript:/i.test(css)) return 'invalid-custom-css'
      const chars = css.split('')
      const blank = (from, to) => { for (let i = from; i < to; i += 1) if (chars[i] !== '\n' && chars[i] !== '\r') chars[i] = ' ' }
      let index = 0
      while (index < chars.length) {
        if (css[index] === '/' && css[index + 1] === '*') {
          const end = css.indexOf('*/', index + 2)
          if (end < 0) return 'invalid-custom-css'
          blank(index, end + 2)
          index = end + 2
        } else if (css[index] === '"' || css[index] === "'") {
          const quote = css[index]
          let cursor = index + 1
          while (cursor < css.length && css[cursor] !== quote) {
            if (css[cursor] === '\n' || css[cursor] === '\r') return 'invalid-custom-css'
            cursor += 1
          }
          if (cursor >= css.length) return 'invalid-custom-css'
          blank(index + 1, cursor)
          index = cursor + 1
        } else index += 1
      }
      const skeleton = chars.join('')
      const stack = []
      for (let cursor = 0; cursor < skeleton.length; cursor += 1) {
        const ch = skeleton[cursor]
        if (ch === '{' || ch === '(' || ch === '[') stack.push(ch)
        else if (ch === '}' || ch === ')' || ch === ']') {
          const open = ch === '}' ? '{' : ch === ')' ? '(' : '['
          if (stack.length === 0 || stack[stack.length - 1] !== open) return 'invalid-custom-css'
          stack.pop()
        }
      }
      if (stack.length !== 0) return 'invalid-custom-css'
      for (const match of skeleton.matchAll(/@([a-zA-Z-]+)/g)) if (!CUSTOM_CSS_AT_RULES.has(match[1].toLowerCase())) return 'invalid-custom-css'
      if (CUSTOM_CSS_FORBIDDEN_FUNCTIONS.test(skeleton)) return 'invalid-custom-css'
      if (/\b(?:expression|-moz-binding|behavior)\s*\(|behavior\s*:/i.test(skeleton)) return 'invalid-custom-css'
      const urlPattern = /url\s*\(/gi
      let match
      while ((match = urlPattern.exec(skeleton)) !== null) {
        if (match.index > 0 && /[a-z0-9_-]/i.test(skeleton[match.index - 1])) continue
        let cursor = match.index + match[0].length
        while (cursor < css.length && /\s/.test(css[cursor])) cursor += 1
        let url = ''
        if (css[cursor] === '"' || css[cursor] === "'") {
          const quote = css[cursor]
          cursor += 1
          const start = cursor
          while (cursor < css.length && css[cursor] !== quote) cursor += 1
          if (cursor >= css.length) return 'invalid-custom-css'
          url = css.slice(start, cursor)
          cursor += 1
          while (cursor < css.length && /\s/.test(css[cursor])) cursor += 1
          if (css[cursor] !== ')') return 'invalid-custom-css'
        } else {
          return 'invalid-custom-css'
        }
        if (!/^data:image\/svg\+xml,/i.test(url)) return 'invalid-custom-css'
        let decoded = url.slice('data:image/svg+xml,'.length)
        try { decoded = decodeURIComponent(decoded) } catch { return 'invalid-custom-css' }
        if (/<\/?(?:script|style|foreignObject|iframe|object|embed)|@import|url\s*\(|javascript:|\bon[a-z]+\s*=|(?:xlink:)?href\s*=/i.test(decoded)) return 'invalid-custom-css'
        urlPattern.lastIndex = cursor + 1
      }
      return null
    }
    const isValidCustomCss = (css) => customCssError(css) === null
    const warnCustomCss = (id, code) => {
      const key = `${String(id)}:${code}`
      if (warnedCustomCss.has(key)) return
      warnedCustomCss.add(key)
      try { console.warn(`[oh-my-jing] customCss ignored for theme "${String(id)}": ${code}`) } catch {}
    }
    const sanitizeExternalTheme = (theme) => {
      if (!isPlainObject(theme) || hasUnsafeKeys(theme)) return null
      const out = { ...theme }
      if (Object.prototype.hasOwnProperty.call(out, 'customCss')) {
        const error = customCssError(out.customCss)
        if (error !== null) {
          warnCustomCss(out.id, error)
          delete out.customCss
        }
      }
      return isSafeExternalTheme(out) ? out : null
    }
    const setThemePreview = (theme) => {
      if (theme === null || theme === undefined) {
        if (previewTheme !== null) {
          previewTheme = null
          notifyThemes()
        }
        return true
      }
      if (!isPlainObject(theme)) return false
      if (Object.prototype.hasOwnProperty.call(theme, 'customCss') && customCssError(theme.customCss) !== null) return false
      const safe = sanitizeExternalTheme(theme)
      if (safe === null) return false
      previewTheme = safe
      notifyThemes()
      return true
    }
    let cssScopeSupport = null
    let warnedCssScope = false
    let warnedScopedCss = false
    const supportsCssScope = () => {
      if (cssScopeSupport !== null) return cssScopeSupport
      try {
        if (typeof window === 'undefined' || typeof window.CSSScopeRule !== 'function' || typeof window.CSSStyleSheet !== 'function') {
          cssScopeSupport = false
        } else {
          const sheet = new window.CSSStyleSheet()
          sheet.replaceSync('@scope (body) { a { color: red } }')
          cssScopeSupport = sheet.cssRules.length > 0 && sheet.cssRules[0] instanceof window.CSSScopeRule
        }
      } catch { cssScopeSupport = false }
      return cssScopeSupport
    }
    const buildCustomStyleCss = (theme) => {
      if (theme === null || theme === undefined || BUILTIN_THEME_IDS.has(theme.id)) return ''
      const css = theme.customCss
      if (typeof css !== 'string' || css.trim() === '' || !isValidCustomCss(css)) return ''
      if (!supportsCssScope()) {
        if (!warnedCssScope) {
          warnedCssScope = true
          try { console.warn('[oh-my-jing] customCss skipped: CSS @scope is not supported by this browser') } catch {}
        }
        return ''
      }
      const scoped = `@scope (body[data-oh-my-jing][data-dsh-jing-palette="${theme.id}"]) to (.dsh-jing-settings) {\n${css}\n}`
      const allowedRuleNames = new Set(['CSSStyleRule', 'CSSMediaRule', 'CSSSupportsRule', 'CSSContainerRule', 'CSSLayerBlockRule', 'CSSLayerStatementRule', 'CSSNestedDeclarations'])
      const rulesAllowed = (rules) => {
        try {
          return Array.from(rules).every((rule) => allowedRuleNames.has(rule.constructor?.name) && (!rule.cssRules || rulesAllowed(rule.cssRules)))
        } catch { return false }
      }
      try {
        const sheet = new window.CSSStyleSheet()
        sheet.replaceSync(scoped)
        if (sheet.cssRules.length !== 1 || !(sheet.cssRules[0] instanceof window.CSSScopeRule) || !rulesAllowed(sheet.cssRules[0].cssRules)) {
          if (!warnedScopedCss) {
            warnedScopedCss = true
            try { console.warn('[oh-my-jing] customCss skipped: scoped stylesheet validation failed') } catch {}
          }
          return ''
        }
      } catch {
        if (!warnedScopedCss) {
          warnedScopedCss = true
          try { console.warn('[oh-my-jing] customCss skipped: scoped stylesheet validation failed') } catch {}
        }
        return ''
      }
      return scoped
    }
    const isSafeExternalTheme = (theme) => {
      if (!isPlainObject(theme) || hasUnsafeKeys(theme)) return false
      if (Object.prototype.hasOwnProperty.call(theme, 'customCss') && customCssError(theme.customCss) !== null) return false
      for (const key of Object.keys(theme)) if (!EXTERNAL_THEME_KEYS.has(key)) return false
      if (typeof theme.id !== 'string' || !THEME_ID_PATTERN.test(theme.id) || theme.id === 'import') return false
      if (RESERVED_THEME_IDS.has(theme.id)) return false
      const validName = (value, checkMap) => typeof value === 'string'
        ? value.trim() !== '' && value.length <= 80 && !/[\r\n]/.test(value)
        : (checkMap && isPlainObject(value) && Object.keys(value).length > 0 && Object.keys(value).every((lang) => lang === 'zh' || lang === 'en') && ['zh', 'en'].every((lang) => typeof value[lang] === 'string' && value[lang].trim() !== '' && value[lang].length <= 80 && !/[\r\n]/.test(value[lang])))
      if (!validName(theme.name, true)) return false
      if (!Array.isArray(theme.swatch) || theme.swatch.length < 2 || theme.swatch.length > 8 || theme.swatch.some((color) => typeof color !== 'string' || !HEX_COLOR_RE.test(color))) return false
      for (const key of ['primary', 'secondary', 'accent', 'warm', 'darkSurface', 'darkText']) if (typeof theme[key] !== 'string' || !HEX_COLOR_RE.test(theme[key])) return false
      if (typeof theme.darkFilled !== 'boolean') return false
      for (const mode of ['light', 'dark']) {
        const colors = theme[mode]
        if (!isPlainObject(colors)) return false
        for (const key of EXTERNAL_COLOR_KEYS) if (typeof colors[key] !== 'string' || !HEX_COLOR_RE.test(colors[key])) return false
        if (Object.keys(colors).some((key) => !EXTERNAL_COLOR_KEYS.includes(key))) return false
      }
      const styles = theme.styles
      if (!isPlainObject(styles) || Object.keys(styles).some((key) => !EXTERNAL_STYLE_KEYS.has(key))) return false
      for (const section of ['light', 'dark', 'lightCode']) {
        const map = styles[section]
        if (!isPlainObject(map) || Object.keys(map).length > 128) return false
        for (const [key, value] of Object.entries(map)) if (!/^--[a-zA-Z0-9_-]{1,80}$/.test(key) || !safeThemeCssValue(value)) return false
      }
      if (!isPlainObject(styles.bubble)) return false
      for (const [key, value] of Object.entries(styles.bubble)) {
        if (key !== 'light' && key !== 'dark') return false
        if (!isPlainObject(value) || Object.keys(value).length > 128) return false
        for (const [name, css] of Object.entries(value)) if (!/^--[a-zA-Z0-9_-]{1,80}$/.test(name) || !safeThemeCssValue(css)) return false
      }
      const running = styles.runningIcon
      if (!isPlainObject(running) || typeof running.kind !== 'string') return false
      if (running.kind === 'host') { if (Object.keys(running).some((key) => key !== 'kind')) return false }
      else if (running.kind === 'mask') {
        if (typeof running.mask !== 'string' || !running.mask.startsWith('data:image/svg+xml,') || !safeThemeCssValue(running.mask, { strictUrl: true })) return false
        if (typeof running.animation !== 'string' || !/^[a-zA-Z0-9_-]+\s+\d+(?:\.\d+)?s\s+ease-in-out\s+infinite$/.test(running.animation)) return false
      } else return false
      if (theme.design !== undefined) {
        if (!safeDesignValue(resolveDesign(null), theme.design)) return false
        if (theme.design.dock !== undefined && !safeDockValue(resolveDesign(theme).dock)) return false
      }
      return true
    }
    // @theme-client-validation:end
    const installExternalThemes = (themes) => {
      const next = []
      const seen = new Set(RESERVED_THEME_IDS)
      for (const rawTheme of Array.isArray(themes) ? themes : []) {
        const theme = sanitizeExternalTheme(rawTheme)
        if (theme === null || seen.has(theme.id)) continue
        seen.add(theme.id)
        next.push(theme)
      }
      next.sort((left, right) => left.id < right.id ? -1 : left.id > right.id ? 1 : 0)
      externalThemeMap.clear()
      THEME_BY_ID.clear()
      for (const theme of BUILTIN_THEME_LIST) THEME_BY_ID.set(theme.id, theme)
      for (const theme of next) {
        externalThemeMap.set(theme.id, theme)
        THEME_BY_ID.set(theme.id, theme)
      }
      THEME_LIST.length = 0
      THEME_LIST.push(...BUILTIN_THEME_LIST, ...next)
      PALETTE_IDS.length = 0
      PALETTE_IDS.push(...THEME_LIST.map((theme) => theme.id))
      themeSignatureMap.clear()
      for (const theme of THEME_LIST) themeSignatureMap.set(theme.id, themeContentSig(theme))
      notifyThemes()
    }
    const themeSignature = (theme) => {
      if (theme === null || typeof theme !== 'object') return ''
      const cached = themeSignatureMap.get(theme.id)
      const current = themeContentSig(theme)
      if (cached === current || cached === undefined) themeSignatureMap.set(theme.id, current)
      return current
    }
    const readThemeCache = () => {
      try {
        const raw = window.localStorage.getItem(THEME_CACHE_KEY)
        if (raw === null) return null
        const parsed = JSON.parse(raw)
        if (!isPlainObject(parsed) || parsed.schemaVersion !== 1) return null
        return sanitizeExternalTheme(parsed.theme)
      } catch { return null }
    }
    const writeThemeCache = (theme) => {
      try {
        const safe = sanitizeExternalTheme(theme)
        if (safe === null) {
          window.localStorage.removeItem(THEME_CACHE_KEY)
          return
        }
        window.localStorage.setItem(THEME_CACHE_KEY, JSON.stringify({ schemaVersion: 1, sig: themeContentSig(safe), theme: safe }))
      } catch {}
    }
    const clearThemeCache = () => {
      try { window.localStorage.removeItem(THEME_CACHE_KEY) } catch {}
    }
    const createThemesHostSync = () => {
      const state = { disposed: false, queue: Promise.resolve(), retryMs: 2000, retryTimer: 0, lastPullAt: 0, pollingTimer: 0, pollingUsers: 0 }
      const request = async () => {
        try {
          const response = await fetch(new URL('oh-my-jing/themes', document.baseURI), { credentials: 'same-origin', cache: 'no-store' })
          let body = null
          try { body = await response.json() } catch {}
          return { status: response.status, body }
        } catch { return { status: 0, body: null } }
      }
      const syncCache = () => {
        const palette = getPrefs().palette
        if (BUILTIN_THEME_IDS.has(palette)) { clearThemeCache(); return }
        const theme = THEME_BY_ID.get(palette)
        if (theme !== undefined && !BUILTIN_THEME_IDS.has(theme.id)) writeThemeCache(theme)
        else clearThemeCache()
      }
      const scheduleRetry = () => {
        if (state.disposed || state.retryTimer !== 0 || document.visibilityState === 'hidden') return
        const delay = state.retryMs
        state.retryMs = Math.min(30000, Math.round(state.retryMs * 2.5))
        state.retryTimer = window.setTimeout(() => {
          state.retryTimer = 0
          if (!state.disposed) refreshSoon(0)
        }, delay)
      }
      const pull = async () => {
        if (state.disposed) return
        const response = await request()
        if (response.status === 200 && response.body !== null && typeof response.body === 'object' && Array.isArray(response.body.themes)) {
          if (state.retryTimer !== 0) { window.clearTimeout(state.retryTimer); state.retryTimer = 0 }
          state.retryMs = 2000
          installExternalThemes(response.body.themes)
          syncCache()
          return
        }
        if (response.status === 403) return
        scheduleRetry()
      }
      function refreshSoon(minInterval = 1500) {
        if (state.disposed) return
        const now = Date.now()
        if (minInterval > 0 && now - state.lastPullAt < minInterval) return
        state.lastPullAt = now
        const run = state.queue.then(pull, pull)
        state.queue = run.catch(() => {})
      }
      const onFocus = () => refreshSoon(1500)
      const onVisibility = () => { if (document.visibilityState === 'visible') refreshSoon(1500) }
      const onOnline = () => refreshSoon(0)
      const start = () => {
        const cached = readThemeCache()
        if (cached !== null) installExternalThemes([cached])
        syncCache()
        window.addEventListener('focus', onFocus)
        document.addEventListener('visibilitychange', onVisibility)
        window.addEventListener('online', onOnline)
        refreshSoon(0)
      }
      const dispose = () => {
        state.disposed = true
        if (state.retryTimer !== 0) window.clearTimeout(state.retryTimer)
        state.retryTimer = 0
        if (state.pollingTimer !== 0) window.clearInterval(state.pollingTimer)
        state.pollingTimer = 0
        window.removeEventListener('focus', onFocus)
        document.removeEventListener('visibilitychange', onVisibility)
        window.removeEventListener('online', onOnline)
      }
      return {
        start,
        dispose,
        refreshNow: () => { const run = state.queue.then(pull, pull); state.queue = run.catch(() => {}); return run },
        onPrefs: (prefs) => {
          if (state.disposed) return
          syncCache()
          const palette = prefs?.palette
          if (typeof palette === 'string' && THEME_ID_PATTERN.test(palette) && !BUILTIN_THEME_IDS.has(palette) && !THEME_BY_ID.has(palette)) refreshSoon(0)
        },
        beginPolling: () => {
          state.pollingUsers += 1
          if (state.disposed || state.pollingTimer !== 0) return
          state.pollingTimer = window.setInterval(() => { if (document.visibilityState === 'visible') refreshSoon(0) }, 12000)
        },
        endPolling: () => {
          state.pollingUsers = Math.max(0, state.pollingUsers - 1)
          if (state.pollingUsers > 0) return
          if (state.pollingTimer !== 0) window.clearInterval(state.pollingTimer)
          state.pollingTimer = 0
        },
      }
    }

    // The peer chat plugin owns the chat interactions ported here: yield when it is in the
    // host-composed client boot graph. Do not probe its private DOM/style ids.
    const CHAT_UX_ENTRY = 'dsh-chat-ux'
    const hasChatUxPeer = () => {
      const entries = window.__DSH_BOOT__ && Array.isArray(window.__DSH_BOOT__.entries) ? window.__DSH_BOOT__.entries : []
      return entries.some((entry) => {
        const id = entry && typeof entry.id === 'string' ? entry.id : ''
        return id === CHAT_UX_ENTRY
          || id.endsWith(`/${CHAT_UX_ENTRY}`)
          || id.startsWith(`${CHAT_UX_ENTRY}@`)
          || id.includes(`/${CHAT_UX_ENTRY}@`)
          || id.endsWith(`:${CHAT_UX_ENTRY}`)
          || id.includes(`:${CHAT_UX_ENTRY}@`)
      })
    }

    /**
     * Chat-area streaming animation: as streamed content grows while the reader
     * follows the tail, the conversation column is drawn a little lower and
     * glides back up instead of jumping. Behaviour follows an external
     * MIT-licensed plugin chat-follow (see NOTICE.md); this is a small rewrite,
     * not a copy. It never writes scroll positions, so the host keeps owning
     * the follow state.
     */
    function installChatFollow() {
      if (typeof document === 'undefined' || document.body === null) return () => {}

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const SLIDE_MS = getActiveDesign().motion.followSlideMs
      const GLIDE = getActiveDesign().motion.followGlideEase
      const MAX_LEAD = 1200
      const DENSE_GAP_MS = getActiveDesign().motion.followDenseGapMs
      const CALM_GAP_MS = getActiveDesign().motion.followCalmGapMs

      let column = null
      let scroller = null
      let lastHeight = 0
      let lastGrowthAt = 0
      let every = 0
      let dense = false
      let denseCount = 0
      let calmCount = 0
      let glide = null
      let scanQueued = false
      let disposed = false
      let readerHoldUntil = 0
      let lastScrollTop = null
      let resizeObserver = null
      let submissionHoldUntil = 0
      const SUBMISSION_ROWS = '[data-chat-flow-kind="user"], [data-submission-echo]'
      const submissionHeld = () => performance.now() < submissionHoldUntil

      const timelineNow = () => document.timeline && document.timeline.currentTime != null
        ? Number(document.timeline.currentTime)
        : performance.now()

      const findColumn = () => {
        for (const scope of document.querySelectorAll('[data-conversation-scroll]')) {
          const flow = scope.querySelector('[data-chat-flow]')
          if (flow !== null && flow.getClientRects().length > 0) return flow
        }
        return null
      }

      const stopGlide = () => {
        if (glide === null) return
        const current = glide
        glide = null
        try { current.anim.cancel() } catch {}
        for (const counter of current.counters) {
          try { counter.cancel() } catch {}
        }
      }

      const carried = () => {
        if (glide === null || column === null) return 0
        const transform = getComputedStyle(column).transform
        if (!transform || transform === 'none') return 0
        const match = /matrix\(([^)]+)\)/.exec(transform)
        if (match === null) return 0
        const ty = Number.parseFloat(match[1].split(',')[5])
        return Number.isFinite(ty) && ty > 0 ? ty : 0
      }

      const isStreaming = () => {
        if (column === null) return false
        if (column.querySelector('[data-chat-running]') !== null) return true
        const kids = column.children
        for (let i = Math.max(0, kids.length - 3); i < kids.length; i += 1) {
          if (kids[i].querySelector('[data-streaming], [data-shimmer]') !== null) return true
        }
        return false
      }

      const following = () => column !== null && column.closest('[data-chat-following-tail]') !== null

      const scrollerCanScroll = () => scroller !== null && scroller.scrollHeight - scroller.clientHeight > 1
      const startSlide = (distance) => {
        if (performance.now() < readerHoldUntil || column === null || reduceMotion.matches || !following() || !isStreaming() || foldIsBusy() || submissionHeld() || answerAnchorHold || !scrollerCanScroll()
          || column.querySelector('[data-dsh-jing-question-full]') !== null) {
          stopGlide()
          return
        }
        const from = Math.min(MAX_LEAD, carried() + distance)
        const duration = every > 0 ? Math.min(SLIDE_MS, Math.max(every, 1)) : SLIDE_MS
        stopGlide()
        const anim = column.animate(
          [{ transform: `translateY(${from}px)` }, { transform: 'translateY(0px)' }],
          { duration, easing: GLIDE },
        )
        // The live turn's running row is pinned at the tail; the column's
        // temporary offset would move it, so it gets the same slide reversed
        // and stays put while the content glides.
        const counters = []
        for (const row of column.querySelectorAll('[data-chat-running]')) {
          if (!(row instanceof HTMLElement)) continue
          counters.push(row.animate(
            [{ transform: `translateY(${-from}px)` }, { transform: 'translateY(0px)' }],
            { duration, easing: GLIDE },
          ))
        }
        const slide = { anim, counters, from, duration }
        glide = slide
        anim.onfinish = () => { if (glide === slide) glide = null }
        anim.oncancel = () => { if (glide === slide) glide = null }
      }

      const onResize = () => {
        if (column === null) return
        const height = column.getBoundingClientRect().height
        const delta = height - lastHeight
        lastHeight = height
        const scrollTop = scroller === null ? null : scroller.scrollTop
        const previousScrollTop = lastScrollTop
        lastScrollTop = scrollTop
        // The host pins the end in its own ResizeObserver before ours runs (our
        // observer is created when the column attaches): the scroll movement is
        // what the column slide must give back, not the column's own growth.
        const moved = previousScrollTop === null || scrollTop === null ? 0 : scrollTop - previousScrollTop
        if (delta < 0) {
          stopGlide()
          return
        }
        if (delta === 0) return
        if (foldIsBusy()) {
          stopGlide()
          return
        }
        // The reader's own message (and the rows the new turn opens with) is
        // still taking its place: leave the host's placement alone, as the
        // reference chat-follow does for 1200ms after a send.
        if (submissionHeld()) {
          stopGlide()
          lastGrowthAt = 0
          every = 0
          return
        }
        const at = timelineNow()
        const gap = lastGrowthAt === 0 ? 0 : at - lastGrowthAt
        lastGrowthAt = at
        if (gap > 0) {
          every = every === 0 ? gap : Math.min(gap, every * 0.6 + gap * 0.4)
          if (gap <= DENSE_GAP_MS) {
            denseCount += 1
            calmCount = 0
            if (denseCount >= 2) dense = true
          } else if (gap >= CALM_GAP_MS) {
            dense = false
            denseCount = 0
            calmCount = 0
          } else {
            calmCount += 1
            denseCount = 0
            if (calmCount >= 2) dense = false
          }
        }
        if (dense) {
          stopGlide()
          return
        }
        if (moved < 0) stopGlide()
        if (moved > 0) startSlide(moved)
      }

      const onScroll = () => {
        const top = scroller === null ? null : scroller.scrollTop
        if (top !== null && lastScrollTop !== null && top < lastScrollTop - 0.5) {
          // Scrolling upward while the host still treats the reader as near the
          // floor: pause the column glide so growth does not tug the panel in
          // the opposite direction frame after frame.
          readerHoldUntil = performance.now() + 450
          stopGlide()
        }
        if (top !== null) lastScrollTop = top
        if (!following() || reduceMotion.matches) stopGlide()
      }

      const onAttribute = () => {
        if (!following()) stopGlide()
      }

      const attributeObserver = new MutationObserver(onAttribute)

      const bindScroll = () => {
        if (scroller !== null) scroller.addEventListener('scroll', onScroll, { passive: true })
      }
      const unbindScroll = () => {
        if (scroller !== null) scroller.removeEventListener('scroll', onScroll)
      }

      const attach = (next) => {
        stopGlide()
        unbindScroll()
        column = next
        scroller = column.closest('[data-conversation-scroll]')
        bindScroll()
        lastHeight = column.getBoundingClientRect().height
        lastGrowthAt = 0
        every = 0
        dense = false
        denseCount = 0
        calmCount = 0
        lastScrollTop = scroller === null ? null : scroller.scrollTop
        // Created here, after the host's ChatView has created its own observers,
        // so our callback runs after the host's scroll pin in the same frame.
        if (resizeObserver === null) {
          resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
              if (entry.target === column) onResize()
            }
          })
        }
        resizeObserver.observe(column)
      }

      const detach = () => {
        stopGlide()
        unbindScroll()
        if (column !== null && resizeObserver !== null) resizeObserver.unobserve(column)
        column = null
        scroller = null
        lastScrollTop = null
      }

      const scan = () => {
        scanQueued = false
        if (disposed) return
        if (column !== null && column.isConnected) {
          const nextScroller = column.closest('[data-conversation-scroll]')
          if (nextScroller === null) {
            detach()
          } else if (nextScroller !== scroller) {
            unbindScroll()
            scroller = nextScroller
            bindScroll()
            return
          } else {
            return
          }
        }
        const next = findColumn()
        if (next === column) return
        detach()
        if (next !== null) attach(next)
      }

      const queueScan = () => {
        if (disposed || scanQueued) return
        scanQueued = true
        queueMicrotask(scan)
      }

      const onReduceChange = () => {
        if (reduceMotion.matches) stopGlide()
        queueScan()
      }

      const domObserver = new MutationObserver((records) => {
        for (const record of records) {
          if (record.type !== 'childList') continue
          for (const node of record.addedNodes) {
            if (!(node instanceof Element)) continue
            if (node.matches(SUBMISSION_ROWS) || node.querySelector(SUBMISSION_ROWS) !== null) {
              submissionHoldUntil = performance.now() + 1200
            }
          }
        }
        queueScan()
      })
      domObserver.observe(document.body, { childList: true, subtree: true })
      attributeObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-chat-following-tail'],
        subtree: true,
      })
      reduceMotion.addEventListener('change', onReduceChange)
      scan()

      return () => {
        disposed = true
        domObserver.disconnect()
        attributeObserver.disconnect()
        reduceMotion.removeEventListener('change', onReduceChange)
        detach()
        if (resizeObserver !== null) resizeObserver.disconnect()
      }
    }

    /**
     * Reasoning auto-fold (chat-fold, first cut): a thinking row opens while the
     * model is working and closes itself when the row settles. It works through
     * the host's own disclosure control, so the host keeps owning the revealed
     * state; rows the reader opens after settling are left alone. Behaviour
     * follows an external MIT-licensed theme plugin chat-fold (see NOTICE.md).
     */
    function installReasoningAutoFold(prefs) {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      if (prefs.reasoningDisplay === 'collapsed') return () => {}

      const THINK_ROW = '[data-variant="think"]'
      const autoOpened = new WeakSet()
      const pending = new WeakMap()
      let queued = false
      let frame = 0

      const controlOf = (row) => row.querySelector('[data-disclosure-row][role="button"], [role="button"], button')

      const clickControl = (row, want) => {
        const control = controlOf(row)
        if (control === null || typeof control.click !== 'function') return false
        pending.set(row, want)
        markFoldBusy(260)
        control.click()
        return true
      }

      const reconcile = () => {
        queued = false
        frame = 0
        for (const row of document.querySelectorAll(THINK_ROW)) {
          const running = row.getAttribute('data-state') === 'running'
          const expanded = row.hasAttribute('data-expanded')
          if (pending.has(row)) {
            if (expanded === pending.get(row)) pending.delete(row)
            else continue
          }
          if (running) {
            if (!expanded) {
              if (clickControl(row, true)) autoOpened.add(row)
            } else {
              autoOpened.add(row)
            }
          } else if (expanded && autoOpened.has(row)) {
            if (clickControl(row, false)) autoOpened.delete(row)
          }
        }
      }

      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(reconcile)
      }

      const observer = new MutationObserver(queue)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-state', 'data-expanded'],
      })
      reconcile()

      return () => {
        observer.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
      }
    }

    /**
     * Reasoning stream window (chat-fold, second cut): while a thinking row is
     * running and expanded, its body is kept under a height cap that shows the
     * newest lines stepping up every HOLD_MS. Adapted from the behaviour of
     * an external MIT-licensed theme plugin chat-fold (see NOTICE.md).
     */
    // Mobile de-desktopification: shared phone breakpoint, token defaults and
    // the base bottom-sheet store/host (S0). Tokens live here (not in
    // theme.config.js design) so external theme schemas stay unchanged; the
    // desktop defaults never consume them until a mobile rule opts in.
    const MOBILE_PHONE_QUERY = '(max-width: 560px), (orientation: landscape) and (max-height: 480px)'
    const MOBILE_TOKENS = {
      spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 },
      radius: { sm: 8, md: 12, lg: 16, xl: 20 },
      contentBlur: 'none',
      contentShadow: 'none',
      controlBlur: 'var(--dsh-design-seat-blur, 20px)',
      motion: {
        fast: 140,
        base: 220,
        slow: 300,
        easeStandard: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
        easeExit: 'cubic-bezier(0.4, 0, 1, 1)',
      },
      sheet: { maxHeight: 'min(55dvh, 440px)', layer: 1050 },
      contentMax: 'min(40dvh, 260px)',
    }
    const mobileTokensCss = () => `body[data-oh-my-jing] {
  --dsh-jing-m-space-xs: ${MOBILE_TOKENS.spacing.xs}px;
  --dsh-jing-m-space-sm: ${MOBILE_TOKENS.spacing.sm}px;
  --dsh-jing-m-space-md: ${MOBILE_TOKENS.spacing.md}px;
  --dsh-jing-m-space-lg: ${MOBILE_TOKENS.spacing.lg}px;
  --dsh-jing-m-space-xl: ${MOBILE_TOKENS.spacing.xl}px;
  --dsh-jing-m-space-xxl: ${MOBILE_TOKENS.spacing.xxl}px;
  --dsh-jing-m-radius-sm: ${MOBILE_TOKENS.radius.sm}px;
  --dsh-jing-m-radius-md: ${MOBILE_TOKENS.radius.md}px;
  --dsh-jing-m-radius-lg: ${MOBILE_TOKENS.radius.lg}px;
  --dsh-jing-m-radius-xl: ${MOBILE_TOKENS.radius.xl}px;
  --dsh-jing-m-content-blur: ${MOBILE_TOKENS.contentBlur};
  --dsh-jing-m-content-shadow: ${MOBILE_TOKENS.contentShadow};
  --dsh-jing-m-control-blur: ${MOBILE_TOKENS.controlBlur};
  --dsh-jing-m-duration-fast: ${MOBILE_TOKENS.motion.fast}ms;
  --dsh-jing-m-duration-base: ${MOBILE_TOKENS.motion.base}ms;
  --dsh-jing-m-duration-slow: ${MOBILE_TOKENS.motion.slow}ms;
  --dsh-jing-m-ease-standard: ${MOBILE_TOKENS.motion.easeStandard};
  --dsh-jing-m-ease-exit: ${MOBILE_TOKENS.motion.easeExit};
  --dsh-jing-m-sheet-max-height: ${MOBILE_TOKENS.sheet.maxHeight};
  --dsh-jing-m-sheet-layer: ${MOBILE_TOKENS.sheet.layer};
  --dsh-jing-m-content-max: ${MOBILE_TOKENS.contentMax};
}`
    const isPhoneViewport = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      && window.matchMedia(MOBILE_PHONE_QUERY).matches
    const formatCompactTokenCount = (value) => {
      if (!Number.isFinite(value) || value <= 0) return '0'
      if (value >= 1_000_000) return `${Math.round(value / 100_000) / 10}M`
      if (value >= 1_000) return `${Math.round(value / 100) / 10}K`
      return String(Math.round(value))
    }
    // Same honesty rule as the host cache-hit stat: a partial hit never rounds
    // up to 100%; extra decimals appear only when needed (99.8 -> "99.8").
    const formatCacheHitPercentExact = (cacheReadTokens, promptTokens) => {
      if (!Number.isFinite(promptTokens) || promptTokens <= 0) return null
      const cacheRead = Math.max(0, Math.min(promptTokens, Number.isFinite(cacheReadTokens) ? cacheReadTokens : 0))
      const missed = promptTokens - cacheRead
      if (missed <= 0) return '100'
      const scale = 100
      const doubledScale = scale * 2
      const denominatorQuotient = Math.floor(promptTokens / doubledScale)
      const denominatorRemainder = promptTokens % doubledScale
      let lower = 0
      let upper = scale
      while (lower < upper) {
        const candidate = Math.floor((lower + upper + 1) / 2)
        const factor = candidate * 2 - 1
        const threshold = factor * denominatorQuotient + Math.ceil(factor * denominatorRemainder / doubledScale)
        if (cacheRead >= threshold) lower = candidate
        else upper = candidate - 1
      }
      if (lower < 100) return String(lower)
      let distinguishingPlaces = 1
      let scaledDoubleGap = missed * 200
      const denominatorTens = Math.floor(promptTokens / 10)
      while (scaledDoubleGap <= denominatorTens) {
        scaledDoubleGap *= 10
        distinguishingPlaces += 1
      }
      const denominatorOnes = promptTokens % 10
      let roundedLoss = 5
      for (let loss = 1; loss < 5; loss += 1) {
        const factor = loss * 2 + 1
        const threshold = factor * denominatorTens + Math.floor(factor * denominatorOnes / 10)
        if (scaledDoubleGap <= threshold) { roundedLoss = loss; break }
      }
      return `99.${'9'.repeat(distinguishingPlaces - 1)}${10 - roundedLoss}`
    }
    let activeMobileSheetStore = null
    let mobileHeaderSuppressUntil = 0
    let mobileHistorySeq = 0
    const nextMobileHistoryToken = (prefix) => `${prefix}:${Date.now().toString(36)}:${++mobileHistorySeq}`
    const createMobileSheetStore = () => {
      let state = { sheet: null }
      let ignoreHistoryPops = 0
      const listeners = new Set()
      const emit = () => {
        if (typeof document !== 'undefined' && document.body !== null) {
          if (state.sheet !== null) document.body.setAttribute('data-dsh-jing-sheet-open', '')
          else document.body.removeAttribute('data-dsh-jing-sheet-open')
        }
        for (const listener of listeners) { try { listener() } catch {} }
      }
      const canOpen = () => typeof document !== 'undefined' && document.body !== null
        && document.body.hasAttribute('data-oh-my-jing') && isPhoneViewport()
      return {
        getSnapshot: () => state,
        subscribe: (listener) => {
          listeners.add(listener)
          return () => listeners.delete(listener)
        },
        open: (options) => {
          if (!canOpen() || options === null || typeof options !== 'object') return false
          if (typeof document !== 'undefined') {
            for (const hostSheet of document.querySelectorAll('[data-dsh-jing-host-sheet]')) {
              const target = document.activeElement instanceof Element && hostSheet.contains(document.activeElement) ? document.activeElement : hostSheet
              target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, cancelable: true }))
            }
          }
          const previous = state.sheet
          const provided = options.trigger instanceof Element ? options.trigger : null
          const trigger = provided ?? previous?.trigger ?? (typeof document !== 'undefined' && document.activeElement instanceof Element ? document.activeElement : null)
          let historyToken = previous?.historyToken ?? null
          if (historyToken === null && typeof window !== 'undefined' && window.history !== undefined && typeof window.history.pushState === 'function') {
            historyToken = nextMobileHistoryToken('oh-my-jing-sheet')
            const base = window.history.state !== null && typeof window.history.state === 'object' ? window.history.state : {}
            try { window.history.pushState({ ...base, dshJingMobileSheet: historyToken }, '') } catch { historyToken = null }
          }
          state = {
            sheet: {
              id: typeof options.id === 'string' && options.id !== '' ? options.id : 'sheet',
              owner: typeof options.owner === 'string' ? options.owner : '',
              title: String(options.title ?? ''),
              content: options.content ?? null,
              trigger,
              className: typeof options.className === 'string' ? options.className : '',
              onClose: typeof options.onClose === 'function' ? options.onClose : null,
              historyToken,
            },
          }
          emit()
          return true
        },
        update: (patch) => {
          if (state.sheet === null || patch === null || typeof patch !== 'object') return false
          state = { sheet: { ...state.sheet, ...patch } }
          emit()
          return true
        },
        close: (reason = 'api') => {
          const sheet = state.sheet
          if (sheet === null) return false
          state = { sheet: null }
          emit()
          if (reason !== 'popstate' && sheet.historyToken !== null && sheet.historyToken !== undefined
            && typeof window !== 'undefined' && window.history !== undefined
            && window.history.state?.dshJingMobileSheet === sheet.historyToken) {
            ignoreHistoryPops += 1
            try { window.history.back() } catch { ignoreHistoryPops = Math.max(0, ignoreHistoryPops - 1) }
          }
          try { sheet.onClose?.(reason) } catch {}
          const trigger = sheet.trigger
          if (trigger !== null && trigger.isConnected && typeof trigger.focus === 'function') {
            window.setTimeout(() => { if (trigger.isConnected) trigger.focus({ preventScroll: true }) }, 0)
          }
          return true
        },
        closeSilently: (reason = 'cleanup') => {
          const sheet = state.sheet
          if (sheet === null) return false
          state = { sheet: null }
          emit()
          try { sheet.onClose?.(reason) } catch {}
          return sheet.historyToken !== null && sheet.historyToken !== undefined
            && typeof window !== 'undefined' && window.history !== undefined
            && window.history.state?.dshJingMobileSheet === sheet.historyToken
        },
        handlePopstate: () => {
          if (ignoreHistoryPops > 0) { ignoreHistoryPops -= 1; return false }
          if (state.sheet === null) return false
          const sheet = state.sheet
          state = { sheet: null }
          emit()
          try { sheet.onClose?.('popstate') } catch {}
          const trigger = sheet.trigger
          if (trigger !== null && trigger.isConnected && typeof trigger.focus === 'function') {
            window.setTimeout(() => { if (trigger.isConnected) trigger.focus({ preventScroll: true }) }, 0)
          }
          return true
        },
        dispose: () => {
          const sheet = state.sheet
          state = { sheet: null }
          if (typeof document !== 'undefined' && document.body !== null) document.body.removeAttribute('data-dsh-jing-sheet-open')
          if (sheet?.historyToken !== null && sheet?.historyToken !== undefined && typeof window !== 'undefined' && window.history !== undefined
            && window.history.state?.dshJingMobileSheet === sheet.historyToken) {
            ignoreHistoryPops += 1
            try { window.history.back() } catch { ignoreHistoryPops = Math.max(0, ignoreHistoryPops - 1) }
          }
          listeners.clear()
        },
      }
    }
    const installMobileHeaderCollapse = () => {
      if (typeof window === 'undefined' || typeof document === 'undefined') return () => {}
      const media = typeof window.matchMedia === 'function' ? window.matchMedia(MOBILE_PHONE_QUERY) : null
      let frame = 0
      let pendingTarget = null
      let lastTarget = null
      let lastTop = 0
      let anchorTop = 0
      let direction = 0
      let collapsed = false
      let cooldownUntil = 0
      let lastUserScrollAt = 0
      const markUserScroll = () => { lastUserScrollAt = performance.now() }
      const onScrollKey = (event) => {
        const target = event.target
        if (target instanceof Element && target.closest('textarea, input, select, [contenteditable=""], [contenteditable="true"]') !== null) return
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'PageDown' || event.key === 'PageUp'
          || event.key === 'Home' || event.key === 'End' || event.key === ' ') markUserScroll()
      }
      const apply = (next) => {
        if (next === collapsed) return
        collapsed = next
        if (collapsed) document.body.setAttribute('data-dsh-jing-mobile-header', 'collapsed')
        else document.body.removeAttribute('data-dsh-jing-mobile-header')
      }
      const reset = (target) => {
        lastTarget = target
        lastTop = target !== null ? target.scrollTop : 0
        anchorTop = lastTop
        direction = 0
      }
      const process = () => {
        frame = 0
        const target = pendingTarget
        if (target === null) return
        if (media !== null && !media.matches) { apply(false); reset(null); return }
        if (target !== lastTarget) { reset(target); apply(false); return }
        const top = target.scrollTop
        const now = performance.now()
        const maxScroll = target.scrollHeight - target.clientHeight
        if (top <= 8 || maxScroll < 140 || document.documentElement.hasAttribute('data-dsh-jing-selecting')) {
          apply(false)
          reset(target)
          return
        }
        if (now < mobileHeaderSuppressUntil) { reset(target); return }
        if (now < cooldownUntil) { reset(target); return }
        if (now - lastUserScrollAt > 900) {
          // Follow/auto-scroll while streaming is not a reading gesture: keep the header stable.
          lastTop = top
          anchorTop = top
          direction = 0
          return
        }
        const nextDirection = top > lastTop ? 1 : top < lastTop ? -1 : 0
        if (nextDirection === 0) return
        if (nextDirection !== direction) {
          direction = nextDirection
          anchorTop = lastTop
        }
        const delta = top - anchorTop
        if (collapsed) {
          if (direction < 0 && delta <= -16) {
            apply(false)
            reset(target)
            cooldownUntil = now + 200
          }
        } else if (direction > 0 && delta >= 32) {
          apply(true)
          reset(target)
          cooldownUntil = now + 200
        }
        lastTop = top
      }
      const onScroll = (event) => {
        const target = event.target
        if (!(target instanceof Element) || !target.matches('[data-conversation-scroll]')) return
        if (target.closest('[data-conversation-variant="embedded"]') !== null) return
        pendingTarget = target
        if (frame === 0) frame = window.requestAnimationFrame(process)
      }
      document.addEventListener('scroll', onScroll, true)
      const gestureOptions = { capture: true, passive: true }
      document.addEventListener('touchmove', markUserScroll, gestureOptions)
      document.addEventListener('wheel', markUserScroll, gestureOptions)
      document.addEventListener('keydown', onScrollKey, true)
      const onMediaChange = () => { if (media !== null && !media.matches) { apply(false); reset(null) } }
      if (media !== null && typeof media.addEventListener === 'function') media.addEventListener('change', onMediaChange)
      return () => {
        document.removeEventListener('scroll', onScroll, true)
        document.removeEventListener('touchmove', markUserScroll, gestureOptions)
        document.removeEventListener('wheel', markUserScroll, gestureOptions)
        document.removeEventListener('keydown', onScrollKey, true)
        if (media !== null && typeof media.removeEventListener === 'function') media.removeEventListener('change', onMediaChange)
        if (frame !== 0) window.cancelAnimationFrame(frame)
        document.body.removeAttribute('data-dsh-jing-mobile-header')
      }
    }
    /**
     * Photo lightbox enhancement: host ImageLightbox has no zoom/gesture API, so
     * this observes its body-level portal and adds pointer/wheel zoom + clamped
     * panning, single-tap close (delayed for double-tap), safe-area padding and
     * Esc zoom-reset, without touching the React child list or host close logic.
     */
    const installLightboxZoom = () => {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const MARK = 'data-dsh-jing-lightbox'
      const ZOOMED = 'data-dsh-jing-lightbox-zoomed'
      const MIN_SCALE = 1
      const MAX_SCALE = 4
      const DOUBLE_TAP_MS = 280
      const MOVE_PX = 8
      let current = null
      let scanFrame = 0
      let observer = null
      const states = new WeakMap()
      const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value))
      const findDialog = () => {
        for (const el of document.body.children) {
          if (!(el instanceof HTMLElement) || !el.matches('[role="dialog"][aria-modal="true"]')) continue
          if (el.hasAttribute('data-dsh-jing-sheet') || el.hasAttribute('data-shortcut-modal')) continue
          const stage = el.querySelector(':scope > div')
          const img = stage === null ? null : stage.querySelector(':scope > img')
          if (stage === null || img === null) continue
          return { dialog: el, stage, img, mask: stage.querySelector(':scope > div[aria-hidden="true"]'), close: stage.querySelector(':scope > button') }
        }
        return null
      }
      const apply = (st) => {
        if (!st.img.isConnected) return
        const sr = st.stage.getBoundingClientRect()
        const cs = getComputedStyle(st.stage)
        const availW = Math.max(0, sr.width - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0))
        const availH = Math.max(0, sr.height - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0))
        const baseW = st.img.offsetWidth
        const baseH = st.img.offsetHeight
        const maxX = Math.max(0, (baseW * st.scale - availW) / 2)
        const maxY = Math.max(0, (baseH * st.scale - availH) / 2)
        if (st.scale <= 1.001) { st.scale = 1; st.x = 0; st.y = 0 }
        st.x = clamp(st.x, -maxX, maxX)
        st.y = clamp(st.y, -maxY, maxY)
        const value = st.scale === 1 && st.x === 0 && st.y === 0 ? '' : `translate3d(${st.x}px, ${st.y}px, 0) scale(${st.scale})`
        if (st.img.style.transform !== value) st.img.style.transform = value
        if (st.scale > 1.001) st.dialog.setAttribute(ZOOMED, '')
        else st.dialog.removeAttribute(ZOOMED)
      }
      const reset = (st) => {
        st.scale = 1; st.x = 0; st.y = 0
        st.pointers.clear(); st.gesture = null
        clearTimeout(st.tapTimer); st.tapTimer = 0; st.lastTapAt = 0
        apply(st)
      }
      const zoomAt = (st, nextScale, clientX, clientY) => {
        const scale = clamp(nextScale, MIN_SCALE, MAX_SCALE)
        if (Math.abs(scale - st.scale) < 0.0001) return
        const r = st.img.getBoundingClientRect()
        const dx = clientX - (r.left + r.width / 2)
        const dy = clientY - (r.top + r.height / 2)
        const ratio = scale / st.scale
        st.x += (1 - ratio) * dx
        st.y += (1 - ratio) * dy
        st.scale = scale
        apply(st)
      }
      const closeDialog = (st) => {
        if (st.close !== null && st.close.isConnected) st.close.click()
      }
      const onPointerDown = (event) => {
        const st = current
        if (st === null || (event.pointerType === 'mouse' && event.button !== 0)) return
        if (event.target instanceof Element && st.close !== null && st.close.contains(event.target)) return
        st.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
        try { st.dialog.setPointerCapture(event.pointerId) } catch {}
        if (st.pointers.size === 1) {
          st.gesture = { moved: false, multi: false, startX: event.clientX, startY: event.clientY, tx: st.x, ty: st.y }
        } else {
          const pts = [...st.pointers.values()].slice(0, 2)
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
          const midX = (pts[0].x + pts[1].x) / 2
          const midY = (pts[0].y + pts[1].y) / 2
          st.gesture = { ...(st.gesture ?? {}), moved: true, multi: true, startDist: Math.max(1, dist), startScale: st.scale, lastMidX: midX, lastMidY: midY }
        }
      }
      const onPointerMove = (event) => {
        const st = current
        if (st === null || !st.pointers.has(event.pointerId)) return
        const p = st.pointers.get(event.pointerId)
        p.x = event.clientX; p.y = event.clientY
        const g = st.gesture
        if (g === null) return
        if (st.pointers.size >= 2) {
          const pts = [...st.pointers.values()].slice(0, 2)
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
          const midX = (pts[0].x + pts[1].x) / 2
          const midY = (pts[0].y + pts[1].y) / 2
          if (g.startDist !== undefined) {
            st.x += midX - (g.lastMidX ?? midX)
            st.y += midY - (g.lastMidY ?? midY)
            g.lastMidX = midX; g.lastMidY = midY
            zoomAt(st, (g.startScale ?? 1) * dist / g.startDist, midX, midY)
            apply(st)
          }
          g.moved = true
          return
        }
        const dx = event.clientX - g.startX
        const dy = event.clientY - g.startY
        if (Math.hypot(dx, dy) > MOVE_PX) g.moved = true
        if (st.scale > 1.001 && !g.multi) { st.x = g.tx + dx; st.y = g.ty + dy; apply(st) }
      }
      const onPointerUp = (event) => {
        const st = current
        if (st === null || !st.pointers.has(event.pointerId)) return
        const g = st.gesture
        st.pointers.delete(event.pointerId)
        try { st.dialog.releasePointerCapture(event.pointerId) } catch {}
        if (st.pointers.size > 0 && g !== null) {
          const rem = [...st.pointers.values()][0]
          st.gesture = { moved: true, multi: true, startX: rem.x, startY: rem.y, tx: st.x, ty: st.y }
          return
        }
        st.gesture = null
        const closeTarget = event.target instanceof Element && st.close !== null && st.close.contains(event.target)
        if (closeTarget || g === null) return
        const dx = event.clientX - g.startX
        const dy = event.clientY - g.startY
        if (g.moved || g.multi || Math.hypot(dx, dy) > MOVE_PX) return
        const now = performance.now()
        if (st.lastTapAt !== 0 && now - st.lastTapAt <= DOUBLE_TAP_MS) {
          st.lastTapAt = 0
          clearTimeout(st.tapTimer); st.tapTimer = 0
          if (st.scale > 1.001) reset(st)
          else zoomAt(st, 2.5, event.clientX, event.clientY)
          return
        }
        st.lastTapAt = now
        clearTimeout(st.tapTimer)
        st.tapTimer = window.setTimeout(() => {
          st.tapTimer = 0; st.lastTapAt = 0
          if (current === st && st.img.isConnected) closeDialog(st)
        }, DOUBLE_TAP_MS)
      }
      const onPointerCancel = (event) => {
        const st = current
        if (st === null) return
        st.pointers.delete(event.pointerId)
        if (st.pointers.size === 0) st.gesture = null
      }
      const onWheel = (event) => {
        const st = current
        if (st === null || !st.stage.contains(event.target)) return
        event.preventDefault()
        const factor = Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0015))
        zoomAt(st, st.scale * factor, event.clientX, event.clientY)
      }
      const attach = (found) => {
        const st = { ...found, scale: 1, x: 0, y: 0, pointers: new Map(), gesture: null, lastTapAt: 0, tapTimer: 0 }
        st.dialog.setAttribute(MARK, '')
        st.img.style.transformOrigin = 'center center'
        st.dialog.addEventListener('pointerdown', onPointerDown, true)
        st.dialog.addEventListener('pointermove', onPointerMove, true)
        st.dialog.addEventListener('pointerup', onPointerUp, true)
        st.dialog.addEventListener('pointercancel', onPointerCancel, true)
        st.dialog.addEventListener('wheel', onWheel, { passive: false, capture: true })
        states.set(st.dialog, st)
        if (activeMobileSheetStore !== null && activeMobileSheetStore.getSnapshot().sheet !== null) activeMobileSheetStore.close('lightbox')
        apply(st)
        return st
      }
      const detach = (st) => {
        clearTimeout(st.tapTimer)
        st.dialog.removeEventListener('pointerdown', onPointerDown, true)
        st.dialog.removeEventListener('pointermove', onPointerMove, true)
        st.dialog.removeEventListener('pointerup', onPointerUp, true)
        st.dialog.removeEventListener('pointercancel', onPointerCancel, true)
        st.dialog.removeEventListener('wheel', onWheel, true)
        st.dialog.removeAttribute(MARK); st.dialog.removeAttribute(ZOOMED)
        st.img.style.removeProperty('transform')
        st.img.style.removeProperty('transform-origin')
        states.delete(st.dialog)
      }
      const scan = () => {
        scanFrame = 0
        const found = findDialog()
        if (found === null) {
          if (current !== null) { detach(current); current = null }
          return
        }
        if (current !== null && current.dialog === found.dialog && current.img === found.img) return
        if (current !== null) { detach(current); current = null }
        current = attach(found)
      }
      const schedule = () => { if (scanFrame === 0) scanFrame = requestAnimationFrame(scan) }
      const onMouseDown = (event) => {
        const st = current
        if (st === null || event.button !== 0) return
        const target = event.target
        if (!(target instanceof Node) || !st.dialog.contains(target)) return
        if (st.close !== null && st.close.contains(target)) return
        if (st.stage === target || (st.mask !== null && st.mask.contains(target))) {
          event.preventDefault()
          event.stopImmediatePropagation()
        }
      }
      const onKeyDown = (event) => {
        if (event.key !== 'Escape' || current === null) return
        if (event.defaultPrevented) return
        if (document.activeElement instanceof Element && document.activeElement.closest('[data-menu-popup], [role="menu"]') !== null) return
        if (current.scale <= 1.001) return
        event.preventDefault()
        event.stopImmediatePropagation()
        reset(current)
      }
      const onResize = () => { if (current !== null) apply(current) }
      observer = new MutationObserver(schedule)
      observer.observe(document.body, { childList: true, subtree: true })
      window.addEventListener('mousedown', onMouseDown, true)
      window.addEventListener('keydown', onKeyDown, true)
      window.addEventListener('resize', onResize)
      const vv = window.visualViewport ?? null
      vv?.addEventListener('resize', onResize)
      scan()
      return () => {
        observer.disconnect()
        window.removeEventListener('mousedown', onMouseDown, true)
        window.removeEventListener('keydown', onKeyDown, true)
        window.removeEventListener('resize', onResize)
        vv?.removeEventListener('resize', onResize)
        if (scanFrame !== 0) cancelAnimationFrame(scanFrame)
        if (current !== null) { detach(current); current = null }
      }
    }
    /**
     * Vertical distance from the viewport floor for a control floating above
     * the composer. Besides the composer card and the mirrored running row,
     * lift it above any visible bar in the composer's input dock (for example
     * an input-suggestion strip) so the two pills never overlap.
     */
    const composerFloatingBottom = (card, scroller) => {
      const layoutHeight = document.documentElement.clientHeight || window.innerHeight
      const cardRect = card.getBoundingClientRect()
      const statusEl = document.querySelector('[data-dsh-jing-composer-status]')
      const statusRect = statusEl === null ? null : statusEl.getBoundingClientRect()
      const hasStatus = statusRect !== null && statusRect.height > 0
      let top = hasStatus ? Math.min(cardRect.top, statusRect.top) : cardRect.top
      let gap = hasStatus ? 8 : 12
      const scope = card.closest('[data-conversation-content]') ?? document
      for (const slot of scope.querySelectorAll('[data-slot="conversation.input.dock"]')) {
        // Slot entries are wrapped in display:contents wrappers, so direct
        // children have no box; walk visible descendants instead (suggestion
        // strips, timeline/task cards, goal bars and our status row alike).
        for (const el of slot.querySelectorAll('*')) {
          const rect = el.getBoundingClientRect()
          if (rect.width <= 0 || rect.height <= 0) continue
          if (rect.bottom > cardRect.top + 2) continue
          if (rect.top >= top) continue
          top = rect.top
          gap = 8
        }
      }
      const pinned = scroller === null || scroller === undefined ? null : scroller.querySelector('[data-chat-running][data-dsh-jing-pin]')
      const pinnedHeight = pinned === null || hasStatus ? 0 : pinned.getBoundingClientRect().height
      return Math.round(Math.max(0, layoutHeight - top) + gap + (pinnedHeight === 0 ? 0 : pinnedHeight + 13))
    }
    /**
     * Phone message jump bar: four thumb-reachable buttons (prev/next message,
     * top, bottom). Host paginates via [data-chat-history] and keeps its own
     * bottom button; on phones this bar replaces that button and drives loadOlder
     * by clicking the host button, then aligns the target to the visible band.
     */
    const installMobileSessionJump = () => {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const BAR_ATTR = 'data-dsh-jing-session-jump'
      const NATIVE_ATTR = 'data-dsh-jing-session-jump-native'
      const MESSAGE_KINDS = new Set(['user', 'steering', 'assistant-step', 'question-reply'])
      const ICONS = {
        prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
        next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
        top: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14M12 19V9M8 13l4-4 4 4"/></svg>',
        bottom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19h14M12 5v10M8 11l4 4 4-4"/></svg>',
      }
      let bar = null
      let buttons = null
      let observer = null
      let rootObserver = null
      let frame = 0
      let gestureAt = 0
      let pressed = false
      let shown = false
      let busy = false
      let lastFlow = null
      let nativeBottom = null
      let pinnedKey = null
      let sizeObserver = null
      let watchedScroller = null
      let watchedCard = null
      let watchedSeat = null
      const schedule = () => { if (frame === 0) frame = requestAnimationFrame(update) }
      const isMobile = () => document.body.hasAttribute('data-dsh-jing-mobile')
      const scrollerOf = () => {
        for (const el of document.querySelectorAll('[data-conversation-scroll]')) {
          if (el.closest('[data-conversation-variant="embedded"]') === null) return el
        }
        return null
      }
      const flowOf = () => {
        const scroller = scrollerOf()
        return scroller === null ? null : scroller.querySelector('[data-chat-flow]')
      }
      const rowsOf = (flow) => flow === null ? [] : [...flow.querySelectorAll('[data-chat-anchor-key]')].filter((el) => {
        if (!MESSAGE_KINDS.has(el.getAttribute('data-chat-flow-kind'))) return false
        if (el.hasAttribute('data-turn-process-member') || el.getAttribute('data-chat-group-part') === 'reasoning') return false
        if (el.closest('[data-step-process-content], [hidden], [data-turn-process-hidden]') !== null) return false
        const rect = el.getBoundingClientRect()
        return rect.width > 0 && rect.height > 0
      })
      const bandTopOf = (scroller) => {
        const sr = scroller.getBoundingClientRect()
        let top = sr.top
        const header = document.querySelector('[data-slot="conversation.header"] header[data-window-drag]')
        if (header !== null) {
          const hr = header.getBoundingClientRect()
          if (hr.height > 0) top = Math.max(top, hr.bottom)
        }
        const vv = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dsh-jing-vv-top'))
        if (Number.isFinite(vv)) top = Math.max(top, vv)
        return top
      }
      const currentIndexOf = (rows, scroller) => {
        if (rows.length === 0) return -1
        if (pinnedKey !== null) {
          const pinnedIndex = rows.findIndex((row) => row.getAttribute('data-chat-anchor-key') === pinnedKey)
          if (pinnedIndex >= 0) return pinnedIndex
          pinnedKey = null
        }
        const top = bandTopOf(scroller) + 4
        const index = rows.findIndex((row) => row.getBoundingClientRect().bottom > top)
        return index < 0 ? rows.length - 1 : index
      }
      const reduceMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms))
      const waitFor = async (predicate, timeout) => {
        const start = performance.now()
        while (performance.now() - start < timeout) {
          if (predicate()) return true
          await wait(50)
        }
        return predicate()
      }
      const historyButton = (scroller) => {
        const history = scroller.querySelector('[data-chat-history]') ?? document.querySelector('[data-chat-history]')
        return { history, button: history === null ? null : history.querySelector('button'), status: history === null ? '' : (history.getAttribute('data-chat-history') ?? '') }
      }
      const canLoadOlder = (scroller) => {
        const { button, status } = historyButton(scroller)
        return button !== null && !button.disabled && (status === '' || status === 'idle' || status === 'error')
      }
      const markGesture = (event) => {
        gestureAt = performance.now()
        // A manual scroll gesture releases the last jump target; clicks on the
        // jump bar itself keep it so rapid prev/next presses stay anchored.
        if (event === undefined || !(event.target instanceof Element)
          || event.target.closest('[data-dsh-jing-session-jump]') === null) pinnedKey = null
        schedule()
      }
      const alignRow = (row, smooth) => {
        const scroller = scrollerOf()
        if (scroller === null || row === null || !row.isConnected) return
        scroller.dispatchEvent(new Event('beforematch', { bubbles: true }))
        const sr = scroller.getBoundingClientRect()
        const top = bandTopOf(scroller)
        const rowOffset = scroller.scrollTop + row.getBoundingClientRect().top - sr.top
        const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
        const target = Math.max(0, Math.min(rowOffset - (top - sr.top) - 12, max))
        pinnedKey = row.getAttribute('data-chat-anchor-key')
        mobileHeaderSuppressUntil = performance.now() + 900
        if (smooth && !reduceMotion()) scroller.scrollTo({ top: target, behavior: 'smooth' })
        else scroller.scrollTop = target
        schedule()
      }
      const loadOlderPage = async () => {
        const scroller = scrollerOf()
        if (scroller === null) return false
        let { history, button, status } = historyButton(scroller)
        if (button === null) return false
        if (status === 'loading' || status === 'pendingConsumption') {
          await waitFor(() => {
            const current = historyButton(scroller)
            return current.button === null || current.status === '' || current.status === 'idle' || current.status === 'error'
          }, 4000)
        }
        ;({ history, button } = historyButton(scroller))
        if (button === null || button.disabled) return false
        const before = scroller.querySelectorAll('[data-chat-anchor-key]').length
        scroller.dispatchEvent(new Event('beforematch', { bubbles: true }))
        button.click()
        const grew = await waitFor(() => scroller.querySelectorAll('[data-chat-anchor-key]').length > before, 6000)
        if (!grew) return false
        await waitFor(() => {
          const current = historyButton(scroller)
          return current.button === null || current.button.disabled || current.status === '' || current.status === 'idle' || current.status === 'error'
        }, 3000)
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        return true
      }
      const goPrev = async () => {
        if (busy) return
        const scroller = scrollerOf()
        const flow = flowOf()
        if (scroller === null || flow === null) return
        const rows = rowsOf(flow)
        if (rows.length === 0) return
        const index = currentIndexOf(rows, scroller)
        busy = true; schedule()
        try {
          if (index > 0) { alignRow(rows[index - 1], true); return }
          const oldFirstKey = rows[0].getAttribute('data-chat-anchor-key')
          const targetBefore = () => {
            const currentRows = rowsOf(flow)
            const oldFirst = currentRows.findIndex((row) => row.getAttribute('data-chat-anchor-key') === oldFirstKey)
            return oldFirst > 0 ? currentRows[oldFirst - 1] : null
          }
          let targetRow = targetBefore()
          for (let attempt = 0; attempt < 6 && targetRow === null; attempt += 1) {
            if (!canLoadOlder(scroller)) break
            const loaded = await loadOlderPage()
            if (!loaded) break
            targetRow = targetBefore()
          }
          if (targetRow !== null) alignRow(targetRow, true)
        } finally {
          busy = false; schedule()
        }
      }
      const goNext = () => {
        if (busy) return
        const scroller = scrollerOf()
        const flow = flowOf()
        if (scroller === null || flow === null) return
        const rows = rowsOf(flow)
        const index = currentIndexOf(rows, scroller)
        if (index >= 0 && index < rows.length - 1) alignRow(rows[index + 1], true)
      }
      const goTop = async () => {
        if (busy) return
        const scroller = scrollerOf()
        if (scroller === null) return
        busy = true; pinnedKey = null; schedule()
        try {
          // Reaching scrollTop 0 makes the Host auto-load older pages and keep
          // the previous reading anchor (scrollTop jumps back down). Loop the
          // Host's own history button until the loaded window truly starts at
          // the first message, then stay at 0.
          const jumpTop = () => {
            // History consumption leaves the Host retaining its paging anchor;
            // release it before writing scrollTop or the next scroll event
            // pulls the view back to the old row.
            scroller.dispatchEvent(new Event('beforematch', { bubbles: true }))
            mobileHeaderSuppressUntil = performance.now() + 900
            scroller.scrollTop = 0
          }
          jumpTop()
          for (let attempt = 0; attempt < 100; attempt += 1) {
            await waitFor(() => {
              const { status } = historyButton(scroller)
              return status === '' || status === 'idle' || status === 'error'
            }, 4000)
            if (scroller.scrollTop !== 0) jumpTop()
            if (!canLoadOlder(scroller)) break
            const loaded = await loadOlderPage()
            if (!loaded) break
            jumpTop()
          }
          jumpTop()
          schedule()
        } finally {
          busy = false; schedule()
        }
      }
      const goBottom = () => {
        if (busy) return
        pinnedKey = null
        const native = nativeBottomOf(flowOf())
        if (native !== null) {
          native.click()
          schedule()
          return
        }
        const scroller = scrollerOf()
        if (scroller === null) return
        scroller.dispatchEvent(new Event('beforematch', { bubbles: true }))
        mobileHeaderSuppressUntil = performance.now() + 900
        const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
        if (reduceMotion()) scroller.scrollTop = max
        else scroller.scrollTo({ top: max, behavior: 'smooth' })
        schedule()
      }
      const makeBar = () => {
        bar = document.createElement('div')
        bar.setAttribute(BAR_ATTR, '')
        bar.setAttribute('role', 'toolbar')
        bar.setAttribute('aria-label', localizedSettingsText('sessionJumpLabel'))
        bar.hidden = true
        buttons = {}
        const actions = [
          ['prev', 'sessionJumpPrev'],
          ['next', 'sessionJumpNext'],
          ['top', 'sessionJumpTop'],
          ['bottom', 'sessionJumpBottom'],
        ]
        for (const [action, key] of actions) {
          const button = document.createElement('button')
          button.type = 'button'
          button.setAttribute('data-dsh-jing-jump-action', action)
          button.setAttribute('aria-label', localizedSettingsText(key))
          button.title = localizedSettingsText(key)
          button.innerHTML = ICONS[action]
          button.addEventListener('click', (event) => {
            event.preventDefault(); event.stopPropagation()
            markGesture(event)
            if (action === 'prev') void goPrev()
            else if (action === 'next') goNext()
            else if (action === 'top') goTop()
            else goBottom()
          })
          buttons[action] = button
          bar.appendChild(button)
        }
        document.body.appendChild(bar)
      }
      const nativeBottomOf = (flow) => {
        if (flow === null || flow.parentElement === null) return null
        const root = flow.parentElement.parentElement
        const slot = root === null ? null : root.nextElementSibling
        return slot === null ? null : slot.querySelector('button')
      }
      const syncNativeBottom = (flow) => {
        const button = nativeBottomOf(flow)
        if (nativeBottom !== button) {
          if (nativeBottom !== null) nativeBottom.removeAttribute(NATIVE_ATTR)
          nativeBottom = button
        }
        if (nativeBottom !== null) {
          if (isMobile()) nativeBottom.setAttribute(NATIVE_ATTR, '')
          else nativeBottom.removeAttribute(NATIVE_ATTR)
        }
      }
      const update = () => {
        frame = 0
        const mobile = isMobile()
        const scroller = scrollerOf()
        const flow = flowOf()
        syncNativeBottom(flow)
        if (!mobile) {
          if (bar !== null) { bar.remove(); bar = null; buttons = null }
          document.body.removeAttribute('data-dsh-jing-session-jump-visible')
          return
        }
        if (scroller === null || flow === null || !flow.isConnected) {
          if (bar !== null) bar.hidden = true
          document.body.removeAttribute('data-dsh-jing-session-jump-visible')
          return
        }
        if (bar === null) makeBar()
        if (flow !== lastFlow) { lastFlow = flow; shown = false; busy = false; pinnedKey = null }
        const rows = rowsOf(flow)
        const near = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 24
        const gestureActive = pressed || performance.now() - gestureAt <= 900
        if (near) { shown = false; pinnedKey = null }
        else if (gestureActive) shown = true
        const selecting = document.documentElement.hasAttribute('data-dsh-jing-selecting')
        const blocked = selecting
          || document.body.hasAttribute('data-dsh-jing-sheet-open')
          || document.body.hasAttribute('data-dsh-jing-host-sheet-open')
          || document.querySelector('[data-shortcut-modal="sidebar"][aria-modal="true"], [data-shortcut-modal="settings"], [data-sidebar-right-panel="fullscreen"][data-sidebar-right-open], [data-dsh-jing-question-full]') !== null
        const visible = shown && !blocked && rows.length > 0
        bar.hidden = !visible
        if (visible) document.body.setAttribute('data-dsh-jing-session-jump-visible', '')
        else document.body.removeAttribute('data-dsh-jing-session-jump-visible')
        if (!visible) return
        const index = currentIndexOf(rows, scroller)
        buttons.top.disabled = busy || scroller.scrollTop <= 1
        buttons.bottom.disabled = busy || near
        buttons.prev.disabled = busy || (index <= 0 && !canLoadOlder(scroller))
        buttons.next.disabled = busy || index < 0 || index >= rows.length - 1
        const card = [...document.querySelectorAll('[data-composer-card]')].filter((item) => {
          const rect = item.getBoundingClientRect()
          return rect.width > 0 && rect.height > 0
        }).reduce((lowest, item) => lowest === null || item.getBoundingClientRect().top > lowest.getBoundingClientRect().top ? item : lowest, null)
        const targetCard = card ?? scroller.querySelector('[data-composer-seat]')
        if (targetCard === null) return
        const scRect = scroller.getBoundingClientRect()
        const cardRect = targetCard.getBoundingClientRect()
        const bottom = composerFloatingBottom(targetCard, scroller)
        bar.style.setProperty('--dsh-jing-jump-left', `${Math.round(cardRect.width > 0 ? cardRect.left + cardRect.width / 2 : scRect.left + scRect.width / 2)}px`)
        bar.style.setProperty('--dsh-jing-jump-bottom', `${bottom}px`)
        if (sizeObserver !== null) {
          if (watchedScroller !== scroller) {
            if (watchedScroller !== null) sizeObserver.unobserve(watchedScroller)
            watchedScroller = scroller
            sizeObserver.observe(scroller)
          }
          if (watchedCard !== targetCard) {
            if (watchedCard !== null) sizeObserver.unobserve(watchedCard)
            watchedCard = targetCard
            sizeObserver.observe(targetCard)
          }
          const seat = targetCard.matches('[data-composer-seat]') ? targetCard : targetCard.closest('[data-composer-seat]')
          if (watchedSeat !== seat) {
            if (watchedSeat !== null) sizeObserver.unobserve(watchedSeat)
            watchedSeat = seat
            if (seat !== null) sizeObserver.observe(seat)
          }
        }
      }
      const onScroll = (event) => {
        const target = event.target
        if (target instanceof Element && target.matches('[data-conversation-scroll]')) schedule()
      }
      const onKey = (event) => {
        const target = event.target
        if (target instanceof Element && target.closest('textarea, input, select, [contenteditable=""], [contenteditable="true"]') !== null) return
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'PageUp' || event.key === 'PageDown' || event.key === 'Home' || event.key === 'End' || event.key === ' ') markGesture(event)
      }
      const onPressStart = (event) => {
        if (event.target instanceof Element && event.target.closest('[data-dsh-jing-session-jump]') !== null) return
        pressed = true
        markGesture(event)
      }
      const onPressEnd = () => {
        if (!pressed) return
        pressed = false
        gestureAt = performance.now()
        schedule()
      }
      const onPointerMove = (event) => {
        if (event.pointerType === 'mouse' && !pressed && event.buttons === 0) return
        markGesture(event)
      }
      const bind = () => {
        sizeObserver = new ResizeObserver(schedule)
        document.addEventListener('scroll', onScroll, true)
        document.addEventListener('pointerdown', onPressStart, true)
        document.addEventListener('pointermove', onPointerMove, { capture: true, passive: true })
        document.addEventListener('pointerup', onPressEnd, true)
        document.addEventListener('pointercancel', onPressEnd, true)
        document.addEventListener('touchstart', onPressStart, { capture: true, passive: true })
        document.addEventListener('touchend', onPressEnd, true)
        document.addEventListener('touchcancel', onPressEnd, true)
        document.addEventListener('touchmove', markGesture, { capture: true, passive: true })
        document.addEventListener('wheel', markGesture, { capture: true, passive: true })
        document.addEventListener('keydown', onKey, true)
        observer = new MutationObserver(schedule)
        observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-dsh-jing-mobile', 'data-dsh-jing-sheet-open', 'data-dsh-jing-host-sheet-open', 'data-chat-history', 'hidden', 'data-chat-streaming', 'aria-modal', 'data-sidebar-right-open', 'data-sidebar-right-panel'] })
        rootObserver = new MutationObserver(schedule)
        rootObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-dsh-jing-selecting'] })
        window.addEventListener('resize', schedule)
        window.visualViewport?.addEventListener('resize', schedule)
        schedule()
      }
      bind()
      return () => {
        if (observer !== null) observer.disconnect()
        if (rootObserver !== null) rootObserver.disconnect()
        document.removeEventListener('scroll', onScroll, true)
        document.removeEventListener('pointerdown', onPressStart, true)
        document.removeEventListener('pointermove', onPointerMove, true)
        document.removeEventListener('pointerup', onPressEnd, true)
        document.removeEventListener('pointercancel', onPressEnd, true)
        document.removeEventListener('touchstart', onPressStart, true)
        document.removeEventListener('touchend', onPressEnd, true)
        document.removeEventListener('touchcancel', onPressEnd, true)
        document.removeEventListener('touchmove', markGesture, true)
        document.removeEventListener('wheel', markGesture, true)
        document.removeEventListener('keydown', onKey, true)
        window.removeEventListener('resize', schedule)
        window.visualViewport?.removeEventListener('resize', schedule)
        if (sizeObserver !== null) sizeObserver.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
        if (nativeBottom !== null) nativeBottom.removeAttribute(NATIVE_ATTR)
        nativeBottom = null
        document.body.removeAttribute('data-dsh-jing-session-jump-visible')
        if (bar !== null) bar.remove()
        bar = null; buttons = null
      }
    }
    const localizedSettingsText = (key) => {
      const lang = (document.documentElement.lang || (typeof navigator !== 'undefined' ? navigator.language : '') || 'zh')
        .toLowerCase().startsWith('en') ? 'en' : 'zh'
      return SETTINGS_TEXT[lang]?.[key] ?? SETTINGS_TEXT.zh[key] ?? key
    }
    const installMobileMessageActions = (sheetStore) => {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const ROW_ATTR = 'data-dsh-jing-message-more-row'
      const BUTTON_ATTR = 'data-dsh-jing-message-more'
      const rows = new Map()
      let frame = 0
      let disposed = false
      const active = () => document.body.hasAttribute('data-oh-my-jing')
        && document.body.hasAttribute('data-dsh-jing-mobile')
        && isPhoneViewport()
      const findActions = (target) => {
        const turnHost = target.closest('[data-chat-turn]')
        const turn = turnHost?.getAttribute('data-chat-turn')
        if (turn === undefined || turn === null) return null
        const scope = target.closest('[data-conversation-content]') ?? document
        const tails = [...scope.querySelectorAll('[data-chat-flow-kind="turn-tail"]')]
        const tail = tails.find((el) => el.getAttribute('data-chat-turn') === turn)
        return tail?.querySelector('[data-turn-tail] > [data-clock]') ?? null
      }
      const openActions = (actionsEl, trigger) => {
        const items = []
        for (const button of actionsEl.querySelectorAll('button')) {
          const label = button.getAttribute('aria-label') || (button.textContent ?? '').trim()
          if (label === '') continue
          items.push({ kind: 'button', label, pressed: button.getAttribute('aria-pressed'), click: () => { try { button.click() } catch {} } })
        }
        const timeText = [...actionsEl.querySelectorAll('[class*="_timeStart"], [class*="_timeEnd"]')]
          .map((el) => (el.textContent ?? '').trim()).filter(Boolean).join(' ')
        if (timeText !== '') items.push({ kind: 'info', label: timeText })
        if (items.length === 0) return false
        return sheetStore.open({
          id: 'oh-my-jing-message-actions',
          owner: 'oh-my-jing-message-actions',
          title: localizedSettingsText('mobileMessageActionsTitle'),
          trigger,
          className: 'dsh-jing-sheet-message-actions',
          content: ({ close }) => h('div', { className: 'dsh-jing-sheet-actions', 'data-dsh-jing-sheet-actions': '' },
            items.map((item, index) => item.kind === 'info'
              ? h('div', { key: index, className: 'dsh-jing-sheet-action-info', 'data-dsh-jing-sheet-action-info': '' }, item.label)
              : h('button', {
                key: index,
                type: 'button',
                className: 'dsh-jing-sheet-action',
                'data-dsh-jing-sheet-action': item.label,
                'aria-pressed': item.pressed === null ? undefined : item.pressed,
                onClick: () => { item.click(); close('action') },
              }, item.label))),
        })
      }
      const actionsOf = (tail) => {
        const el = tail.querySelector('[data-turn-tail] > [data-clock]')
        return el !== null && el.querySelector('button') !== null ? el : null
      }
      const removeRow = (tail) => {
        const row = rows.get(tail)
        if (row === undefined) return
        row.remove()
        rows.delete(tail)
      }
      const makeRow = (tail) => {
        const row = document.createElement('div')
        row.className = 'dsh-jing-message-more-row'
        row.setAttribute(ROW_ATTR, '')
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'dsh-jing-message-more'
        button.setAttribute(BUTTON_ATTR, '')
        button.setAttribute('aria-haspopup', 'dialog')
        const label = localizedSettingsText('mobileMessageActionsTitle')
        button.setAttribute('aria-label', label)
        button.title = label
        const glyph = document.createElement('span')
        glyph.setAttribute('aria-hidden', 'true')
        glyph.textContent = '⋯'
        button.append(glyph)
        button.addEventListener('click', (event) => {
          event.preventDefault()
          event.stopPropagation()
          const actionsEl = findActions(button)
          if (actionsEl !== null) openActions(actionsEl, button)
        })
        row.append(button)
        rows.set(tail, row)
        return row
      }
      const sync = () => {
        frame = 0
        if (disposed) return
        const on = active()
        const tails = new Set(on ? [...document.querySelectorAll('[data-chat-flow-kind="turn-tail"]')] : [])
        for (const tail of [...rows.keys()]) {
          if (!tails.has(tail) || !tail.isConnected || tail.hidden || actionsOf(tail) === null) removeRow(tail)
        }
        if (!on) return
        const label = localizedSettingsText('mobileMessageActionsTitle')
        for (const tail of tails) {
          if (tail.hidden || actionsOf(tail) === null) {
            removeRow(tail)
            continue
          }
          let row = rows.get(tail)
          if (row === undefined) row = makeRow(tail)
          if (row.parentElement !== tail) tail.append(row)
          if (row.hidden) row.hidden = false
          const button = row.querySelector(`[${BUTTON_ATTR}]`)
          if (button !== null) {
            if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label)
            if (button.title !== label) button.title = label
          }
        }
      }
      const queue = () => {
        if (frame !== 0 || disposed) return
        frame = requestAnimationFrame(sync)
      }
      const observer = new MutationObserver(queue)
      observer.observe(document.body, {
        subtree: true, childList: true, attributes: true,
        attributeFilter: ['data-dsh-jing-mobile'],
      })
      window.addEventListener('resize', queue)
      const media = typeof window.matchMedia === 'function' ? window.matchMedia(MOBILE_PHONE_QUERY) : null
      if (media !== null) {
        if (typeof media.addEventListener === 'function') media.addEventListener('change', queue)
        else if (typeof media.addListener === 'function') media.addListener(queue)
      }
      sync()
      return () => {
        disposed = true
        observer.disconnect()
        window.removeEventListener('resize', queue)
        if (media !== null) {
          if (typeof media.removeEventListener === 'function') media.removeEventListener('change', queue)
          else if (typeof media.removeListener === 'function') media.removeListener(queue)
        }
        if (frame !== 0) cancelAnimationFrame(frame)
        for (const row of rows.values()) row.remove()
        rows.clear()
      }
    }
    const installMobileProcessFold = () => {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const userOpened = new WeakSet()
      const autoAttemptAt = new WeakMap()
      let frame = 0
      let disposed = false
      const summaryText = (steps) => {
        const prefix = localizedSettingsText('mobileProcessSummaryPrefix')
        const suffix = localizedSettingsText('mobileProcessSummarySuffix')
        return `${prefix}${steps}${suffix}`
      }
      const countSteps = (button) => {
        const messages = Number(button.getAttribute('data-turn-process-messages') || 0)
        const toolCalls = Number(button.getAttribute('data-turn-process-tool-calls') || 0)
        const subagents = Number(button.getAttribute('data-turn-process-subagents') || 0)
        const total = messages + toolCalls + subagents
        if (total > 0) return total
        const turn = button.getAttribute('data-turn-process')
        if (turn === null) return 1
        const scope = button.closest('[data-conversation-content]') ?? document
        const members = [...scope.querySelectorAll('[data-turn-process-member="true"]')].filter((row) => row.getAttribute('data-chat-turn') === turn).length
        return Math.max(1, members)
      }
      const preservePosition = (button, collapse) => {
        const scroller = button.closest('[data-conversation-scroll]')
        if (scroller === null) return
        const previousTop = scroller.scrollTop
        const atBottom = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 25
        const restore = () => {
          if (!scroller.isConnected) return
          const max = scroller.scrollHeight - scroller.clientHeight
          const target = atBottom ? max : previousTop
          if (Math.abs(scroller.scrollTop - target) > 1) scroller.scrollTop = target
        }
        if (collapse) {
          restore()
          window.requestAnimationFrame(() => {
            restore()
            if (document.activeElement === button) button.blur()
          })
        }
      }
      const reconcile = () => {
        frame = 0
        if (disposed) return
        const phone = isPhoneViewport() && document.body.hasAttribute('data-dsh-jing-mobile')
        const buttons = document.querySelectorAll('button[data-turn-process]')
        for (const button of buttons) {
          let summary = button.querySelector('[data-dsh-jing-turn-summary]')
          if (!phone) {
            if (summary !== null) summary.remove()
            continue
          }
          const text = summaryText(countSteps(button))
          if (summary === null) {
            summary = document.createElement('span')
            summary.className = 'dsh-jing-mobile-turn-summary'
            summary.setAttribute('data-dsh-jing-turn-summary', '')
            summary.setAttribute('aria-hidden', 'false')
            button.insertBefore(summary, button.firstChild)
          }
          if (summary.textContent !== text) summary.textContent = text
          if (button.disabled || userOpened.has(button)) continue
          if (button.getAttribute('aria-expanded') !== 'true') continue
          const now = performance.now()
          if (now - (autoAttemptAt.get(button) ?? 0) < 600) continue
          autoAttemptAt.set(button, now)
          preservePosition(button, true)
          button.click()
        }
      }
      const queue = () => {
        if (!disposed && frame === 0) frame = window.requestAnimationFrame(reconcile)
      }
      const onClickCapture = (event) => {
        if (!event.isTrusted || !(event.target instanceof Element)) return
        const button = event.target.closest('button[data-turn-process]')
        if (button === null) return
        if (button.getAttribute('aria-expanded') === 'true') userOpened.delete(button)
        else userOpened.add(button)
      }
      document.addEventListener('click', onClickCapture, true)
      const observer = new MutationObserver(queue)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['aria-expanded', 'data-turn-process', 'data-turn-process-messages', 'data-turn-process-tool-calls', 'data-turn-process-subagents'],
      })
      const media = typeof window.matchMedia === 'function' ? window.matchMedia(MOBILE_PHONE_QUERY) : null
      const onMedia = () => queue()
      if (media !== null && typeof media.addEventListener === 'function') media.addEventListener('change', onMedia)
      reconcile()
      return () => {
        disposed = true
        observer.disconnect()
        document.removeEventListener('click', onClickCapture, true)
        if (media !== null && typeof media.removeEventListener === 'function') media.removeEventListener('change', onMedia)
        if (frame !== 0) window.cancelAnimationFrame(frame)
        for (const summary of document.querySelectorAll('[data-dsh-jing-turn-summary]')) summary.remove()
      }
    }
    const installMobileHostSheets = () => {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const CANDIDATE = '[data-model-menu], [role="menu"][data-menu-material="translucent"], [data-trigger-menu], [role="dialog"]:not([aria-modal="true"]):not([data-shortcut-modal="settings"]):not([data-shortcut-modal="sidebar"]):not([data-dsh-jing-sheet])'
      let frame = 0
      let disposed = false
      let drag = null
      const cleanup = () => {
        document.body.removeAttribute('data-dsh-jing-host-sheet-open')
        for (const el of document.querySelectorAll('[data-dsh-jing-host-sheet]')) {
          el.removeAttribute('data-dsh-jing-host-sheet')
          el.style.removeProperty('--dsh-jing-host-sheet-dy')
          el.style.transition = ''
          for (const child of el.querySelectorAll(':scope > [data-dsh-jing-host-sheet-close]')) child.remove()
        }
      }
      const isVisible = (el) => {
        const style = window.getComputedStyle(el)
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false
        const rect = el.getBoundingClientRect()
        if (rect.width === 0 || rect.height === 0) return false
        return rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth
      }
      const drop = (el) => {
        el.removeAttribute('data-dsh-jing-host-sheet')
        for (const child of el.querySelectorAll(':scope > [data-dsh-jing-host-sheet-close]')) child.remove()
      }
      const reconcile = () => {
        frame = 0
        if (disposed) return
        const phone = isPhoneViewport() && document.body.hasAttribute('data-dsh-jing-mobile')
        if (!phone) { cleanup(); return }
        const keep = new Set()
        for (const el of document.querySelectorAll(CANDIDATE)) {
          if (el.closest('[data-dsh-jing-sheet]') !== null) continue
          if (!isVisible(el)) continue
          keep.add(el)
          if (activeMobileSheetStore !== null && activeMobileSheetStore.getSnapshot().sheet !== null) {
            activeMobileSheetStore.close('host-sheet')
          }
          el.setAttribute('data-dsh-jing-host-sheet', '')
          if (el.querySelector(':scope > [data-dsh-jing-host-sheet-close]') !== null) continue
          const close = document.createElement('button')
          close.type = 'button'
          close.className = 'dsh-jing-host-sheet-close'
          close.setAttribute('data-dsh-jing-host-sheet-close', '')
          close.setAttribute('aria-label', localizedSettingsText('mobileSheetClose'))
          close.textContent = '×'
          close.addEventListener('click', (event) => {
            event.preventDefault()
            event.stopPropagation()
            closeHostSheet(el)
          })
          el.appendChild(close)
        }
        for (const el of document.querySelectorAll('[data-dsh-jing-host-sheet]')) {
          if (!keep.has(el)) drop(el)
        }
        if (keep.size > 0) document.body.setAttribute('data-dsh-jing-host-sheet-open', '')
        else document.body.removeAttribute('data-dsh-jing-host-sheet-open')
      }
      const queue = () => {
        if (!disposed && frame === 0) frame = window.requestAnimationFrame(reconcile)
      }
      const observer = new MutationObserver(queue)
      const dispatchEscape = (el) => {
        const target = document.activeElement instanceof Element && el.contains(document.activeElement) ? document.activeElement : el
        target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, cancelable: true }))
      }
      const closeHostSheet = (el) => {
        if (el.hasAttribute('data-trigger-menu')) {
          const trigger = document.querySelector('[data-composer-card] button[aria-haspopup="listbox"][aria-expanded="true"]')
          if (trigger !== null) { trigger.click(); return }
          document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))
          return
        }
        dispatchEscape(el)
      }
      const onPointerDown = (event) => {
        if (!isPhoneViewport() || !document.body.hasAttribute('data-dsh-jing-mobile')) return
        if (event.pointerType === 'mouse' && event.button !== 0) return
        const target = event.target
        if (!(target instanceof Element)) return
        const host = target.closest('[data-dsh-jing-host-sheet]')
        if (host === null) return
        if (target.closest('button, a, input, textarea, select, [role="button"], [data-dsh-jing-host-sheet-close]') !== null) return
        const rect = host.getBoundingClientRect()
        if (event.clientY - rect.top > 56) return
        drag = { el: host, pointerId: event.pointerId, startY: event.clientY, startTime: performance.now(), dy: 0 }
      }
      const onPointerMove = (event) => {
        if (drag === null || drag.pointerId !== event.pointerId) return
        const dy = Math.max(0, event.clientY - drag.startY)
        drag.dy = dy
        drag.el.style.transition = 'none'
        drag.el.style.setProperty('--dsh-jing-host-sheet-dy', `${Math.round(dy)}px`)
      }
      const onPointerEnd = (event) => {
        if (drag === null || drag.pointerId !== event.pointerId) return
        const current = drag
        drag = null
        const node = current.el
        const height = node.getBoundingClientRect().height || 1
        const elapsed = Math.max(1, performance.now() - current.startTime)
        const velocity = current.dy / elapsed
        if (current.dy > 24 && (current.dy > height / 3 || velocity > 0.6)) {
          node.style.transition = ''
          node.style.removeProperty('--dsh-jing-host-sheet-dy')
          closeHostSheet(node)
          return
        }
        const reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (reduced) {
          node.style.transition = ''
          node.style.removeProperty('--dsh-jing-host-sheet-dy')
          return
        }
        node.style.transition = 'transform 140ms cubic-bezier(0.2, 0.8, 0.2, 1)'
        node.style.removeProperty('--dsh-jing-host-sheet-dy')
        window.setTimeout(() => { if (node.isConnected) node.style.transition = '' }, 180)
      }
      document.addEventListener('pointerdown', onPointerDown, true)
      document.addEventListener('pointermove', onPointerMove, { capture: true, passive: true })
      document.addEventListener('pointerup', onPointerEnd, true)
      document.addEventListener('pointercancel', onPointerEnd, true)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['role', 'data-model-menu', 'data-menu-material', 'aria-modal', 'data-shortcut-modal', 'hidden', 'class', 'style', 'data-open', 'data-state', 'inert', 'aria-hidden'],
      })
      const media = typeof window.matchMedia === 'function' ? window.matchMedia(MOBILE_PHONE_QUERY) : null
      if (media !== null && typeof media.addEventListener === 'function') media.addEventListener('change', queue)
      reconcile()
      return () => {
        disposed = true
        observer.disconnect()
        document.removeEventListener('pointerdown', onPointerDown, true)
        document.removeEventListener('pointermove', onPointerMove, true)
        document.removeEventListener('pointerup', onPointerEnd, true)
        document.removeEventListener('pointercancel', onPointerEnd, true)
        if (media !== null && typeof media.removeEventListener === 'function') media.removeEventListener('change', queue)
        if (frame !== 0) window.cancelAnimationFrame(frame)
        drag = null
        cleanup()
      }
    }
    const installMobileSheetScrollLock = () => {
      if (typeof document === 'undefined') return () => {}
      const isScrollable = (el) => {
        if (!(el instanceof Element)) return false
        const style = getComputedStyle(el)
        return (style.overflowY === 'auto' || style.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1
      }
      const onTouchMove = (event) => {
        if (!document.body.hasAttribute('data-dsh-jing-mobile')) return
        if (document.querySelector('[data-dsh-jing-sheet], [data-dsh-jing-host-sheet]') === null) return
        const target = event.target
        if (!(target instanceof Element)) { if (event.cancelable) event.preventDefault(); return }
        if (target.closest('.dsh-jing-sheet-head, .dsh-jing-sheet-grabber') !== null) return
        const sheet = target.closest('[data-dsh-jing-sheet], [data-dsh-jing-host-sheet]')
        if (sheet === null) { if (event.cancelable) event.preventDefault(); return }
        // Allow the gesture when the touched point sits inside any scrollable
        // element of the open sheet (host menus often scroll an inner listbox).
        let cursor = target
        while (cursor !== null && cursor !== document.body) {
          if (isScrollable(cursor)) return
          if (cursor === sheet) break
          cursor = cursor.parentElement
        }
        if (isScrollable(sheet) && target === sheet) return
        if (event.cancelable) event.preventDefault()
      }
      document.addEventListener('touchmove', onTouchMove, { capture: true, passive: false })
      return () => document.removeEventListener('touchmove', onTouchMove, true)
    }
    const installMobileSheetHistory = (sheetStore) => {
      if (typeof window === 'undefined') return () => {}
      const onPopState = () => { sheetStore.handlePopstate() }
      window.addEventListener('popstate', onPopState)
      return () => window.removeEventListener('popstate', onPopState)
    }
    const MOBILE_SHEET_STYLE = `
body[data-oh-my-jing][data-dsh-jing-mobile] [data-dsh-jing-mobile-more] {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  min-height: 32px;
  padding: 0 6px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
body[data-oh-my-jing][data-dsh-jing-mobile] [data-dsh-jing-mobile-more]::after {
  content: '';
  position: absolute;
  inset: -6px;
  border-radius: 999px;
}
@media (hover: hover) {
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-dsh-jing-mobile-more]:hover {
    color: var(--dsw-alias-label-primary);
    background: var(--dsw-alias-bg-layer-2);
  }
}
body[data-oh-my-jing] .dsh-jing-sheet-layer {
  position: fixed;
  left: 0;
  right: 0;
  top: var(--dsh-jing-vv-top, 0px);
  height: var(--dsh-jing-vv-height, 100dvh);
  z-index: var(--dsh-jing-m-sheet-layer);
  pointer-events: none;
}
body[data-oh-my-jing] .dsh-jing-sheet-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, .42);
  pointer-events: auto;
  animation: dsh-jing-sheet-fade var(--dsh-jing-m-duration-fast) var(--dsh-jing-m-ease-standard) both;
}
body[data-oh-my-jing] .dsh-jing-sheet-wrap {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  pointer-events: none;
}
body[data-oh-my-jing] .dsh-jing-sheet {
  pointer-events: auto;
  box-sizing: border-box;
  width: 100%;
  max-width: 560px;
  max-height: min(var(--dsh-jing-m-sheet-max-height, min(55dvh, 440px)), calc(var(--dsh-jing-vv-height, 100dvh) - 64px));
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  border-radius: var(--dsh-jing-m-radius-lg) var(--dsh-jing-m-radius-lg) 0 0;
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base, #fff));
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 -8px 24px rgba(0, 0, 0, .18);
  outline: none;
  padding-bottom: max(env(safe-area-inset-bottom, 0px), var(--dsh-jing-m-space-sm));
  animation: dsh-jing-sheet-in var(--dsh-jing-m-duration-base) var(--dsh-jing-m-ease-standard);
}
body[data-oh-my-jing] .dsh-jing-sheet-grabber {
  flex: none;
  width: 36px;
  height: 4px;
  margin: var(--dsh-jing-m-space-sm) auto var(--dsh-jing-m-space-xs);
  border-radius: 999px;
  background: var(--dsw-alias-border-l2, rgba(128, 128, 128, .5));
  touch-action: none;
  cursor: grab;
}
body[data-oh-my-jing] .dsh-jing-sheet-grabber,
body[data-oh-my-jing] .dsh-jing-sheet-head { touch-action: none; }
body[data-oh-my-jing] .dsh-jing-sheet-close:focus-visible,
body[data-oh-my-jing] .dsh-jing-sheet-option:focus-visible,
body[data-oh-my-jing] .dsh-jing-sheet-action:focus-visible,
body[data-oh-my-jing] .dsh-jing-host-sheet-close:focus-visible,
.dsh-jing-mobile-settings-entry:focus-visible,
.dsh-jing-mobile-settings-back:focus-visible,
.dsh-jing-mobile-select:focus-visible,
body[data-oh-my-jing][data-dsh-jing-mobile] [data-dsh-jing-mobile-more]:focus-visible {
  outline: 2px solid var(--dsh-jing-secondary-accent, var(--dsw-alias-link, currentColor));
  outline-offset: 2px;
}
body[data-oh-my-jing] .dsh-jing-sheet-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--dsh-jing-m-space-sm);
  padding: 0 var(--dsh-jing-m-space-md) 0 var(--dsh-jing-m-space-xl);
}
body[data-oh-my-jing] .dsh-jing-sheet-title {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 16px;
  line-height: 22px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
body[data-oh-my-jing] .dsh-jing-sheet-close {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
@media (hover: hover) {
  body[data-oh-my-jing] .dsh-jing-sheet-close:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
}
body[data-oh-my-jing] .dsh-jing-sheet-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 0 var(--dsh-jing-m-space-xl) var(--dsh-jing-m-space-lg);
  font-size: 14px;
  line-height: 20px;
}
body[data-oh-my-jing] .dsh-jing-sheet-stats { margin: 0; }
body[data-oh-my-jing] .dsh-jing-sheet-stat {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--dsh-jing-m-space-md);
  padding: var(--dsh-jing-m-space-md) 0;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}
body[data-oh-my-jing] .dsh-jing-sheet-stat:first-child { border-top: 0; }
body[data-oh-my-jing] .dsh-jing-sheet-stat dt { color: var(--dsw-alias-label-secondary); flex: none; }
body[data-oh-my-jing] .dsh-jing-sheet-stat dd {
  margin: 0;
  min-width: 0;
  text-align: right;
  color: var(--dsw-alias-label-primary);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
body[data-oh-my-jing] .dsh-jing-sheet-empty {
  margin: 0;
  padding: var(--dsh-jing-m-space-lg) 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 18px;
}
@keyframes dsh-jing-sheet-in {
  from { transform: translateY(100%) scale(.97); opacity: 0.6; }
  to { transform: translateY(0) scale(1); opacity: 1; }
}
@keyframes dsh-jing-sheet-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing] .dsh-jing-sheet,
  body[data-oh-my-jing] .dsh-jing-sheet-backdrop { animation: none; }
}
body[data-oh-my-jing] .dsh-jing-sheet-actions { display: flex; flex-direction: column; }
body[data-oh-my-jing] .dsh-jing-sheet-action {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--dsh-jing-m-space-md);
  min-height: 48px;
  padding: var(--dsh-jing-m-space-md) 0;
  border: 0;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 15px;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
body[data-oh-my-jing] .dsh-jing-sheet-action:first-child { border-top: 0; }
body[data-oh-my-jing] .dsh-jing-sheet-action[aria-pressed="true"] {
  color: var(--dsw-alias-link, var(--dsw-alias-label-primary));
}
@media (hover: hover) {
  body[data-oh-my-jing] .dsh-jing-sheet-action:hover { background: var(--dsw-alias-bg-layer-2); }
}
body[data-oh-my-jing] .dsh-jing-sheet-action-info {
  padding: var(--dsh-jing-m-space-md) 0;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 18px;
}
body[data-oh-my-jing] .dsh-jing-sheet-options { display: flex; flex-direction: column; }
body[data-oh-my-jing] .dsh-jing-sheet-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--dsh-jing-m-space-md);
  width: 100%;
  box-sizing: border-box;
  min-height: 48px;
  padding: var(--dsh-jing-m-space-md) 0;
  border: 0;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 15px;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
body[data-oh-my-jing] .dsh-jing-sheet-option:first-child { border-top: 0; }
body[data-oh-my-jing] .dsh-jing-sheet-option[data-active] { color: var(--dsw-alias-link, var(--dsw-alias-label-primary)); }
body[data-oh-my-jing] .dsh-jing-sheet-option-label { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
body[data-oh-my-jing] .dsh-jing-sheet-option-check { flex: none; font-weight: 600; color: var(--dsw-alias-link, var(--dsw-alias-label-primary)); }
@media (hover: hover) {
  body[data-oh-my-jing] .dsh-jing-sheet-option:hover { background: var(--dsw-alias-bg-layer-2); }
}
/* Phone turns no longer end with the 32px actions row, so restore the
   separation before the next flow row (user bubble / next turn). */
body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.chat.flow"] > [data-chat-flow-kind="turn-tail"] + *,
body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.chat.flow"] > [data-chat-flow-kind="turn-tail"] + [hidden] + * {
  margin-top: var(--dsh-jing-m-space-lg, 16px) !important;
}
/* S2: phone density — hide turn-tail actions, expose a compact more button on
   the turn tail so long-press on message text stays free for native selection. */
body[data-oh-my-jing][data-dsh-jing-mobile] [data-chat-flow-kind="turn-tail"] [data-turn-tail] > [data-clock] {
  display: none !important;
}
body[data-oh-my-jing][data-dsh-jing-mobile] [data-dsh-jing-message-more-row] {
  display: flex;
  justify-content: flex-end;
  margin-top: 4px;
  -webkit-user-select: none;
  user-select: none;
}
body[data-oh-my-jing][data-dsh-jing-mobile] [data-dsh-jing-message-more] {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
body[data-oh-my-jing][data-dsh-jing-mobile] [data-dsh-jing-message-more]::after {
  content: '';
  position: absolute;
  inset: -6px;
  border-radius: 999px;
}
@media (hover: hover) {
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-dsh-jing-message-more]:hover {
    color: var(--dsw-alias-label-primary);
    background: var(--dsw-alias-bg-layer-2);
  }
}
body[data-oh-my-jing][data-dsh-jing-mobile] button[data-turn-process] > [class*="_label"] {
  display: none;
}
body[data-oh-my-jing][data-dsh-jing-mobile] [data-dsh-jing-turn-summary] {
  display: inline-flex;
  align-items: baseline;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: inherit;
  color: inherit;
}
/* The composer seat's will-change:transform makes it the containing block for
   fixed descendants; when the inline + menu (which cannot leave its React
   parent) is open on phones, drop the hint so its fixed bottom-sheet geometry
   is viewport-relative. */
body[data-oh-my-jing][data-dsh-jing-mobile] [data-composer-seat]:has([data-trigger-menu]) {
  will-change: auto !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
/* The input-trigger menu is absolutely anchored inside the card; a
   backdrop-filter on the card would make it the containing block for the
   menu's fixed bottom-sheet geometry, pushing the sheet off-screen. */
body[data-oh-my-jing][data-dsh-jing-mobile] [data-composer-card]:has([data-trigger-menu][data-dsh-jing-host-sheet]) {
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
/* While any phone sheet is open, the transcript and monitor scroll containers
   behind it must not receive touch/wheel scrolling (iOS scroll chaining). */
body[data-oh-my-jing][data-dsh-jing-mobile]:is([data-dsh-jing-sheet-open], [data-dsh-jing-host-sheet-open]) [data-conversation-scroll],
body[data-oh-my-jing][data-dsh-jing-mobile]:is([data-dsh-jing-sheet-open], [data-dsh-jing-host-sheet-open]) .dsh-jing-mon-scroll {
  overflow: hidden !important;
  overscroll-behavior: contain !important;
}
/* The _titleRow display:contents rule removes the host inline-size container, so
   re-apply its <=540px compact preset label rule on phones (icon-only, name
   visually hidden) to hand that width back to the session title. */
body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [class*="_headerActions"] [class*="_label"] {
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-inline-start: -7px;
  padding: 0;
}
body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [class*="_headerActions"] [class*="_label"] [class*="_name"] {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
/* Keep the session-panel header toggle compact on phones while letting the
   host's running-work island replace the glyph when work runs (source icon +
   count; the host already hides the title under 768px). When idle or the panel
   is open the host keeps the glyph and collapses the parts. */
body[data-oh-my-jing][data-dsh-jing-mobile] [data-session-panel-toggle] > :is([class*="_glyph"], [class*="_part"]) {
  min-width: 0;
}
body[data-oh-my-jing][data-dsh-jing-mobile] [data-session-panel-toggle] > :is([class*="_glyph"], [class*="_part"])[data-collapsed] {
  display: none !important;
}
body[data-oh-my-jing][data-dsh-jing-mobile] [data-session-panel-toggle] > [class*="_part"]:not([data-collapsed]) > * {
  padding-inline: 5px;
}
body[data-oh-my-jing][data-dsh-jing-mobile] [data-session-panel-toggle] > [class*="_part"]:not([data-collapsed]) [class*="_count"] {
  margin-inline-start: 3px;
}
/* S3b: host menus and non-modal popovers become bottom sheets on phones. */
body[data-oh-my-jing][data-dsh-jing-mobile] [data-dsh-jing-host-sheet] {
  position: fixed !important;
  left: 0 !important;
  right: 0 !important;
  top: calc(var(--dsh-jing-vv-top, 0px) + var(--dsh-jing-vv-height, 100dvh)) !important;
  bottom: auto !important;
  margin: 0 auto !important;
  width: min(100vw, 560px) !important;
  max-width: 100vw !important;
  max-height: min(55dvh, 440px, calc(var(--dsh-jing-vv-height, 100dvh) - 64px)) !important;
  min-height: 0 !important;
  box-sizing: border-box !important;
  border-radius: var(--dsh-jing-m-radius-lg) var(--dsh-jing-m-radius-lg) 0 0 !important;
  overflow-y: auto !important;
  overscroll-behavior: contain !important;
  -webkit-overflow-scrolling: touch;
  position-anchor: none !important;
  position-area: none !important;
  inset-block-start: calc(var(--dsh-jing-vv-top, 0px) + var(--dsh-jing-vv-height, 100dvh)) !important;
  inset-block-end: auto !important;
  inset-inline-start: 0 !important;
  inset-inline-end: 0 !important;
  place-self: auto !important;
  justify-self: auto !important;
  align-self: auto !important;
  transform: translateY(calc(-100% + var(--dsh-jing-host-sheet-dy, 0px))) !important;
  z-index: 1100 !important;
  padding-top: 46px !important;
  padding-bottom: max(16px, env(safe-area-inset-bottom, 0px)) !important;
}
body[data-oh-my-jing][data-dsh-jing-mobile] [data-dsh-jing-host-sheet]::before {
  content: '';
  position: absolute;
  top: 8px;
  left: 50%;
  width: 36px;
  height: 4px;
  margin-left: -18px;
  border-radius: 999px;
  background: var(--dsw-alias-border-l2, rgba(128, 128, 128, .5));
  pointer-events: none;
  z-index: 3;
}
body[data-oh-my-jing][data-dsh-jing-mobile] .dsh-jing-host-sheet-close {
  position: absolute;
  top: 2px;
  right: 6px;
  z-index: 4;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
@media (hover: hover) {
  body[data-oh-my-jing][data-dsh-jing-mobile] .dsh-jing-host-sheet-close:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
}
/* S4b: content surfaces drop glass/shadow on phones; chrome keeps its material. */
@media (max-width: 560px), (orientation: landscape) and (max-height: 480px) {
  body[data-oh-my-jing][data-dsh-jing-mobile] .dsh-jing-flow-panel {
    -webkit-backdrop-filter: var(--dsh-jing-m-content-blur, none);
    backdrop-filter: var(--dsh-jing-m-content-blur, none);
    box-shadow: var(--dsh-jing-m-content-shadow, none);
    background-color: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base));
    border-width: 0;
    border-radius: 0;
  }
  body[data-oh-my-jing][data-dsh-jing-mobile][data-ds-dark-theme] .dsh-jing-flow-panel {
    background-color: var(--dsh-jing-panel-surface, var(--dsw-alias-bg-layer-1));
  }
  body[data-oh-my-jing][data-dsh-jing-mobile][data-dsh-jing-question-card] [data-dsh-jing-question-surface] {
    -webkit-backdrop-filter: var(--dsh-jing-m-content-blur, none);
    backdrop-filter: var(--dsh-jing-m-content-blur, none);
    box-shadow: var(--dsh-jing-m-content-shadow, none);
    background-color: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base));
  }
}
/* S1: compact mobile header single row, scroll collapse and the composer-only bottom area. */
@media (max-width: 560px), (orientation: landscape) and (max-height: 480px) {
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 6;
    display: flex;
    align-items: center;
    gap: var(--dsh-jing-m-space-sm);
    box-sizing: border-box;
    min-height: 0;
    height: 48px;
    padding: 0 var(--dsh-jing-m-space-sm) 0 max(var(--dsh-jing-m-space-md, 12px), calc(var(--dsh-frame-leading-clearance, 0px) - 16px));
    overflow: hidden;
    transition: height var(--dsh-jing-m-duration-base) var(--dsh-jing-m-ease-standard), opacity var(--dsh-jing-m-duration-fast) linear;
  }
  /* The phone header floats over the scrollport instead of occupying a flex row:
     collapsing or expanding it must not resize the scroller, or the transcript
     jumps while scrolling. A constant top padding keeps content below the
     visible header at scrollTop 0 and lets it scroll underneath when scrolled. */
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-conversation-content][data-conversation-variant="main"][data-content-phase="active"] [data-conversation-scroll] {
    padding-top: 48px;
  }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-shell-leading] {
    transition: opacity var(--dsh-jing-m-duration-fast) linear;
  }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [class*="_titleRow"] { display: contents; }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [class*="_headerLeading"] { order: 0; }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [class*="_titleCluster"] {
    order: 1;
    flex: 1 1 0;
    min-width: 0;
    margin: 0;
    padding: 0;
    overflow: hidden;
    -webkit-mask-image: none;
    mask-image: none;
  }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [class*="_crumbs"] { min-width: 0; }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [class*="_crumb"] { max-width: none; }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [class*="_tabs"] {
    order: 2;
    flex: 0 1 auto;
    align-items: center;
    flex-wrap: nowrap;
    gap: var(--dsh-jing-m-space-md);
    width: auto;
    min-width: 0;
    max-width: 45%;
    margin: 0;
    padding: 0;
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-x: contain;
    touch-action: pan-x;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [class*="_tabs"]::-webkit-scrollbar { display: none; }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [class*="_viewTabs"] {
    flex-wrap: nowrap;
    gap: var(--dsh-jing-m-space-md);
    min-height: 0;
  }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [data-conversation-tabs] > [role="tab"] {
    min-height: 32px;
    margin: 0;
    padding: 6px 0;
    line-height: 20px;
    white-space: nowrap;
  }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [class*="_headerActions"] { order: 3; flex: none; }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [class*="_headerUtilities"] { order: 4; flex: none; margin-left: 0; }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) [class*="_headerCorner"] { order: 5; flex: none; margin-left: 0; margin-right: 0; }
  html:not([data-dsh-jing-selecting]) body[data-oh-my-jing][data-dsh-jing-mobile][data-dsh-jing-mobile-header="collapsed"]:not(:has([data-shortcut-modal="settings"])):not(:has([data-dsh-jing-question-full])) [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]) {
    height: 0;
    min-height: 0;
    padding-top: 0;
    padding-bottom: 0;
    border-bottom-width: 0;
    opacity: 0;
    pointer-events: none;
  }
  html:not([data-dsh-jing-selecting]) body[data-oh-my-jing][data-dsh-jing-mobile][data-dsh-jing-mobile-header="collapsed"]:not(:has([data-shortcut-modal="settings"])):not(:has([data-dsh-jing-question-full])) [data-shell-leading] {
    opacity: 0;
    pointer-events: none;
  }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-composer-dock] { display: none !important; }
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-dsh-jing-composer-status] {
    height: 24px;
    min-height: 0;
    margin-bottom: 4px;
    padding: 0 2px 0 10px;
    overflow: hidden;
    font-size: 13px;
    line-height: 20px;
  }
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-slot="conversation.header"] header[data-window-drag]:has([data-conversation-tabs]),
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-shell-leading] { transition: none; }
}
/* S3a: phone settings grouped list and stack drill-down (works with theme off too). */
.dsh-jing-mobile-select { display: none; }
@media (max-width: 560px), (orientation: landscape) and (max-height: 480px) {
  body[data-oh-my-jing] .dsh-jing-settings .dsh-jing-segment { display: none; }
  body[data-oh-my-jing] .dsh-jing-mobile-select {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    min-width: 0;
    min-height: 40px;
    padding: 6px 10px;
    border: 1px solid var(--dsw-alias-border-l2);
    border-radius: var(--dsh-jing-m-radius-sm, 8px);
    background: var(--dsw-alias-bg-base);
    color: var(--dsw-alias-label-primary);
    font: inherit;
    font-size: 13px;
    line-height: 18px;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  body[data-oh-my-jing] .dsh-jing-mobile-select:disabled { opacity: 0.45; cursor: default; }
  body[data-oh-my-jing] .dsh-jing-mobile-select-value { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  body[data-oh-my-jing] .dsh-jing-mobile-select-chevron { flex: none; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); font-size: 16px; line-height: 1; }
}
@media (max-width: 560px), (orientation: landscape) and (max-height: 480px) {
  .dsh-jing-settings[data-dsh-jing-mobile-page] .dsh-jing-settings-tabs { display: none; }
  .dsh-jing-mobile-settings-home { display: flex; flex-direction: column; gap: var(--dsh-jing-m-space-xl, 24px); }
  .dsh-jing-mobile-settings-category { display: flex; flex-direction: column; gap: var(--dsh-jing-m-space-sm, 8px); min-width: 0; }
  .dsh-jing-mobile-settings-category-title {
    margin: 0;
    padding: 0 var(--dsh-jing-m-space-xs, 4px);
    font-size: 12px;
    line-height: 18px;
    font-weight: 500;
    color: var(--dsw-alias-label-secondary);
  }
  .dsh-jing-mobile-settings-list { display: flex; flex-direction: column; min-width: 0; overflow: hidden; }
  .dsh-jing-mobile-settings-entry {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--dsh-jing-m-space-md, 12px);
    box-sizing: border-box;
    width: 100%;
    min-height: 56px;
    padding: 10px 14px;
    border: 0;
    border-top: 0.5px solid var(--dsw-alias-border-l2);
    background: transparent;
    color: var(--dsw-alias-label-primary);
    font: inherit;
    text-align: left;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .dsh-jing-mobile-settings-entry:first-child { border-top: 0; }
  .dsh-jing-mobile-settings-entry-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .dsh-jing-mobile-settings-entry-title { font-size: 15px; line-height: 20px; color: var(--dsw-alias-label-primary); }
  .dsh-jing-mobile-settings-entry-desc { font-size: 12px; line-height: 17px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
  .dsh-jing-mobile-settings-entry-meta { flex: none; display: flex; align-items: center; gap: 6px; max-width: 45%; min-width: 0; }
  .dsh-jing-mobile-settings-entry-value {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 13px;
    line-height: 18px;
    color: var(--dsw-alias-label-secondary);
  }
  .dsh-jing-mobile-settings-chevron { flex: none; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); font-size: 20px; line-height: 1; }
  .dsh-jing-mobile-settings-subhead { display: flex; align-items: center; gap: var(--dsh-jing-m-space-sm, 8px); min-width: 0; }
  .dsh-jing-mobile-settings-back {
    display: inline-flex;
    align-items: center;
    flex: none;
    min-height: 44px;
    padding: 0 10px 0 0;
    border: 0;
    background: transparent;
    color: var(--dsw-alias-link, var(--dsw-alias-label-primary));
    font: inherit;
    font-size: 15px;
    line-height: 20px;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .dsh-jing-mobile-settings-subtitle {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 13px;
    line-height: 18px;
    color: var(--dsw-alias-label-secondary);
  }
}
@media (hover: hover) {
  .dsh-jing-mobile-settings-entry:hover { background: var(--dsw-alias-bg-layer-2); }
  .dsh-jing-mobile-settings-back:hover { color: var(--dsw-alias-label-primary); }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-jing-mobile-settings-entry,
  .dsh-jing-mobile-settings-back { transition: none; }
}
`
    const CHAT_STYLE = `
body[data-oh-my-jing] [data-dsh-jing-reason-window] {
  --dsh-jing-reason-fade: 28px;
  overflow: hidden;
  height: var(--dsh-jing-reason-window-height, auto);
}
/* Only the moving top edge fades while the window is capped; the newest
   (bottom) line must stay crisp so an expanded thinking row is readable. */
body[data-oh-my-jing] [data-dsh-jing-reason-window][data-dsh-jing-reason-capped] {
  -webkit-mask-image: linear-gradient(transparent 0, black var(--dsh-jing-reason-fade));
  mask-image: linear-gradient(transparent 0, black var(--dsh-jing-reason-fade));
}
body[data-oh-my-jing] [data-dsh-jing-reason-window] [data-dsh-jing-reason-text] {
  transform: translateY(0);
  transition: transform var(--dsh-design-motion-reasoning-step) var(--dsh-design-motion-reasoning-step-ease);
}
body[data-oh-my-jing] [data-dsh-jing-reason-window][data-dsh-jing-reason-capped] [data-dsh-jing-reason-text] {
  will-change: transform;
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing] [data-dsh-jing-reason-window] [data-dsh-jing-reason-text] {
    transition: none !important;
  }
}
body[data-oh-my-jing] [data-dsh-jing-summary-replaced] { display: none; }
body[data-oh-my-jing] [data-dsh-jing-sending] { visibility: hidden !important; }
body[data-oh-my-jing] [data-dsh-jing-ghost] { margin: 0 !important; max-width: none !important; pointer-events: none !important; }
body[data-oh-my-jing] {
  --dsh-jing-running-color: var(--dsw-alias-button-primary-fill, var(--dsw-alias-link, var(--dsw-alias-label-deep-diving, currentColor)));
}
body[data-oh-my-jing][data-dsh-jing-running-color="brand"],
body[data-oh-my-jing][data-dsh-jing-running-color="theme"] {
  --dsh-jing-running-color: var(--dsw-alias-button-primary-fill, var(--dsw-alias-link, var(--dsw-alias-label-deep-diving, currentColor)));
}
body[data-oh-my-jing][data-dsh-jing-running-color="link"] {
  --dsh-jing-running-color: var(--dsw-alias-link, var(--dsw-alias-label-deep-diving, currentColor));
}
body[data-oh-my-jing][data-dsh-jing-running-color="warm"] {
  --dsh-jing-running-color: var(--dsw-alias-state-warn-label, var(--dsw-alias-link));
}
body[data-oh-my-jing][data-dsh-jing-running-color="secondary"] {
  --dsh-jing-running-color: var(--dsw-alias-label-secondary, var(--dsw-alias-link));
}
body[data-oh-my-jing] :is([data-chat-running], [data-dsh-jing-composer-status]) [class*="_runningIcon"] {
  width: calc(24px + var(--dsh-content-font-delta, 0px));
  height: calc(24px + var(--dsh-content-font-delta, 0px));
  color: var(--dsh-jing-running-color, var(--dsw-alias-link, currentColor));
}
body[data-oh-my-jing] [data-chat-running] [class*="_runningText"] {
  position: relative;
  top: 2px;
}
@keyframes dsh-jing-icon-twinkle {
  0%, 100% { transform: scale(0.92) rotate(0deg); opacity: 0.78; }
  50% { transform: scale(1.06) rotate(10deg); opacity: 1; }
}
@keyframes dsh-jing-icon-float {
  0%, 100% { transform: translateY(0) rotate(-6deg); }
  50% { transform: translateY(-1.5px) rotate(4deg); }
}
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-chat-running][data-dsh-jing-pin] {
  position: sticky;
  bottom: var(--dsh-jing-running-bottom, 0px);
  z-index: 1;
  box-sizing: border-box;
  padding: 4px 12px 8px;
  background: var(--dsh-jing-panel-surface, var(--dsh-jing-flow-bg, var(--dsw-alias-bg-base, #ffffff)));
}
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) [data-variant="think"][data-expanded] [data-open] [data-disclosure-header] {
  background: var(--dsh-jing-panel-surface, var(--dsh-jing-flow-bg, var(--dsw-alias-bg-base)));
}
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-chat-running][data-dsh-jing-pin][data-dsh-jing-tail]::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  height: 17px;
  background: inherit;
  pointer-events: none;
}
/* Process row column layout: an expanded process group becomes a framed card
   with rows stacked one per line and hairline separators between them. The
   host keeps owning the disclosure rows and their open/closed state. */
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process] > [data-step-process-body]:not([hidden]) {
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l1, transparent);
  border-radius: 8px;
  scrollbar-gutter: auto;
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] > [data-chat-flow-kind] {
  margin-top: 0;
  padding-inline: 12px;
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] > [data-chat-flow-kind]:not(:first-child) {
  border-top: 0.5px solid var(--dsw-alias-border-l1, transparent);
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] > [data-chat-group-part="response"] {
  padding-block: 8px;
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] > [data-chat-group-part="reasoning"]:last-child {
  padding-bottom: 6px;
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] [data-disclosure-row] {
  min-height: 36px;
  box-sizing: border-box;
  padding-block: 6px;
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] [data-variant="think"]:not([data-expanded]) {
  height: calc(36px + var(--dsh-content-font-delta, 0px));
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] [data-current-subcall] {
  height: calc(36px + var(--dsh-content-font-delta, 0px));
}
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] :is([data-disclosure-header], [data-disclosure-row]) + :is(div, section, pre, ul) {
  padding-bottom: 10px;
}
body[data-oh-my-jing] .dsh-jing-process-summary { pointer-events: none; position: relative; display: inline-flex; flex: 1 1 auto; align-items: baseline; min-width: 0; overflow: hidden; white-space: nowrap; }
body[data-oh-my-jing] .dsh-jing-process-summary-part { display: inline-flex; flex: none; align-items: baseline; }
body[data-oh-my-jing] .dsh-jing-process-summary-words { white-space: pre; }
body[data-oh-my-jing] .dsh-jing-process-summary-roll { position: relative; display: inline-flex; flex-shrink: 0; justify-content: center; overflow: hidden; font-variant-numeric: tabular-nums; }
body[data-oh-my-jing] .dsh-jing-process-summary-sizer { visibility: hidden; }
body[data-oh-my-jing] .dsh-jing-process-summary-digit { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
body[data-oh-my-jing] .dsh-jing-process-summary-digit[data-dsh-jing-roll="exit"] { animation: dsh-jing-summary-roll-out var(--dsh-design-motion-summary-roll) var(--dsh-design-motion-summary-ease) forwards; }
body[data-oh-my-jing] .dsh-jing-process-summary-digit[data-dsh-jing-roll="enter"] { animation: dsh-jing-summary-roll-in var(--dsh-design-motion-summary-roll) var(--dsh-design-motion-summary-ease) forwards; }
@keyframes dsh-jing-summary-roll-out { from { transform: translateY(0); opacity: 1; } to { transform: translateY(-100%); opacity: 0; } }
@keyframes dsh-jing-summary-roll-in { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing] .dsh-jing-process-summary-digit { animation: none !important; }
}
body[data-oh-my-jing] .dsh-jing-wait-badge { display: inline-flex; align-items: center; margin-left: 8px; padding: 0 5px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-label, #b26a00) 35%, transparent); border-radius: 4px; font-size: 11px; line-height: 14px; white-space: nowrap; color: var(--dsw-alias-state-warn-label, #b26a00); background: color-mix(in srgb, var(--dsw-alias-state-warn-label, #b26a00) 16%, transparent); }
body[data-oh-my-jing] [data-dsh-jing-follow-tail] { position: fixed !important; left: var(--dsh-jing-follow-tail-left, 50vw) !important; bottom: var(--dsh-jing-follow-tail-bottom, 80px) !important; right: auto !important; top: auto !important; transform: translateX(-50%) !important; z-index: 2 !important; }
body[data-oh-my-jing][data-dsh-jing-mobile][data-dsh-jing-session-jump-visible] [data-dsh-jing-session-jump-native] { display: none !important; }
body[data-oh-my-jing] [data-dsh-jing-session-jump] { position: fixed; left: var(--dsh-jing-jump-left, 50vw); bottom: var(--dsh-jing-jump-bottom, 80px); transform: translateX(-50%); z-index: 2; display: flex; align-items: center; gap: 4px; padding: 4px; border: 1px solid var(--dsw-alias-border-l2, transparent); border-radius: 16px; background: var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1, #1e2028)); box-shadow: var(--dsw-shadow-lv2, none); }
body[data-oh-my-jing] [data-dsh-jing-session-jump][hidden] { display: none; }
body[data-oh-my-jing] [data-dsh-jing-session-jump] button { display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 12px; background: transparent; color: var(--dsw-alias-label-secondary, currentColor); cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
body[data-oh-my-jing] [data-dsh-jing-session-jump] button:disabled { opacity: .35; cursor: default; }
body[data-oh-my-jing] [data-dsh-jing-session-jump] button svg { display: block; width: 18px; height: 18px; }
@media (hover: hover) { body[data-oh-my-jing] [data-dsh-jing-session-jump] button:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, transparent); color: var(--dsw-alias-label-primary, currentColor); } }
body[data-oh-my-jing] [data-dsh-jing-message-fold="collapsed"] { box-sizing: border-box; max-height: 320px; overflow: hidden; -webkit-mask-image: linear-gradient(to bottom, black calc(100% - 40px), transparent 100%); mask-image: linear-gradient(to bottom, black calc(100% - 40px), transparent 100%); }
body[data-oh-my-jing] .dsh-jing-message-fold-toggle { margin-top: 2px; padding: 2px 8px; border: none; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); font-family: inherit; font-size: 13px; line-height: 20px; cursor: pointer; }
@media (hover: hover) {
  body[data-oh-my-jing] .dsh-jing-message-fold-toggle:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
}
body[data-oh-my-jing] .dsh-jing-message-fold-toggle:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #0e7490); outline-offset: 1px; }
@starting-style {
  body[data-oh-my-jing][data-dsh-jing-chat-anim] [data-open] > [data-disclosure-header] + :is(div, section, pre, ul) {
    opacity: 0;
    translate: 0 -2px;
  }
  body[data-oh-my-jing][data-dsh-jing-chat-anim] [data-step-process] > [data-step-process-body] {
    opacity: 0;
    translate: 0 -2px;
  }
}
body[data-oh-my-jing][data-dsh-jing-chat-anim] [data-open] > [data-disclosure-header] + :is(div, section, pre, ul) {
  transition: opacity 120ms ease-out, translate 120ms ease-out;
}
body[data-oh-my-jing][data-dsh-jing-chat-anim] [data-step-process] > [data-step-process-body] {
  transition: opacity 120ms ease-out, translate 120ms ease-out;
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing][data-dsh-jing-chat-anim] [data-open] > [data-disclosure-header] + :is(div, section, pre, ul),
  body[data-oh-my-jing][data-dsh-jing-chat-anim] [data-step-process] > [data-step-process-body] {
    opacity: 1;
    translate: none;
    transition: none;
  }
}
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-0) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 0%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-1) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 26.53%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-2) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 48.98%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-3) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 67.35%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-4) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 82.65%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-5) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 94.9%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-6) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 97.96%, transparent); }
body[data-oh-my-jing] [data-streaming] [data-dsh-jing-reveal-run]::highlight(dsh-jing-tok-7) { color: color-mix(in srgb, var(--dsh-jing-run-color, currentColor) 100%, transparent); }

/* Conversation flow panel: a slightly raised column over the base canvas.
   Only the top-level chat column carries data-chat-flow; process-group content
   rows also use data-chat-flow and must stay plain. The visible card is a
   sibling layer (installFlowPanel) so chat-follow's column transform does not
   drag the card's bottom edge with the running row pinned. */
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) {
  box-sizing: border-box;
  border: 1px solid transparent;
  padding: 16px 28px 28px;
  margin-bottom: 24px;
}
body[data-oh-my-jing] .dsh-jing-flow-panel {
  position: absolute;
  pointer-events: none;
  box-sizing: border-box;
  background: var(--dsh-jing-flow-bg, transparent);
  border: var(--dsh-design-border-width) solid var(--dsw-alias-border-l2, transparent);
  border-radius: var(--dsh-design-panel-radius);
}

/* Right sidebar file previews share the conversation flow surface. The
   document-preview token is mapped globally above; pane/code/markdown/source
   previews resolve bg-base / bg-layer-1, so rebind them inside this scope. */
body[data-oh-my-jing] [data-sidebar-right-panel],
body[data-oh-my-jing] [data-document-preview] {
  --dsw-alias-bg-base: var(--dsh-jing-flow-bg);
  --dsw-alias-bg-layer-1: var(--dsh-jing-flow-bg);
}

/* Light mode: process activity rows (thinking, commands, tool rows and their
   disclosure headers) use the darker secondary ink instead of tertiary. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow] [data-disclosure-row],
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow] [data-turn-process],
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow] [data-process-activity] {
  color: var(--dsw-alias-label-secondary);
}

/* Code blocks and expanded command bodies: a palette-tinted card with a
   visible hairline so they read as their own surface over the flow panel. */
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-code-wrap] {
  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l2, transparent);
}
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-variant="others"] pre,
body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-variant="bash"] pre {
  border-width: 1px;
  border-color: var(--dsw-alias-border-l2, transparent);
}

/* Font feature: optional per-role font stacks. UI and code overrides rebind the
   host body variables (with the host's two-part CJK fallback); prose rebinds the
   host's markdown shorthand tokens inside the conversation scroller, keeping
   their weight/size/line-height sub-variables intact and leaving code tokens on
   the code stack. No DOM class-name selectors are used. */
body[data-oh-my-jing][data-dsh-jing-font-ui] { --dsw-font-family: var(--dsh-jing-font-ui); }
body[data-oh-my-jing][data-dsh-jing-font-code] {
  --ds-font-family-code: var(--dsh-jing-font-code);
  --dsw-font-mono: var(--dsh-jing-font-code);
}
/* Composer controls: compact rounded-square add and send/stop buttons. */
/* Conversation footer: reserve a small opaque band above the input card so the
   scrolling conversation panel can end with a visible gap above the composer. */
body[data-oh-my-jing] [data-conversation-content]:is([data-conversation-variant="main"], [data-conversation-variant="embedded"])[data-content-phase="active"] [data-composer-seat] {
  padding-top: 16px;
  background: var(--dsw-alias-bg-base);
}
/* Soft fade at the bottom of the conversation panel so scrolled-up rows and
   cards end in a padding-like gradient instead of being cut at the border. */
body[data-oh-my-jing] [data-conversation-content]:is([data-conversation-variant="main"], [data-conversation-variant="embedded"])[data-content-phase="active"] [data-composer-seat]::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 100%;
  height: 24px;
  pointer-events: none;
  background: linear-gradient(180deg, transparent 0%, var(--dsw-alias-bg-base) 100%);
}
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-content]:is([data-conversation-variant="main"], [data-conversation-variant="embedded"])[data-content-phase="active"] [data-composer-seat]::before {
  background: linear-gradient(180deg, transparent 0%, var(--dsw-alias-bg-base) 100%);
}
/* Running status attached to the composer: a left-aligned line above the input
   card (not inside the conversation panel). The host running row stays in the
   DOM for updates but is hidden while we mirror it here. */
/* Align the native DSH task panel with the composer card (native panel is
   32px narrower than the card). The task header lead/title then line up with
   the running row's icon/text. */
body[data-oh-my-jing] [data-testid="todo-panel"],
body[data-oh-my-jing] [data-goal-bar],
body[data-oh-my-jing] .timeline-dock {
  box-sizing: border-box;
  width: calc(100% - 32px);
  max-width: min(var(--dsh-composer-card-max-width), calc(100% - 32px));
  margin-left: auto;
  margin-right: auto;
}
/* The host's goal bar and timeline bar keep an inner max-width that subtracts
   four dock insets; once the outer dock reaches the composer card cap, that
   leaves the visible bar narrower than the input card on wide viewports. Let
   the inner bars fill the dock so all three cards share the card edges. */
body[data-oh-my-jing] [data-goal-bar] > [class*="_bar"],
body[data-oh-my-jing] .timeline-dock > .timeline-dock-bar {
  width: 100%;
  max-width: none;
}
body[data-oh-my-jing] [data-dsh-jing-composer-status] {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 6px;
  width: calc(100% - 32px);
  max-width: min(var(--dsh-composer-card-max-width, 100%), calc(100% - 32px));
  margin: 0 auto 6px;
  padding: 0 2px 0 10px;
  min-height: var(--dsh-design-running-min-height);
  color: var(--dsh-jing-running-color, var(--dsw-alias-link, var(--dsw-alias-label-deep-diving, currentColor)));
  font-size: var(--dsh-content-font-size, 14px);
  line-height: calc(var(--dsh-design-running-line-height) + var(--dsh-content-font-delta, 0px));
}
body[data-oh-my-jing] [data-dsh-jing-composer-status] [class*="_runningIcon"] {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
body[data-oh-my-jing] [data-dsh-jing-composer-status] [class*="_runningIcon"] > svg {
  display: block;
  width: 100%;
  height: 100%;
}
body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-whale-animated {
  display: none;
  position: absolute;
  inset: 0;
}
body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-whale-still {
  display: block;
}
body[data-oh-my-jing] .dsh-jing-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-composer-status-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  min-width: 24px;
}
body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-composer-status-text {
  /* Flex row so the animatable inline-block wording can shrink inside the
     remaining space instead of being dropped whole by an ellipsis on the
     parent (which left the rest of the row empty for long activity details).
     No flex-grow: the wait badge must sit right after the visible text, not
     be pushed to the far right edge of the status row. */
  display: flex;
  align-items: baseline;
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
}
/* Shimmer lives on each leaf span, never on the parent: a parent
   background-clip:text paints a static glyph copy of transformed children,
   which read as the outgoing wording lingering above the incoming one. */
body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-composer-status-part,
body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-composer-status-word {
  color: var(--dsh-jing-running-color, var(--dsw-alias-link, currentColor));
  background-image: linear-gradient(105deg,
    var(--dsh-jing-running-color) 0%,
    var(--dsh-jing-running-color) 38%,
    color-mix(in srgb, var(--dsh-jing-running-color) 45%, #FFFFFF) 50%,
    var(--dsh-jing-running-color) 62%,
    var(--dsh-jing-running-color) 100%);
  background-size: 260% 100%;
  background-position: 100% 50%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: dsh-jing-running-shimmer var(--dsh-design-running-shimmer) linear infinite;
}
@keyframes dsh-jing-running-shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: -60% 50%; }
}
body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-composer-status-part {
  flex: none;
  white-space: pre;
}
body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-composer-status-word {
  display: block;
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: pre;
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-composer-status-part,
  body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-composer-status-word {
    background-image: none;
    -webkit-background-clip: border-box;
    background-clip: border-box;
    -webkit-text-fill-color: currentColor;
    animation: none;
  }
}
body[data-oh-my-jing] [data-dsh-jing-composer-status] .dsh-jing-wait-badge {
  margin-left: 2px;
  flex: none;
}
body[data-oh-my-jing] [data-conversation-content]:has([data-dsh-jing-composer-status]) [data-chat-running] {
  display: none !important;
}
body[data-oh-my-jing] [data-conversation-content]:is([data-conversation-variant="main"], [data-conversation-variant="embedded"])[data-content-phase="active"] [data-composer-seat]:has([data-dsh-jing-composer-status]) {
  padding-top: 8px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] [class*="_add"],
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"] {
  width: 28px;
  height: 28px;
  border-radius: 8px;
}
body[data-oh-my-jing] [data-composer-card] :is([class*="_triggerEffort"], [class*="_triggerCaption"]) {
  color: var(--dsh-jing-effort-color, var(--dsw-alias-link, var(--dsw-alias-label-secondary)));
  font-weight: 500;
}
body[data-oh-my-jing] [data-composer-card] :is([class*="_triggerEffort"], [class*="_triggerCaption"])[data-dsh-jing-effort-tier="low"] {
  --dsh-jing-effort-color: var(--dsw-alias-label-secondary);
}
body[data-oh-my-jing] [data-composer-card] :is([class*="_triggerEffort"], [class*="_triggerCaption"])[data-dsh-jing-effort-tier="medium"] {
  --dsh-jing-effort-color: color-mix(in srgb, var(--dsw-alias-link) 60%, var(--dsw-alias-label-tertiary) 40%);
}
body[data-oh-my-jing] [data-composer-card] :is([class*="_triggerEffort"], [class*="_triggerCaption"])[data-dsh-jing-effort-tier="high"] {
  --dsh-jing-effort-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
}
body[data-oh-my-jing] [data-composer-card] :is([class*="_triggerEffort"], [class*="_triggerCaption"])[data-dsh-jing-effort-tier="max"] {
  --dsh-jing-effort-color: var(--dsw-alias-state-warn-label);
}
body[data-oh-my-jing] [data-model-menu] [class*="_cellValue"] {
  color: var(--dsh-jing-effort-color, var(--dsw-alias-label-primary));
}
body[data-oh-my-jing] [data-model-menu] [class*="_cellValue"][data-dsh-jing-effort-tier="low"] { --dsh-jing-effort-color: var(--dsw-alias-label-secondary); }
body[data-oh-my-jing] [data-model-menu] [class*="_cellValue"][data-dsh-jing-effort-tier="medium"] { --dsh-jing-effort-color: color-mix(in srgb, var(--dsw-alias-link) 60%, var(--dsw-alias-label-tertiary) 40%); }
body[data-oh-my-jing] [data-model-menu] [class*="_cellValue"][data-dsh-jing-effort-tier="high"] { --dsh-jing-effort-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link)); }
body[data-oh-my-jing] [data-model-menu] [class*="_cellValue"][data-dsh-jing-effort-tier="max"] { --dsh-jing-effort-color: var(--dsw-alias-state-warn-label); }
/* Context occupancy percentage + ring ramp: calm green (≤40%), amber (62%),
   hot red (≥80%), interpolated in Oklch; JS sets the two custom properties. */
body[data-oh-my-jing] [data-composer-dock] [class*="_trigger"][data-dsh-jing-context-tier] {
  color: var(--dsh-jing-context-ink, var(--dsw-alias-link, var(--dsw-alias-label-secondary))) !important;
}
body[data-oh-my-jing] [data-composer-dock] [class*="_trigger"][data-dsh-jing-context-tier] svg circle[class*="_fill"] {
  stroke: var(--dsh-jing-context-graphic, var(--dsw-alias-link)) !important;
}
/* Cache-hit and tok/s values are coloured with a text-clipped two-stop
   gradient (base for the other text, ramp colour for the second segment);
   JS writes the measured gradient on the label without moving host nodes. */
body[data-oh-my-jing] [data-composer-dock] [data-composer-stat] [class*="_label"][data-dsh-jing-stat] {
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent !important;
  -webkit-text-fill-color: transparent;
}
body[data-oh-my-jing] [data-composer-dock] [data-composer-stat] [class*="_label"][data-dsh-jing-stat] [class*="_sep"] {
  -webkit-text-fill-color: currentColor;
}
/* Statistics under the conversation composer: readable values, accent icons
   and context percentage. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] [data-composer-dock] [data-composer-stat] [class*="_pill"] {
  color: var(--dsw-alias-label-secondary);
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] [data-composer-dock] [data-composer-stat] svg {
  color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link, currentColor));
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] [data-composer-dock] [data-composer-stat] [class*="_sep"] {
  color: var(--dsw-alias-label-tertiary);
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] [data-composer-dock] [class*="_trigger"] {
  color: var(--dsw-alias-link, var(--dsw-alias-label-secondary));
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] [data-composer-dock] [class*="_trigger"] svg {
  color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link, currentColor));
}
/* Repeated shortcut keycaps (e.g. double Esc to stop) collapse into one
   "Esc ×2" cap so the tooltip does not read as two duplicate Esc keys. */
body[data-oh-my-jing] [role="tooltip"] kbd[data-dsh-jing-keycap-dedup] {
  display: none;
}
body[data-oh-my-jing] [role="tooltip"] kbd[data-dsh-jing-keycap-repeat] {
  min-width: 0;
  padding: 0 4px;
}
body[data-oh-my-jing] [role="tooltip"] kbd[data-dsh-jing-keycap-repeat]::after {
  content: ' ×' attr(data-dsh-jing-keycap-repeat);
}

/* Composer restyle v1: applies only to cards marked by installComposerMarks. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] {
  --dsw-radius-panel: var(--dsh-design-panel-radius);
  border-radius: var(--dsh-design-panel-radius);
  border: var(--dsh-design-border-width) solid var(--dsw-alias-border-l2, transparent);
  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1));
  box-shadow: var(--dsw-shadow-lv2, none);
  gap: 8px;
  padding-top: 6px;
  font-size: calc(var(--dsh-content-font-size, 14px) + 1px);
  transition: border-color 160ms ease, box-shadow 160ms ease;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer]:focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-link) 16%, transparent), var(--dsw-shadow-lv2, none);
}
/* The no-workspace trigger draws its own dashed picker frame via ::after;
   keep our solid border out of its way (both share --dsw-radius-panel). */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer]:has([data-composer-input][aria-haspopup="menu"]),
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer]:has([data-composer-input][aria-haspopup="menu"]):focus-within {
  border-color: transparent;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"] [data-composer-input] {
  min-height: 86px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] {
  --dsh-jing-composer-gap-px: 4px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope][data-dsh-jing-composer-gap="compact"] [data-dsh-jing-composer-root="conversation"] {
  padding-bottom: 0;
  --dsh-jing-composer-gap-px: 0px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope][data-dsh-jing-composer-gap="roomy"] [data-dsh-jing-composer-root="conversation"] {
  padding-bottom: 16px;
  --dsh-jing-composer-gap-px: 16px;
}
/* Dock statistics get compact spacing in the conversation composer; when the
   card is wide enough (decided in installComposerMarks) they move onto the
   toolbar row between the tools and the model selector. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] > [data-composer-dock] {
  gap: 6px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] > [data-composer-dock] [data-composer-stat] [class*="_pill"],
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"] > [data-composer-dock] [class*="_trigger"] {
  padding-left: 5px;
  padding-right: 5px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"][data-dsh-jing-composer-dock-inline] {
  position: relative;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"][data-dsh-jing-composer-dock-inline] > [data-composer-dock] {
  position: absolute;
  left: 50%;
  bottom: calc(var(--dsh-jing-composer-gap-px, 4px) + 3px);
  transform: translateX(calc(-50% + var(--dsh-jing-composer-dock-shift, 0px)));
  padding-top: 0;
  z-index: 1;
  pointer-events: none;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-dsh-jing-composer-root="conversation"][data-dsh-jing-composer-dock-inline] > [data-composer-dock] > * {
  pointer-events: auto;
}

/* Conversation inline layout: the input becomes its own pill, the toolbar row
   (tools and model controls) sits on the canvas underneath, and the send/stop
   button is placed inside the pill's bottom-right corner. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  padding: 0;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:focus-within {
  border-color: transparent;
  box-shadow: none;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll] {
  margin: 0;
  width: 100%;
  max-width: 100%;
  min-height: 40px;
  height: auto;
  padding: 8px 48px 8px 14px;
  box-sizing: border-box;
  border: var(--dsh-design-border-width) solid var(--dsw-alias-border-l2, transparent);
  border-radius: var(--dsh-design-card-radius);
  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1));
  box-shadow: var(--dsw-shadow-lv1, none);
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;
  z-index: 2;
  transition: border-color 160ms ease, box-shadow 160ms ease;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]:focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-link) 16%, transparent), var(--dsw-shadow-lv1, none);
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] [data-composer-input] {
  min-height: calc(24px + var(--dsh-content-font-delta, 0px));
  height: auto;
  padding: 0;
  line-height: calc(24px + var(--dsh-content-font-delta, 0px));
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] [data-composer-placeholder] {
  top: 0;
  left: 0;
  right: 0;
  height: calc(24px + var(--dsh-content-font-delta, 0px));
  line-height: calc(24px + var(--dsh-content-font-delta, 0px));
  white-space: nowrap;
}
/* Attachments sit directly above the pill: cancel the host's -6px pull so the
   card's 6px gap separates the rail from the input. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] [data-slot="conversation.input.attachments"] > [class*="_rail"] {
  margin-bottom: 0;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [class*="_row"] {
  padding: 0 2px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"] {
  position: absolute;
  right: 10px;
  bottom: calc(var(--dsh-jing-composer-row-h, 28px) + 13px);
  margin: 0;
  z-index: 3;
}
/* Running + steering sends two primary buttons briefly; keep Stop clickable to
   the left of the second button and reserve room for both inside the pill. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]:has(~ button[class*="_primary"]) {
  right: 44px;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:has(button[class*="_primary"] ~ button[class*="_primary"]) > [data-input-scroll] {
  padding-right: 82px;
}
/* The activity slot is always mounted (an empty inner slot); hide it while it
   holds nothing so it does not add the toolbar gap to the model controls. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [class*="_row"] > [class*="_trailing"] > [class*="_activity"]:not([class*="_activityExpanded"]):has(> [data-slot]:only-child:empty) {
  display: none;
}
/* No workspace picked yet: move the host's dashed picker ring onto the pill. */
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:has([data-composer-input][aria-haspopup="menu"])::after {
  display: none !important;
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:has([data-composer-input][aria-haspopup="menu"]) > [data-input-scroll] {
  border-style: dashed;
  border-color: var(--dsw-alias-border-l4, var(--dsw-alias-border-l2));
  box-shadow: none;
}
@media (hover: hover) {
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:has([data-composer-input][aria-haspopup="menu"]) > [data-input-scroll]:hover {
    border-color: var(--dsw-alias-state-business-primary);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 22%, transparent);
  }
}
body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:has([data-composer-input][aria-haspopup="menu"]:focus-visible) > [data-input-scroll] {
  border-color: var(--dsw-alias-state-business-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 22%, transparent);
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll] { transition: none; }
}
@media (pointer: coarse) {
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] {
    font-size: max(16px, calc(var(--dsh-content-font-size, 14px) + 1px));
  }
  /* The placeholder is a non-editable overlay, so it can stay at content size
     while the editable keeps 16px to prevent iOS focus zoom. */
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] [data-composer-placeholder] {
    font-size: var(--dsh-content-font-size, 14px);
  }
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] { transition: none; }
}

body[data-oh-my-jing][data-dsh-jing-font-prose] [data-conversation-scroll] {
  --dsw-font-markdown-base: var(--dsw-font-markdown-base-font-weight) var(--dsw-font-markdown-base-font-size) / var(--dsw-font-markdown-base-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-base-strong: var(--dsw-font-markdown-base-strong-font-weight) var(--dsw-font-markdown-base-strong-font-size) / var(--dsw-font-markdown-base-strong-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-h1: var(--dsw-font-markdown-h1-font-weight) var(--dsw-font-markdown-h1-font-size) / var(--dsw-font-markdown-h1-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-h2: var(--dsw-font-markdown-h2-font-weight) var(--dsw-font-markdown-h2-font-size) / var(--dsw-font-markdown-h2-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-h3: var(--dsw-font-markdown-h3-font-weight) var(--dsw-font-markdown-h3-font-size) / var(--dsw-font-markdown-h3-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-h4: var(--dsw-font-markdown-h4-font-weight) var(--dsw-font-markdown-h4-font-size) / var(--dsw-font-markdown-h4-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-table-head: var(--dsw-font-markdown-table-head-font-weight) var(--dsw-font-markdown-table-head-font-size) / var(--dsw-font-markdown-table-head-line-height) var(--dsh-jing-font-prose);
  --dsw-font-markdown-table: var(--dsw-font-markdown-table-font-weight) var(--dsw-font-markdown-table-font-size) / var(--dsw-font-markdown-table-line-height) var(--dsh-jing-font-prose);
}

/* Typography pass: balanced short headings, tighter heading hierarchy,
   restored link colour and tabular numerals for time/stat readouts. Prose
   itself keeps the browser's normal line breaking (WebKit's CJK pretty wrap
   leaves a ragged right edge). All are progressive CSS refinements; older
   browsers and compact thinking markdown keep their previous behaviour. */
body[data-oh-my-jing] :is([class*="_markdown"], [data-markdown-variant]) :is(h1, h2, h3, h4, h5, h6) {
  text-wrap: balance;
}
body[data-oh-my-jing] :is([class*="_markdown"], [data-markdown-variant]) :is(h1, h2, h3) {
  letter-spacing: -0.01em;
}
body[data-oh-my-jing] :is([class*="_markdown"], [data-markdown-variant]):not([data-markdown-variant="compact"]) :is(h4, h5, h6) {
  margin-top: 20px;
  margin-bottom: 8px;
}
/* Markdown links keep the palette link colour instead of inheriting body ink;
   the host deliberately paints them inherit, so the theme restores a visible
   link affordance in both light and dark palettes. */
body[data-oh-my-jing] :is([class*="_markdown"], [data-markdown-variant]) :is(a:any-link, [class*="_fileLink"]) {
  color: var(--dsw-alias-link, currentColor);
  text-decoration-color: color-mix(in srgb, var(--dsw-alias-link, currentColor) 55%, transparent);
}
body[data-oh-my-jing] :is([class*="_markdown"], [data-markdown-variant]) :is(td, th),
body[data-oh-my-jing] [data-chat-flow] [data-clock],
body[data-oh-my-jing] [data-dsh-jing-composer-status],
body[data-oh-my-jing] [data-composer-dock] [data-composer-stat],
body[data-oh-my-jing] [data-dsh-jing-sheet-stats],
body[data-oh-my-jing] .session-activity-flow-meta {
  font-variant-numeric: tabular-nums;
}



/* Question-card restyle: the model question card moves to the end of the
   conversation flow, and the settled question-reply block gets matching type.
   Tokens stay on our DSH alias palette; the host keeps the card's state and
   events, we only paint and relocate its section. */
body[data-oh-my-jing][data-dsh-jing-question-card] .dsh-jing-question-flow-item {
  --dsh-jing-question-head: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 80%, transparent);
  --dsh-jing-question-divider: var(--dsw-alias-border-l1, transparent);
  --dsh-jing-question-timing: 160ms ease;
  --dsh-jing-question-field-ring: var(--dsw-alias-link, var(--dsw-alias-brand-primary, #3464a4));
  --dsh-jing-question-chip: var(--dsw-alias-bg-layer-2);
}
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-relocated] {
  display: none;
}

/* The card takes the composer card's width and lines up with it: the composer
   stands its side clearance wider than the conversation column on either side,
   so the card is centred on the column and overhangs it by the same amount.
   Every question then draws at one width, whatever its title's length. */
body[data-oh-my-jing][data-dsh-jing-question-card] .dsh-jing-question-flow-item {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin-left: 0;
  padding: 8px 0;
}

/* Manual fullscreen expand/collapse control: only the phone layout shows it
   (JS injects it only while the phone breakpoint matches); desktop keeps the
   host's two-button header. */
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-expand] {
  display: none;
}

/* The question owns the grey heading band. The host's expanded header carries
   only the window controls in the common case, so it leaves the layout; a
   minimized card keeps its header because the question then lives there. */
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] {
  border-radius: var(--dsh-design-card-radius);
  border: var(--dsh-design-border-width) solid var(--dsw-alias-border-l1);
  background: var(--dsw-specific-input-major);
  padding-bottom: 0;
}

body[data-oh-my-jing][data-dsh-jing-question-card]:not([data-ds-dark-theme]) [data-dsh-jing-question-surface] {
  box-shadow: none;
}

body[data-oh-my-jing][data-dsh-jing-question-card][data-ds-dark-theme] [data-dsh-jing-question-surface] {
  box-shadow: none;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px 0 16px;
  background: transparent;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > header.dsh-jing-question-titled {
  padding: 12px 12px 12px 16px;
  background: var(--dsh-jing-question-head);
  border-bottom: 1px solid var(--dsh-jing-question-divider);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-question-scroll] > div:first-child {
  flex-shrink: 0;
  margin: 0;
  padding: 12px 48px 12px 16px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsh-jing-question-head);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-question-scroll] > div:first-child > h2,
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > header > div > h2 {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: var(--dsh-content-font-size, 14px);
  font-weight: 500;
  line-height: 22px;
  /* The lines are evened out so the last one never carries a lone character;
     the edge stays ragged, since a question's paths and identifiers cannot
     break and justified lines would open wide gaps before them. */
  text-wrap: pretty;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-question-scroll] > div:first-child > button {
  right: 16px;
  bottom: 14px;
}

/* Options read as rows of one list: a rule between adjacent rows, with the
   radio or checkbox and both lines of copy aligned to the same left grid. */
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-question-scroll] > div:is([role="radiogroup"], [role="group"]) {
  gap: 0;
  margin: 0;
  padding: 0;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] {
  min-height: 0;
  border: 0;
  border-bottom: 1px solid var(--dsh-jing-question-divider);
  border-radius: 0;
  background: transparent;
  transition: background-color var(--dsh-jing-question-timing);
}

@media (hover: hover) {
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row]:hover {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role] {
  align-items: center;
  min-height: 0;
  gap: 12px;
  padding: 10px 16px;
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 22px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role] > :last-child {
  flex-direction: column;
  flex-wrap: nowrap;
  align-items: stretch;
  gap: 2px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role] > :last-child > :first-child > :first-child {
  font-size: inherit;
  font-weight: 500;
  line-height: inherit;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role] > :last-child > :last-child:not(:first-child) {
  width: 100%;
  margin: 0;
  padding: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role] > :last-child > :first-child > :last-child:not(:first-child) {
  background: color-mix(in srgb, var(--dsh-jing-question-field-ring) 10%, transparent);
  color: var(--dsh-jing-question-field-ring);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[aria-expanded] {
  right: 16px;
  bottom: 12px;
}

/* Single-choice marks are radios. Their number yields to a hollow ring; the
   chosen one thickens into the selection blue, its centre staying the row's
   own surface rather than taking any ink of its own — a painted centre reads
   as a white disc wherever the row is dark. */
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role="radio"] > :first-child,
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [role="radiogroup"] > [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]) > :first-child {
  box-sizing: border-box;
  position: relative;
  display: grid;
  place-items: center;
  width: 20px;
  min-width: 20px;
  height: 20px;
  min-height: 20px;
  aspect-ratio: 1;
  flex: 0 0 20px;
  margin-top: 0;
  padding: 0;
  corner-shape: initial;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 50%;
  background: transparent;
  color: transparent;
  font-size: 0;
  /* The chosen mark thickens into a 5px ring, and that thickness is read as the
     border's width (behaviour/composer). The width transition re-lays out this
     20px mark on each frame, cheap at this size; a shadow ring would change
     what the measurement reads. */
  transition: border-color var(--dsh-jing-question-timing), border-width var(--dsh-jing-question-timing);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not([data-dsh-jing-question-custom-choice]) [data-option-row] > button[role="radio"][aria-checked="true"] > :first-child,
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [role="radiogroup"] > [data-dsh-jing-question-custom-active]:not([data-dsh-jing-question-custom="free"]) > :first-child {
  border-color: var(--dsh-jing-question-field-ring);
  border-width: 5px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role="checkbox"] > :first-child,
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [role="group"] > [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]) > :first-child {
  width: 20px;
  height: 20px;
  flex: 0 0 20px;
  margin-top: 0;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role="checkbox"][aria-checked="true"] > :first-child,
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [role="group"] > [data-dsh-jing-question-custom-active]:not([data-dsh-jing-question-custom="free"]) > :first-child {
  color: var(--dsw-alias-bg-base);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-option-row] > button[role="checkbox"][aria-checked="true"] > :first-child::before,
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [role="group"] > [data-dsh-jing-question-custom-active]:not([data-dsh-jing-question-custom="free"]) > :first-child::before {
  border-color: var(--dsh-jing-question-field-ring);
  background: var(--dsh-jing-question-field-ring);
}

/* The custom answer takes one of two host shapes. An option row carries its mark
   and a growing field beside it, drawn here as a continuous list. A question with
   no options instead draws its field boxed in the answer group, and that box is
   the host's whole answer: it keeps the host's own grid, outline and type, and
   question-card.ts only marks it. */
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]) {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  gap: 6px 12px;
  min-height: 0;
  padding: 10px 16px;
  border: 0;
  border-radius: 0;
  background: transparent;
  cursor: pointer;
  transition: background-color var(--dsh-jing-question-timing);
}

@media (hover: hover) {
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]):hover {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]) > :first-child {
  grid-row: 1;
  grid-column: 1;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom] .dsh-jing-question-custom-label {
  grid-column: 2;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-size: var(--dsh-content-font-size, 14px);
  font-weight: 500;
  line-height: 22px;
  text-align: left;
  cursor: pointer;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]) > div {
  --dsh-answer-field-padding: 8px 12px;
  display: none;
  grid-row: 2;
  grid-column: 2;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 10px;
  background: var(--dsw-specific-input-major);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom-active]:not([data-dsh-jing-question-custom="free"]) > div {
  display: grid;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]) > div:focus-within {
  border-color: var(--dsh-jing-question-field-ring);
}

/* A question with no options asks for one typed answer, and the host's own box is
   that field: it takes the composer card's face instead of the host's — the
   same free height above a one-line floor, the same hairline that deepens under
   focus rather than taking the accent, and the room the option list would have
   given it under the heading band. */
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] :is([role="radiogroup"], [role="group"]) > [data-dsh-jing-question-custom="free"] {
  margin: 12px 16px;
  min-height: 36px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-specific-input-major);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] :is([role="radiogroup"], [role="group"]) > [data-dsh-jing-question-custom="free"]:focus-within {
  border-color: var(--dsw-alias-border-l2);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > footer {
  justify-content: flex-end;
  gap: 12px;
  margin: 0;
  padding: 8px 16px 12px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > footer > div.dsh-jing-question-pager-idle {
  display: none;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > footer > div:last-child {
  gap: 12px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > footer > div:last-child > button:not([aria-label]) {
  min-height: 36px;
  padding: 7px 14px;
  border: 0;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > footer > div:last-child > button:not([aria-label]):first-child {
  background: var(--dsh-jing-question-chip);
  color: var(--dsw-alias-label-primary);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] > footer > div:last-child > button:not([aria-label]):last-child {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--dsw-alias-label-primary);
  color: var(--dsw-alias-bg-base);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] .dsh-jing-question-submit-shortcut {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 6px;
  font-size: 12px;
  line-height: 14px;
}

/* The settled reply: the bubble the host mounts for the answer the reader
   gave, with the question it answers above it. The question reads as the
   caption of the pair, the answer as the line that carries the weight. */
body[data-oh-my-jing][data-dsh-jing-question-card] [data-question-reply] dl {
  margin: 0;
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-question-reply] dt {
  margin: 0;
  font-size: 12px;
  line-height: 1.4;
  font-weight: 400;
  color: var(--dsw-alias-label-caption);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-question-reply] dd {
  margin: 2px 0 0;
  font-size: 13px;
  line-height: 1.5;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}

body[data-oh-my-jing][data-dsh-jing-question-card] [data-composer-seat]:has([data-question-key][data-dsh-jing-question-relocated]) [data-chain-overlay-fallback="conversation.composer"] {
  display: contents !important;
}
body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface] [data-question-scroll] [class*="_detail"] {
  margin: 8px 16px;
}


/* Dark atmosphere: a near-black canvas with a faint palette glow from the top,
   a 1px top highlight on cards, dot-grid + palette line art on the empty hero,
   and glass composer/input surfaces with an accent focus glow. Light mode and
   theme-off keep the host look untouched. */
body[data-oh-my-jing][data-ds-dark-theme] {
  /* Opaque approximation of the frosted conversation panel over the canvas,
     used by sticky rows that must hide scrolling transcript beneath them. */
  --dsh-jing-panel-surface: color-mix(in srgb, var(--dsw-alias-bg-layer-2) var(--dsh-design-panel-dark-mix), var(--dsw-alias-bg-base));
}
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-content][data-conversation-variant="main"] {
  isolation: isolate;
  background-image:
    radial-gradient(42% 36% at 34% 16%, color-mix(in srgb, var(--dsw-alias-link) 16%, transparent) 0%, transparent 70%),
    radial-gradient(46% 38% at 68% 10%, var(--dsh-jing-dark-glow-1) 0%, transparent 72%),
    radial-gradient(32% 28% at 88% 2%, var(--dsh-jing-dark-glow-2) 0%, transparent 65%);
  background-repeat: no-repeat;
}
/* The frosted conversation panel: lower opacity + stronger blur so the palette
   aurora and faint dot grid behind it actually read as glass. */
body[data-oh-my-jing][data-ds-dark-theme] .dsh-jing-flow-panel {
  background-color: color-mix(in srgb, var(--dsw-alias-bg-layer-2, #1e2028) var(--dsh-design-panel-dark-mix), transparent);
  background-image: none;
  -webkit-backdrop-filter: var(--dsh-design-panel-dark-filter);
  backdrop-filter: var(--dsh-design-panel-dark-filter);
  border-color: color-mix(in srgb, var(--dsw-alias-border-l2) 72%, var(--dsw-alias-link) 18%);
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-question-card] [data-dsh-jing-question-surface] {
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-content][data-conversation-variant="main"]::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  background-image: radial-gradient(var(--dsh-jing-dark-dot) 1.2px, transparent 1.2px);
  background-size: 20px 20px;
  -webkit-mask-image: radial-gradient(ellipse 78% 58% at 50% 34%, #000 10%, transparent 76%);
  mask-image: radial-gradient(ellipse 78% 58% at 50% 34%, #000 10%, transparent 76%);
}
/* Conversation top header glass: a faint palette wash sits behind the header
   strip and the header itself is tinted frosted glass with a top highlight and
   tinted bottom hairline. */
body[data-oh-my-jing][data-ds-dark-theme] [data-phase]:has(> [data-slot="conversation.header"]) {
  background-image:
    radial-gradient(220px 60% at 0% 46%, color-mix(in srgb, var(--dsw-alias-link) 9%, transparent) 0%, transparent 72%),
    radial-gradient(170px 46% at 0% 30%, color-mix(in srgb, var(--dsh-jing-dark-glow-1) 50%, transparent) 0%, transparent 72%);
  background-repeat: no-repeat;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-phase] [data-slot="conversation.header"] header[data-window-drag] {
  position: relative;
  z-index: 6;
  background-color: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 56%, transparent);
  background-image: linear-gradient(180deg,
    color-mix(in srgb, var(--dsw-alias-link) 3%, transparent) 0%,
    color-mix(in srgb, var(--dsw-alias-link) 2%, transparent) 100%);
  -webkit-backdrop-filter: var(--dsh-design-dark-glass-filter);
  backdrop-filter: var(--dsh-design-dark-glass-filter);
  border-bottom: var(--dsh-design-border-width) solid color-mix(in srgb, var(--dsw-alias-border-l2) 72%, var(--dsw-alias-link) 18%);
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-phase] [data-slot="conversation.header"] header[data-window-drag]::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  height: var(--dsh-design-fade-height);
  pointer-events: none;
  background: linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-base) 82%, transparent) 0%, transparent 100%);
  -webkit-backdrop-filter: var(--dsh-design-fade-filter);
  backdrop-filter: var(--dsh-design-fade-filter);
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
  mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
}
/* Left sidebar dark glass: the outer column carries a faint palette aurora and
   dot field, and the sidebar root sits over it as frosted glass with a top
   highlight and a subtle right-edge stroke. */
body[data-oh-my-jing][data-ds-dark-theme] div:has(> [data-slot="sidebar"]) {
  background-color: var(--dsw-alias-bg-base);
  background-image: none;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-slot="sidebar"] > div {
  background-color: color-mix(in srgb, var(--dsw-specific-sidebar-fill) 56%, transparent);
  background-image: none;
  -webkit-backdrop-filter: var(--dsh-design-sidebar-dark-filter);
  backdrop-filter: var(--dsh-design-sidebar-dark-filter);
  box-shadow: inset -1px 0 0 0 color-mix(in srgb, var(--dsw-alias-border-l2) 80%, transparent);
}
/* Active conversation: anchor the fading dot grid at the bottom of the pure
   black main canvas (outside/below the glass conversation panel). */
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-content][data-conversation-variant="main"]:not([data-content-phase="hero"])::before {
  -webkit-mask-image: radial-gradient(ellipse 80% 42% at 50% 68%, #000 12%, transparent 78%);
  mask-image: radial-gradient(ellipse 80% 42% at 50% 68%, #000 12%, transparent 78%);
}
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-content][data-conversation-variant="main"][data-content-phase="hero"]::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  background-color: var(--dsw-alias-link);
  opacity: 0.28;
  -webkit-mask-image: var(--dsh-jing-hero-art);
  mask-image: var(--dsh-jing-hero-art);
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center 36%;
  mask-position: center 36%;
  -webkit-mask-size: min(880px, 82%) auto;
  mask-size: min(880px, 82%) auto;
}
/* Glass composer card (scope off / hero) + accent focus glow. */
body[data-oh-my-jing][data-ds-dark-theme] [data-composer-card]:not([data-dsh-jing-composer="conversation"]) {
  position: relative;
  background: var(--dsh-jing-dark-glass);
  -webkit-backdrop-filter: var(--dsh-design-dark-glass-filter);
  backdrop-filter: var(--dsh-design-dark-glass-filter);
  box-shadow: none;
  transition: border-color 160ms ease;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-composer-card]:not([data-dsh-jing-composer="conversation"]):focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-composer-card]:not([data-dsh-jing-composer="conversation"])::before,
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"]::before,
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]::before {
  content: "";
  position: absolute;
  left: 16%;
  right: 16%;
  top: 0;
  height: 1px;
  z-index: 3;
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--dsh-jing-secondary-accent) 85%, #FFFFFF 15%), transparent);
  transition: opacity 160ms ease;
}
body[data-oh-my-jing][data-ds-dark-theme] [data-composer-card]:not([data-dsh-jing-composer="conversation"]):focus-within::before,
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"]:focus-within::before,
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]:focus-within::before {
  opacity: 1;
}
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"] {
  position: relative;
  background: var(--dsh-jing-dark-glass);
  -webkit-backdrop-filter: var(--dsh-design-dark-glass-filter);
  backdrop-filter: var(--dsh-design-dark-glass-filter);
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"]:focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll] {
  background: var(--dsh-jing-dark-glass);
  -webkit-backdrop-filter: var(--dsh-design-dark-glass-filter);
  backdrop-filter: var(--dsh-design-dark-glass-filter);
  box-shadow: none;
}
body[data-oh-my-jing][data-ds-dark-theme][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]:focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: none;
}
/* Dark code blocks: palette-tinted terminal modules (scheme A) with a lighter
   header band, hairline divider, tinted 1px frame + top highlight + soft shadow
   and a pastel-on-dark Shiki palette (warm gold reserved for strings/constants). */
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-content] [data-code-wrap],
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] {
  --dsl-code-block-border-radius: var(--dsh-design-code-radius);
  box-sizing: border-box;
  border: var(--dsh-design-code-border) solid var(--dsh-jing-code-border);
  border-radius: var(--dsh-design-code-radius);
  background: var(--dsw-alias-markdown-code-block);
  box-shadow: var(--dsh-design-code-shadow);
}
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] > [class*="_bannerWrap"] {
  background-color: var(--dsw-alias-markdown-code-block-banner);
  border-top-left-radius: var(--dsh-design-code-radius);
  border-top-right-radius: var(--dsh-design-code-radius);
}
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] [data-code-block-banner] {
  background: var(--dsw-alias-markdown-code-block-banner);
  border-bottom: var(--dsh-design-code-banner-border) solid var(--dsh-jing-code-border);
  color: var(--dsh-jing-code-header-text);
}
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] [data-code-block-banner] [class*="_language"],
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] [data-code-block-banner] [class*="_action"] {
  color: var(--dsh-jing-code-header-text);
}
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] pre,
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] pre code,
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] [class*="_plain"] {
  color: var(--shiki-foreground);
}
body[data-oh-my-jing][data-ds-dark-theme] [data-code-wrap] pre {
  padding: var(--dsh-design-code-padding);
}
body[data-oh-my-jing][data-ds-dark-theme] [data-menu-material="translucent"] > div[aria-hidden="true"]:first-child {
  box-shadow: inset 0 1px 0 0 var(--dsh-jing-top-highlight);
}
/* With a translucent glass panel, the sticky running row and expanded-thinking
   header cannot use an opaque flat fill (it no longer matches the panel).
   Keep them transparent and blur what scrolls underneath so they take the
   panel's own colour; unsupported browsers fall back to the panel surface. */
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-scroll] [data-chat-flow] [data-chat-running][data-dsh-jing-pin],
body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) [data-variant="think"][data-expanded] [data-open] [data-disclosure-header] {
  background: transparent;
  -webkit-backdrop-filter: var(--dsh-design-sticky-dark-filter);
  backdrop-filter: var(--dsh-design-sticky-dark-filter);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-scroll] [data-chat-flow] [data-chat-running][data-dsh-jing-pin],
  body[data-oh-my-jing][data-ds-dark-theme] [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) [data-variant="think"][data-expanded] [data-open] [data-disclosure-header] {
    background: var(--dsh-jing-panel-surface, var(--dsh-jing-flow-bg, var(--dsw-alias-bg-base)));
  }
}
/* Soft pastel wash at the top of the conversation root. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-phase]:has(> [data-slot="conversation.header"]) {
  background-color: var(--dsw-alias-bg-base);
  background-image: linear-gradient(180deg,
    color-mix(in srgb, var(--dsw-alias-link) 10%, transparent) 0%,
    color-mix(in srgb, var(--dsw-alias-link) 6%, transparent) 50%,
    color-mix(in srgb, var(--dsw-alias-link) 10%, transparent) 100%);
  background-repeat: no-repeat;
}
/* Etched micro-dot grid behind the hero and active main canvas. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content][data-conversation-variant="main"] {
  isolation: isolate;
  background-image:
    radial-gradient(60% 48% at 50% 0%, var(--dsh-jing-light-wash-1) 0%, transparent 74%),
    radial-gradient(42% 38% at 88% 8%, var(--dsh-jing-light-wash-2) 0%, transparent 72%),
    radial-gradient(58% 54% at 94% 82%, var(--dsh-jing-light-wash-1) 0%, transparent 80%),
    radial-gradient(52% 50% at 4% 94%, var(--dsh-jing-light-wash-2) 0%, transparent 80%);
  background-repeat: no-repeat;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content][data-conversation-variant="main"]::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  background-image: radial-gradient(var(--dsh-jing-light-dot) 1px, transparent 1px);
  background-size: 20px 20px;
  -webkit-mask-image: radial-gradient(ellipse 72% 54% at 50% 32%, #000 10%, transparent 76%);
  mask-image: radial-gradient(ellipse 72% 54% at 50% 32%, #000 10%, transparent 76%);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content][data-conversation-variant="main"]::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  background-color: var(--dsw-alias-link);
  opacity: 0.24;
  -webkit-mask-image: var(--dsh-jing-light-art);
  mask-image: var(--dsh-jing-light-art);
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: right 28px bottom 148px;
  mask-position: right 28px bottom 148px;
  -webkit-mask-size: 340px auto;
  mask-size: 340px auto;
}
/* White porcelain conversation panel with tinted diffused shadow. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) .dsh-jing-flow-panel {
  background-color: var(--dsh-design-panel-light-bg);
  background-image: none;
  -webkit-backdrop-filter: var(--dsh-design-panel-light-filter);
  backdrop-filter: var(--dsh-design-panel-light-filter);
  border-color: var(--dsh-jing-light-border);
  box-shadow: none;
}
/* Light composer seat shares the tinted canvas bottom so the footer band does
   not read as a flat grey rectangle against the palette-washed canvas. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content]:is([data-conversation-variant="main"], [data-conversation-variant="embedded"])[data-content-phase="active"] [data-composer-seat] {
  background: transparent;
  -webkit-backdrop-filter: var(--dsh-design-seat-blur);
  backdrop-filter: var(--dsh-design-seat-blur);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content]:is([data-conversation-variant="main"], [data-conversation-variant="embedded"])[data-content-phase="active"] [data-composer-seat]::before {
  background: none;
}
/* Frosted light acrylic header. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-phase] [data-slot="conversation.header"] header[data-window-drag] {
  position: relative;
  z-index: 6;
  background-color: var(--dsh-design-header-light-bg);
  background-image: linear-gradient(180deg,
    color-mix(in srgb, var(--dsw-alias-link) 3%, transparent) 0%,
    color-mix(in srgb, var(--dsw-alias-link) 2%, transparent) 100%);
  -webkit-backdrop-filter: var(--dsh-design-panel-light-filter);
  backdrop-filter: var(--dsh-design-panel-light-filter);
  border-bottom: var(--dsh-design-border-width) solid var(--dsh-jing-light-border);
  box-shadow: none;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-phase] [data-slot="conversation.header"] header[data-window-drag]::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  height: var(--dsh-design-fade-height);
  pointer-events: none;
  background: linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-base) 82%, transparent) 0%, transparent 100%);
  -webkit-backdrop-filter: var(--dsh-design-fade-filter);
  backdrop-filter: var(--dsh-design-fade-filter);
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
  mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
}
/* Sidebar: pastel wash + dots at the bottom under a frosted tinted glass root. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) div:has(> [data-slot="sidebar"]) {
  background-color: var(--dsw-alias-bg-base);
  background-image: none;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-slot="sidebar"] > div {
  position: relative;
  background-color: var(--dsh-jing-light-sidebar);
  background-image: none;
  -webkit-backdrop-filter: var(--dsh-design-light-glass-filter);
  backdrop-filter: var(--dsh-design-light-glass-filter);
  box-shadow: inset -1px 0 0 0 var(--dsh-jing-light-border);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-slot="sidebar"] > div::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  background-color: var(--dsw-alias-link);
  opacity: 0.22;
  -webkit-mask-image: var(--dsh-jing-light-art);
  mask-image: var(--dsh-jing-light-art);
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: right -34px bottom 18px;
  mask-position: right -34px bottom 18px;
  -webkit-mask-size: 300px auto;
  mask-size: 300px auto;
}
/* Light frosted composer surfaces (hero card, scope-off card and inline pill). */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-composer-card]:not([data-dsh-jing-composer="conversation"]) {
  position: relative;
  background: var(--dsh-jing-light-glass);
  -webkit-backdrop-filter: var(--dsh-design-light-glass-filter);
  backdrop-filter: var(--dsh-design-light-glass-filter);
  border-color: var(--dsh-jing-light-border);
  box-shadow: none;
  transition: border-color 160ms ease;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-composer-card]:not([data-dsh-jing-composer="conversation"]):focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: none;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-composer-card]:not([data-dsh-jing-composer="conversation"])::before,
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"]::before,
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]::before {
  content: "";
  position: absolute;
  left: 16%;
  right: 16%;
  top: 0;
  height: 1px;
  z-index: 3;
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(90deg, transparent, var(--dsh-jing-secondary-accent), transparent);
  transition: opacity 160ms ease;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-composer-card]:not([data-dsh-jing-composer="conversation"]):focus-within::before,
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"]:focus-within::before,
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]:focus-within::before {
  opacity: 1;
}
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"] {
  position: relative;
  background: var(--dsh-jing-light-glass);
  -webkit-backdrop-filter: var(--dsh-design-light-glass-filter);
  backdrop-filter: var(--dsh-design-light-glass-filter);
  border-color: var(--dsh-jing-light-border);
  box-shadow: none;
}
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"]:focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: none;
}
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll] {
  background: var(--dsh-jing-light-glass);
  -webkit-backdrop-filter: var(--dsh-design-light-glass-filter);
  backdrop-filter: var(--dsh-design-light-glass-filter);
  border-color: var(--dsh-jing-light-border);
  box-shadow: none;
}
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll]:focus-within {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
  box-shadow: none;
}
/* Question surface: white porcelain with a tinted shadow in light mode. */
body[data-oh-my-jing]:not([data-ds-dark-theme])[data-dsh-jing-question-card] [data-dsh-jing-question-surface] {
  background-color: var(--dsh-jing-light-glass);
  border-color: var(--dsh-jing-light-border);
  -webkit-backdrop-filter: var(--dsh-design-light-glass-filter);
  backdrop-filter: var(--dsh-design-light-glass-filter);
  box-shadow: none;
}
/* Sticky rows over the light frosted panel stay transparent + blurred. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow] [data-chat-running][data-dsh-jing-pin],
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) [data-variant="think"][data-expanded] [data-open] [data-disclosure-header] {
  background: transparent;
  -webkit-backdrop-filter: var(--dsh-design-sticky-light-filter);
  backdrop-filter: var(--dsh-design-sticky-light-filter);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow] [data-chat-running][data-dsh-jing-pin],
  body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) [data-variant="think"][data-expanded] [data-open] [data-disclosure-header] {
    background: var(--dsh-jing-light-panel-solid, var(--dsh-jing-flow-bg));
  }
}
/* Light translucent menus get a white inset top highlight. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-menu-material="translucent"] > div[aria-hidden="true"]:first-child {
  box-shadow: inset 0 1px 0 0 var(--dsh-jing-light-highlight);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content] [data-code-wrap],
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] {
  --dsl-code-block-border-radius: var(--dsh-design-code-radius);
  box-sizing: border-box;
  border: var(--dsh-design-code-border) solid var(--dsh-jing-code-border);
  border-radius: var(--dsh-design-code-radius);
  background: var(--dsw-alias-markdown-code-block);
  box-shadow: var(--dsh-design-code-shadow);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] > [class*="_bannerWrap"] {
  background-color: var(--dsw-alias-markdown-code-block-banner);
  border-top-left-radius: var(--dsh-design-code-radius);
  border-top-right-radius: var(--dsh-design-code-radius);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] [data-code-block-banner] {
  background: var(--dsw-alias-markdown-code-block-banner);
  border-bottom: var(--dsh-design-code-banner-border) solid var(--dsh-jing-code-border);
  color: var(--dsh-jing-code-header-text);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] [data-code-block-banner] [class*="_language"],
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] [data-code-block-banner] [class*="_action"] {
  color: var(--dsh-jing-code-header-text);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] pre,
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] pre code,
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] [class*="_plain"] {
  color: var(--shiki-foreground);
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-code-wrap] pre {
  padding: var(--dsh-design-code-padding);
}
/* Thinking compact markdown forces color: inherit !important on code spans;
   restore the dark-module foreground and token colours so thinking code stays
   legible instead of inheriting the muted thinking ink. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre,
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre code,
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span {
  color: var(--shiki-foreground) !important;
}
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-constant"] { color: var(--shiki-token-constant) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-string-expression"] { color: var(--shiki-token-string-expression) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-string"] { color: var(--shiki-token-string) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-comment"] { color: var(--shiki-token-comment) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-keyword"] { color: var(--shiki-token-keyword) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-parameter"] { color: var(--shiki-token-parameter) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-function"] { color: var(--shiki-token-function) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-punctuation"] { color: var(--shiki-token-punctuation) !important; }
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-code-wrap] pre span[style*="--shiki-token-link"] { color: var(--shiki-token-link) !important; }
/* Thinking non-code text: host compact markdown uses the tertiary ink; lift
   it to a deeper primary/secondary mix for comfortable reading against the
   frosted panel (code blocks/chips keep their own colours above). */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] [data-markdown-variant="compact"] {
  color: color-mix(in srgb, var(--dsw-alias-label-primary) var(--dsh-design-think-text-p), var(--dsw-alias-label-secondary) var(--dsh-design-think-text-s));
}
body[data-oh-my-jing] [data-variant="think"][data-expanded] [class*="_thinkBody"] {
  border-left: var(--dsh-design-think-rule-width) solid color-mix(in srgb, var(--dsh-jing-secondary-accent, var(--dsw-alias-link)) var(--dsh-design-think-rule-mix), transparent);
  padding-left: calc(var(--dsh-design-think-rule-padding) + var(--dsh-content-font-delta, 0px));
}
/* Thinking inline code: high-contrast light chip + primary ink instead of
   muted thinking ink on the darker shared inline-code fill. */
body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-variant="think"] :not(pre) > code {
  color: var(--dsw-alias-label-primary);
  background-color: color-mix(in srgb, var(--dsh-jing-secondary-accent, var(--dsw-alias-link)) var(--dsh-design-think-chip-bg), #FFFFFF);
  border-color: color-mix(in srgb, var(--dsh-jing-secondary-accent, var(--dsw-alias-link)) var(--dsh-design-think-chip-border), transparent);
  box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.7);
}
body[data-oh-my-jing] div:has(> [data-message-bubble]) {
  max-width: var(--dsh-design-bubble-max-width);
}
body[data-oh-my-jing] [data-message-bubble] {
  position: relative;
  max-width: 100%;
  margin-left: auto;
  padding: var(--dsh-design-bubble-padding);
  background-color: var(--dsh-jing-bubble-bg);
  color: var(--dsh-jing-bubble-text);
  border: var(--dsh-design-border-width) solid var(--dsh-jing-bubble-border);
  border-radius: var(--dsh-design-bubble-radius);
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.6;
  box-shadow: none;
}
body[data-oh-my-jing] [data-message-bubble]::after {
  content: "";
  position: absolute;
  left: calc(-1 * var(--dsh-design-border-width));
  top: calc(-1 * var(--dsh-design-border-width));
  right: auto;
  bottom: auto;
  width: var(--dsh-design-bubble-accent-size);
  height: var(--dsh-design-bubble-accent-size);
  box-sizing: border-box;
  pointer-events: none;
  border-left: var(--dsh-design-bubble-accent-width) solid var(--dsh-jing-bubble-accent);
  border-top: var(--dsh-design-bubble-accent-width) solid var(--dsh-jing-bubble-accent);
  border-top-left-radius: var(--dsh-design-bubble-accent-radius);
}
body[data-oh-my-jing] [data-message-bubble] code {
  padding: 1px 5px;
  border-radius: 4px;
  background-color: var(--dsh-jing-bubble-code-bg) !important;
  font-size: 0.9em;
  box-shadow: none;
}
body[data-oh-my-jing] [data-message-bubble] pre code {
  padding: 0;
  border-radius: 0;
  background: transparent !important;
  font-size: inherit;
  box-shadow: none;
}
/* Flat window top rim (1.5-2px linear light strip across the whole shell). */
body[data-oh-my-jing]::before {
  content: "";
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--dsh-design-top-line);
  z-index: 100;
  pointer-events: none;
  background: linear-gradient(90deg,
    transparent 0%,
    color-mix(in srgb, var(--dsw-alias-link) 65%, transparent) 25%,
    color-mix(in srgb, var(--dsw-alias-link) 45%, #FFFFFF 55%) 50%,
    color-mix(in srgb, var(--dsw-alias-link) 65%, transparent) 75%,
    transparent 100%);
}
/* Localized active marker: 2px vertical accent bar on the active session/nav item. */
body[data-oh-my-jing] [data-slot="sidebar"] [data-row-key^="session:"][aria-selected="true"],
body[data-oh-my-jing] [data-slot="sidebar"] [aria-current="page"] {
  position: relative;
}
body[data-oh-my-jing] [data-slot="sidebar"] [data-row-key^="session:"][aria-selected="true"]::before,
body[data-oh-my-jing] [data-slot="sidebar"] [aria-current="page"]::before {
  content: "";
  position: absolute;
  left: 0;
  top: 6px;
  bottom: 6px;
  width: 2px;
  border-radius: 2px;
  pointer-events: none;
  background-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
}
/* Active conversation view tab (对话 / 轨迹): palette secondary accent for
   both label and 2px underline instead of the host business/link blue. */
body[data-oh-my-jing] [data-phase] [data-slot="conversation.header"] header[data-window-drag] [class*="_tabs"] [class*="_tabActive"] {
  color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
}
body[data-oh-my-jing] [data-phase] [data-slot="conversation.header"] header[data-window-drag] [class*="_tabs"] [class*="_tabActive"]::after {
  background: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
}
body[data-oh-my-jing] [data-phase] [data-slot="conversation.header"] header[data-window-drag] [class*="_tabs"] [class*="_viewsMoreActive"] {
  color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
}
/* Mobile basics: tighten panel/content side padding, keep composer footer off
   the bottom edge with breathing room, condense the stats dock on narrow
   screens, align the running status row with the input card, and give the
   message action row room at 320px. */
@media (max-width: 560px) {
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) {
    --dsh-jing-m-flow-bleed: calc(var(--dsh-composer-side-clearance, 16px) + 16px);
    width: calc(100% + 2 * var(--dsh-jing-m-flow-bleed));
    max-width: none;
    margin-left: calc(-1 * var(--dsh-jing-m-flow-bleed));
    margin-right: calc(-1 * var(--dsh-jing-m-flow-bleed));
    margin-bottom: 4px;
    padding: 12px 16px 6px;
  }
  body[data-oh-my-jing] [data-conversation-content]:is([data-conversation-variant="main"], [data-conversation-variant="embedded"])[data-content-phase="active"] [data-composer-seat] {
    padding-top: 4px;
    padding-bottom: calc(8px + env(safe-area-inset-bottom, 0px));
  }
  body[data-oh-my-jing] [data-dsh-jing-composer-root="conversation"] > [data-composer-dock] {
    margin-top: 4px;
  }
  body[data-oh-my-jing] [data-composer-dock] [data-composer-stat="activity"] {
    display: none;
  }
  body[data-oh-my-jing] [data-dsh-jing-composer-status] {
    width: calc(100% - 32px);
    max-width: calc(100% - 32px);
    margin-left: auto;
    margin-right: auto;
  }
  /* Let the extended panel paint below a short transcript down to the running
     row (host scroll content clips overflow-y by default). */
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-following-tail] {
    overflow-y: visible;
  }
  /* Touch targets: 32px controls on phones (desktop stays 28px). */
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] [class*="_add"],
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"] {
    width: 32px;
    height: 32px;
    border-radius: 9px;
  }
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"] {
    /* 32px button centred in the 42px single-line pill: 5px top and bottom. */
    bottom: calc(var(--dsh-jing-composer-row-h, 28px) + 11px);
  }
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] [class*="_row"] button[class*="_trigger"] {
    height: 32px;
    min-height: 32px;
  }
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [data-input-scroll] {
    padding-right: 52px;
  }
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]:has(~ button[class*="_primary"]) {
    right: 48px;
  }
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:has(button[class*="_primary"] ~ button[class*="_primary"]) > [data-input-scroll] {
    padding-right: 88px;
  }
  /* Active chat's line art would sit behind the (nearly full-width) glass
     panel on phones; hide it there while keeping the hero and sidebar art. */
  body[data-oh-my-jing]:not([data-ds-dark-theme]) [data-conversation-content][data-conversation-variant="main"]:not([data-content-phase="hero"])::after {
    opacity: 0;
  }
  /* Compact conversation process entries (thinking / running commands /
     context rows): shorter rows and tighter gaps inside process groups. */
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-turn-process] {
    height: calc(28px + var(--dsh-content-font-delta, 0px));
    padding-bottom: 4px;
    font-size: 13px;
    line-height: 20px;
    min-height: 0;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] > [data-chat-flow-kind="turn-process"] {
    margin-top: 8px !important;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-step-process],
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [class*="_root"]:has(> * > button[data-process-activity]) {
    margin-top: 8px !important;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-process-activity] {
    padding-bottom: 4px;
    font-size: 13px;
    line-height: 20px;
    min-height: 0;
    height: 24px;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-step-process-body] [data-chat-flow-key] {
    margin-top: 2px !important;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-step-process-body] [data-disclosure-row] {
    height: calc(20px + var(--dsh-content-font-delta, 0px));
    min-height: 0;
    line-height: 20px;
    font-size: 13px;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-variant="think"]:not([data-expanded]) {
    height: calc(20px + var(--dsh-content-font-delta, 0px));
    min-height: 0;
    line-height: 20px;
  }
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow] [data-variant="think"] [class*="_thinkBody"] {
    padding: 2px 0 2px calc(14px + var(--dsh-content-font-delta, 0px));
  }
  body[data-oh-my-jing] [data-variant="think"] [data-markdown-variant="compact"] :is(p, ul, ol, blockquote) {
    margin-top: 2px;
    margin-bottom: 2px;
  }
  /* Single-column process card on phones: keep the card's own 36px row rhythm
     instead of mixing the flat layout's 20px compact rows (which left the
     disclosure padding squeezing text and the 2px member margin splitting rows
     away from their separators). */
  body[data-oh-my-jing][data-dsh-jing-process-column] [data-conversation-scroll] [data-chat-flow] [data-step-process-body] [data-chat-flow-key] {
    margin-top: 0 !important;
  }
  body[data-oh-my-jing][data-dsh-jing-process-column] [data-conversation-scroll] [data-chat-flow] [data-step-process-body] [data-disclosure-row] {
    box-sizing: border-box;
    height: calc(36px + var(--dsh-content-font-delta, 0px));
    min-height: 36px;
    padding-block: 6px;
    line-height: 20px;
    font-size: 13px;
  }
  body[data-oh-my-jing][data-dsh-jing-process-column] [data-conversation-scroll] [data-chat-flow] [data-step-process-body] [data-variant="think"]:not([data-expanded]),
  body[data-oh-my-jing][data-dsh-jing-process-column] [data-conversation-scroll] [data-chat-flow] [data-step-process-body] [data-current-subcall] {
    height: calc(36px + var(--dsh-content-font-delta, 0px));
    min-height: 36px;
  }
}
/* Short landscape phones: compact header/column/composer so the transcript
   keeps a useful viewport; drop the stats dock and bottom seat padding. */
@media (orientation: landscape) and (max-height: 480px) {
  body[data-oh-my-jing] [data-conversation-scroll] [data-chat-flow]:not([data-step-process-content]) {
    --dsh-jing-m-flow-bleed: calc(var(--dsh-composer-side-clearance, 16px) + 16px);
    width: calc(100% + 2 * var(--dsh-jing-m-flow-bleed));
    max-width: none;
    margin-left: calc(-1 * var(--dsh-jing-m-flow-bleed));
    margin-right: calc(-1 * var(--dsh-jing-m-flow-bleed));
    padding: 8px 20px 14px;
  }
  body[data-oh-my-jing] [data-conversation-content]:is([data-conversation-variant="main"], [data-conversation-variant="embedded"])[data-content-phase="active"] [data-composer-seat] {
    padding-top: 8px;
    padding-bottom: 8px;
  }
  body[data-oh-my-jing] [data-dsh-jing-composer-root="conversation"] > [data-composer-dock] {
    display: none;
  }
  body[data-oh-my-jing] [data-phase] [data-slot="conversation.header"] header[data-window-drag] {
    min-height: 0;
    padding-top: 4px;
    padding-bottom: 4px;
  }
  body[data-oh-my-jing] [data-phase] [data-slot="conversation.header"] header[data-window-drag] [class*="_tabs"] {
    margin-top: 4px;
  }
}

/* Phone scroll windows: expanded completed reasoning and session-activity lists
   keep a viewport-relative cap instead of the desktop 280px window. Running
   stepped reasoning already gets the same cap from installReasoningStream. */
@media (max-width: 560px), (orientation: landscape) and (max-height: 480px) {
  body[data-oh-my-jing][data-dsh-jing-mobile] [data-conversation-scroll] [data-chat-flow] [data-variant="think"][data-expanded] [class*="_thinkBody"]:not(:has([data-dsh-jing-reason-window])) {
    max-height: var(--dsh-jing-m-content-max, min(40dvh, 260px));
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  body[data-oh-my-jing][data-dsh-jing-mobile] .session-activity-flow-group-items[data-open] > .session-activity-flow-group-inner {
    max-height: min(var(--dsh-design-session-group-max, 280px), var(--dsh-jing-m-content-max, min(40dvh, 260px)));
  }
  body[data-oh-my-jing][data-dsh-jing-mobile] .session-activity-lines {
    max-height: min(200px, var(--dsh-jing-m-content-max, min(40dvh, 260px)));
  }
}

/* Touch targets on phones: keep the visual size, extend the hit area with a
   transparent pseudo-element to at least 44x44 where the control is 32-40px.
   Adjacent controls stay visually unchanged; dual composer primaries get a
   larger gap so their 44px hit areas do not overlap. */
@media (max-width: 560px), (orientation: landscape) and (max-height: 480px) {
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] [class*="_add"],
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="hero"] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"] {
    position: relative;
  }
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] [class*="_add"]::after,
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]::after {
    content: '';
    position: absolute;
    inset: -6px;
    border-radius: 10px;
  }
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"] > [class*="_row"] > [class*="_trailing"] > button[class*="_primary"]:has(~ button[class*="_primary"]) {
    right: 54px;
  }
  body[data-oh-my-jing][data-dsh-jing-composer-scope] [data-composer-card][data-dsh-jing-composer="conversation"]:has(button[class*="_primary"] ~ button[class*="_primary"]) > [data-input-scroll] {
    padding-right: 92px;
  }
  body[data-oh-my-jing] .dsh-jing-mobile-select,
  body[data-oh-my-jing] .dsh-jing-theme-button,
  body[data-oh-my-jing] .dsh-jing-theme-editor-tab,
  body[data-oh-my-jing] .dsh-jing-activity-button,
  body[data-oh-my-jing] .dsh-jing-activity-remove,
  body[data-oh-my-jing] .dsh-jing-mon-range,
  body[data-oh-my-jing] .dsh-jing-mon-toggle {
    position: relative;
  }
  body[data-oh-my-jing] .dsh-jing-mobile-select::after,
  body[data-oh-my-jing] .dsh-jing-theme-button::after,
  body[data-oh-my-jing] .dsh-jing-theme-editor-tab::after,
  body[data-oh-my-jing] .dsh-jing-activity-button::after,
  body[data-oh-my-jing] .dsh-jing-activity-remove::after,
  body[data-oh-my-jing] .dsh-jing-mon-range::after,
  body[data-oh-my-jing] .dsh-jing-mon-toggle::after {
    content: '';
    position: absolute;
    inset: -3px;
  }
  body[data-oh-my-jing] .dsh-jing-theme-reset { position: relative; }
  body[data-oh-my-jing] .dsh-jing-theme-reset::after { content: ''; position: absolute; inset: -11px; }
  body[data-oh-my-jing] .dsh-jing-focus-chip button { position: relative; }
  body[data-oh-my-jing] .dsh-jing-focus-chip button::after { content: ''; position: absolute; inset: -11px; }
}

/* Mobile polish, first batch (2026-12-26): CSS-only touch feedback, selection
   bounds, tooltip/image/message-row details, dialog footer and tab-row layout. */
@media (pointer: coarse) and (hover: none) {
  body[data-oh-my-jing] {
    -webkit-tap-highlight-color: transparent;
  }
  /* Press tint. Use the independent scale property so existing transform
     offsets on centered pills and drawers are never overwritten. */
  body[data-oh-my-jing] :where(button, [role="button"], [role="menuitem"], [role="menuitemradio"], [role="option"], [role="tab"], [role="treeitem"], a[href]):where(:active):where(:not(:disabled, [aria-disabled="true"], [aria-selected="true"], [aria-pressed="true"], [aria-checked="true"])) {
    filter: brightness(.92);
  }
  body[data-oh-my-jing] :where(button:has(> svg:only-child), button[aria-label]:not(:has(> span, > div))):where(:active):where(:not(:disabled, [aria-disabled="true"], [aria-selected="true"], [aria-pressed="true"], [aria-checked="true"])) {
    scale: .96;
  }
  @media (prefers-reduced-motion: reduce) {
    body[data-oh-my-jing] :where(button:has(> svg:only-child), button[aria-label]:not(:has(> span, > div))):where(:active) {
      scale: none;
    }
  }
  /* Touch has no hover to dismiss a hover-only hint; pinned (openOnClick)
     tooltips stay because the host uses them as tap-revealed explanations. */
  body[data-oh-my-jing] [role="tooltip"]:not([data-pinned]) {
    display: none !important;
    visibility: hidden !important;
    opacity: 0 !important;
    pointer-events: none !important;
  }
}

@media (pointer: coarse) {
  /* Selection drag over chrome must not pull the whole page into selection. */
  body[data-oh-my-jing] :where([data-slot="conversation.header"] header, [data-slot="sidebar"], [data-composer-seat]) {
    -webkit-user-select: none;
    user-select: none;
  }
  body[data-oh-my-jing] :where(textarea, input, [contenteditable]:not([contenteditable="false"]), [data-chat-flow], [data-question-key], [data-dsh-jing-question-surface]) {
    -webkit-user-select: text;
    user-select: text;
  }
  /* Message action row: buttons keep their size, timestamp ellipsizes. */
  body[data-oh-my-jing] [data-chat-flow] [data-clock] {
    max-width: 100%;
    min-width: 0;
    overflow: hidden;
  }
  body[data-oh-my-jing] [data-chat-flow] [data-clock] > button,
  body[data-oh-my-jing] [data-chat-flow] [data-clock] [class*="_endInfo"] > button {
    flex-shrink: 0;
  }
  body[data-oh-my-jing] [data-chat-flow] [data-clock] [class*="_timeStart"],
  body[data-oh-my-jing] [data-chat-flow] [data-clock] [class*="_timeEnd"] {
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  body[data-oh-my-jing] [data-chat-flow] [data-clock] [class*="_endInfo"] {
    min-width: 0;
    overflow: hidden;
  }
  /* Markdown images only; attachment tiles/thumbnails keep their own fill. */
  body[data-oh-my-jing] [data-chat-flow] :is([class*="_markdown"], [data-markdown-variant]) img {
    width: auto;
    max-width: 100%;
    height: auto;
    max-height: min(40dvh, 220px);
    object-fit: contain;
  }
  body[data-oh-my-jing] [data-dsh-jing-question-surface] [class*="_field"] > * {
    font-size: max(16px, var(--dsh-content-font-size, 14px));
  }
}

@media (max-width: 560px) {
  body[data-oh-my-jing] [role="dialog"][aria-modal="true"] > [class*="_footer"] {
    flex-wrap: wrap;
  }
  body[data-oh-my-jing] [role="dialog"][aria-modal="true"] > [class*="_footer"] button {
    flex-shrink: 0;
    white-space: nowrap;
  }
  body[data-oh-my-jing] [data-slot="conversation.header"] header div:has(> [data-conversation-tabs]) {
    flex-wrap: nowrap;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  body[data-oh-my-jing] [data-slot="conversation.header"] header [data-conversation-tabs] {
    flex: 0 1 auto;
    min-width: 0;
    flex-wrap: nowrap;
    gap: 24px;
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-x: contain;
    touch-action: pan-x;
    scroll-snap-type: x proximity;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }
  body[data-oh-my-jing] [data-slot="conversation.header"] header [data-conversation-tabs]::-webkit-scrollbar {
    display: none;
  }
  body[data-oh-my-jing] [data-slot="conversation.header"] header [data-conversation-tabs] > [role="tab"] {
    --dsh-tab-hit-inline: 0px;
    flex: 0 0 auto;
    margin-left: 0;
    margin-right: 0;
    padding: 8px 0 9px;
    min-height: 36px;
    white-space: nowrap;
    scroll-snap-align: start;
  }
  body[data-oh-my-jing] [data-slot="conversation.header"] header [data-conversation-tabs] > [role="tab"]::after {
    bottom: 0;
  }
}

/* Question card on phones: scroll the whole card as one surface, keep the
   footer reachable, and float the two-button action cluster into the title
   padding only when the header is pure actions (no eyebrow, no status span). */
@media (max-width: 560px), (orientation: landscape) and (max-height: 480px) {
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)) {
    position: relative;
    overflow-x: hidden !important;
    overflow-y: auto !important;
    overscroll-behavior: contain;
    touch-action: pan-y pinch-zoom;
    scrollbar-width: none;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled))::-webkit-scrollbar {
    display: none;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)) > [data-question-scroll] {
    flex: 0 0 auto !important;
    min-width: 0;
    overflow: visible !important;
    overscroll-behavior: auto;
    overflow-wrap: anywhere;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)) > footer {
    position: sticky;
    bottom: 0;
    z-index: 1;
    background: var(--dsw-specific-input-major);
    box-shadow: 0 -1px 0 var(--dsh-jing-question-divider);
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)) [data-question-scroll] > div:first-child {
    padding-left: 12px;
    padding-right: 48px;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)) :is([data-option-row], [data-dsh-jing-question-custom]) {
    overflow-wrap: anywhere;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)) [data-option-row] > button[role] {
    gap: 10px;
    padding: 9px 12px;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)) [data-option-row] > button[aria-expanded] {
    right: 12px;
    bottom: 10px;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)) [data-dsh-jing-question-custom]:not([data-dsh-jing-question-custom="free"]) {
    padding: 9px 12px;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)) :is([role="radiogroup"], [role="group"]) > [data-dsh-jing-question-custom="free"] {
    margin: 10px 12px;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)):not(:has(> header span)):not(:has(> header > div + div)) > header {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 2;
    display: block;
    margin: 0;
    padding: 0;
    background: transparent;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)):not(:has(> header span)):not(:has(> header > div + div)) > header > div {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)):not(:has(> header span)):not(:has(> header > div + div)) > header button {
    position: relative;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)):not(:has(> header span)):not(:has(> header > div + div)) > header button::after {
    content: '';
    position: absolute;
    /* 24px visual -> 44px hit box while keeping the 8px card inset from
       widening the surface's horizontal scroll range (8px top/right, 12px
       bottom/left). */
    inset: -8px -8px -12px -12px;
    border-radius: 999px;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)):not(:has(> header span)):not(:has(> header > div + div)) [data-question-scroll] > div:first-child {
    padding-right: 72px;
  }
  /* The expand button joins the floating header, so the title copy keeps a
     wider right inset only on cards that actually carry the button. */
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-surface]:not(:has(> header.dsh-jing-question-titled)):not(:has(> header span)):not(:has(> header > div + div)):has(> header [data-dsh-jing-question-expand]) [data-question-scroll] > div:first-child {
    padding-right: 104px;
  }
  /* Manual fullscreen: the flow item keeps its place in the transcript and its
     original height, while the surface lifts into the band between the
     conversation header and the composer seat. */
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-expand] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: relative;
    width: 24px;
    height: 24px;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--dsw-alias-label-secondary);
    cursor: pointer;
    flex: 0 0 auto;
    -webkit-tap-highlight-color: transparent;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-expand] svg {
    display: block;
    width: 16px;
    height: 16px;
    pointer-events: none;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-expand][aria-expanded="true"] .dsh-jing-question-full-enter-icon {
    display: none;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-expand]:not([aria-expanded="true"]) .dsh-jing-question-full-exit-icon {
    display: none;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] [data-dsh-jing-question-expand]::after {
    content: '';
    position: absolute;
    inset: -10px;
    border-radius: 999px;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] .dsh-jing-question-flow-item[data-dsh-jing-question-full] > [data-dsh-jing-question-surface] {
    position: fixed;
    top: var(--dsh-jing-question-full-top, 0px);
    left: var(--dsh-jing-question-full-left, 0px);
    width: var(--dsh-jing-question-full-width, 100vw);
    height: var(--dsh-jing-question-full-height, 0px);
    max-height: none !important;
    box-sizing: border-box;
    margin: 0;
    z-index: 10;
  }
  body[data-oh-my-jing][data-dsh-jing-question-card] .dsh-jing-question-flow-item[data-dsh-jing-question-full] > [data-dsh-jing-question-surface] > [data-question-scroll] {
    flex: 1 0 auto !important;
  }
}

/* Mobile viewport, safe areas and selection chrome (second batch 9/10/14). */
@media (pointer: coarse) {
  body[data-dsh-jing-safe-area] {
    --dsh-frame-overlay-top: calc(env(safe-area-inset-top, 0px) + 12px);
  }
  body[data-dsh-jing-safe-area] [data-slot="root"] > div {
    box-sizing: border-box;
    padding-top: env(safe-area-inset-top, 0px);
    padding-right: env(safe-area-inset-right, 0px);
    /* Bottom inset lives on the composer seat instead of the frame, so the
       seat's transparent/backdrop-blur surface and the conversation gradient
       cover the strip to the screen edge (no flat band underneath). */
    padding-bottom: 0;
    padding-left: env(safe-area-inset-left, 0px);
  }
  /* Drawer sidebar and the floating opener sit outside the frame content box. */
  body[data-dsh-jing-safe-area] [data-sidebar-drawer] [data-slot="sidebar"] > div {
    box-sizing: border-box;
    padding-top: calc(6px + env(safe-area-inset-top, 0px));
    padding-bottom: calc(6px + env(safe-area-inset-bottom, 0px));
    padding-left: calc(8px + env(safe-area-inset-left, 0px));
  }
  body[data-dsh-jing-safe-area] [data-slot="root"] > div[data-sidebar-drawer] > [data-shell-leading] {
    top: calc(11px + env(safe-area-inset-top, 0px));
    left: calc(12px + env(safe-area-inset-left, 0px));
  }
  body[data-dsh-jing-safe-area] [data-sidebar-right-panel="fullscreen"] {
    --dsh-sidebar-right-panel-width: calc(100vw - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px) + 1px) !important;
    padding-bottom: min(env(safe-area-inset-bottom, 0px), 16px);
  }
  @media (max-width: 560px) {
    body[data-oh-my-jing][data-dsh-jing-safe-area] [data-conversation-content]:is([data-conversation-variant="main"], [data-conversation-variant="embedded"])[data-content-phase="active"] [data-composer-seat] {
      padding-bottom: calc(min(16px, env(safe-area-inset-bottom, 0px)) + max(0px, calc(8px - env(safe-area-inset-bottom, 0px))));
    }
  }
  /* The seat now carries the capped env(bottom) too. Shrink the composer-gap
     padding against raw env so with a large real inset the total gap is the
     16px cap instead of stacking the preference. */
  body[data-oh-my-jing][data-dsh-jing-composer-scope][data-dsh-jing-safe-area] [data-dsh-jing-composer-root="conversation"] {
    padding-bottom: max(0px, calc(8px + var(--dsh-jing-composer-gap-px, 4px) - max(8px, env(safe-area-inset-bottom, 0px)))) !important;
  }
  @media (orientation: landscape) and (max-height: 480px) {
    body[data-oh-my-jing][data-dsh-jing-safe-area] [data-conversation-content]:is([data-conversation-variant="main"], [data-conversation-variant="embedded"])[data-content-phase="active"] [data-composer-seat] {
      padding-bottom: calc(min(16px, env(safe-area-inset-bottom, 0px)) + max(0px, calc(8px - env(safe-area-inset-bottom, 0px))));
    }
  }
  body[data-oh-my-jing][data-dsh-jing-safe-area]::before {
    top: env(safe-area-inset-top, 0px);
  }
  @media (max-width: 767px) {
    body[data-dsh-jing-safe-area] [role="presentation"]:has(> [data-shortcut-modal="settings"]) {
      box-sizing: border-box;
      padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
    }
  }
  @media (min-width: 768px) {
    body[data-dsh-jing-safe-area] [data-shortcut-modal="settings"] {
      max-width: calc(100vw - 2 * max(24px, env(safe-area-inset-left, 0px), env(safe-area-inset-right, 0px)));
    }
  }
  body[data-dsh-jing-safe-area] [role="presentation"]:has(> [role="dialog"][aria-modal="true"]):not(:has(> [data-shortcut-modal="settings"])) {
    padding-top: max(24px, calc(env(safe-area-inset-top, 0px) + 12px));
    padding-right: max(24px, env(safe-area-inset-right, 0px));
    padding-bottom: max(24px, env(safe-area-inset-bottom, 0px));
    padding-left: max(24px, env(safe-area-inset-left, 0px));
  }
  /* Visible band follows the soft keyboard; frame is fixed so offsetTop pans
     the shell with the visual viewport without trapping fixed descendants. */
  body[data-dsh-jing-vv] [data-slot="root"] > div {
    position: fixed;
    inset: var(--dsh-jing-vv-top, 0px) 0 auto 0;
    height: var(--dsh-jing-vv-height, 100%) !important;
  }
  html:has(> body[data-dsh-jing-vv]),
  body[data-dsh-jing-vv] {
    height: 100%;
    overflow: hidden;
    overscroll-behavior: none;
  }
  @media (max-width: 767px) {
    body[data-dsh-jing-vv] [role="presentation"]:has(> [data-shortcut-modal="settings"]) {
      position: fixed;
      top: var(--dsh-jing-vv-top, 0px);
      left: 0;
      right: 0;
      bottom: auto;
      height: var(--dsh-jing-vv-height, 100%);
    }
  }
  html[data-dsh-jing-selecting] body[data-oh-my-jing] [data-slot="conversation.header"] header,
  html[data-dsh-jing-selecting] body[data-oh-my-jing] [data-slot="root"] > div[data-sidebar-drawer] > [data-shell-leading] {
    pointer-events: none !important;
  }
}

/* On-device debug HUD (only mounted when the hash flag is present; see testing guide). */
body[data-oh-my-jing] .dsh-jing-debug-hud {
  position: fixed;
  z-index: 2147483000;
  top: calc(var(--dsh-jing-vv-top, 0px) + env(safe-area-inset-top, 0px) + 8px);
  left: 8px;
  right: auto;
  max-width: min(64vw, 280px);
  max-height: min(58vh, calc(var(--dsh-jing-vv-height, 100vh) - 24px));
  overflow: auto;
  box-sizing: border-box;
  padding: 36px 10px 10px;
  border-radius: 10px;
  background: rgba(0, 0, 0, .82);
  color: #fff;
  font: 11px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  pointer-events: auto;
  -webkit-user-select: text;
  user-select: text;
  -webkit-tap-highlight-color: transparent;
}
body[data-oh-my-jing] .dsh-jing-debug-hud-text { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; }
body[data-oh-my-jing] .dsh-jing-debug-hud-close {
  position: absolute;
  top: 6px;
  right: 6px;
  height: 26px;
  padding: 0 8px;
  border: 1px solid rgba(255, 255, 255, .35);
  border-radius: 6px;
  background: transparent;
  color: #fff;
  font: inherit;
}
/* Photo lightbox zoom/pan enhancement (host portal, structure-matched). */
body[data-oh-my-jing] [data-dsh-jing-lightbox] { touch-action: none; overscroll-behavior: contain; }
body[data-oh-my-jing] [data-dsh-jing-lightbox] [class*="_stage"] { touch-action: none; }
body[data-oh-my-jing] [data-dsh-jing-lightbox] img[class*="_image"] { transform-origin: center center; will-change: transform; -webkit-user-select: none; user-select: none; -webkit-user-drag: none; touch-action: none; }
body[data-oh-my-jing] [data-dsh-jing-lightbox][data-dsh-jing-lightbox-zoomed] img[class*="_image"] { cursor: grab; }
body[data-oh-my-jing] [data-dsh-jing-lightbox] [class*="_stage"] > button[class*="_close"]::after { content: ''; position: absolute; inset: -4px; border-radius: 999px; }
body[data-oh-my-jing][data-dsh-jing-vv] [data-dsh-jing-lightbox] { top: var(--dsh-jing-vv-top, 0px); bottom: auto; height: var(--dsh-jing-vv-height, 100dvh); }
@media (max-width: 560px), (orientation: landscape) and (max-height: 480px) {
  body[data-oh-my-jing] [data-dsh-jing-lightbox] [class*="_stage"] {
    padding: calc(12px + env(safe-area-inset-top, 0px)) calc(12px + env(safe-area-inset-right, 0px)) calc(12px + env(safe-area-inset-bottom, 0px)) calc(12px + env(safe-area-inset-left, 0px));
  }
  body[data-oh-my-jing] [data-dsh-jing-lightbox] [class*="_stage"] > button[class*="_close"] {
    top: calc(12px + env(safe-area-inset-top, 0px));
    right: calc(12px + env(safe-area-inset-right, 0px));
  }
}

`
    const CARET_STYLE = `
body[data-oh-my-jing] [data-composer-input][data-dsh-jing-caret],
body[data-oh-my-jing] textarea[data-dsh-jing-caret] {
  caret-color: transparent;
}
body[data-oh-my-jing] [data-dsh-jing-caret-host] {
  position: relative;
}
body[data-oh-my-jing] [data-dsh-jing-caret-layer][data-dsh-jing-caret-layer] {
  position: absolute;
  top: 0;
  left: 0;
  grid-area: auto;
  box-sizing: content-box;
  width: 2px;
  min-width: 0;
  max-width: none;
  min-height: 0;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 1px;
  visibility: hidden;
  pointer-events: none;
  background: var(--dsh-jing-caret-color, var(--dsw-alias-state-business-primary, currentColor));
  transition: transform var(--dsh-design-motion-caret-slide) var(--dsh-design-motion-caret-ease);
}
body[data-oh-my-jing] [data-dsh-jing-caret-layer][data-dsh-jing-caret-layer][data-dsh-jing-caret-shape="block"] {
  border-radius: 2px;
  filter: opacity(0.72);
}
body[data-oh-my-jing][data-dsh-jing-caret-tone="brand"] :is([data-composer-input], [data-composer-seat] textarea, [data-dsh-jing-question-surface] textarea):not([data-dsh-jing-caret]) {
  caret-color: var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary, currentColor));
}
body[data-oh-my-jing][data-dsh-jing-caret-tone="warm"] :is([data-composer-input], [data-composer-seat] textarea, [data-dsh-jing-question-surface] textarea):not([data-dsh-jing-caret]) {
  caret-color: var(--dsw-alias-state-warn-label, currentColor);
}
body[data-oh-my-jing][data-dsh-jing-caret-tone="secondary"] :is([data-composer-input], [data-composer-seat] textarea, [data-dsh-jing-question-surface] textarea):not([data-dsh-jing-caret]) {
  caret-color: var(--dsw-alias-label-secondary, currentColor);
}
body[data-oh-my-jing] [data-dsh-jing-caret-layer][data-dsh-jing-caret-layer][data-dsh-jing-caret-visible] {
  visibility: visible;
  will-change: transform;
  animation: dsh-jing-caret-blink var(--dsh-design-motion-caret-blink) var(--dsh-design-motion-caret-blink-timing) infinite;
}
@keyframes dsh-jing-caret-blink {
  50% { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  body[data-oh-my-jing] [data-dsh-jing-caret-layer][data-dsh-jing-caret-layer] {
    transition: none;
    animation: none;
  }
}
`
    const MASCOT_STYLE = `
body[data-oh-my-jing] .dsh-jing-mascot {
  position: fixed;
  z-index: 18;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
  transition: opacity 120ms ease;
}
body[data-oh-my-jing] .dsh-jing-mascot canvas {
  display: block;
  width: auto;
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
}
body[data-oh-my-jing] .dsh-jing-mascot canvas:active { cursor: grabbing; }
body[data-oh-my-jing][data-dsh-jing-mascot] [data-dsh-jing-composer-status] {
  padding-right: min(38vw, 240px);
}
@media (max-width: 768px), (orientation: landscape) and (max-height: 480px) {
  body[data-oh-my-jing] .dsh-jing-mascot { display: none !important; }
  body[data-oh-my-jing][data-dsh-jing-mascot] [data-dsh-jing-composer-status] { padding-right: 2px; padding-left: 10px; }
}
`
    const MASCOT_SETTINGS_STYLE = `
.dsh-jing-mascot-panel { padding-bottom: 4px; }
.dsh-jing-mascot-note {
  margin: 0;
  padding: 12px 0 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-jing-mascot-import-buttons { display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end; }
.dsh-jing-mascot-button {
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  padding: 5px 10px;
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
  white-space: nowrap;
}
@media (hover: hover) {
  .dsh-jing-mascot-button:hover:not(:disabled) { border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-border-selected)); }
}
.dsh-jing-mascot-button[data-primary] {
  border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-border-selected));
  color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link));
}
.dsh-jing-mascot-button:disabled { opacity: 0.45; cursor: default; }
.dsh-jing-mascot-file { display: none; }
.dsh-jing-mascot-status { margin: 0; padding: 0 0 10px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-jing-mascot-status[data-error] { color: var(--dsw-alias-state-warn-label); }
.dsh-jing-mascot-empty { margin: 0; padding: 12px 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); border-top: 0.5px solid var(--dsw-alias-border-l2); }
.dsh-jing-mascot-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.dsh-jing-mascot-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
  min-width: 0;
}
.dsh-jing-mascot-avatar {
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 8px;
  object-fit: contain;
  background: var(--dsw-alias-bg-layer-2);
}
.dsh-jing-mascot-avatar-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--dsw-alias-label-secondary);
  font-size: 18px;
}
.dsh-jing-mascot-info { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dsh-jing-mascot-name { font-size: 13px; line-height: 20px; font-weight: 500; color: var(--dsw-alias-label-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-jing-mascot-meta { font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-jing-mascot-item-actions { flex: none; display: flex; gap: 6px; }
`
    const SETTINGS_STYLE = `/* Settings page: rendered in Settings and on the Plugins detail page. */
.dsh-jing-settings { display: flex; flex-direction: column; gap: 20px; width: 100%; min-width: 0; padding: 8px 0; box-sizing: border-box; color: var(--dsw-alias-label-primary); font-family: var(--dsw-font-family); }
.dsh-jing-settings-head { display: flex; flex-direction: column; gap: 4px; }
.dsh-jing-settings-title { margin: 0; font-size: 18px; line-height: 28px; font-weight: 500; }
.dsh-jing-settings-desc { margin: 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.dsh-jing-settings-banner { padding: 10px 12px; border-radius: 10px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-warn-label); background: color-mix(in srgb, var(--dsw-alias-state-warn-label) 14%, transparent); }
.dsh-jing-settings-tabs { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding-bottom: 10px; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.dsh-jing-settings-tab { appearance: none; border: 1px solid transparent; border-radius: 8px; padding: 6px 12px; background: transparent; color: var(--dsw-alias-label-secondary); font-family: inherit; font-size: 13px; line-height: 20px; cursor: pointer; }
@media (hover: hover) {
  .dsh-jing-settings-tab:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
}
.dsh-jing-settings-tab[aria-selected="true"] { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.dsh-jing-settings-group[hidden] { display: none !important; }
.dsh-jing-settings-group { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.dsh-jing-settings-group-title { margin: 0; font-size: 13px; line-height: 22px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.dsh-jing-settings-card { min-width: 0; padding: var(--dsh-design-settings-card-padding); border: var(--dsh-design-settings-card-border) solid var(--dsw-alias-settings-card-stroke); border-radius: var(--dsh-design-settings-card-radius); background: var(--dsw-alias-settings-card-fill); }
.dsh-jing-settings-card-top,
.dsh-jing-settings-row { display: flex; align-items: center; gap: var(--dsh-design-settings-row-gap); padding: var(--dsh-design-settings-row-padding); min-width: 0; }
.dsh-jing-settings-card-top { border-bottom: var(--dsh-design-settings-card-border) solid var(--dsw-alias-border-l2); }
.dsh-jing-settings-row + .dsh-jing-settings-row { border-top: var(--dsh-design-settings-card-border) solid var(--dsw-alias-border-l2); }
.dsh-jing-settings-row-sub .dsh-jing-settings-row-text { padding-left: 14px; }
.dsh-jing-settings-row-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dsh-jing-settings-row-title { font-size: var(--dsh-design-settings-title-size); line-height: var(--dsh-design-settings-title-line); font-weight: var(--dsh-design-settings-title-weight); color: var(--dsw-alias-label-primary); }
.dsh-jing-settings-row-desc { font-size: var(--dsh-design-settings-desc-size); line-height: var(--dsh-design-settings-desc-line); color: var(--dsw-alias-label-secondary); }
.dsh-jing-settings-row-control { flex: none; display: flex; align-items: center; }
.dsh-jing-settings-row[data-disabled] .dsh-jing-settings-row-text,
.dsh-jing-settings-row[data-disabled] .dsh-jing-settings-row-control { opacity: var(--dsh-design-settings-disabled-opacity); }
.dsh-jing-settings-foot { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }
.dsh-jing-settings-palettes { display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; }
.dsh-jing-settings-palette-desc { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-jing-palette-options { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; }
.dsh-jing-palette { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; padding: 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 13px; line-height: 20px; text-align: left; cursor: pointer; transition: background-color 140ms ease, border-color 140ms ease; }
@media (hover: hover) {
  .dsh-jing-palette:hover { background: var(--dsw-alias-interactive-bg-hover); }
}
.dsh-jing-palette[data-active] { border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 1px var(--dsw-alias-state-business-primary); }
.dsh-jing-palette:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
.dsh-jing-palette-swatches { display: flex; gap: 4px; }
.dsh-jing-palette-swatch { width: 16px; height: 16px; border-radius: 50%; border: 0.5px solid var(--dsw-alias-border-l3); box-sizing: border-box; }
.dsh-jing-palette-name { font-weight: 500; }
.dsh-jing-switch { position: relative; flex: none; width: 38px; height: 22px; padding: 0; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 999px; background: var(--dsw-alias-bg-layer-2); cursor: pointer; transition: background-color 160ms ease, border-color 160ms ease; }
.dsh-jing-switch[data-checked] { background: var(--dsw-alias-link, #3464a4); border-color: transparent; }
.dsh-jing-switch-thumb { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--dsw-alias-bg-base, #fff); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2); transition: transform 160ms cubic-bezier(0.22, 0.61, 0.36, 1); }
.dsh-jing-switch[data-checked] .dsh-jing-switch-thumb { transform: translateX(16px); }
.dsh-jing-switch:disabled, .dsh-jing-segment-option:disabled { cursor: default; }
.dsh-jing-switch:disabled { opacity: 0.45; }
.dsh-jing-switch:focus-visible, .dsh-jing-segment-option:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary, #0e7490)); outline-offset: 2px; }
.dsh-jing-segment { display: inline-flex; flex-wrap: wrap; justify-content: flex-end; gap: 2px; padding: 2px; border-radius: 8px; background: var(--dsw-alias-bg-layer-2); border: 0.5px solid var(--dsw-alias-border-l2); }
.dsh-jing-segment-option { padding: 3px 10px; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); font-family: inherit; font-size: 12px; line-height: 18px; cursor: pointer; white-space: nowrap; }
.dsh-jing-segment-option[data-active] { background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08); }
.dsh-jing-segment-option:disabled { opacity: 0.55; }
.dsh-jing-palette:disabled { opacity: 0.45; cursor: default; }
@media (hover: hover) {
  .dsh-jing-palette:disabled:hover { background: var(--dsw-alias-bg-layer-1); }
}
.dsh-jing-palette-options > * { min-width: 0; }
.dsh-jing-palette-card { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.dsh-jing-palette-card .dsh-jing-palette { width: 100%; box-sizing: border-box; }
.dsh-jing-palette-badge { font-size: 11px; line-height: 16px; padding: 0 6px; border-radius: 999px; border: 1px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); }
.dsh-jing-palette-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.dsh-jing-theme-button { min-height: 28px; padding: 0 10px; border-radius: 7px; border: 1px solid var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; line-height: 18px; cursor: pointer; }
@media (hover: hover) {
  .dsh-jing-theme-button:hover { background: var(--dsw-alias-interactive-bg-hover); }
}
.dsh-jing-theme-button:disabled { opacity: 0.45; cursor: default; }
.dsh-jing-theme-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 4px; }
.dsh-jing-theme-editor { display: flex; flex-direction: column; gap: 8px; min-width: 0; padding: 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
.dsh-jing-theme-editor-title { font-size: 13px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.dsh-jing-theme-editor textarea { width: 100%; min-height: 180px; box-sizing: border-box; resize: vertical; padding: 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: var(--dsh-jing-font-code, var(--dsw-font-mono, ui-monospace, monospace)); font-size: 12px; line-height: 18px; }
.dsh-jing-theme-editor-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.dsh-jing-theme-error { color: var(--dsw-alias-state-error-primary, var(--dsw-alias-state-error-label)); font-size: 12px; line-height: 18px; overflow-wrap: anywhere; }
.dsh-jing-theme-notice { color: var(--dsw-alias-state-success-primary, var(--dsw-alias-state-business-primary)); font-size: 12px; line-height: 18px; overflow-wrap: anywhere; }
.dsh-jing-theme-missing { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 10px; border: 1px solid var(--dsw-alias-state-warn-primary, var(--dsw-alias-border-l2)); border-radius: 8px; color: var(--dsw-alias-state-warn-label); font-size: 12px; line-height: 18px; overflow-wrap: anywhere; }
.dsh-jing-theme-editor-tabs { display: inline-flex; gap: 4px; align-self: flex-start; padding: 2px; border-radius: 8px; background: var(--dsw-alias-bg-base); border: 1px solid var(--dsw-alias-border-l2); }
.dsh-jing-theme-editor-tab { border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; line-height: 18px; padding: 3px 10px; cursor: pointer; }
.dsh-jing-theme-editor-tab[aria-selected="true"] { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dsh-jing-theme-editor-tab:disabled { opacity: 0.45; cursor: default; }
.dsh-jing-theme-form { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.dsh-jing-theme-form-subtitle { margin: 4px 0 0; font-size: 12px; line-height: 18px; font-weight: 500; color: var(--dsw-alias-label-secondary); }
.dsh-jing-theme-field-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 6px 10px; min-width: 0; }
.dsh-jing-theme-field { display: flex; flex-direction: column; gap: 3px; min-width: 0; color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 18px; }
.dsh-jing-theme-field-wide { grid-column: 1 / -1; }
.dsh-jing-theme-field-label { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; overflow-wrap: anywhere; }
.dsh-jing-theme-input { width: 100%; min-width: 0; box-sizing: border-box; height: 28px; padding: 0 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; }
.dsh-jing-theme-number-wrap { display: flex; align-items: center; gap: 4px; min-width: 0; }
.dsh-jing-theme-number-wrap .dsh-jing-theme-input { flex: 1 1 auto; min-width: 0; }
.dsh-jing-theme-color { width: 34px; min-width: 34px; height: 28px; padding: 2px; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-base); cursor: pointer; }
.dsh-jing-theme-array { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.dsh-jing-theme-array-row { display: flex; align-items: center; gap: 4px; min-width: 0; }
.dsh-jing-theme-array-row .dsh-jing-theme-input { flex: 1 1 auto; min-width: 0; }
.dsh-jing-theme-reset { flex: none; min-width: 24px; height: 24px; padding: 0 5px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; line-height: 16px; cursor: pointer; }
.dsh-jing-theme-reset:disabled { opacity: 0.4; cursor: default; }
.dsh-jing-theme-base-colors { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.dsh-jing-theme-design-groups { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.dsh-jing-theme-design-group { border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); min-width: 0; }
.dsh-jing-theme-design-summary { cursor: pointer; padding: 6px 8px; display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-primary); }
.dsh-jing-theme-design-count { color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dsh-jing-theme-design-body { display: flex; flex-direction: column; gap: 8px; padding: 8px; border-top: 1px solid var(--dsw-alias-border-l2); min-width: 0; }
.dsh-jing-theme-design-subgroup { display: flex; flex-direction: column; gap: 6px; padding-left: 8px; border-left: 1px solid var(--dsw-alias-border-l2); min-width: 0; }
.dsh-jing-theme-design-subgroup-header { display: flex; align-items: center; gap: 6px; min-width: 0; }
.dsh-jing-theme-design-child { min-width: 0; }
.dsh-jing-theme-editor .dsh-jing-theme-custom-css { min-height: 130px; font-family: var(--dsh-jing-font-code, var(--dsw-font-mono, ui-monospace, monospace)); }
.dsh-jing-settings-card-top[data-disabled] .dsh-jing-settings-row-text,
.dsh-jing-settings-card-top[data-disabled] .dsh-jing-settings-row-control { opacity: 0.45; }
.dsh-jing-font-input { width: 220px; max-width: 46vw; height: 30px; padding: 4px 10px; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12px; line-height: 18px; }
.dsh-jing-font-input::placeholder { color: var(--dsw-alias-label-tertiary); }
.dsh-jing-font-input:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary)); outline-offset: 1px; border-color: var(--dsw-alias-border-selected); }
.dsh-jing-font-input:disabled { opacity: 0.45; }
.dsh-jing-font-preview { display: flex; flex-direction: column; gap: 4px; padding: 2px 0 14px; border-top: 0.5px solid var(--dsw-alias-border-l2); }
.dsh-jing-font-preview-prose { font-size: 14px; line-height: 22px; color: var(--dsw-alias-label-primary); }
.dsh-jing-font-preview-code { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-jing-activity-config { display: flex; flex-direction: column; min-width: 0; padding-bottom: 14px; }
.dsh-jing-activity-row { display: flex; flex-wrap: nowrap; align-items: center; gap: 8px; padding: 10px 0; border-top: 0.5px solid var(--dsw-alias-border-l2); min-width: 0; }
.dsh-jing-activity-row .dsh-jing-activity-source-name { flex: 0 1 150px; }
.dsh-jing-activity-row .dsh-jing-activity-input { flex: 1 1 0; min-width: 70px; max-width: none; }
.dsh-jing-activity-row .dsh-jing-activity-select-wrap { flex: 0 0 104px; min-width: 0; }
.dsh-jing-activity-row:first-of-type { border-top: 0; }
.dsh-jing-activity-source-name { flex: 0 1 170px; min-width: 0; padding: 4px 8px; border-radius: 6px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-family: var(--ds-font-family-code, var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)); font-size: 12px; line-height: 18px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-jing-activity-input { flex: 1 1 140px; min-width: 100px; max-width: 220px; height: 30px; padding: 4px 9px; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12px; line-height: 18px; }
.dsh-jing-activity-input::placeholder { color: var(--dsw-alias-label-tertiary); }
.dsh-jing-activity-input:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary)); outline-offset: 1px; border-color: var(--dsw-alias-border-selected); }
.dsh-jing-activity-select-wrap { position: relative; display: inline-flex; align-items: center; flex: 0 1 130px; min-width: 100px; }
.dsh-jing-activity-select { width: 100%; height: 30px; padding: 4px 30px 4px 8px; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12px; line-height: 18px; appearance: none; -webkit-appearance: none; }
.dsh-jing-activity-select-chevron { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); display: inline-flex; align-items: center; justify-content: center; color: var(--dsw-alias-label-secondary); pointer-events: none; }
.dsh-jing-activity-add { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding-top: 10px; border-top: 0.5px solid var(--dsw-alias-border-l2); }
.dsh-jing-activity-button { height: 30px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 18px; cursor: pointer; white-space: nowrap; }
@media (hover: hover) {
  .dsh-jing-activity-button:hover { border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-border-selected)); }
}
.dsh-jing-activity-remove { flex: none; width: 32px; min-width: 32px; padding: 0; display: inline-flex; align-items: center; justify-content: center; color: var(--dsw-alias-label-secondary); }
@media (hover: hover) {
  .dsh-jing-activity-remove:hover { color: var(--dsw-alias-state-error-primary, var(--dsw-alias-state-warn-label)); }
}
.dsh-jing-activity-button[data-primary] { border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-border-selected)); color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link)); }
.dsh-jing-activity-empty, .dsh-jing-activity-error { margin: 0; padding: 4px 0 10px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-jing-activity-error { color: var(--dsw-alias-state-error-primary, var(--dsw-alias-state-warn-label)); }
.dsh-jing-activity-legend { padding: 12px 0 4px; border-top: 0.5px solid var(--dsw-alias-border-l2); }
.dsh-jing-activity-rules { display: flex; flex-direction: column; gap: 8px; margin-top: 14px; padding-top: 4px; }
.dsh-jing-activity-rule-add { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding-top: 10px; border-top: 0.5px solid var(--dsw-alias-border-l2); }
.dsh-jing-activity-rule-add .dsh-jing-activity-input { flex: 1 1 160px; max-width: 220px; }
.dsh-jing-focus-editor { display: flex; flex-direction: column; gap: 8px; padding: 12px 0 14px; border-top: 0.5px solid var(--dsw-alias-border-l2); min-width: 0; }
.dsh-jing-focus-editor[data-disabled] { opacity: 0.45; }
.dsh-jing-focus-head { display: flex; flex-direction: column; gap: 2px; }
.dsh-jing-focus-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.dsh-jing-focus-chip { display: inline-flex; align-items: center; gap: 2px; padding: 2px 4px 2px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-family: var(--ds-font-family-code, var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)); font-size: 12px; line-height: 20px; }
.dsh-jing-focus-chip button { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; }
@media (hover: hover) {
  .dsh-jing-focus-chip button:hover:not(:disabled) { color: var(--dsw-alias-state-error-primary, var(--dsw-alias-state-warn-label)); }
}
.dsh-jing-focus-empty { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-jing-focus-add { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.dsh-jing-activity-button:disabled { opacity: 0.45; cursor: default; }
@media (pointer: coarse) {
  .dsh-jing-theme-input,
  .dsh-jing-theme-editor textarea,
  .dsh-jing-activity-input,
  .dsh-jing-activity-select,
  .dsh-jing-font-input {
    font-size: max(16px, var(--dsh-content-font-size, 14px));
  }
  .dsh-jing-theme-editor textarea { line-height: 24px; }
}
@media (max-width: 560px), (orientation: landscape) and (max-height: 480px) {
  .dsh-jing-settings-tab { display: inline-flex; align-items: center; min-height: 40px; padding: 8px 14px; }
  .dsh-jing-segment-option { min-height: 40px; padding: 0 12px; }
  .dsh-jing-theme-button { min-height: 40px; padding: 0 14px; }
  .dsh-jing-theme-editor-tab { min-height: 40px; padding: 8px 12px; }
  .dsh-jing-activity-button { height: 40px; padding: 0 14px; }
  .dsh-jing-theme-input, .dsh-jing-activity-input, .dsh-jing-activity-select, .dsh-jing-font-input { height: 40px; }
  .dsh-jing-theme-color { width: 44px; min-width: 44px; height: 40px; }
  .dsh-jing-activity-remove { width: 40px; min-width: 40px; height: 40px; }
  .dsh-jing-mascot-button { min-height: 40px; }
  .dsh-jing-activity-row { flex-wrap: wrap; }
  /* Rows wrap their control below the copy when the control (wide segmented
     options, import buttons) leaves no readable room on 320–390px phones. */
  .dsh-jing-settings-row,
  .dsh-jing-settings-card-top { flex-wrap: wrap; row-gap: 8px; }
  .dsh-jing-settings-row-text { flex: 1 1 100px; min-width: 100px; }
  .dsh-jing-settings-row-control { flex: 0 1 auto; min-width: 0; max-width: 100%; margin-left: auto; }
  .dsh-jing-settings-row-control > .dsh-jing-segment { max-width: 100%; min-width: 0; }
  /* Hit-area expansion keeps the visual size while reaching touch size. */
  .dsh-jing-theme-reset, .dsh-jing-focus-chip button { position: relative; }
  .dsh-jing-theme-reset::after { content: ''; position: absolute; inset: -8px -4px; }
  .dsh-jing-focus-chip button::after { content: ''; position: absolute; inset: -8px -5px; }
  .dsh-jing-switch::after { content: ''; position: absolute; inset: -10px -4px; }
}
@media (max-width: 360px) {
  .dsh-jing-segment-option { padding-inline: 8px; }
}
`

    const SETTINGS_NS = 'oh-my-jing'
    const SETTINGS_TEXT = {
      zh: {
        nav: 'Oh My Jing',
        settingsTabList: '设置分类',
        settingsTabAppearance: '外观',
        settingsTabChat: '聊天与输入',
        settingsTabExtras: '扩展',
        title: '主题设置',
        desc: '主题的配色与聊天区动效设置，改动即时生效。',
        motionGroup: '聊天区动效',
        motionGroupDesc: '滚动、折叠、文字淡入与发送气泡的动效。',
        chatAnimations: '启用聊天区动效',
        chatAnimationsDesc: '关闭后聊天区保持宿主默认的静态表现。',
        reasoningTitle: '思考内容显示',
        reasoningDesc: '运行中思考文字的展示方式。',
        reasoningStepped: '两行步进',
        reasoningContinuous: '逐字跟随',
        reasoningCollapsed: '保持折叠',
        chatRevealTitle: '新文字淡入',
        chatRevealDesc: '流式回答里新到的字先淡后实。',
        chatSendTitle: '消息气泡动画',
        chatSendDesc: '发送后用户消息气泡是否播放入场动画。',
        messageEnterTitle: '入场方式',
        messageEnterDesc: '发送气泡的入场方式。',
        messageEnterFlight: '从输入框飞上来',
        messageEnterGrow: '在原地长出来',
        readingGroup: '阅读与滚动',
        processRowsTitle: '过程行布局',
        processRowsDesc: '展开的过程组（思考 / 工具行）用宿主平铺列表，还是收进带分隔线的单列卡片。',
        processRowsFlat: '平铺',
        processRowsColumn: '单列',
        runningColorTitle: '运行状态颜色',
        runningColorDesc: '运行行的动态图标与文字共用一种颜色，默认为主题的发送按钮色。',
        runningColorBrand: '发送按钮色',
        runningColorLink: '链接色',
        runningColorWarm: '暖金色',
        runningColorSecondary: '次文字',
        caretMotionTitle: '光标动画',
        caretMotionDesc: '输入或移动光标时平滑跟随；选「直接跳到」使用浏览器原生光标。',
        caretMotionSlide: '跟随滑动',
        caretMotionJump: '直接跳到',
        caretShapeTitle: '光标形状',
        caretShapeDesc: '竖线，或覆盖当前字符的方块光标（仅跟随滑动时生效）。',
        caretShapeLine: '竖线',
        caretShapeBlock: '方块',
        caretColorTitle: '光标颜色',
        caretColorDesc: '跟随输入框原生光标色，或使用当前配色的发送按钮色、暖金色、次文字；关闭光标滑动时也能改变原生光标颜色。',
        caretColorNative: '跟随原生',
        caretColorBrand: '发送按钮色',
        caretColorWarm: '暖金色',
        caretColorSecondary: '次文字',
        mascotGroup: '桌面角色',
        monitorGroup: '系统监控',
        monitorEnabledTitle: '启用系统监控',
        monitorEnabledDesc: '默认关闭。打开后在「对话 / 轨迹」旁显示「系统监控」tab，并在左侧栏底部显示不可点击的迷你状态条；关闭后隐藏入口并停止监控轮询，后台采集在空闲后自动暂停。',
        monitorJournalTitle: '启用 journalctl 日志',
        monitorJournalDesc: '默认关闭。打开后查询并显示 journalctl 最近 30 行日志。需要运行 DSH 的系统用户属于 systemd-journal 或 adm 组，才能看到完整的系统日志；未加入时只显示当前用户日志（journalctl --user）。关闭后不查询日志，也不显示日志卡片。',
        monitorFocusTitle: '关注的服务前缀',
        monitorFocusDesc: '按服务名前缀筛选默认显示的系统服务（如 docker、ssh）；配置后可用「显示全部系统服务」临时展开。留空时显示全部 active/failed 系统服务。',
        monitorFocusPlaceholder: '服务名前缀',
        monitorFocusEmpty: '未配置关注前缀，当前显示全部活动系统服务。',
        monitorFocusInvalid: '前缀不能为空或重复。',
        monitorFocusMax: '最多配置 32 个服务前缀。',
        monitorFocusRemove: '移除',
        activityGroup: '补充信息',
        debugGroup: '调试',
        debugHudTitle: '显示调试读数',
        debugHudDesc: '在页面左上方显示视口、安全区与布局读数浮层，仅用于手机排障；关闭即移除（也可用 #oh-my-jing-debug 临时打开）。',
        activitySourcesTitle: '来源显示配置',
        activitySourcesDesc: '补充信息按 source 自动分组。这里可为 source 配置分组显示的标签和图标；未配置的 source 直接显示来源名，并使用首条条目的图标（item.icon，缺失回退 bolt）。',
        activitySourceName: '来源 source',
        activitySourceLabel: '显示标签',
        activitySourceIcon: '图标',
        activitySourceAdd: '添加来源',
        activitySourceRemove: '移除',
        activitySourceEmpty: '还没有配置来源，当前所有来源按「来源名（条数）」显示。',
        activitySourceInvalid: '请填写不重复的来源名。',
        activityIconRulesTitle: '工具图标规则',
        activityIconRulesDesc: '按条目 text 的首段工具名匹配图标；支持精确名称或以 * 结尾的前缀匹配，按列表顺序先匹配先生效。分组 auto 图标与未指定 item.icon 的子条目使用这里的规则，仍未匹配回退闪电。',
        activityIconRuleMatch: '工具名',
        activityIconRulePlaceholder: '工具名或前缀*',
        activityIconRuleAdd: '添加规则',
        activityIconRuleInvalid: '工具名规则不能为空、重复或包含多个 *。',
        activityIconRuleMax: '最多配置 32 条工具图标规则。',
        activityIconAuto: '自动',
        activityIconSparkle: '星芒',
        activityIconTerminal: '终端',
        activityIconFile: '文件',
        activityIconMemory: '记忆',
        activityIconWeb: '网页',
        activityIconBolt: '闪电',
        mascotNotice: '只做本地角色包导入，不内置任何角色素材。导入的图片与音频保存在本机 DSH 数据目录，按包内 LICENSE 和来源许可使用；第三方角色包请自行遵守其来源许可与署名要求。',
        mascotEnabledTitle: '启用桌面角色',
        mascotEnabledDesc: '在输入卡上方右侧显示所选角色包，随运行状态和点击、拖拽切换动作。',
        mascotHeightTitle: '角色大小',
        mascotHeightDesc: '调整桌面角色的显示高度。',
        mascotHeightSmall: '小',
        mascotHeightMedium: '中',
        mascotHeightLarge: '大',
        mascotSoundTitle: '动作音效',
        mascotSoundDesc: '切换动作时播放角色包自带的音轨（浏览器可能要求先点击页面）。',
        mascotImportTitle: '本地角色包',
        mascotImportDesc: '支持导入目录或 ZIP：第三方角色包目录与标准 manifest/actions 包。一次只导入一个角色包；640×360 等大尺寸动作会在导入时转成小图集。',
        mascotImportDir: '导入目录',
        mascotImportZip: '导入 ZIP',
        mascotImporting: '正在处理角色包…',
        mascotConverting: '正在转换动作',
        mascotPreparing: '正在读取动作',
        mascotUploading: '正在上传角色包…',
        mascotEmpty: '还没有导入角色包。',
        mascotActive: '使用中',
        mascotUse: '使用',
        mascotStop: '停用',
        mascotRemove: '移除',
        mascotRemoving: '正在移除…',
        mascotLicense: '含 LICENSE',
        mascotRemoved: '已移除角色包',
        mascotImported: '已导入角色包',
        mascotRemoveConfirm: '移除角色包「{name}」？已导入的文件会从本机数据目录删除。',
        mascotRefresh: '刷新列表',
        questionCardTitle: '重绘提问卡片',
        questionCardDesc: '把模型提问卡片重绘为卡片样式并移到对话末尾；已回答的提问块同步重绘。',
        answerAnchorTitle: '回答首行定位',
        answerAnchorDesc: '回答开始生成时把首行对齐到对话区顶部并留出小间距；滚动后自动释放。',
        foot: '设置保存在 Host，改动即时生效。',
        peerBanner: '检测到 dsh-chat-ux 已启用：聊天区动效与输入框光标动画由它接管，下面的相关开关暂不生效。',
        themeGroup: '主题外观',
        applyTheme: '应用主题',
        applyThemeDesc: '关闭后不应用配色、皮肤与聊天增强，恢复 DSH 默认外观。',
        paletteGroup: '配色方案',
        paletteGroupDesc: '主题的整体配色，切换即时生效。',
        themeImport: '导入 JSON',
        themeExport: '导出当前主题',
        themeCopy: '复制为自定义',
        themeEdit: '编辑主题',
        themeDelete: '删除',
        themeCustomBadge: '自定义',
        themeJsonTitleImport: '导入主题 JSON',
        themeJsonTitleCopy: '复制为自定义主题',
        themeJsonTitleEdit: '编辑主题',
        themeJsonDesc: '粘贴或编辑裸主题 JSON；保存前校验；customCss 仅外部主题支持（CSS @scope 依赖浏览器能力）。',
        themeCustomCssUnsupported: '当前浏览器不支持 CSS @scope，customCss 未生效；其余主题样式仍已应用。',
        themeFormView: '表单',
        themeJsonView: 'JSON',
        themeResetField: '恢复默认',
        themeResetGroup: '恢复本组默认',
        themeRemoveItem: '移除',
        themeAddItem: '添加',
        themeFieldId: '主题 id',
        themeFieldNameZh: '名称（中文）',
        themeFieldNameEn: '名称（English）',
        themeFieldSwatch: '色板',
        themeFieldSeeds: '种子色',
        themeFieldBaseColors: '明暗基础色',
        themeFieldCustomCss: '自定义 CSS',
        themeFieldDesign: 'Design 参数',
        themeCustomCssHint: 'customCss 会包在 @scope 当前主题根内（排除设置页）；仅建议本地使用，非法内容不会应用。',
        themeStylesJsonHint: 'styles（线绘/气泡/代码块变量等）请用 JSON 视图编辑；字体仍在「字体」组设置。',
        themePreviewDisabled: '主题总开关已关闭：可以编辑/保存，但实时预览已暂停。',
        themeDockHint: 'dock 色阶 / 阈值数组必须严格递增，statToneColors 长度不少于最长阈值列表。',
        'themeDesignGroup.codeBlock': '代码块',
        'themeDesignGroup.thinking': '思考流',
        'themeDesignGroup.bubble': '用户气泡',
        'themeDesignGroup.glass': '玻璃与面板',
        'themeDesignGroup.shape': '形状',
        'themeDesignGroup.runningRow': '运行行',
        'themeDesignGroup.sessionActivity': '补充信息',
        'themeDesignGroup.dock': '底栏',
        'themeDesignGroup.settings': '设置页',
        'themeDesignGroup.motion': '动效',
        themeJsonPlaceholder: '粘贴主题 JSON…',
        themeJsonSave: '保存并应用',
        themeJsonCancel: '取消',
        themeSaved: '已保存主题：{name}',
        themeChooseFile: '选择 JSON 文件',
        themeDeleted: '已删除主题：{name}',
        themeExported: '已导出主题：{name}',
        themeDeleteConfirm: '删除自定义主题「{name}」？',
        themeMissing: '未找到主题「{id}」，当前使用默认主题。',
        themeUseDefault: '使用默认主题',
        'themeErr.invalid-json': 'JSON 解析失败',
        'themeErr.invalid-custom-css': 'customCss 包含不安全的 CSS 语法或内容。',
        'themeErr.custom-css-too-large': 'customCss 超过 64 KiB 限制。',
        'themeErr.custom-css-unsupported': 'customCss 仅支持外部主题；若宿主尚未重启到支持 customCss 的版本，请重启 DSH 后再保存。',
        'themeErr.reserved-id': '该主题 id 与内置主题或保留名冲突，请改名。',
        'themeErr.theme-exists': '已存在同 id 的自定义主题，请改名或编辑现有主题。',
        'themeErr.id-mismatch': '主题 id 与正在编辑的主题不一致。',
        'themeErr.not-found': '主题不存在，可能已被删除。',
        'themeErr.invalid-theme': '主题内容不符合主题 schema。',
        'themeErr.theme-too-large': '主题文件超过 256 KiB 限制。',
        'themeErr.too-many-themes': '自定义主题数量已达上限。',
        'themeErr.generic': '主题操作失败，请检查 JSON 与 id。',
        'themeErr.theme-not-found': '主题不存在，可能已被删除。',
        'themeErr.payload-too-large': '请求内容超过 256 KiB 限制。',
        'themeErr.invalid-svg': '主题中的 SVG 数据不安全。',
        'themeErr.invalid-style': '主题样式值不安全或格式不合法。',
        'themeErr.invalid-name': '主题名称不合法。',
        'themeErr.invalid-design': '主题 design 覆盖值不合法。',
        'themeErr.forbidden-key': '主题 JSON 包含被禁止的键。',
        'themeErr.invalid-id': '主题 id 格式不合法。',
        'themeErr.unsupported-schema': '主题 schemaVersion 不受支持。',
        'themeErr.invalid-envelope': '主题 envelope 格式不合法。',
        'themeErr.request-aborted': '请求中断，请重试。',
        'themeErr.unsupported-media-type': '请求内容类型不受支持。',
        'themeErr.method-not-allowed': '请求方法不受支持。',
        'themeErr.forbidden': '没有操作主题的权限。',
        'themeErr.theme-error': '主题操作失败。',
        fontGroup: '字体',
        fontGroupDesc: '正文、界面与代码的字体选择；自定义字体名用逗号分隔，优先于字体方案。',
        fontSchemeTitle: '字体风格',
        fontSchemeDesc: '正文与标题的字体方案（默认内置 Sarasa Mono SC）；界面和代码保持各自字体栈，可用下方自定义覆盖。',
        fontProseTitle: '正文字体',
        fontProseDesc: '回答与思考正文优先使用的字体；清空跟随上方字体风格（默认内置 Sarasa Mono SC）。',
        fontUiTitle: '界面字体',
        fontUiDesc: '菜单、侧栏、输入框等界面文字优先使用的字体；清空恢复内置默认 Noto Sans SC。',
        fontCodeTitle: '代码字体',
        fontCodeDesc: '代码块与行内代码优先使用的字体；清空恢复内置默认 Fira Code。',
        fontInputPlaceholder: '如：LXGW WenKai, Georgia',
        fontPreviewProse: '深海寻鲸 · The quick brown fox 0123',
        fontPreviewCode: 'const jing = 42; // 代码字体预览',
        composerGroup: '输入框',
        composerGroupDesc: '重绘输入框外观与底部间距；不改动输入、粘贴与草稿内容。',
        composerScopeTitle: '重绘范围',
        composerScopeDesc: '选择在首页、对话页还是两处应用输入框重绘。',
        composerScopeOff: '关闭',
        composerScopeHero: '仅首页',
        composerScopeConversation: '仅对话',
        composerScopeAll: '全部',
        composerBottomGapTitle: '底部间距',
        composerBottomGapDesc: '对话页输入框与窗口底部之间的留白。',
        composerGapCompact: '紧凑',
        composerGapTheme: '默认',
        composerGapRoomy: '宽松',
        mobileEnterTitle: '手机回车换行',
        mobileEnterDesc: '触屏设备的软键盘上按回车改为插入换行而不是发送；发送请点发送按钮（Ctrl/Cmd+Enter 仍可发送）。',
        mobileMoreAria: '更多会话信息',
        mobileSheetClose: '关闭',
        sessionJumpLabel: '消息跳转',
        sessionJumpPrev: '上一条消息',
        sessionJumpNext: '下一条消息',
        sessionJumpTop: '回到顶部',
        sessionJumpBottom: '回到底部',
        mobileStatsTitle: '会话信息',
        mobileStatsEmpty: '暂无统计数据',
        mobileStatTurns: '轮次',
        mobileStatSteps: '步骤',
        mobileStatSpeed: '生成速度',
        mobileStatTokens: 'Token 总计',
        mobileStatCacheHit: '缓存命中',
        mobileStatContext: '上下文占用',
        mobileStatBreakdown: '上下文组成',
        mobileStatsSystem: '系统',
        mobileStatsTools: '工具',
        mobileStatsMessages: '对话',
        mobileMessageActionsTitle: '回答操作',
        mobileProcessSummaryPrefix: '处理过程 · ',
        mobileProcessSummarySuffix: ' 步',
        mobileSettingsBack: '返回设置',
        mobileGroupOn: '已开启',
        mobileGroupOff: '已关闭',
        mobileUnsavedCloseConfirm: '有未保存的主题修改，确定关闭设置？',
      },
      en: {
        nav: 'Oh My Jing',
        settingsTabList: 'Settings categories',
        settingsTabAppearance: 'Appearance',
        settingsTabChat: 'Chat & input',
        settingsTabExtras: 'Extensions',
        title: 'Theme settings',
        desc: 'Colour scheme and chat-area animation preferences for the whale theme. Changes apply immediately.',
        motionGroup: 'Chat-area animation',
        motionGroupDesc: 'Scrolling, folding, text fade and message entrance motion.',
        chatAnimations: 'Enable chat-area animations',
        chatAnimationsDesc: 'When off, the chat area keeps the host’s default static behaviour.',
        reasoningTitle: 'Reasoning display',
        reasoningDesc: 'How running reasoning text is shown.',
        reasoningStepped: 'Two-line steps',
        reasoningContinuous: 'As it arrives',
        reasoningCollapsed: 'Keep collapsed',
        chatRevealTitle: 'New-text fade',
        chatRevealDesc: 'New characters in a streaming reply fade in.',
        chatSendTitle: 'Message bubble animation',
        chatSendDesc: 'Whether a sent user message plays an entrance animation.',
        messageEnterTitle: 'Entrance',
        messageEnterDesc: 'How the sent bubble enters.',
        messageEnterFlight: 'Flies up from the composer',
        messageEnterGrow: 'Grows into place',
        readingGroup: 'Reading & scrolling',
        processRowsTitle: 'Process row layout',
        processRowsDesc: 'Expanded process groups (thinking / tool rows) use the host flat list or a framed single-column card with dividers.',
        processRowsFlat: 'Flat',
        processRowsColumn: 'Column',
        runningColorTitle: 'Running status colour',
        runningColorDesc: 'Animated icon and text of the running line share one colour, defaulting to the theme’s send-button colour.',
        runningColorBrand: 'Send button',
        runningColorLink: 'Link',
        runningColorWarm: 'Warm gold',
        runningColorSecondary: 'Secondary',
        caretMotionTitle: 'Caret motion',
        caretMotionDesc: 'Glide smoothly while typing or moving the caret; “Jumps ahead” keeps the native browser caret.',
        caretMotionSlide: 'Glides along',
        caretMotionJump: 'Jumps ahead',
        caretShapeTitle: 'Caret shape',
        caretShapeDesc: 'Line, or a block covering the current character (only with caret motion on).',
        caretShapeLine: 'Line',
        caretShapeBlock: 'Block',
        caretColorTitle: 'Caret colour',
        caretColorDesc: 'Keep the native caret colour, or use the active palette send-button, warm, or secondary ink; also applies to the native caret when motion is off.',
        caretColorNative: 'Native',
        caretColorBrand: 'Send button',
        caretColorWarm: 'Warm',
        caretColorSecondary: 'Secondary',
        mascotGroup: 'Desktop mascot',
        monitorGroup: 'System Monitor',
        monitorEnabledTitle: 'Enable System Monitor',
        monitorEnabledDesc: 'Off by default. When enabled, show the System Monitor tab next to Chat / Trajectory and the non-clickable mini status in the sidebar footer. When off, the entries are hidden and monitor polling stops; background sampling pauses after it goes idle.',
        monitorJournalTitle: 'Enable journalctl logs',
        monitorJournalDesc: 'Off by default. When enabled, query and show the last 30 lines from journalctl. The system user running DSH must belong to the systemd-journal or adm group to read the full system journal; otherwise only the current user journal (journalctl --user) is shown. When off, logs are neither queried nor displayed.',
        monitorFocusTitle: 'Service focus prefixes',
        monitorFocusDesc: 'Filter the default active system-service list by name prefix (for example docker, ssh); when configured, "Show all system services" temporarily expands it. Empty shows all active/failed system services.',
        monitorFocusPlaceholder: 'Service name prefix',
        monitorFocusEmpty: 'No focus prefixes; showing all active system services.',
        monitorFocusInvalid: 'Prefix cannot be empty or duplicated.',
        monitorFocusMax: 'At most 32 service prefixes.',
        monitorFocusRemove: 'Remove',
        activityGroup: 'Supplemental activity',
        debugGroup: 'Debug',
        debugHudTitle: 'Show debug readings',
        debugHudDesc: 'Show a viewport, safe-area and layout readings overlay at the top-left for mobile troubleshooting; switch off to remove it (the #oh-my-jing-debug hash also opens it temporarily).',
        activitySourcesTitle: 'Source display config',
        activitySourcesDesc: 'Supplemental activity groups by source. Set a display label and icon per source; unconfigured sources use the source name and the first item\'s icon (item.icon, falling back to bolt).',
        activitySourceName: 'Source',
        activitySourceLabel: 'Display label',
        activitySourceIcon: 'Icon',
        activitySourceAdd: 'Add source',
        activitySourceRemove: 'Remove',
        activitySourceEmpty: 'No sources configured yet; groups show "source (N)".',
        activitySourceInvalid: 'Enter a unique source name.',
        activityIconRulesTitle: 'Tool icon rules',
        activityIconRulesDesc: 'Match the first segment of item.text as a tool name; exact names or prefixes ending with * are supported, first matching rule wins. Group auto icons and child items without item.icon use these rules; unmatched fall back to bolt.',
        activityIconRuleMatch: 'Tool name',
        activityIconRulePlaceholder: 'tool name or prefix*',
        activityIconRuleAdd: 'Add rule',
        activityIconRuleInvalid: 'Tool name rule cannot be empty, duplicated, or contain multiple * characters.',
        activityIconRuleMax: 'At most 32 tool icon rules.',
        activityIconAuto: 'Auto',
        activityIconSparkle: 'Sparkle',
        activityIconTerminal: 'Terminal',
        activityIconFile: 'File',
        activityIconMemory: 'Memory',
        activityIconWeb: 'Web',
        activityIconBolt: 'Bolt',
        mascotNotice: 'Local packs only; no character artwork is bundled. Imported images and audio stay in the local DSH data directory and remain under their own LICENSE/source terms. For third-party packs, follow their own license, attribution and share-alike terms.',
        mascotEnabledTitle: 'Enable desktop mascot',
        mascotEnabledDesc: 'Show the selected pack above the right side of the composer and switch actions with running state, clicks and drags.',
        mascotHeightTitle: 'Mascot size',
        mascotHeightDesc: 'Display height of the desktop mascot.',
        mascotHeightSmall: 'Small',
        mascotHeightMedium: 'Medium',
        mascotHeightLarge: 'Large',
        mascotSoundTitle: 'Action audio',
        mascotSoundDesc: 'Play the pack audio track when switching actions (the browser may require a click first).',
        mascotImportTitle: 'Local packs',
        mascotImportDesc: 'Import a directory or ZIP: third-party pack folders and standard manifest/actions packs. One pack per import; large 640×360 sheets are converted to compact atlases while importing.',
        mascotImportDir: 'Import folder',
        mascotImportZip: 'Import ZIP',
        mascotImporting: 'Processing pack…',
        mascotConverting: 'Converting action',
        mascotPreparing: 'Preparing action',
        mascotUploading: 'Uploading pack…',
        mascotEmpty: 'No local packs imported yet.',
        mascotActive: 'In use',
        mascotUse: 'Use',
        mascotStop: 'Stop',
        mascotRemove: 'Remove',
        mascotRemoving: 'Removing…',
        mascotLicense: 'Has LICENSE',
        mascotRemoved: 'Pack removed',
        mascotImported: 'Pack imported',
        mascotRemoveConfirm: 'Remove mascot pack "{name}"? Imported files will be deleted from the local data directory.',
        mascotRefresh: 'Refresh list',
        questionCardTitle: 'Question card restyle',
        questionCardDesc: 'Restyle model question cards and place them at the end of the conversation; answered question blocks are restyled too.',
        answerAnchorTitle: "Anchor at the answer's first line",
        answerAnchorDesc: 'Align the first line of the answer below the top bar with a small gap when generation begins; scrolling releases it.',
        foot: 'Saved in this browser. Changes apply immediately.',
        peerBanner: 'dsh-chat-ux is enabled: it takes over chat-area motion and the composer caret, so those switches below have no effect.',
        themeGroup: 'Theme',
        applyTheme: 'Apply theme',
        applyThemeDesc: 'When off, no palette, skin or chat enhancements are applied; DSH’s default appearance returns.',
        paletteGroup: 'Colour scheme',
        paletteGroupDesc: 'Overall colour scheme of the theme; switching applies immediately.',
        themeImport: 'Import JSON',
        themeExport: 'Export current theme',
        themeCopy: 'Copy as custom',
        themeEdit: 'Edit theme',
        themeDelete: 'Delete',
        themeCustomBadge: 'Custom',
        themeJsonTitleImport: 'Import theme JSON',
        themeJsonTitleCopy: 'Copy as custom theme',
        themeJsonTitleEdit: 'Edit theme',
        themeJsonDesc: 'Paste or edit a bare theme JSON object; it is validated before saving. customCss is external-theme only (requires CSS @scope support).',
        themeCustomCssUnsupported: 'This browser does not support CSS @scope, so customCss is not applied; the rest of the theme is active.',
        themeFormView: 'Form',
        themeJsonView: 'JSON',
        themeResetField: 'Reset to default',
        themeResetGroup: 'Reset group',
        themeRemoveItem: 'Remove',
        themeAddItem: 'Add',
        themeFieldId: 'Theme id',
        themeFieldNameZh: 'Name (Chinese)',
        themeFieldNameEn: 'Name (English)',
        themeFieldSwatch: 'Swatches',
        themeFieldSeeds: 'Seed colours',
        themeFieldBaseColors: 'Light/dark base colours',
        themeFieldCustomCss: 'Custom CSS',
        themeFieldDesign: 'Design values',
        themeCustomCssHint: 'customCss is wrapped in @scope for the active theme and excludes the settings page; use locally only, invalid input is ignored.',
        themeStylesJsonHint: 'Edit styles (line art/bubble/code variables) in the JSON view; fonts remain in the Fonts group.',
        themePreviewDisabled: 'Theme master switch is off: editing/saving works, live preview is paused.',
        themeDockHint: 'Dock stops/thresholds must be strictly increasing and statToneColors must cover the longest threshold list.',
        'themeDesignGroup.codeBlock': 'Code blocks',
        'themeDesignGroup.thinking': 'Thinking stream',
        'themeDesignGroup.bubble': 'User bubble',
        'themeDesignGroup.glass': 'Glass & panels',
        'themeDesignGroup.shape': 'Shape',
        'themeDesignGroup.runningRow': 'Running row',
        'themeDesignGroup.sessionActivity': 'Supplemental activity',
        'themeDesignGroup.dock': 'Composer dock',
        'themeDesignGroup.settings': 'Settings page',
        'themeDesignGroup.motion': 'Motion',
        themeJsonPlaceholder: 'Paste theme JSON…',
        themeJsonSave: 'Save and apply',
        themeJsonCancel: 'Cancel',
        themeSaved: 'Theme saved: {name}',
        themeChooseFile: 'Choose JSON file',
        themeDeleted: 'Theme deleted: {name}',
        themeExported: 'Theme exported: {name}',
        themeDeleteConfirm: 'Delete custom theme "{name}"?',
        themeMissing: 'Theme "{id}" was not found; the default theme is in use.',
        themeUseDefault: 'Use default theme',
        'themeErr.invalid-json': 'Invalid JSON',
        'themeErr.invalid-custom-css': 'customCss contains unsafe or invalid CSS.',
        'themeErr.custom-css-too-large': 'customCss exceeds the 64 KiB limit.',
        'themeErr.custom-css-unsupported': 'customCss is only supported for external themes; if DSH has not been restarted to a version that supports customCss, restart it and save again.',
        'themeErr.reserved-id': 'This theme id conflicts with a built-in theme or reserved name; choose another id.',
        'themeErr.theme-exists': 'A custom theme with this id already exists; rename it or edit the existing theme.',
        'themeErr.id-mismatch': 'Theme id does not match the theme being edited.',
        'themeErr.not-found': 'Theme not found; it may have been deleted.',
        'themeErr.invalid-theme': 'Theme content does not match the theme schema.',
        'themeErr.theme-too-large': 'Theme file exceeds the 256 KiB limit.',
        'themeErr.too-many-themes': 'The custom theme limit has been reached.',
        'themeErr.generic': 'Theme operation failed; check the JSON and id.',
        'themeErr.theme-not-found': 'Theme not found; it may have been deleted.',
        'themeErr.payload-too-large': 'Request body exceeds the 256 KiB limit.',
        'themeErr.invalid-svg': 'The theme contains unsafe SVG data.',
        'themeErr.invalid-style': 'A theme style value is unsafe or invalid.',
        'themeErr.invalid-name': 'The theme name is invalid.',
        'themeErr.invalid-design': 'A theme design override is invalid.',
        'themeErr.forbidden-key': 'The theme JSON contains a forbidden key.',
        'themeErr.invalid-id': 'The theme id format is invalid.',
        'themeErr.unsupported-schema': 'The theme schemaVersion is unsupported.',
        'themeErr.invalid-envelope': 'The theme envelope is invalid.',
        'themeErr.request-aborted': 'The request was aborted; try again.',
        'themeErr.unsupported-media-type': 'The request content type is unsupported.',
        'themeErr.method-not-allowed': 'The request method is unsupported.',
        'themeErr.forbidden': 'No permission to operate on themes.',
        'themeErr.theme-error': 'Theme operation failed.',
        fontGroup: 'Fonts',
        fontGroupDesc: 'Fonts for prose, interface and code; comma-separated family names take priority over the font scheme.',
        fontSchemeTitle: 'Font scheme',
        fontSchemeDesc: 'Font scheme for prose and headings (default built-in Sarasa Mono SC); interface and code keep their own stacks unless overridden below.',
        fontProseTitle: 'Prose font',
        fontProseDesc: 'Families preferred for answers and reasoning prose; empty follows the font scheme above (default built-in Sarasa Mono SC).',
        fontUiTitle: 'Interface font',
        fontUiDesc: 'Families preferred for menus, sidebar and inputs; empty restores the built-in default Noto Sans SC.',
        fontCodeTitle: 'Code font',
        fontCodeDesc: 'Families preferred for code blocks and inline code; empty restores the built-in default Fira Code.',
        fontInputPlaceholder: 'e.g. LXGW WenKai, Georgia',
        fontPreviewProse: 'Deep Sapphire · The quick brown fox 0123',
        fontPreviewCode: 'const jing = 42; // code font preview',
        composerGroup: 'Composer',
        composerGroupDesc: 'Restyle the composer card and its bottom gap; typing, paste and drafts are untouched.',
        composerScopeTitle: 'Restyle scope',
        composerScopeDesc: 'Apply the composer restyle on the home screen, in conversations, or both.',
        composerScopeOff: 'Off',
        composerScopeHero: 'Home only',
        composerScopeConversation: 'Conversation only',
        composerScopeAll: 'All',
        composerBottomGapTitle: 'Bottom gap',
        composerBottomGapDesc: 'Space between the conversation composer and the bottom edge.',
        composerGapCompact: 'Compact',
        composerGapTheme: 'Default',
        composerGapRoomy: 'Roomy',
        mobileEnterTitle: 'Enter inserts newline on phones',
        mobileEnterDesc: 'On touch devices, Enter in the soft keyboard inserts a line break instead of sending; use the send button (Ctrl/Cmd+Enter still sends).',
        mobileMoreAria: 'More conversation info',
        mobileSheetClose: 'Close',
        sessionJumpLabel: 'Jump between messages',
        sessionJumpPrev: 'Previous message',
        sessionJumpNext: 'Next message',
        sessionJumpTop: 'Back to top',
        sessionJumpBottom: 'Back to bottom',
        mobileStatsTitle: 'Session info',
        mobileStatsEmpty: 'No statistics yet',
        mobileStatTurns: 'Turns',
        mobileStatSteps: 'Steps',
        mobileStatSpeed: 'Speed',
        mobileStatTokens: 'Token total',
        mobileStatCacheHit: 'Cache hit',
        mobileStatContext: 'Context use',
        mobileStatBreakdown: 'Context breakdown',
        mobileStatsSystem: 'System',
        mobileStatsTools: 'Tools',
        mobileStatsMessages: 'Messages',
        mobileMessageActionsTitle: 'Answer actions',
        mobileProcessSummaryPrefix: 'Process · ',
        mobileProcessSummarySuffix: ' steps',
        mobileSettingsBack: 'Back to settings',
        mobileGroupOn: 'On',
        mobileGroupOff: 'Off',
        mobileUnsavedCloseConfirm: 'Unsaved theme changes will be lost. Close settings?',
      },
    }

    const THEME_SETTINGS_TEXT = (() => {
      const localizedName = (entry, lang) => {
        const name = entry?.name
        if (typeof name === 'string') return name
        if (name !== null && typeof name === 'object') return name[lang] ?? name.en ?? name.zh ?? entry?.id ?? ''
        return entry?.id ?? ''
      }
      const out = {}
      for (const lang of Object.keys(SETTINGS_TEXT)) {
        const entries = { ...(SETTINGS_TEXT[lang] ?? {}) }
        for (const theme of THEME_LIST) entries[`palette.${theme.id}`] = localizedName(theme, lang)
        for (const scheme of FONT_SCHEMES) entries[`fontScheme.${scheme.id}`] = localizedName(scheme, lang)
        out[lang] = entries
      }
      return out
    })()

    const MASCOT_PACK_ID = /^[a-z0-9][a-z0-9_-]{0,47}$/
    const MASCOT_MAX_TOTAL = 448 * 1024 * 1024
    const MASCOT_MAX_ENTRY = 12 * 1024 * 1024
    const MASCOT_MAP_STATES = [
      'idle', 'extra', 'waiting', 'thinking', 'writing', 'preparing', 'read', 'write', 'edit',
      'terminal', 'search', 'web', 'tool', 'typing', 'music', 'building', 'assisting', 'conducting',
      'compacting', 'notification', 'happy', 'error', 'sleeping', 'waking', 'poke-left', 'poke-right',
      'tickle', 'drag', 'landing', 'input',
    ]
    const MASCOT_MAP_STATE_SET = new Set(MASCOT_MAP_STATES)
    const mascotRouteUrl = (params) => {
      const url = new URL('oh-my-jing/mascots', document.baseURI)
      if (params) {
        for (const [key, value] of Object.entries(params)) {
          if (value !== undefined && value !== null) url.searchParams.set(key, String(value))
        }
      }
      return url.href
    }
    const mascotJsonRequest = async (params, init) => {
      const response = await fetch(mascotRouteUrl(params), { credentials: 'same-origin', ...init })
      let payload = null
      try { payload = await response.json() } catch {}
      if (!response.ok || payload === null || payload.ok !== true) {
        let message = payload && typeof payload.error === 'string' ? payload.error : `角色包请求失败（${response.status}）`
        if (response.status === 404 && payload === null) {
          message = '角色包服务未加载（404）：请重启 DSH 宿主进程加载新的 index.js，再刷新页面（仅刷新页面只会更新客户端）'
        }
        throw new Error(message)
      }
      return payload
    }
    const fetchMascotCatalogue = () => mascotJsonRequest({})
    const fetchMascotPack = async (id, rev) => {
      const payload = await mascotJsonRequest({ id, rev })
      return payload.pack
    }
    const deleteMascotPack = async (id, rev) => {
      const payload = await mascotJsonRequest({ id, rev }, { method: 'DELETE' })
      return payload
    }
    const mascotFileUrl = (id, rev, file, options = {}) => mascotRouteUrl({
      id, rev, file, ...(options.sound ? { sound: '1' } : {}),
    })

    const mascotDecodeText = (bytes) => new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    const mascotSafePath = (raw) => {
      const value = String(raw || '').replace(/\\/g, '/')
      if (value === '' || /[\0-\x1f:]/.test(value)) throw new Error(`角色包路径无效：${raw}`)
      const parts = value.split('/')
      if (parts.some(part => part === '' || part === '.' || part === '..')) throw new Error(`角色包路径无效：${raw}`)
      return value
    }
    const mascotInvalidZipName = (bytes, flags) => {
      if ((flags & 0x800) !== 0) {
        try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes) } catch {}
      }
      try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes) } catch {
        return new TextDecoder('gb18030').decode(bytes)
      }
    }
    const mascotZipEntries = (buffer) => {
      if (!(buffer instanceof ArrayBuffer) || buffer.byteLength < 22 || buffer.byteLength > MASCOT_MAX_TOTAL) {
        throw new Error('ZIP 文件过大或无效（上限 448 MiB）')
      }
      const view = new DataView(buffer)
      let eocd = -1
      const min = Math.max(0, buffer.byteLength - 65558)
      for (let i = buffer.byteLength - 22; i >= min; i -= 1) {
        if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break }
      }
      if (eocd < 0) throw new Error('不是有效的 ZIP 文件')
      const disk = view.getUint16(eocd + 4, true)
      const cdDisk = view.getUint16(eocd + 6, true)
      const countDisk = view.getUint16(eocd + 8, true)
      const countTotal = view.getUint16(eocd + 10, true)
      const cdSize = view.getUint32(eocd + 12, true)
      const cdOffset = view.getUint32(eocd + 16, true)
      if (disk !== 0 || cdDisk !== 0 || countDisk !== countTotal) throw new Error('不支持分卷 ZIP')
      if (countTotal === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) throw new Error('暂不支持 ZIP64，请改用目录导入')
      if (countTotal > 1100) throw new Error('角色包文件过多（上限 1100）')
      if (cdOffset + cdSize > buffer.byteLength) throw new Error('ZIP 目录损坏')
      const entries = new Map()
      const lower = new Set()
      let cursor = cdOffset
      let totalUncompressed = 0
      for (let index = 0; index < countTotal; index += 1) {
        if (cursor + 46 > buffer.byteLength || view.getUint32(cursor, true) !== 0x02014b50) throw new Error('ZIP 目录损坏')
        const flags = view.getUint16(cursor + 8, true)
        const method = view.getUint16(cursor + 10, true)
        const crc = view.getUint32(cursor + 16, true)
        const compressedSize = view.getUint32(cursor + 20, true)
        const size = view.getUint32(cursor + 24, true)
        const nameLen = view.getUint16(cursor + 28, true)
        const extraLen = view.getUint16(cursor + 30, true)
        const commentLen = view.getUint16(cursor + 32, true)
        const localOffset = view.getUint32(cursor + 42, true)
        if (cursor + 46 + nameLen + extraLen + commentLen > buffer.byteLength) throw new Error('ZIP 目录损坏')
        const nameBytes = new Uint8Array(buffer, cursor + 46, nameLen)
        cursor += 46 + nameLen + extraLen + commentLen
        let name = mascotInvalidZipName(nameBytes, flags)
        if (name.endsWith('/') || name.endsWith('\\')) continue
        name = mascotSafePath(name)
        if (flags & 0x1) throw new Error('不支持加密 ZIP')
        if (method !== 0 && method !== 8) throw new Error('ZIP 使用了不支持的压缩方式')
        if (size > MASCOT_MAX_ENTRY) throw new Error(`角色包单文件超过 12 MiB：${name}`)
        if (compressedSize > MASCOT_MAX_TOTAL) throw new Error('ZIP 条目过大')
        totalUncompressed += size
        if (totalUncompressed > MASCOT_MAX_TOTAL) throw new Error('角色包解压后超过 448 MiB')
        const canonical = name.normalize('NFC').toLowerCase()
        if (lower.has(canonical)) throw new Error(`角色包包含重复文件：${name}`)
        lower.add(canonical)
        entries.set(name, { name, flags, method, crc, compressedSize, size, localOffset })
      }
      const inflate = async (bytes) => {
        const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
        const reader = stream.getReader()
        const chunks = []
        let total = 0
        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            total += value.byteLength
            if (total > MASCOT_MAX_ENTRY) {
              await reader.cancel()
              throw new Error('ZIP 条目解压后超过 12 MiB')
            }
            chunks.push(value)
          }
        } finally { try { reader.releaseLock() } catch {} }
        const out = new Uint8Array(total)
        let offset = 0
        for (const chunk of chunks) { out.set(chunk, offset); offset += chunk.byteLength }
        return out
      }
      const read = async (name) => {
        const entry = entries.get(name)
        if (!entry) throw new Error(`角色包缺少文件：${name}`)
        if (entry.localOffset + 30 > buffer.byteLength || view.getUint32(entry.localOffset, true) !== 0x04034b50) {
          throw new Error('ZIP 本地头损坏')
        }
        const ln = view.getUint16(entry.localOffset + 26, true)
        const le = view.getUint16(entry.localOffset + 28, true)
        const start = entry.localOffset + 30 + ln + le
        if (start + entry.compressedSize > buffer.byteLength) throw new Error('ZIP 数据损坏')
        const data = new Uint8Array(buffer, start, entry.compressedSize)
        const bytes = entry.method === 0 ? data.slice() : await inflate(data)
        if (bytes.byteLength > MASCOT_MAX_ENTRY) throw new Error(`角色包单文件超过 12 MiB：${name}`)
        return bytes
      }
      const paths = [...entries.keys()]
      return {
        paths,
        has: (name) => entries.has(name),
        size: (name) => entries.get(name)?.size ?? 0,
        read,
        blob: async (name, type) => new Blob([await read(name)], { type }),
      }
    }
    const mascotDirectoryEntries = (fileList) => {
      const files = Array.from(fileList || [])
      if (files.length > 1100) throw new Error('角色包文件过多（上限 1100）')
      const entries = new Map()
      const lower = new Set()
      let total = 0
      for (const file of files) {
        const raw = file.webkitRelativePath || file.name
        const name = mascotSafePath(raw)
        if (name.endsWith('/')) continue
        if (file.size > MASCOT_MAX_ENTRY) throw new Error(`角色包单文件超过 12 MiB：${name}`)
        total += file.size
        if (total > MASCOT_MAX_TOTAL) throw new Error('角色包超过 448 MiB')
        const canonical = name.normalize('NFC').toLowerCase()
        if (lower.has(canonical)) throw new Error(`角色包包含重复文件：${name}`)
        lower.add(canonical)
        entries.set(name, file)
      }
      const paths = [...entries.keys()]
      return {
        paths,
        has: (name) => entries.has(name),
        size: (name) => entries.get(name)?.size ?? 0,
        read: async (name) => new Uint8Array(await entries.get(name).arrayBuffer()),
        blob: async (name, type) => {
          const file = entries.get(name)
          if (!file) throw new Error(`角色包缺少文件：${name}`)
          return type ? file.slice(0, file.size, type) : file
        },
        file: (name) => entries.get(name) ?? null,
      }
    }
    const mascotImageFromBlob = async (blob) => {
      if (typeof createImageBitmap === 'function') {
        const bitmap = await createImageBitmap(blob)
        return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close?.() }
      }
      const url = URL.createObjectURL(blob)
      try {
        const img = new Image()
        img.decoding = 'async'
        img.src = url
        await img.decode()
        return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => { img.src = ''; URL.revokeObjectURL(url) } }
      } catch (error) {
        URL.revokeObjectURL(url)
        throw error
      }
    }
    const mascotWebpEncode = async (canvas) => {
      const blob = typeof canvas.convertToBlob === 'function'
        ? await canvas.convertToBlob({ type: 'image/webp', quality: 0.82 })
        : await new Promise((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('WebP 编码失败')), 'image/webp', 0.82))
      if (!blob || blob.type !== 'image/webp') throw new Error('当前浏览器不支持 WebP 编码，无法转换大尺寸角色包')
      return blob
    }
    const mascotMakeCanvas = (width, height) => {
      if (typeof OffscreenCanvas === 'function') {
        const canvas = new OffscreenCanvas(width, height)
        const ctx = canvas.getContext('2d')
        if (!ctx) throw new Error('Canvas 2D 不可用')
        return { canvas, ctx }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Canvas 2D 不可用')
      return { canvas, ctx }
    }
    const mascotConvertSheet = async (sourceBlob, action) => {
      const image = await mascotImageFromBlob(sourceBlob)
      try {
        const sourceRows = Math.ceil(action.frames / action.columns)
        if (image.width < action.width * action.columns || image.height < action.height * sourceRows) {
          throw new Error(`角色包精灵图尺寸与 actions.json 不一致：${action.id}`)
        }
        const sampleW = Math.min(80, action.width)
        const sampleH = Math.max(1, Math.round(sampleW * action.height / action.width))
        const probe = mascotMakeCanvas(sampleW, sampleH)
        probe.ctx.imageSmoothingEnabled = true
        const stride = Math.max(1, Math.floor(action.frames / 24))
        let minX = action.width, minY = action.height, maxX = 0, maxY = 0
        let found = false
        for (let frame = 0; frame < action.frames; frame += stride) {
          const sx = (frame % action.columns) * action.width
          const sy = Math.floor(frame / action.columns) * action.height
          probe.ctx.clearRect(0, 0, sampleW, sampleH)
          probe.ctx.drawImage(image.source, sx, sy, action.width, action.height, 0, 0, sampleW, sampleH)
          const pixels = probe.ctx.getImageData(0, 0, sampleW, sampleH).data
          for (let y = 0; y < sampleH; y += 1) {
            for (let x = 0; x < sampleW; x += 1) {
              if (pixels[(y * sampleW + x) * 4 + 3] < 24) continue
              found = true
              const fx = x * action.width / sampleW
              const fy = y * action.height / sampleH
              if (fx < minX) minX = fx
              if (fy < minY) minY = fy
              if (fx > maxX) maxX = fx
              if (fy > maxY) maxY = fy
            }
          }
        }
        if (!found) { minX = 0; minY = 0; maxX = action.width; maxY = action.height }
        else { maxX += action.width / sampleW; maxY += action.height / sampleH }
        const targetW = 160
        const targetH = 200
        const columns = 10
        const rows = Math.ceil(action.frames / columns)
        const fit = Math.min((targetW - 8) / Math.max(1, maxX - minX), (targetH - 12) / Math.max(1, maxY - minY))
        const cx = (minX + maxX) / 2
        const foot = maxY
        const out = mascotMakeCanvas(targetW * columns, targetH * rows)
        out.ctx.imageSmoothingEnabled = true
        out.ctx.imageSmoothingQuality = 'high'
        for (let frame = 0; frame < action.frames; frame += 1) {
          const sx = (frame % action.columns) * action.width
          const sy = Math.floor(frame / action.columns) * action.height
          const dx = (frame % columns) * targetW
          const dy = Math.floor(frame / columns) * targetH
          out.ctx.save()
          out.ctx.beginPath()
          out.ctx.rect(dx, dy, targetW, targetH)
          out.ctx.clip()
          out.ctx.drawImage(
            image.source, sx, sy, action.width, action.height,
            dx + targetW / 2 - cx * fit,
            dy + targetH - 6 - foot * fit,
            action.width * fit,
            action.height * fit,
          )
          out.ctx.restore()
        }
        const blob = await mascotWebpEncode(out.canvas)
        return {
          blob,
          width: targetW,
          height: targetH,
          columns,
          rows,
          frames: action.frames,
          fps: action.fps,
          mode: action.mode,
          still: Math.min(action.still, action.frames - 1),
          durs: action.durs,
          poses: undefined,
        }
      } finally {
        image.close()
      }
    }
    const mascotNeedsConvert = (action) => action.width > 240 || action.height > 240 ||
      action.width * action.columns > 2560 || action.height * Math.ceil(action.frames / action.columns) > 2560
    const mascotPackRelative = (raw, prefix) => {
      let value = String(raw || '').replace(/\\/g, '/')
      if (value.startsWith('./')) value = value.slice(2)
      if (prefix !== '' && value.startsWith(prefix)) value = value.slice(prefix.length)
      if (value === '' || value.startsWith('/') || /[\0-\x1f:]/.test(value) ||
          value.split('/').some(part => part === '' || part === '.' || part === '..')) return null
      return value
    }
    const mascotValidateAction = (raw, entries, prefix) => {
      if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || raw.id === '' || raw.id.length > 150) {
        throw new Error('actions.json 含无效动作')
      }
      const geometry = raw.spritesheet
      if (!geometry || typeof geometry !== 'object') throw new Error(`动作缺少帧信息：${raw.id}`)
      const width = geometry.frameWidth
      const height = geometry.frameHeight
      const columns = geometry.columns
      const frames = geometry.frameCount
      const fps = geometry.fps
      if (![width, height, columns, frames, fps].every(Number.isInteger) ||
          width < 1 || height < 1 || width > 1280 || height > 1280 ||
          columns < 1 || columns > 128 || frames < 1 || frames > 480 || fps < 1 || fps > 60) {
        throw new Error(`动作帧参数无效：${raw.id}`)
      }
      const rows = Math.ceil(frames / columns)
      if (width * columns > 16383 || height * rows > 16383 || width * columns * height * rows > 90_000_000) {
        throw new Error(`动作精灵图过大：${raw.id}`)
      }
      const webpRaw = raw.sources && typeof raw.sources.webp === 'string' ? raw.sources.webp : ''
      const webpPath = mascotPackRelative(webpRaw, prefix)
      if (webpPath === null || !webpPath.startsWith('spritesheet/') || !webpPath.toLowerCase().endsWith('.webp') || !entries.has(prefix + webpPath)) {
        throw new Error(`动作缺少精灵图文件：${raw.id}`)
      }
      const audioRaw = typeof raw.audio === 'string' && raw.audio !== ''
        ? raw.audio
        : raw.sources && typeof raw.sources.audio === 'string' ? raw.sources.audio : ''
      let audioPath = null
      if (audioRaw !== '') {
        audioPath = mascotPackRelative(audioRaw, prefix)
        if (audioPath === null || !audioPath.startsWith('audio/') || !entries.has(prefix + audioPath)) {
          throw new Error(`动作缺少音轨文件：${raw.id}`)
        }
      }
      const mode = raw.mode === 'once' || raw.mode === 'loop' || raw.mode === 'pingpong' ? raw.mode : 'loop'
      const still = Number.isInteger(raw.still) && raw.still >= 0 && raw.still < frames ? raw.still : 0
      const durs = Array.isArray(raw.durs) && raw.durs.length === frames &&
        raw.durs.every(v => typeof v === 'number' && Number.isFinite(v) && v >= 8 && v <= 5000) ? raw.durs.slice() : undefined
      const poses = Array.isArray(raw.poses) && raw.poses.length === frames &&
        raw.poses.every(v => typeof v === 'string' && /^[0-9a-f]{48}$/.test(v)) ? raw.poses.slice() : undefined
      return {
        id: raw.id,
        name: typeof raw.name === 'string' && raw.name.trim() !== '' ? raw.name.trim().slice(0, 150) : raw.id,
        category: typeof raw.category === 'string' ? raw.category.slice(0, 80) : '',
        mode, frames, columns, width, height, fps, still,
        ...(durs ? { durs } : {}),
        ...(poses ? { poses } : {}),
        webpPath,
        audioPath,
      }
    }
    const mascotDefaultMappings = (manifest, actions, idleId) => {
      const ids = actions.map(action => action.id)
      const have = new Set(ids)
      const pick = (patterns, limit = 6) => {
        const out = []
        for (const action of actions) {
          const haystack = `${action.id} ${action.name} ${action.category}`
          if (patterns.some(re => re.test(haystack)) && !out.includes(action.id)) out.push(action.id)
          if (out.length >= limit) break
        }
        return out
      }
      const idle = idleId && have.has(idleId) ? [idleId] : [ids[0]]
      const work = pick([/工作状态/, /工作/, /职业/, /办公/, /\bworking\b/i], 6)
      const reactions = pick([/点击回应/, /点击/, /情绪反应/, /情绪/, /玩耍/, /互动/, /\bpoke\b/i, /\bhappy\b/i], 8)
      const dragId = manifest.movement && typeof manifest.movement.dragAnimationId === 'string' && have.has(manifest.movement.dragAnimationId)
        ? manifest.movement.dragAnimationId
        : (pick([/拖拽/, /\bdrag\b/i], 1)[0] ?? null)
      const mappings = { idle }
      if (work.length) { mappings.thinking = work; mappings.writing = work }
      if (reactions.length) {
        mappings['poke-left'] = reactions
        mappings['poke-right'] = reactions
        mappings.tickle = reactions
        mappings.happy = reactions
      }
      if (dragId !== null) mappings.drag = [dragId]
      return mappings
    }
    const mascotReadMappings = (raw, actions) => {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
      const have = new Set(actions.map(action => action.id))
      const out = {}
      for (const state of MASCOT_MAP_STATES) {
        if (!Array.isArray(raw[state])) continue
        const list = [...new Set(raw[state].filter(id => typeof id === 'string' && have.has(id)))].slice(0, 512)
        out[state] = list
      }
      if (raw.clips && typeof raw.clips === 'object' && !Array.isArray(raw.clips)) {
        const clips = {}
        for (const [id, clip] of Object.entries(raw.clips).slice(0, 512)) {
          const action = actions.find(item => item.id === id)
          if (!action || !Array.isArray(clip) || clip.length !== 2 || !clip.every(Number.isInteger)) continue
          const length = action.mode === 'pingpong' ? Math.max(action.frames, 2 * action.frames - 2) : action.frames
          if (clip[0] >= 0 && clip[0] < clip[1] && clip[1] <= length) clips[id] = [clip[0], clip[1]]
        }
        if (Object.keys(clips).length) out.clips = clips
      }
      return out
    }
    const mascotNormalizePack = async (entries, onProgress) => {
      const manifests = entries.paths.filter(path => /(^|\/)manifest\.json$/i.test(path) && !/(^|\/)__MACOSX\//.test(path))
      if (manifests.length === 0) throw new Error('未找到 manifest.json，请选择一个包含 manifest.json 的角色包目录')
      if (manifests.length > 1) throw new Error('检测到多个角色包，请一次只导入一个角色包目录或 ZIP')
      const manifestPath = manifests[0]
      const prefix = manifestPath.slice(0, -'manifest.json'.length)
      const relOf = (raw) => {
        let value = String(raw || '').replace(/\\/g, '/')
        if (value.startsWith('./')) value = value.slice(2)
        if (prefix !== '' && !value.startsWith(prefix)) return null
        value = prefix === '' ? value : value.slice(prefix.length)
        if (value === '' || value.startsWith('/') || value.split('/').some(part => part === '' || part === '.' || part === '..')) return null
        return value
      }
      const ignored = (rel) => rel === 'README.md' || rel === '.DS_Store' || rel.endsWith('/.DS_Store') ||
        /^spritesheet\/.*\.json$/i.test(rel) || /^__MACOSX\//.test(rel)
      const meta = async (rel) => {
        if (!entries.has(prefix + rel)) return null
        const bytes = await entries.read(prefix + rel)
        if (bytes.byteLength > 2 * 1024 * 1024) throw new Error(`${rel} 过大`)
        try { return JSON.parse(mascotDecodeText(bytes)) } catch { throw new Error(`${rel} 不是有效 JSON`) }
      }
      const manifest = await meta('manifest.json')
      if (!manifest || typeof manifest !== 'object') throw new Error('manifest.json 无效')
      const actionsDoc = await meta('actions.json')
      const sourceActions = actionsDoc && Array.isArray(actionsDoc.animations)
        ? actionsDoc.animations
        : Array.isArray(manifest.animations) ? manifest.animations : null
      if (!sourceActions || sourceActions.length === 0) throw new Error('未找到动作列表（actions.json）')
      if (sourceActions.length > 512) throw new Error('角色包动作过多（上限 512）')
      const rawId = typeof manifest.id === 'string' && manifest.id !== '' ? manifest.id : (manifest.name || 'pack')
      let id = rawId.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48)
      if (!id || !MASCOT_PACK_ID.test(id)) id = `pack-${id || 'local'}`.slice(0, 48)
      if (!MASCOT_PACK_ID.test(id)) throw new Error('无法生成有效的角色包 ID')
      const name = typeof manifest.name === 'string' && manifest.name.trim() !== '' ? manifest.name.trim().slice(0, 120) : id
      const modelsRaw = Array.isArray(manifest.models) ? manifest.models : [manifest.name, manifest.id].filter(Boolean)
      const models = [...new Set(modelsRaw.filter(value => typeof value === 'string' && value.trim() !== '').map(value => value.trim().slice(0, 100)))].slice(0, 32)
      const actions = sourceActions.map(raw => mascotValidateAction(raw, entries, prefix))
      const seen = new Set()
      for (const action of actions) {
        if (seen.has(action.id)) throw new Error(`动作 ID 重复：${action.id}`)
        seen.add(action.id)
      }
      const idleFromManifest = typeof manifest.idleAnimationId === 'string' && seen.has(manifest.idleAnimationId) ? manifest.idleAnimationId : null
      const provided = mascotReadMappings(await meta('mappings.json'), actions)
      const mappings = provided === null ? mascotDefaultMappings(manifest, actions, idleFromManifest) : provided
      if (!mappings.idle || mappings.idle.length === 0) {
        const fallback = idleFromManifest ?? (seen.has('idle') ? 'idle' : actions[0].id)
        mappings.idle = [fallback]
      }
      const idleId = idleFromManifest ?? mappings.idle[0] ?? actions[0].id
      const outputActions = []
      const uploads = []
      const form = new FormData()
      const manifestOut = { schemaVersion: 1, id, name, models, idleAnimationId: idleId }
      const actionsOut = { schemaVersion: 1, animations: [] }
      const licenseName = entries.has(prefix + 'LICENSE') ? 'LICENSE' : entries.has(prefix + 'LICENSE.txt') ? 'LICENSE.txt' : null
      if (licenseName !== null) {
        const bytes = await entries.read(prefix + licenseName)
        if (bytes.byteLength > 256 * 1024) throw new Error('LICENSE 文件过大')
        form.append(licenseName, new Blob([bytes], { type: 'text/plain' }), licenseName)
      }
      const avatarPath = entries.has(prefix + 'avatar.webp') ? prefix + 'avatar.webp' : null
      if (avatarPath !== null) {
        const bytes = await entries.read(avatarPath)
        if (bytes.byteLength > MASCOT_MAX_ENTRY) throw new Error('avatar.webp 过大')
        if (bytes.byteLength < 12 || mascotDecodeText(bytes.slice(0, 4)) !== 'RIFF' || mascotDecodeText(bytes.slice(8, 12)) !== 'WEBP') {
          throw new Error('avatar.webp 不是有效 WebP')
        }
        form.append('avatar.webp', new Blob([bytes], { type: 'image/webp' }), 'avatar.webp')
      }
      for (let index = 0; index < actions.length; index += 1) {
        const action = actions[index]
        if (onProgress) onProgress({ phase: 'prepare', current: index + 1, total: actions.length, name: action.name })
        const sourceWebp = prefix + action.webpPath
        let outWebp
        let geometry = { frameWidth: action.width, frameHeight: action.height, columns: action.columns, rows: Math.ceil(action.frames / action.columns), frameCount: action.frames, fps: action.fps }
        let mode = action.mode
        let still = action.still
        let durs = action.durs
        let poses = action.poses
        if (mascotNeedsConvert(action)) {
          if (onProgress) onProgress({ phase: 'convert', current: index + 1, total: actions.length, name: action.name })
          const blob = await entries.blob(sourceWebp, 'image/webp')
          const converted = await mascotConvertSheet(blob, action)
          outWebp = converted.blob
          geometry = { frameWidth: converted.width, frameHeight: converted.height, columns: converted.columns, rows: converted.rows, frameCount: converted.frames, fps: converted.fps }
          mode = converted.mode
          still = converted.still
          durs = converted.durs
          poses = undefined
        } else {
          const bytes = await entries.read(sourceWebp)
          if (bytes.byteLength > MASCOT_MAX_ENTRY) throw new Error(`精灵图超过 12 MiB：${action.id}`)
          if (bytes.byteLength < 12 || mascotDecodeText(bytes.slice(0, 4)) !== 'RIFF' || mascotDecodeText(bytes.slice(8, 12)) !== 'WEBP') {
            throw new Error(`精灵图不是有效 WebP：${action.id}`)
          }
          outWebp = new Blob([bytes], { type: 'image/webp' })
        }
        const webpName = `spritesheet/${index}.webp`
        form.append(webpName, outWebp, `${index}.webp`)
        let audioName = null
        if (action.audioPath !== null) {
          const bytes = await entries.read(prefix + action.audioPath)
          if (bytes.byteLength > MASCOT_MAX_ENTRY) throw new Error(`音轨超过 12 MiB：${action.id}`)
          const ext = action.audioPath.slice(action.audioPath.lastIndexOf('.')).toLowerCase()
          audioName = `audio/${index}${ext}`
          form.append(audioName, new Blob([bytes]), `${index}${ext}`)
        }
        actionsOut.animations.push({
          id: action.id,
          name: action.name,
          category: action.category,
          mode,
          still,
          ...(durs ? { durs } : {}),
          ...(poses ? { poses } : {}),
          sources: { webp: webpName, ...(audioName ? { audio: audioName } : {}) },
          spritesheet: geometry,
        })
        outputActions.push(actionsOut.animations[actionsOut.animations.length - 1])
      }
      const mappingsOut = {}
      for (const state of MASCOT_MAP_STATES) {
        const list = mappings[state]
        if (Array.isArray(list)) mappingsOut[state] = list.filter(actId => outputActions.some(action => action.id === actId))
      }
      if (mappingsOut.idle && mappingsOut.idle.length === 0) mappingsOut.idle = [idleId]
      if (mappings.clips && typeof mappings.clips === 'object') mappingsOut.clips = mappings.clips
      form.append('manifest.json', new Blob([JSON.stringify(manifestOut)], { type: 'application/json' }), 'manifest.json')
      form.append('actions.json', new Blob([JSON.stringify(actionsOut)], { type: 'application/json' }), 'actions.json')
      form.append('mappings.json', new Blob([JSON.stringify(mappingsOut)], { type: 'application/json' }), 'mappings.json')
      return { form, summary: { id, name, count: actionsOut.animations.length } }
    }
    const importMascotFromFiles = async (source, options = {}) => {
      const entries = options.kind === 'zip'
        ? mascotZipEntries(source)
        : mascotDirectoryEntries(source)
      if (entries.paths.length === 0) throw new Error('没有可导入的文件')
      const built = await mascotNormalizePack(entries, options.onProgress)
      if (options.onProgress) options.onProgress({ phase: 'upload' })
      const response = await fetch(mascotRouteUrl({}), {
        method: 'POST',
        credentials: 'same-origin',
        body: built.form,
      })
      let payload = null
      try { payload = await response.json() } catch {}
      if (!response.ok || payload === null || payload.ok !== true) {
        const message = payload && typeof payload.error === 'string' ? payload.error : `导入失败（${response.status}）`
        throw new Error(message)
      }
      return { ...payload, imported: built.summary }
    }

    function makeSettingsSection() {
      const nextThemeId = (baseId) => {
        const suffixBase = String(baseId ?? 'theme').replace(/[^a-z0-9_-]/g, '-').slice(0, 40)
        for (let attempt = 1; attempt < 100; attempt += 1) {
          const suffix = attempt === 1 ? '-copy' : `-copy-${attempt}`
          const candidate = `${suffixBase.slice(0, 48 - suffix.length)}${suffix}`
          if (THEME_ID_PATTERN.test(candidate) && !RESERVED_THEME_IDS.has(candidate) && !THEME_BY_ID.has(candidate) && candidate !== 'import') return candidate
        }
        return `theme-copy-${Date.now().toString(36).slice(-6)}`
      }
      const PaletteOption = ({ theme, active, onPick, t, disabled, busy, onEdit, onDelete }) => {
        const palette = theme.id
        const external = !BUILTIN_THEME_IDS.has(palette)
        return h('div', { className: 'dsh-jing-palette-card', 'data-theme-id': palette, 'data-external': external ? '' : undefined },
          h('button', {
            type: 'button',
            className: 'dsh-jing-palette',
            'data-active': active === true ? '' : undefined,
            'aria-pressed': active === true,
            'data-palette': palette,
            disabled: disabled === true,
            onClick: () => { if (disabled !== true) onPick(palette) },
          },
            h('span', { className: 'dsh-jing-palette-swatches', 'aria-hidden': 'true' },
              (theme.swatch ?? []).map((color, index) => h('span', {
                key: `${index}:${color}`,
                className: 'dsh-jing-palette-swatch',
                style: { background: color },
              }))),
            h('span', { className: 'dsh-jing-palette-name' }, getThemeDisplayName(theme)),
            external ? h('span', { className: 'dsh-jing-palette-badge' }, t('themeCustomBadge')) : null),
          external ? h('div', { className: 'dsh-jing-palette-actions' },
            h('button', { type: 'button', className: 'dsh-jing-theme-button', disabled: busy === true, onClick: () => onEdit(theme) }, t('themeEdit')),
            h('button', { type: 'button', className: 'dsh-jing-theme-button', disabled: busy === true, onClick: () => onDelete(theme) }, t('themeDelete'))) : null)
      }

      const Row = ({ title, desc, sub, disabled, control }) => h('div', {
        className: 'dsh-jing-settings-row' + (sub === true ? ' dsh-jing-settings-row-sub' : ''),
        'data-disabled': disabled === true ? '' : undefined,
      },
        h('div', { className: 'dsh-jing-settings-row-text' },
          h('div', { className: 'dsh-jing-settings-row-title' }, title),
          desc ? h('div', { className: 'dsh-jing-settings-row-desc' }, desc) : null),
        h('div', { className: 'dsh-jing-settings-row-control' }, control))

      const FontInput = ({ role, value, label, placeholder, disabled, onCommit }) => {
        const [draft, setDraft] = React.useState(value)
        React.useEffect(() => { setDraft(value) }, [value])
        const commit = () => {
          // Write the normalized list back so filtered/duplicate entries are
          // visible in the field instead of silently disappearing.
          const canonical = parseFontStackText(draft).join(', ')
          if (canonical !== draft) setDraft(canonical)
          if (canonical !== value) onCommit(canonical)
        }
        return h('input', {
          type: 'text',
          className: 'dsh-jing-font-input',
          'data-font-role': role,
          'aria-label': label,
          value: draft,
          placeholder,
          disabled: disabled === true,
          spellCheck: false,
          autoComplete: 'off',
          enterKeyHint: 'done',
          onChange: (event) => setDraft(event.target.value),
          onBlur: commit,
          onKeyDown: (event) => {
            if (event.nativeEvent && (event.nativeEvent.isComposing || event.keyCode === 229)) return
            if (event.key === 'Enter') {
              event.preventDefault()
              event.currentTarget.blur()
            }
          },
        })
      }

      const Switch = ({ checked, onChange, label, disabled }) => h('button', {
        type: 'button',
        role: 'switch',
        'aria-checked': checked === true,
        'aria-label': label,
        className: 'dsh-jing-switch',
        'data-checked': checked === true ? '' : undefined,
        disabled: disabled === true,
        onClick: () => onChange(checked !== true),
      }, h('span', { className: 'dsh-jing-switch-thumb', 'aria-hidden': 'true' }))

      const Segment = ({ value, options, onChange, label, disabled }) => {
        const [phone, setPhone] = React.useState(() => isPhoneViewport())
        React.useEffect(() => {
          if (typeof window.matchMedia !== 'function') return undefined
          const media = window.matchMedia(MOBILE_PHONE_QUERY)
          const sync = () => setPhone(media.matches)
          sync()
          if (typeof media.addEventListener === 'function') media.addEventListener('change', sync)
          return () => { if (typeof media.removeEventListener === 'function') media.removeEventListener('change', sync) }
        }, [])
        const current = options.find((option) => option.value === value)
        const openOptionSheet = (event) => {
          const store = activeMobileSheetStore
          if (store === null) return
          store.open({
            id: 'oh-my-jing-option',
            owner: 'oh-my-jing-option',
            title: label,
            trigger: event.currentTarget,
            className: 'dsh-jing-sheet-option-sheet',
            content: ({ close }) => h('div', {
              className: 'dsh-jing-sheet-options',
              'data-dsh-jing-sheet-options': '',
              role: 'group',
              'aria-label': label,
            }, options.map((option) => h('button', {
              key: option.value,
              type: 'button',
              className: 'dsh-jing-sheet-option',
              'data-dsh-jing-sheet-option': String(option.value),
              'data-active': option.value === value ? '' : undefined,
              'aria-pressed': option.value === value,
              onClick: () => { onChange(option.value); close('choose') },
            },
            h('span', { className: 'dsh-jing-sheet-option-label' }, option.label),
            option.value === value ? h('span', { className: 'dsh-jing-sheet-option-check', 'aria-hidden': 'true' }, '✓') : null))),
          })
        }
        return h(React.Fragment, null,
          h('div', {
            className: 'dsh-jing-segment',
            role: 'group',
            'aria-label': label,
          }, options.map((option) => h('button', {
            key: option.value,
            type: 'button',
            className: 'dsh-jing-segment-option',
            'data-active': option.value === value ? '' : undefined,
            'aria-pressed': option.value === value,
            disabled: disabled === true,
            onClick: () => onChange(option.value),
          }, option.label))),
          phone ? h('button', {
            type: 'button',
            className: 'dsh-jing-mobile-select',
            'data-dsh-jing-mobile-select': '',
            'aria-haspopup': 'dialog',
            'aria-label': `${label}: ${current !== undefined ? current.label : ''}`,
            disabled: disabled === true,
            onClick: openOptionSheet,
          },
          h('span', { className: 'dsh-jing-mobile-select-value' }, current !== undefined ? current.label : ''),
          h('span', { className: 'dsh-jing-mobile-select-chevron', 'aria-hidden': 'true' }, '›')) : null)
      }

      const MascotPanel = ({ prefs, t, themeOff }) => {
        const [packs, setPacks] = React.useState([])
        const [busy, setBusy] = React.useState(null)
        const [error, setError] = React.useState(null)
        const [message, setMessage] = React.useState(null)
        const dirRef = React.useRef(null)
        const zipRef = React.useRef(null)
        const alive = React.useRef(true)
        React.useEffect(() => () => { alive.current = false }, [])
        React.useEffect(() => {
          if (dirRef.current !== null) { dirRef.current.webkitdirectory = true; dirRef.current.directory = true }
          if (zipRef.current !== null) zipRef.current.accept = '.zip,application/zip'
        }, [])
        const refresh = async () => {
          try {
            const payload = await fetchMascotCatalogue()
            if (alive.current) setPacks(Array.isArray(payload.packs) ? payload.packs : [])
          } catch (err) {
            if (alive.current) setError(err instanceof Error ? err.message : String(err))
          }
        }
        React.useEffect(() => { void refresh() }, [])
        const progressText = (p) => {
          if (p.phase === 'convert') return `${t('mascotConverting')} ${p.current}/${p.total} · ${p.name}`
          if (p.phase === 'prepare') return `${t('mascotPreparing')} ${p.current}/${p.total} · ${p.name}`
          if (p.phase === 'upload') return t('mascotUploading')
          return t('mascotImporting')
        }
        const runImport = async (source, kind) => {
          if (busy !== null) return
          setBusy(t('mascotImporting'))
          setError(null)
          setMessage(null)
          try {
            const payload = await importMascotFromFiles(source, {
              kind,
              onProgress: (p) => { if (alive.current) setBusy(progressText(p)) },
            })
            if (!alive.current) return
            setPacks(Array.isArray(payload.packs) ? payload.packs : packs)
            const imported = payload.imported
            setMessage(imported ? `${t('mascotImported')}：${imported.name}（${imported.count} 个动作）` : t('mascotImported'))
            if (imported) writePrefs({ mascotPack: imported.id, mascotEnabled: true })
          } catch (err) {
            if (alive.current) setError(err instanceof Error ? err.message : String(err))
          } finally {
            if (alive.current) setBusy(null)
            if (dirRef.current !== null) dirRef.current.value = ''
            if (zipRef.current !== null) zipRef.current.value = ''
          }
        }
        const removePack = async (pack) => {
          if (busy !== null) return
          const prompt = t('mascotRemoveConfirm').replace('{name}', pack.name)
          if (typeof window.confirm === 'function' && !window.confirm(prompt)) return
          setBusy(t('mascotRemoving'))
          setError(null)
          setMessage(null)
          try {
            const payload = await deleteMascotPack(pack.id, pack.rev)
            if (!alive.current) return
            setPacks(Array.isArray(payload.packs) ? payload.packs : packs)
            setMessage(`${t('mascotRemoved')}：${pack.name}`)
            if (prefs.mascotPack === pack.id) writePrefs({ mascotPack: '', mascotEnabled: false })
          } catch (err) {
            if (alive.current) setError(err instanceof Error ? err.message : String(err))
          } finally {
            if (alive.current) setBusy(null)
          }
        }
        const activePack = prefs.mascotPack || ''
        return h('div', { className: 'dsh-jing-mascot-panel' },
          h('p', { className: 'dsh-jing-mascot-note' }, t('mascotNotice')),
          h(Row, {
            title: t('mascotImportTitle'),
            desc: t('mascotImportDesc'),
            control: h('div', { className: 'dsh-jing-mascot-import-buttons' },
              h('button', {
                type: 'button', className: 'dsh-jing-mascot-button',
                disabled: busy !== null,
                onClick: () => dirRef.current?.click(),
              }, t('mascotImportDir')),
              h('button', {
                type: 'button', className: 'dsh-jing-mascot-button',
                disabled: busy !== null,
                onClick: () => zipRef.current?.click(),
              }, t('mascotImportZip')),
              h('button', {
                type: 'button', className: 'dsh-jing-mascot-button',
                disabled: busy !== null,
                onClick: () => { void refresh() },
              }, t('mascotRefresh'))),
          }),
          h('input', {
            ref: dirRef, type: 'file', className: 'dsh-jing-mascot-file',
            'data-mascot-import': 'dir', multiple: true, tabIndex: -1, 'aria-hidden': 'true',
            onChange: (event) => {
              const files = event.currentTarget.files
              if (files !== null && files.length > 0) void runImport(files, 'dir')
            },
          }),
          h('input', {
            ref: zipRef, type: 'file', className: 'dsh-jing-mascot-file',
            'data-mascot-import': 'zip', tabIndex: -1, 'aria-hidden': 'true',
            onChange: (event) => {
              const file = event.currentTarget.files?.[0]
              if (file) void file.arrayBuffer().then((buffer) => runImport(buffer, 'zip'))
            },
          }),
          busy !== null ? h('p', { className: 'dsh-jing-mascot-status', role: 'status' }, busy) : null,
          message !== null ? h('p', { className: 'dsh-jing-mascot-status', role: 'status' }, message) : null,
          error !== null ? h('p', { className: 'dsh-jing-mascot-status', 'data-error': '', role: 'alert' }, error) : null,
          packs.length === 0
            ? h('p', { className: 'dsh-jing-mascot-empty' }, t('mascotEmpty'))
            : h('ul', { className: 'dsh-jing-mascot-list' }, packs.map((pack) => {
                const active = activePack === pack.id
                return h('li', {
                  key: pack.id, className: 'dsh-jing-mascot-item',
                  'data-mascot-pack': pack.id, 'data-active': active ? '' : undefined,
                },
                  pack.hasAvatar
                    ? h('img', {
                        className: 'dsh-jing-mascot-avatar',
                        src: mascotFileUrl(pack.id, pack.rev, 'avatar'),
                        alt: '', loading: 'lazy', draggable: false,
                      })
                    : h('span', { className: 'dsh-jing-mascot-avatar dsh-jing-mascot-avatar-fallback', 'aria-hidden': 'true' }, '◈'),
                  h('div', { className: 'dsh-jing-mascot-info' },
                    h('span', { className: 'dsh-jing-mascot-name' }, pack.name, active ? ` · ${t('mascotActive')}` : ''),
                    h('span', { className: 'dsh-jing-mascot-meta' },
                      `${pack.id} · ${pack.count} 个动作${pack.hasLicense ? ` · ${t('mascotLicense')}` : ''}`)),
                  h('div', { className: 'dsh-jing-mascot-item-actions' },
                    h('button', {
                      type: 'button',
                      className: 'dsh-jing-mascot-button',
                      'data-primary': active ? '' : undefined,
                      disabled: busy !== null || themeOff,
                      onClick: () => writePrefs(active
                        ? { mascotEnabled: !prefs.mascotEnabled }
                        : { mascotPack: pack.id, mascotEnabled: true }),
                    }, active ? (prefs.mascotEnabled ? t('mascotStop') : t('mascotUse')) : t('mascotUse')),
                    h('button', {
                      type: 'button', className: 'dsh-jing-mascot-button',
                      disabled: busy !== null,
                      onClick: () => { void removePack(pack) },
                    }, t('mascotRemove'))))
              })))
      }

      const activityIconOptions = (t, includeAuto = true) => ACTIVITY_ICON_KINDS
        .filter((kind) => includeAuto || kind !== 'auto')
        .map((kind) => h('option', {
          key: kind, value: kind,
        }, t(`activityIcon${kind.charAt(0).toUpperCase()}${kind.slice(1)}`)))
      const activityIconSelect = ({ value, label, onChange, t, includeAuto = true }) => h('div', { className: 'dsh-jing-activity-select-wrap' },
        h('select', {
          className: 'dsh-jing-activity-select', value, 'aria-label': label,
          onChange: (event) => onChange(event.target.value),
        }, activityIconOptions(t, includeAuto)),
        h('span', { className: 'dsh-jing-activity-select-chevron', 'aria-hidden': 'true' },
          h('svg', {
            viewBox: '0 0 16 16', width: 12, height: 12, fill: 'none', stroke: 'currentColor',
            strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round',
          }, h('path', { d: 'M4 6.5 8 10.5 12 6.5' }))))

      const activityTrashIcon = () => h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      }, h('path', { d: 'M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.2h5.8l.6-8.2M6.7 7v3.4M9.3 7v3.4' }))

      const ActivitySourceRow = ({ entry, t, onUpdate, onRemove }) => {
        const [label, setLabel] = React.useState(entry.label)
        React.useEffect(() => { setLabel(entry.label) }, [entry.label])
        const commit = () => {
          const next = label.trim()
          if (next !== entry.label) onUpdate({ ...entry, label: next })
        }
        return h('div', { className: 'dsh-jing-activity-row' },
          h('code', { className: 'dsh-jing-activity-source-name', title: entry.source }, entry.source),
          h('input', {
            className: 'dsh-jing-activity-input', type: 'text', value: label,
            placeholder: t('activitySourceLabel'), 'aria-label': `${t('activitySourceLabel')}: ${entry.source}`,
            enterKeyHint: 'done',
            onChange: (event) => setLabel(event.target.value),
            onBlur: commit,
            onKeyDown: (event) => { if (event.key === 'Enter') { event.preventDefault(); commit() } },
          }),
          activityIconSelect({
            value: entry.icon,
            label: `${t('activitySourceIcon')}: ${entry.source}`,
            onChange: (icon) => onUpdate({ ...entry, icon }),
            t,
          }),
          h('button', {
            type: 'button', className: 'dsh-jing-activity-button dsh-jing-activity-remove',
            'aria-label': `${t('activitySourceRemove')} ${entry.source}`, title: `${t('activitySourceRemove')} ${entry.source}`, onClick: onRemove,
          }, activityTrashIcon()))
      }

      const cloneJsonValue = (value) => JSON.parse(JSON.stringify(value))
      const getAtPath = (root, path) => path.reduce((value, key) => (value !== null && value !== undefined ? value[key] : undefined), root)
      const hasAtPath = (root, path) => {
        let cursor = root
        for (const key of path) {
          if (!isPlainObject(cursor) || !Object.prototype.hasOwnProperty.call(cursor, key)) return false
          cursor = cursor[key]
        }
        return true
      }
      const setAtPath = (root, path, value) => {
        const out = cloneJsonValue(root ?? {})
        let cursor = out
        for (let index = 0; index < path.length - 1; index += 1) {
          const key = path[index]
          if (!isPlainObject(cursor[key])) cursor[key] = {}
          cursor = cursor[key]
        }
        cursor[path[path.length - 1]] = value
        return out
      }
      const deleteAtPath = (root, path) => {
        const out = cloneJsonValue(root ?? {})
        const stack = [out]
        let cursor = out
        for (let index = 0; index < path.length - 1; index += 1) {
          const key = path[index]
          if (!isPlainObject(cursor[key])) return out
          cursor = cursor[key]
          stack.push(cursor)
        }
        delete cursor[path[path.length - 1]]
        for (let index = stack.length - 1; index >= 0; index -= 1) {
          const node = stack[index]
          if (isPlainObject(node) && Object.keys(node).length === 0 && index > 0) delete stack[index - 1][path[index - 1]]
        }
        return out
      }
      const countOverrideLeaves = (value) => {
        if (value === null || value === undefined) return 0
        if (Array.isArray(value)) return 1
        if (isPlainObject(value)) return Object.values(value).reduce((sum, entry) => sum + countOverrideLeaves(entry), 0)
        return 1
      }
      const normalizeColorInput = (value) => {
        if (typeof value !== 'string') return '#000000'
        const hex = value.trim().toLowerCase()
        if (/^#[0-9a-f]{6}$/.test(hex)) return hex
        if (/^#[0-9a-f]{3}$/.test(hex)) return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
        return '#000000'
      }
      const ThemeResetButton = ({ path, label, onClear, t }) => h('button', {
        type: 'button', className: 'dsh-jing-theme-reset', title: t('themeResetField'),
        'aria-label': `${t('themeResetField')} ${label}`, 'data-theme-reset': path.join('.'),
        onClick: onClear,
      }, '↺')
      const ThemeNumberField = ({ value, label, onChange, reset }) => {
        const [text, setText] = React.useState(() => String(value))
        React.useEffect(() => { setText(String(value)) }, [value])
        return h('span', { className: 'dsh-jing-theme-number-wrap' },
          h('input', {
            type: 'number', step: 'any', className: 'dsh-jing-theme-input', value: text, 'aria-label': label,
            inputMode: 'decimal', enterKeyHint: 'done',
            onChange: (event) => {
              const raw = event.target.value
              setText(raw)
              if (raw.trim() !== '' && Number.isFinite(Number(raw))) onChange(Number(raw))
            },
            onBlur: () => { if (text.trim() === '' || !Number.isFinite(Number(text))) setText(String(value)) },
          }),
          reset)
      }
      const ThemeColorField = ({ value, label, onChange }) => h('input', {
        type: 'color', className: 'dsh-jing-theme-color', value: normalizeColorInput(value), 'aria-label': label,
        onChange: (event) => onChange(event.target.value),
      })

      const ThemeDesignForm = ({ draft, onDraft, t }) => {
        const override = isPlainObject(draft.design) ? draft.design : {}
        const effective = mergeDesign(DESIGN_DEFAULTS, override)
        const emitDesign = (nextDesign) => {
          const next = { ...draft }
          if (isPlainObject(nextDesign) && Object.keys(nextDesign).length > 0) next.design = nextDesign
          else delete next.design
          onDraft(next)
        }
        const setOverride = (path, value) => {
          const baseValue = getAtPath(DESIGN_DEFAULTS, path)
          if (JSON.stringify(value) === JSON.stringify(baseValue)) emitDesign(deleteAtPath(override, path))
          else emitDesign(setAtPath(override, path, value))
        }
        const clearOverride = (path) => emitDesign(deleteAtPath(override, path))
        const renderArrayField = (base, value, path, rawLabel, keyName) => {
          const label = path.join('.')
          const array = Array.isArray(value) ? value : []
          const replace = (next) => setOverride(path, next)
          const remove = (index) => replace(array.filter((_entry, at) => at !== index))
          const reset = hasAtPath(override, path) ? h(ThemeResetButton, { path, label, onClear: () => clearOverride(path), t }) : null
          const isStops = path.includes('contextStops')
          const isTones = path.includes('statToneColors')
          const add = () => {
            if (keyName === 'textMix') return
            if (isStops) {
              const lastAt = array.length > 0 && typeof array[array.length - 1]?.at === 'number' ? array[array.length - 1].at : 0
              replace([...array, { at: Math.min(100, lastAt + 10), color: '#336699' }])
              return
            }
            const last = array.length > 0 ? array[array.length - 1] : undefined
            if (path[path.length - 2] === 'statToneColors') replace([...array, '#336699'])
            else if (typeof last === 'number') replace([...array, last + 10])
            else if (typeof last === 'string') replace([...array, last])
            else replace([...array, base[0] !== undefined ? cloneJsonValue(base[0]) : ''])
          }
          if (keyName === 'textMix') {
            const pair = array.length === 2 ? array : [50, 50]
            return h('div', { className: 'dsh-jing-theme-field' },
              h('span', { className: 'dsh-jing-theme-field-label' }, label, ' % sum 100'),
              h('span', { className: 'dsh-jing-theme-array-row' },
                h(ThemeNumberField, { value: pair[0], label: `${label}[0]`, onChange: (v) => replace([Math.max(0, Math.min(100, v)), 100 - Math.max(0, Math.min(100, v))]) }),
                h(ThemeNumberField, { value: pair[1], label: `${label}[1]`, onChange: (v) => replace([100 - Math.max(0, Math.min(100, v)), Math.max(0, Math.min(100, v))]) }),
                reset))
          }
          const minItems = keyName === 'textMix' ? 2 : keyName === 'statToneColors' || isTones ? 1 : 2
          return h('div', { className: 'dsh-jing-theme-field dsh-jing-theme-field-wide' },
            h('span', { className: 'dsh-jing-theme-field-label' }, label, ` (${array.length})`),
            h('div', { className: 'dsh-jing-theme-array' },
              array.map((entry, index) => h('div', { className: 'dsh-jing-theme-array-row', key: index },
                isStops && isPlainObject(entry)
                  ? h(React.Fragment, null,
                      h(ThemeNumberField, { value: entry.at, label: `${label}[${index}].at`, onChange: (v) => { const next = array.map((item, at) => at === index ? { ...item, at: v } : item); replace(next) } }),
                      h(ThemeColorField, { value: entry.color, label: `${label}[${index}].color`, onChange: (v) => { const next = array.map((item, at) => at === index ? { ...item, color: v } : item); replace(next) } }))
                  : isTones || (typeof base[0] === 'string' && HEX_COLOR_RE.test(base[0]))
                    ? h(ThemeColorField, { value: entry, label: `${label}[${index}]`, onChange: (v) => { const next = array.map((item, at) => at === index ? v : item); replace(next) } })
                    : typeof base[0] === 'number'
                      ? h(ThemeNumberField, { value: entry, label: `${label}[${index}]`, onChange: (v) => { const next = array.map((item, at) => at === index ? v : item); replace(next) } })
                      : h('input', { className: 'dsh-jing-theme-input', type: 'text', value: typeof entry === 'string' ? entry : JSON.stringify(entry), 'aria-label': `${label}[${index}]`, onChange: (event) => { const next = array.map((item, at) => at === index ? event.target.value : item); replace(next) } }),
                h('button', { type: 'button', className: 'dsh-jing-theme-reset', disabled: array.length <= minItems, 'aria-label': `${t('themeRemoveItem')} ${label} ${index + 1}`, onClick: () => remove(index) }, '−'))),
              h('div', { className: 'dsh-jing-theme-editor-actions' },
                h('button', { type: 'button', className: 'dsh-jing-theme-button', disabled: array.length >= 64, onClick: add }, t('themeAddItem')),
                reset)))
        }
        const renderNode = (base, value, path, keyName) => {
          const label = keyName ?? path[path.length - 1] ?? ''
          const reset = hasAtPath(override, path)
            ? h(ThemeResetButton, { path, label, onClear: () => clearOverride(path), t })
            : null
          if (Array.isArray(base)) return renderArrayField(base, value, path, label, keyName)
          const fieldLabel = path.join('.')
          if (typeof base === 'number') {
            return h('div', { className: 'dsh-jing-theme-field' },
              h('span', { className: 'dsh-jing-theme-field-label' }, label),
              h(ThemeNumberField, { value, label: fieldLabel, onChange: (next) => setOverride(path, next), reset }))
          }
          if (typeof base === 'string') {
            if (HEX_COLOR_RE.test(base)) {
              return h('div', { className: 'dsh-jing-theme-field' },
                h('span', { className: 'dsh-jing-theme-field-label' }, label),
                h('span', { className: 'dsh-jing-theme-array-row' },
                  h(ThemeColorField, { value, label: fieldLabel, onChange: (next) => setOverride(path, next) }), reset))
            }
            return h('div', { className: 'dsh-jing-theme-field dsh-jing-theme-field-wide' },
              h('span', { className: 'dsh-jing-theme-field-label' }, label),
              h('span', { className: 'dsh-jing-theme-array-row' },
                h('input', { className: 'dsh-jing-theme-input', type: 'text', value: typeof value === 'string' ? value : '', 'aria-label': fieldLabel, onChange: (event) => setOverride(path, event.target.value) }),
                reset))
          }
          if (isPlainObject(base)) {
            return h('div', { className: 'dsh-jing-theme-design-subgroup' },
              path.length > 1 ? h('div', { className: 'dsh-jing-theme-design-subgroup-header' }, h('span', { className: 'dsh-jing-theme-field-label' }, label), reset) : null,
              Object.keys(base).map((key) => h('div', { key, className: 'dsh-jing-theme-design-child' }, renderNode(base[key], value?.[key], [...path, key], key))))
          }
          return null
        }
        return h('div', { className: 'dsh-jing-theme-design-groups' },
          Object.keys(DESIGN_DEFAULTS).map((groupKey) => {
            const count = countOverrideLeaves(override[groupKey])
            return h('details', { key: groupKey, className: 'dsh-jing-theme-design-group', 'data-design-group': groupKey },
              h('summary', { className: 'dsh-jing-theme-design-summary' },
                h('span', null, t(`themeDesignGroup.${groupKey}`)),
                count > 0 ? h('span', { className: 'dsh-jing-theme-design-count' }, `${count} override`) : null),
              h('div', { className: 'dsh-jing-theme-design-body' },
                count > 0 ? h('div', { className: 'dsh-jing-theme-editor-actions' },
                  h('button', { type: 'button', className: 'dsh-jing-theme-button', 'data-theme-reset': groupKey, onClick: () => clearOverride([groupKey]) }, t('themeResetGroup'))) : null,
                renderNode(DESIGN_DEFAULTS[groupKey], effective[groupKey], [groupKey], groupKey),
                groupKey === 'dock' ? h('p', { className: 'dsh-jing-settings-palette-desc' }, t('themeDockHint')) : null))
          }))
      }

      const ThemeForm = ({ draft, onDraft, t, idLocked = false }) => {
        const update = (patch) => onDraft({ ...draft, ...patch })
        const name = isPlainObject(draft.name) ? draft.name : { zh: typeof draft.name === 'string' ? draft.name : '', en: typeof draft.name === 'string' ? draft.name : '' }
        const setColor = (key, value) => update({ [key]: value })
        const setBase = (mode, key, value) => update({ [mode]: { ...(draft[mode] ?? {}), [key]: value } })
        const swatches = Array.isArray(draft.swatch) ? draft.swatch : []
        const setSwatches = (next) => update({ swatch: next })
        return h('div', { className: 'dsh-jing-theme-form' },
          h('div', { className: 'dsh-jing-theme-field-grid' },
            h('label', { className: 'dsh-jing-theme-field' }, h('span', { className: 'dsh-jing-theme-field-label' }, t('themeFieldId')), h('input', { className: 'dsh-jing-theme-input', type: 'text', value: draft.id ?? '', disabled: idLocked, readOnly: idLocked, 'aria-label': t('themeFieldId'), onChange: (event) => { if (!idLocked) update({ id: event.target.value }) } })),
            h('label', { className: 'dsh-jing-theme-field' }, h('span', { className: 'dsh-jing-theme-field-label' }, t('themeFieldNameZh')), h('input', { className: 'dsh-jing-theme-input', type: 'text', value: name.zh ?? '', 'aria-label': t('themeFieldNameZh'), onChange: (event) => update({ name: { ...name, zh: event.target.value } }) })),
            h('label', { className: 'dsh-jing-theme-field' }, h('span', { className: 'dsh-jing-theme-field-label' }, t('themeFieldNameEn')), h('input', { className: 'dsh-jing-theme-input', type: 'text', value: name.en ?? '', 'aria-label': t('themeFieldNameEn'), onChange: (event) => update({ name: { ...name, en: event.target.value } }) }))),
          h('div', { className: 'dsh-jing-theme-field dsh-jing-theme-field-wide' },
            h('span', { className: 'dsh-jing-theme-field-label' }, t('themeFieldSwatch')),
            h('div', { className: 'dsh-jing-theme-array' },
              swatches.map((color, index) => h('span', { className: 'dsh-jing-theme-array-row', key: index },
                h(ThemeColorField, { value: color, label: `${t('themeFieldSwatch')} ${index + 1}`, onChange: (value) => setSwatches(swatches.map((entry, at) => at === index ? value : entry)) }),
                h('button', { type: 'button', className: 'dsh-jing-theme-reset', disabled: swatches.length <= 2, 'aria-label': `${t('themeRemoveItem')} ${t('themeFieldSwatch')} ${index + 1}`, onClick: () => setSwatches(swatches.filter((_entry, at) => at !== index)) }, '−'))),
              h('button', { type: 'button', className: 'dsh-jing-theme-button', disabled: swatches.length >= 8, onClick: () => setSwatches([...swatches, '#336699']) }, t('themeAddItem')))),
          h('h4', { className: 'dsh-jing-theme-form-subtitle' }, t('themeFieldSeeds')),
          h('div', { className: 'dsh-jing-theme-field-grid' },
            ['primary', 'secondary', 'accent', 'warm', 'darkSurface', 'darkText'].map((key) => h('div', { key, className: 'dsh-jing-theme-field' },
              h('span', { className: 'dsh-jing-theme-field-label' }, key),
              h(ThemeColorField, { value: draft[key], label: key, onChange: (value) => setColor(key, value) }))),
            h('div', { className: 'dsh-jing-theme-field' }, h('span', { className: 'dsh-jing-theme-field-label' }, 'darkFilled'), h('input', { type: 'checkbox', checked: draft.darkFilled === true, 'aria-label': 'darkFilled', onChange: (event) => update({ darkFilled: event.target.checked }) }))),
          h('h4', { className: 'dsh-jing-theme-form-subtitle' }, t('themeFieldBaseColors')),
          ['light', 'dark'].map((mode) => h('div', { key: mode, className: 'dsh-jing-theme-base-colors' },
            h('span', { className: 'dsh-jing-theme-field-label' }, mode),
            h('div', { className: 'dsh-jing-theme-field-grid' },
              EXTERNAL_COLOR_KEYS.map((key) => h('div', { key, className: 'dsh-jing-theme-field' },
                h('span', { className: 'dsh-jing-theme-field-label' }, key),
                h(ThemeColorField, { value: draft[mode]?.[key], label: `${mode}.${key}`, onChange: (value) => setBase(mode, key, value) })))))),
          h('h4', { className: 'dsh-jing-theme-form-subtitle' }, t('themeFieldCustomCss')),
          !supportsCssScope() ? h('div', { className: 'dsh-jing-theme-missing', role: 'status' }, t('themeCustomCssUnsupported')) : null,
          h('textarea', { className: 'dsh-jing-theme-custom-css', 'data-theme-custom-css': '', 'aria-label': t('themeFieldCustomCss'), value: draft.customCss ?? '', placeholder: ':scope { ... }', spellCheck: false, onChange: (event) => {
            const value = event.target.value
            const next = { ...draft }
            if (value === '') delete next.customCss
            else next.customCss = value
            onDraft(next)
          } }),
          h('p', { className: 'dsh-jing-settings-palette-desc' }, t('themeCustomCssHint')),
          h('h4', { className: 'dsh-jing-theme-form-subtitle' }, t('themeFieldDesign')),
          h(ThemeDesignForm, { draft, onDraft, t }),
          h('p', { className: 'dsh-jing-settings-palette-desc' }, t('themeStylesJsonHint')))
      }

      return function SettingsSection(props) {
        const fallbackT = (key) => THEME_SETTINGS_TEXT.zh[key] ?? key
        const t = props !== null && typeof props.t === 'function' ? props.t : fallbackT
        const [prefs, setPrefs] = React.useState(() => getPrefs())
        const [peer] = React.useState(() => hasChatUxPeer())
        const [tab, setTab] = React.useState('appearance')
        const [phoneSettings, setPhoneSettings] = React.useState(() => isPhoneViewport())
        const [mobilePage, setMobilePage] = React.useState('home')
        const settingsRootRef = React.useRef(null)
        const mobileSettingsTokenRef = React.useRef(null)
        const mobilePageRef = React.useRef('home')
        const mobileHomeScrollRef = React.useRef(0)
        const mobilePendingScrollRef = React.useRef(null)
        mobilePageRef.current = mobilePage
        const settingsScroller = () => {
          const root = settingsRootRef.current
          let el = root !== null ? root.parentElement : null
          while (el !== null) {
            const style = window.getComputedStyle(el)
            if (style.overflowY === 'auto' || style.overflowY === 'scroll') return el
            el = el.parentElement
          }
          return document.scrollingElement ?? document.documentElement
        }
        const openMobileGroup = (groupId) => {
          const scroller = settingsScroller()
          mobileHomeScrollRef.current = scroller ? scroller.scrollTop : 0
          mobilePendingScrollRef.current = 'subpage'
          setMobilePage(groupId)
          if (typeof window === 'undefined' || window.history === undefined || typeof window.history.pushState !== 'function') return
          const token = nextMobileHistoryToken('oh-my-jing-settings')
          mobileSettingsTokenRef.current = token
          const base = window.history.state !== null && typeof window.history.state === 'object' ? window.history.state : {}
          try { window.history.pushState({ ...base, dshJingSettingsPage: token }, '') } catch { mobileSettingsTokenRef.current = null }
        }
        const backMobileGroup = () => {
          const token = mobileSettingsTokenRef.current
          if (token !== null && typeof window !== 'undefined' && window.history !== undefined && window.history.state?.dshJingSettingsPage === token) {
            window.history.back()
            return
          }
          mobileSettingsTokenRef.current = null
          mobilePendingScrollRef.current = 'home'
          setMobilePage('home')
        }
        const cleanupMobileHistory = () => {
          if (typeof window === 'undefined' || window.history === undefined) { mobileSettingsTokenRef.current = null; return }
          const token = mobileSettingsTokenRef.current
          const state = window.history.state
          let steps = 0
          const store = activeMobileSheetStore
          if (store !== null && store.getSnapshot().sheet !== null) {
            if (store.closeSilently('settings-cleanup')) steps += 1
          }
          if (token !== null && state !== null && typeof state === 'object' && state.dshJingSettingsPage === token) steps += 1
          mobileSettingsTokenRef.current = null
          if (steps > 0) {
            try { window.history.go(-steps) } catch {}
          }
        }
        React.useEffect(() => {
          if (typeof window === 'undefined') return undefined
          const onPopState = (event) => {
            const token = mobileSettingsTokenRef.current
            if (token === null || mobilePageRef.current === 'home') return
            if (event.state !== null && typeof event.state === 'object' && event.state.dshJingSettingsPage === token) return
            mobileSettingsTokenRef.current = null
            mobilePendingScrollRef.current = 'home'
            setMobilePage('home')
          }
          window.addEventListener('popstate', onPopState)
          return () => window.removeEventListener('popstate', onPopState)
        }, [])
        React.useEffect(() => () => { cleanupMobileHistory() }, [])
        React.useEffect(() => {
          if (typeof window.matchMedia !== 'function') return undefined
          const media = window.matchMedia(MOBILE_PHONE_QUERY)
          const sync = () => setPhoneSettings(media.matches)
          sync()
          if (typeof media.addEventListener === 'function') media.addEventListener('change', sync)
          return () => { if (typeof media.removeEventListener === 'function') media.removeEventListener('change', sync) }
        }, [])
        React.useEffect(() => {
          if (phoneSettings) return undefined
          setMobilePage('home')
          const timer = window.setTimeout(() => { cleanupMobileHistory() }, 150)
          return () => window.clearTimeout(timer)
        }, [phoneSettings])
        React.useEffect(() => {
          if (!phoneSettings) return
          const pending = mobilePendingScrollRef.current
          if (pending === null) return
          mobilePendingScrollRef.current = null
          const scroller = settingsScroller()
          if (scroller === null) return
          if (pending === 'subpage') scroller.scrollTop = 0
          else if (pending === 'home') scroller.scrollTop = mobileHomeScrollRef.current
        }, [mobilePage, phoneSettings])
        const [, setThemeRevision] = React.useState(0)
        const [themeEditor, setThemeEditor] = React.useState(null)
        React.useEffect(() => {
          if (phoneSettings && themeEditor !== null && mobilePage !== 'palette') setMobilePage('palette')
        }, [phoneSettings, themeEditor])
        const editorDirty = (() => {
          if (themeEditor === null) return false
          const current = themeEditor.view === 'form'
            ? JSON.stringify(themeEditor.draft)
            : (() => {
              try { return JSON.stringify(JSON.parse(themeEditor.text)) } catch { return themeEditor.text }
            })()
          return current !== themeEditor.baseline
        })()
        React.useEffect(() => {
          if (!editorDirty || typeof document === 'undefined') return undefined
          const confirmClose = () => (typeof window.confirm === 'function' ? window.confirm(t('mobileUnsavedCloseConfirm')) : true)
          const onClick = (event) => {
            const target = event.target instanceof Element ? event.target : null
            if (target === null) return
            const closeButton = target.closest('button[class*="_close"]')
            const inSettingsPanel = target.closest('[data-shortcut-modal="settings"]') !== null
            const isMask = target.parentElement?.getAttribute('role') === 'presentation' && target.getAttribute('aria-hidden') === 'true'
            if (!((closeButton !== null && inSettingsPanel) || isMask)) return
            if (!confirmClose()) { event.preventDefault(); event.stopImmediatePropagation() }
          }
          const onKeyDown = (event) => {
            if (event.key !== 'Escape') return
            if (document.querySelector('[data-shortcut-modal="settings"]') === null) return
            if (document.querySelector('[data-dsh-jing-sheet], [data-dsh-jing-host-sheet]') !== null) return
            if (!confirmClose()) { event.preventDefault(); event.stopImmediatePropagation() }
          }
          document.addEventListener('click', onClick, true)
          document.addEventListener('keydown', onKeyDown, true)
          return () => {
            document.removeEventListener('click', onClick, true)
            document.removeEventListener('keydown', onKeyDown, true)
          }
        }, [editorDirty])
        const [themeBusy, setThemeBusy] = React.useState(false)
        const [themeError, setThemeError] = React.useState('')
        const [themeNotice, setThemeNotice] = React.useState('')
        const themeFileRef = React.useRef(null)
        const previewTimerRef = React.useRef(0)
        React.useEffect(() => subscribePrefs((next) => setPrefs(next)), [])
        React.useEffect(() => subscribeThemes(() => setThemeRevision((value) => value + 1)), [])
        React.useEffect(() => () => {
          if (previewTimerRef.current !== 0) {
            window.clearTimeout(previewTimerRef.current)
            previewTimerRef.current = 0
          }
          setThemePreview(null)
        }, [])
        React.useEffect(() => {
          if (prefsHost === null && themesHost === null) return undefined
          prefsHost?.beginPolling()
          themesHost?.beginPolling()
          return () => {
            prefsHost?.endPolling()
            themesHost?.endPolling()
          }
        }, [])
        const themeOff = prefs.themeEnabled === false
        const motionOff = peer || themeOff || !prefs.chatAnimations
        const enterOff = motionOff || !prefs.chatSend
        const activitySources = prefs.activitySources ?? []
        const [newActivitySource, setNewActivitySource] = React.useState('')
        const [newActivityLabel, setNewActivityLabel] = React.useState('')
        const [newActivityIcon, setNewActivityIcon] = React.useState('auto')
        const [activityError, setActivityError] = React.useState('')
        const activityIconRules = prefs.activityIconRules ?? []
        const [newActivityRuleMatch, setNewActivityRuleMatch] = React.useState('')
        const [newActivityRuleIcon, setNewActivityRuleIcon] = React.useState('bolt')
        const [activityRuleError, setActivityRuleError] = React.useState('')
        const addActivityIconRule = () => {
          const match = normalizeIconRuleMatch(newActivityRuleMatch)
          if (match === undefined || activityIconRules.some((entry) => entry.match.toLowerCase() === match.toLowerCase())) {
            setActivityRuleError(t('activityIconRuleInvalid'))
            return
          }
          if (activityIconRules.length >= 32) {
            setActivityRuleError(t('activityIconRuleMax'))
            return
          }
          writePrefs({ activityIconRules: [...activityIconRules, { match, icon: newActivityRuleIcon }] })
          setNewActivityRuleMatch('')
          setNewActivityRuleIcon('bolt')
          setActivityRuleError('')
        }
        const updateActivityIconRule = (index, icon) => {
          writePrefs({ activityIconRules: activityIconRules.map((entry, at) => at === index ? { ...entry, icon } : entry) })
        }
        const removeActivityIconRule = (index) => {
          setActivityRuleError('')
          writePrefs({ activityIconRules: activityIconRules.filter((_entry, at) => at !== index) })
        }
        const focusServices = prefs.monitorFocusServices ?? []
        const monitorOff = prefs.monitorEnabled !== true
        const [newFocusService, setNewFocusService] = React.useState('')
        const [focusError, setFocusError] = React.useState('')
        const addFocusService = () => {
          const prefix = newFocusService.trim()
          if (prefix === '' || prefix.length > 64 || /[\r\n]/.test(prefix) || focusServices.some((entry) => entry.toLowerCase() === prefix.toLowerCase())) {
            setFocusError(t('monitorFocusInvalid'))
            return
          }
          if (focusServices.length >= 32) {
            setFocusError(t('monitorFocusMax'))
            return
          }
          writePrefs({ monitorFocusServices: [...focusServices, prefix] })
          setNewFocusService('')
          setFocusError('')
        }
        const removeFocusService = (prefix) => {
          setFocusError('')
          writePrefs({ monitorFocusServices: focusServices.filter((entry) => entry !== prefix) })
        }
        const updateActivitySource = (index, patch) => {
          writePrefs({ activitySources: activitySources.map((entry, at) => at === index ? patch : entry) })
        }
        const removeActivitySource = (index) => {
          writePrefs({ activitySources: activitySources.filter((_entry, at) => at !== index) })
        }
        const addActivitySource = () => {
          const source = newActivitySource.trim()
          if (source === '' || activitySources.some((entry) => entry.source === source)) {
            setActivityError(t('activitySourceInvalid'))
            return
          }
          writePrefs({ activitySources: [...activitySources, { source, label: newActivityLabel.trim(), icon: newActivityIcon }] })
          setNewActivitySource('')
          setNewActivityLabel('')
          setNewActivityIcon('auto')
          setActivityError('')
        }
        const currentTheme = resolveTheme(prefs.palette)
        const missingTheme = typeof prefs.palette === 'string' && THEME_ID_PATTERN.test(prefs.palette) && !THEME_BY_ID.has(prefs.palette)
        const customCssSkipped = prefs.themeEnabled !== false
          && currentTheme !== null && currentTheme !== undefined
          && !BUILTIN_THEME_IDS.has(currentTheme.id)
          && typeof currentTheme.customCss === 'string' && currentTheme.customCss.trim() !== ''
          && !supportsCssScope()
        const themeErrorMessageFromCode = (code, field = '') => {
          const key = `themeErr.${code}`
          const translated = t(key)
          const base = translated === key ? t('themeErr.generic') : translated
          return typeof field === 'string' && field !== '' ? `${base} (${field})` : base
        }
        const themeErrorText = (payload) => themeErrorMessageFromCode(typeof payload?.error === 'string' ? payload.error : 'generic', payload?.field)

        const clearPreviewTimer = () => {
          if (previewTimerRef.current !== 0) {
            window.clearTimeout(previewTimerRef.current)
            previewTimerRef.current = 0
          }
        }
        const closeThemeEditor = () => {
          clearPreviewTimer()
          setThemePreview(null)
          setThemeEditor(null)
          setThemeError('')
          setThemeNotice('')
        }
        const parseDraftText = (text) => {
          try {
            let parsed = JSON.parse(text)
            if (isPlainObject(parsed) && isPlainObject(parsed.theme) && (parsed.schemaVersion === undefined || parsed.schemaVersion === 1)) parsed = parsed.theme
            return isPlainObject(parsed) ? parsed : null
          } catch { return null }
        }
        const schedulePreview = (draft) => {
          clearPreviewTimer()
          if (draft === null || draft === undefined) return
          if (getPrefs().themeEnabled === false) { setThemePreview(null); return }
          previewTimerRef.current = window.setTimeout(() => {
            previewTimerRef.current = 0
            if (getPrefs().themeEnabled === false) { setThemePreview(null); return }
            setThemePreview(draft)
          }, 90)
        }
        const openThemeEditor = (mode, template) => {
          clearPreviewTimer()
          setThemeError('')
          setThemeNotice('')
          if (mode === 'import') {
            setThemePreview(null)
            setThemeEditor({ mode: 'import', id: null, view: 'json', draft: null, text: '', jsonError: '', baseline: '' })
            return
          }
          const draft = cloneJsonValue(template)
          if (mode === 'copy') draft.id = nextThemeId(template.id)
          if (!isPlainObject(draft.name)) {
            const nameText = typeof draft.name === 'string' ? draft.name : (draft.id ?? '')
            draft.name = { zh: nameText, en: nameText }
          }
          setThemeEditor({ mode, id: mode === 'edit' ? template.id : null, view: 'form', draft, text: JSON.stringify(draft, null, 2), jsonError: '', baseline: JSON.stringify(draft) })
          schedulePreview(draft)
        }
        const importThemeFile = async (event) => {
          const file = event?.target?.files?.[0]
          try {
            if (file) {
              const text = await file.text()
              clearPreviewTimer()
              setThemeError('')
              setThemeNotice('')
              const draft = parseDraftText(text)
              setThemeEditor({ mode: 'import', id: null, view: 'json', draft, text, jsonError: draft === null ? t('themeErr.invalid-json') : '', baseline: draft === null ? text : JSON.stringify(draft) })
              if (draft !== null) schedulePreview(draft)
              else setThemePreview(null)
            }
          } catch {
            setThemeError(t('themeErr.invalid-json'))
          } finally {
            if (event?.target) event.target.value = ''
          }
        }
        const updateThemeDraft = (next, preview = true) => {
          setThemeEditor((current) => current === null ? current : { ...current, draft: next, text: JSON.stringify(next, null, 2), jsonError: '' })
          if (preview) schedulePreview(next)
        }
        const switchThemeEditorView = (view) => {
          setThemeEditor((current) => {
            if (current === null || current.view === view) return current
            if (view === 'form') {
              if (current.draft === null || current.jsonError !== '') { setThemeError(t('themeErr.invalid-json')); return current }
              return { ...current, view }
            }
            return { ...current, view, text: current.draft !== null ? JSON.stringify(current.draft, null, 2) : current.text }
          })
        }
        const onThemeJsonChange = (text) => {
          const draft = parseDraftText(text)
          setThemeEditor((current) => current === null ? current : { ...current, text, draft: draft ?? current.draft, jsonError: draft === null ? t('themeErr.invalid-json') : '' })
          if (draft !== null) schedulePreview(draft)
        }
        const saveThemeEditor = async () => {
          if (themeEditor === null || themeBusy) return
          const parsed = themeEditor.view === 'form'
            ? (isPlainObject(themeEditor.draft) ? cloneJsonValue(themeEditor.draft) : null)
            : parseDraftText(themeEditor.text)
          if (parsed === null || !isPlainObject(parsed)) {
            setThemeError(t('themeErr.invalid-json'))
            return
          }
          if (Object.prototype.hasOwnProperty.call(parsed, 'customCss')) {
            const cssError = customCssError(parsed.customCss)
            if (cssError !== null) {
              clearPreviewTimer()
              setThemePreview(null)
              setThemeError(themeErrorMessageFromCode(cssError))
              return
            }
          }
          if (themeEditor.mode === 'edit' && parsed.id !== themeEditor.id) {
            setThemeError(t('themeErr.id-mismatch'))
            return
          }
          setThemeBusy(true)
          setThemeError('')
          setThemeNotice('')
          try {
            const url = themeEditor.mode === 'edit'
              ? new URL(`oh-my-jing/themes/${encodeURIComponent(themeEditor.id)}`, document.baseURI)
              : new URL('oh-my-jing/themes/import', document.baseURI)
            const response = await fetch(url, {
              method: themeEditor.mode === 'edit' ? 'PUT' : 'POST',
              credentials: 'same-origin',
              cache: 'no-store',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify(parsed),
            })
            let payload = null
            try { payload = await response.json() } catch {}
            if (!response.ok) {
              setThemeError(themeErrorText(payload))
              if (response.status === 400 || response.status === 413) {
                clearPreviewTimer()
                setThemePreview(null)
              }
              return
            }
            const saved = payload !== null && isPlainObject(payload.theme) ? payload.theme : parsed
            if (themesHost !== null) await themesHost.refreshNow()
            else installExternalThemes([...externalThemeMap.values(), saved])
            if (themeEditor.mode !== 'edit') writePrefs({ palette: saved.id })
            clearPreviewTimer()
            setThemePreview(null)
            setThemeEditor(null)
            setThemeNotice(t('themeSaved').replace('{name}', getThemeDisplayName(saved)))
          } catch {
            setThemeError(t('themeErr.generic'))
          } finally {
            setThemeBusy(false)
          }
        }
        const deleteTheme = async (theme) => {
          if (themeBusy) return
          const name = getThemeDisplayName(theme)
          const confirmed = typeof window.confirm === 'function' ? window.confirm(t('themeDeleteConfirm').replace('{name}', name)) : true
          if (!confirmed) return
          setThemeBusy(true)
          setThemeError('')
          setThemeNotice('')
          try {
            const response = await fetch(new URL(`oh-my-jing/themes/${encodeURIComponent(theme.id)}`, document.baseURI), {
              method: 'DELETE', credentials: 'same-origin', cache: 'no-store',
            })
            let payload = null
            try { payload = await response.json() } catch {}
            if (!response.ok) { setThemeError(themeErrorText(payload)); return }
            if (themesHost !== null) await themesHost.refreshNow()
            else installExternalThemes([...externalThemeMap.values()].filter((entry) => entry.id !== theme.id))
            const currentPrefs = getPrefs()
            if (themeEditor !== null && (themeEditor.id === theme.id || themeEditor.draft?.id === theme.id)) closeThemeEditor()
            if (currentPrefs.palette === theme.id) writePrefs({ palette: DEFAULT_THEME_ID })
            setThemeNotice(t('themeDeleted').replace('{name}', name))
          } catch {
            setThemeError(t('themeErr.generic'))
          } finally {
            setThemeBusy(false)
          }
        }
        const exportCurrentTheme = () => {
          const theme = currentTheme
          if (theme === null || theme === undefined) return
          try {
            const blob = new Blob([JSON.stringify(theme, null, 2)], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const anchor = document.createElement('a')
            anchor.href = url
            anchor.download = `${theme.id}.json`
            document.body.appendChild(anchor)
            anchor.click()
            anchor.remove()
            setTimeout(() => URL.revokeObjectURL(url), 1000)
            setThemeNotice(t('themeExported').replace('{name}', getThemeDisplayName(theme)))
          } catch {
            setThemeError(t('themeErr.generic'))
          }
        }
        const tabs = [
          { id: 'appearance', label: 'settingsTabAppearance' },
          { id: 'chat', label: 'settingsTabChat' },
          { id: 'extras', label: 'settingsTabExtras' },
        ]
        const hiddenFor = (tabId, groupId) => phoneSettings ? mobilePage !== groupId : tab !== tabId
        const composerScopeKey = { off: 'composerScopeOff', hero: 'composerScopeHero', conversation: 'composerScopeConversation', all: 'composerScopeAll' }[prefs.composerScope] ?? 'composerScopeAll'
        const mobileGroups = [
          { id: 'theme', category: 'appearance', titleKey: 'themeGroup', descKey: null, summary: themeOff ? t('mobileGroupOff') : t('mobileGroupOn') },
          { id: 'palette', category: 'appearance', titleKey: 'paletteGroup', descKey: 'paletteGroupDesc', summary: currentTheme !== null && currentTheme !== undefined ? getThemeDisplayName(currentTheme) : String(prefs.palette) },
          { id: 'fonts', category: 'appearance', titleKey: 'fontGroup', descKey: 'fontGroupDesc', summary: t(`fontScheme.${prefs.fontScheme}`) },
          { id: 'composer', category: 'chat', titleKey: 'composerGroup', descKey: 'composerGroupDesc', summary: t(composerScopeKey) },
          { id: 'motion', category: 'chat', titleKey: 'motionGroup', descKey: 'motionGroupDesc', summary: prefs.chatAnimations ? t('mobileGroupOn') : t('mobileGroupOff') },
          { id: 'reading', category: 'chat', titleKey: 'readingGroup', descKey: null, summary: prefs.processRows === 'column' ? t('processRowsColumn') : t('processRowsFlat') },
          { id: 'mascot', category: 'extras', titleKey: 'mascotGroup', descKey: null, summary: prefs.mascotEnabled ? t('mobileGroupOn') : t('mobileGroupOff') },
          { id: 'monitor', category: 'extras', titleKey: 'monitorGroup', descKey: null, summary: prefs.monitorEnabled === true ? t('mobileGroupOn') : t('mobileGroupOff') },
          { id: 'activity', category: 'extras', titleKey: 'activityGroup', descKey: null, summary: '' },
          { id: 'debug', category: 'extras', titleKey: 'debugGroup', descKey: null, summary: prefs.debugHud === true ? t('mobileGroupOn') : t('mobileGroupOff') },
        ]
        const mobileHome = phoneSettings && mobilePage === 'home'
          ? h('div', { className: 'dsh-jing-mobile-settings-home', 'data-dsh-jing-settings-home': '' },
              tabs.map((tabEntry) => h('section', { key: tabEntry.id, className: 'dsh-jing-mobile-settings-category' },
                h('h3', { className: 'dsh-jing-mobile-settings-category-title' }, t(tabEntry.label)),
                h('div', { className: 'dsh-jing-mobile-settings-list' },
                  mobileGroups.filter((group) => group.category === tabEntry.id).map((group) => h('button', {
                    key: group.id,
                    type: 'button',
                    className: 'dsh-jing-mobile-settings-entry',
                    'data-dsh-jing-settings-entry': group.id,
                    onClick: () => openMobileGroup(group.id),
                  },
                  h('span', { className: 'dsh-jing-mobile-settings-entry-text' },
                    h('span', { className: 'dsh-jing-mobile-settings-entry-title' }, t(group.titleKey)),
                    group.descKey ? h('span', { className: 'dsh-jing-mobile-settings-entry-desc' }, t(group.descKey)) : null),
                  h('span', { className: 'dsh-jing-mobile-settings-entry-meta' },
                    group.summary !== undefined && group.summary !== '' ? h('span', { className: 'dsh-jing-mobile-settings-entry-value' }, group.summary) : null,
                    h('span', { className: 'dsh-jing-mobile-settings-chevron', 'aria-hidden': 'true' }, '›'))))))))
          : null
        const activeMobileGroup = phoneSettings && mobilePage !== 'home' ? mobileGroups.find((group) => group.id === mobilePage) : null
        const mobileBack = activeMobileGroup !== undefined && activeMobileGroup !== null
          ? h('div', { className: 'dsh-jing-mobile-settings-subhead', 'data-dsh-jing-settings-subhead': activeMobileGroup.id },
              h('button', {
                type: 'button',
                className: 'dsh-jing-mobile-settings-back',
                'data-dsh-jing-settings-back': '',
                onClick: () => backMobileGroup(),
              }, `‹ ${t('mobileSettingsBack')}`),
              h('span', { className: 'dsh-jing-mobile-settings-subtitle' }, t(activeMobileGroup.titleKey)))
          : null
        return h('div', { ref: settingsRootRef, className: 'dsh-jing-settings', 'data-settings-tab': tab, 'data-dsh-jing-mobile-page': phoneSettings ? mobilePage : undefined },
          h('div', { className: 'dsh-jing-settings-head' },
            h('h2', { className: 'dsh-jing-settings-title' }, t('title')),
            h('p', { className: 'dsh-jing-settings-desc' }, t('desc'))),
          peer ? h('div', { className: 'dsh-jing-settings-banner', role: 'status' }, t('peerBanner')) : null,
          h('div', { className: 'dsh-jing-settings-tabs', role: 'tablist', 'aria-label': t('settingsTabList') },
            tabs.map((entry) => h('button', {
              key: entry.id, type: 'button', role: 'tab', className: 'dsh-jing-settings-tab',
              'data-settings-tab': entry.id, 'aria-selected': tab === entry.id ? 'true' : 'false',
              onClick: () => setTab(entry.id),
            }, t(entry.label)))),
          mobileHome,
          mobileBack,
          h('section', { className: 'dsh-jing-settings-group', 'data-settings-group-id': 'theme', 'data-settings-group': 'appearance', hidden: hiddenFor('appearance', 'theme') },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('themeGroup')),
            h('div', { className: 'dsh-jing-settings-card' },
              h(Row, {
                title: t('applyTheme'),
                desc: t('applyThemeDesc'),
                control: h(Switch, {
                  checked: prefs.themeEnabled !== false,
                  label: t('applyTheme'),
                  onChange: (on) => writePrefs({ themeEnabled: on }),
                }),
              }))),
          h('section', { className: 'dsh-jing-settings-group', 'data-settings-group-id': 'palette', 'data-settings-group': 'appearance', hidden: hiddenFor('appearance', 'palette') },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('paletteGroup')),
            h('div', { className: 'dsh-jing-settings-card dsh-jing-settings-palettes' },
              h('p', { className: 'dsh-jing-settings-palette-desc' }, t('paletteGroupDesc')),
              h('div', { className: 'dsh-jing-palette-options', role: 'group', 'aria-label': t('paletteGroup') },
                THEME_LIST.map((theme) => h(PaletteOption, {
                  key: theme.id,
                  theme,
                  active: prefs.palette === theme.id,
                  t,
                  disabled: themeOff,
                  busy: themeBusy,
                  onPick: (value) => { if (themeEditor !== null) closeThemeEditor(); writePrefs({ palette: value }) },
                  onEdit: (target) => openThemeEditor('edit', target),
                  onDelete: (target) => { void deleteTheme(target) },
                }))),
              missingTheme
                ? h('div', { className: 'dsh-jing-theme-missing', role: 'status' },
                    t('themeMissing').replace('{id}', prefs.palette),
                    h('button', { type: 'button', className: 'dsh-jing-theme-button', onClick: () => writePrefs({ palette: DEFAULT_THEME_ID }) }, t('themeUseDefault')))
                : null,
              customCssSkipped
                ? h('div', { className: 'dsh-jing-theme-missing', role: 'status' }, t('themeCustomCssUnsupported'))
                : null,
              h('div', { className: 'dsh-jing-theme-tools' },
                h('button', { type: 'button', className: 'dsh-jing-theme-button', disabled: themeBusy, onClick: () => openThemeEditor('import', null) }, t('themeImport')),
                h('button', { type: 'button', className: 'dsh-jing-theme-button', disabled: themeBusy, onClick: () => openThemeEditor('copy', currentTheme) }, t('themeCopy')),
                h('button', { type: 'button', className: 'dsh-jing-theme-button', disabled: themeBusy, onClick: exportCurrentTheme }, t('themeExport')),
                h('input', { ref: themeFileRef, type: 'file', accept: '.json,application/json', 'data-theme-file': '', style: { display: 'none' }, onChange: (event) => { void importThemeFile(event) } })),
              themeNotice ? h('div', { className: 'dsh-jing-theme-notice', role: 'status' }, themeNotice) : null,
              themeEditor
                ? h('div', { className: 'dsh-jing-theme-editor', 'data-theme-editor': themeEditor.mode, 'data-theme-editor-view': themeEditor.view },
                    h('div', { className: 'dsh-jing-theme-editor-title' }, t(themeEditor.mode === 'edit' ? 'themeJsonTitleEdit' : themeEditor.mode === 'copy' ? 'themeJsonTitleCopy' : 'themeJsonTitleImport')),
                    h('p', { className: 'dsh-jing-settings-palette-desc' }, t('themeJsonDesc')),
                    h('div', { className: 'dsh-jing-theme-editor-tabs', role: 'tablist', 'aria-label': t('themeFieldDesign') },
                      h('button', { type: 'button', role: 'tab', className: 'dsh-jing-theme-editor-tab', 'data-theme-editor-tab': 'form', 'aria-selected': themeEditor.view === 'form' ? 'true' : 'false', disabled: themeBusy || themeEditor.draft === null || themeEditor.jsonError !== '', onClick: () => switchThemeEditorView('form') }, t('themeFormView')),
                      h('button', { type: 'button', role: 'tab', className: 'dsh-jing-theme-editor-tab', 'data-theme-editor-tab': 'json', 'aria-selected': themeEditor.view === 'json' ? 'true' : 'false', disabled: themeBusy, onClick: () => switchThemeEditorView('json') }, t('themeJsonView'))),
                    themeEditor.mode === 'import'
                      ? h('div', { className: 'dsh-jing-theme-editor-actions' },
                          h('button', { type: 'button', className: 'dsh-jing-theme-button', disabled: themeBusy, onClick: () => themeFileRef.current?.click() }, t('themeChooseFile')))
                      : null,
                    themeEditor.view === 'json'
                      ? h(React.Fragment, null,
                          h('textarea', {
                            className: 'dsh-jing-theme-json',
                            'aria-label': t(themeEditor.mode === 'edit' ? 'themeJsonTitleEdit' : themeEditor.mode === 'copy' ? 'themeJsonTitleCopy' : 'themeJsonTitleImport'),
                            value: themeEditor.text,
                            placeholder: t('themeJsonPlaceholder'),
                            spellCheck: false,
                            onChange: (event) => onThemeJsonChange(event.target.value),
                          }),
                          themeEditor.jsonError ? h('div', { className: 'dsh-jing-theme-error', role: 'alert' }, themeEditor.jsonError) : null)
                      : themeEditor.draft !== null
                        ? h(ThemeForm, { draft: themeEditor.draft, onDraft: (next) => updateThemeDraft(next), t, idLocked: themeEditor.mode === 'edit' })
                        : null,
                    prefs.themeEnabled === false ? h('div', { className: 'dsh-jing-theme-notice' }, t('themePreviewDisabled')) : null,
                    h('div', { className: 'dsh-jing-theme-editor-actions' },
                      h('button', { type: 'button', className: 'dsh-jing-theme-button dsh-jing-theme-save', disabled: themeBusy, onClick: () => { void saveThemeEditor() } }, t('themeJsonSave')),
                      h('button', { type: 'button', className: 'dsh-jing-theme-button', disabled: themeBusy, onClick: closeThemeEditor }, t('themeJsonCancel'))))
                : null,
              themeError ? h('div', { className: 'dsh-jing-theme-error', role: 'alert' }, themeError) : null)),
          h('section', { className: 'dsh-jing-settings-group', 'data-settings-group-id': 'fonts', 'data-settings-group': 'appearance', hidden: hiddenFor('appearance', 'fonts') },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('fontGroup')),
            h('div', { className: 'dsh-jing-settings-card' },
              h(Row, {
                title: t('fontSchemeTitle'),
                desc: t('fontSchemeDesc'),
                disabled: themeOff,
                control: h(Segment, {
                  value: prefs.fontScheme,
                  label: t('fontSchemeTitle'),
                  disabled: themeOff,
                  options: FONT_SCHEMES.map((scheme) => ({ value: scheme.id, label: t(`fontScheme.${scheme.id}`) })),
                  onChange: (value) => writePrefs({ fontScheme: value }),
                }),
              }),
              h(Row, {
                title: t('fontProseTitle'),
                desc: t('fontProseDesc'),
                disabled: themeOff,
                control: h(FontInput, {
                  role: 'prose',
                  value: prefs.fontProse,
                  label: t('fontProseTitle'),
                  placeholder: t('fontInputPlaceholder'),
                  disabled: themeOff,
                  onCommit: (value) => writePrefs({ fontProse: value }),
                }),
              }),
              h(Row, {
                title: t('fontUiTitle'),
                desc: t('fontUiDesc'),
                disabled: themeOff,
                control: h(FontInput, {
                  role: 'ui',
                  value: prefs.fontUi,
                  label: t('fontUiTitle'),
                  placeholder: t('fontInputPlaceholder'),
                  disabled: themeOff,
                  onCommit: (value) => writePrefs({ fontUi: value }),
                }),
              }),
              h(Row, {
                title: t('fontCodeTitle'),
                desc: t('fontCodeDesc'),
                disabled: themeOff,
                control: h(FontInput, {
                  role: 'code',
                  value: prefs.fontCode,
                  label: t('fontCodeTitle'),
                  placeholder: t('fontInputPlaceholder'),
                  disabled: themeOff,
                  onCommit: (value) => writePrefs({ fontCode: value }),
                }),
              }),
              h('div', { className: 'dsh-jing-font-preview', 'aria-hidden': 'true' },
                h('div', { className: 'dsh-jing-font-preview-prose', style: { fontFamily: 'var(--dsh-jing-font-prose, var(--dsw-font-family))' } }, t('fontPreviewProse')),
                h('div', { className: 'dsh-jing-font-preview-code', style: { fontFamily: 'var(--ds-font-family-code)' } }, t('fontPreviewCode'))))),
          h('section', { className: 'dsh-jing-settings-group', 'data-settings-group-id': 'composer', 'data-settings-group': 'chat', hidden: hiddenFor('chat', 'composer') },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('composerGroup')),
            h('div', { className: 'dsh-jing-settings-card' },
              h(Row, {
                title: t('composerScopeTitle'),
                desc: t('composerScopeDesc'),
                disabled: themeOff,
                control: h(Segment, {
                  value: prefs.composerScope,
                  label: t('composerScopeTitle'),
                  disabled: themeOff,
                  options: [
                    { value: 'off', label: t('composerScopeOff') },
                    { value: 'hero', label: t('composerScopeHero') },
                    { value: 'conversation', label: t('composerScopeConversation') },
                    { value: 'all', label: t('composerScopeAll') },
                  ],
                  onChange: (value) => writePrefs({ composerScope: value }),
                }),
              }),
              h(Row, {
                title: t('composerBottomGapTitle'),
                desc: t('composerBottomGapDesc'),
                disabled: themeOff || prefs.composerScope === 'off' || prefs.composerScope === 'hero',
                control: h(Segment, {
                  value: prefs.composerBottomGap,
                  label: t('composerBottomGapTitle'),
                  disabled: themeOff || prefs.composerScope === 'off' || prefs.composerScope === 'hero',
                  options: [
                    { value: 'compact', label: t('composerGapCompact') },
                    { value: 'theme', label: t('composerGapTheme') },
                    { value: 'roomy', label: t('composerGapRoomy') },
                  ],
                  onChange: (value) => writePrefs({ composerBottomGap: value }),
                }),
              }),
              h(Row, {
                title: t('mobileEnterTitle'),
                desc: t('mobileEnterDesc'),
                disabled: themeOff,
                control: h(Switch, {
                  checked: prefs.mobileEnterNewline !== false,
                  label: t('mobileEnterTitle'),
                  disabled: themeOff,
                  onChange: (on) => writePrefs({ mobileEnterNewline: on }),
                }),
              }),
              h(Row, {
                title: t('runningColorTitle'),
                desc: t('runningColorDesc'),
                disabled: themeOff,
                control: h(Segment, {
                  value: prefs.runningColor,
                  label: t('runningColorTitle'),
                  disabled: themeOff,
                  options: [
                    { value: 'brand', label: t('runningColorBrand') },
                    { value: 'link', label: t('runningColorLink') },
                    { value: 'warm', label: t('runningColorWarm') },
                    { value: 'secondary', label: t('runningColorSecondary') },
                  ],
                  onChange: (value) => writePrefs({ runningColor: value }),
                }),
              }),
              h(Row, {
                title: t('caretMotionTitle'),
                desc: t('caretMotionDesc'),
                disabled: themeOff || peer,
                control: h(Segment, {
                  value: prefs.caretMotion,
                  label: t('caretMotionTitle'),
                  disabled: themeOff || peer,
                  options: [
                    { value: 'typing', label: t('caretMotionSlide') },
                    { value: 'off', label: t('caretMotionJump') },
                  ],
                  onChange: (value) => writePrefs({ caretMotion: value }),
                }),
              }),
              h(Row, {
                title: t('caretShapeTitle'),
                desc: t('caretShapeDesc'),
                disabled: themeOff || peer || prefs.caretMotion === 'off',
                control: h(Segment, {
                  value: prefs.caretShape,
                  label: t('caretShapeTitle'),
                  disabled: themeOff || peer || prefs.caretMotion === 'off',
                  options: [
                    { value: 'line', label: t('caretShapeLine') },
                    { value: 'block', label: t('caretShapeBlock') },
                  ],
                  onChange: (value) => writePrefs({ caretShape: value }),
                }),
              }),
              h(Row, {
                title: t('caretColorTitle'),
                desc: t('caretColorDesc'),
                disabled: themeOff || peer,
                control: h(Segment, {
                  value: prefs.caretColor,
                  label: t('caretColorTitle'),
                  disabled: themeOff || peer,
                  options: [
                    { value: 'native', label: t('caretColorNative') },
                    { value: 'brand', label: t('caretColorBrand') },
                    { value: 'warm', label: t('caretColorWarm') },
                    { value: 'secondary', label: t('caretColorSecondary') },
                  ],
                  onChange: (value) => writePrefs({ caretColor: value }),
                }),
              }))),
          h('section', { className: 'dsh-jing-settings-group', 'data-settings-group-id': 'motion', 'data-settings-group': 'chat', hidden: hiddenFor('chat', 'motion') },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('motionGroup')),
            h('div', { className: 'dsh-jing-settings-card' },
              h('div', { className: 'dsh-jing-settings-card-top', 'data-disabled': peer || themeOff ? '' : undefined },
                h('div', { className: 'dsh-jing-settings-row-text' },
                  h('div', { className: 'dsh-jing-settings-row-title' }, t('chatAnimations')),
                  h('div', { className: 'dsh-jing-settings-row-desc' }, t('chatAnimationsDesc'))),
                h(Switch, {
                  checked: prefs.chatAnimations,
                  label: t('chatAnimations'),
                  disabled: peer || themeOff,
                  onChange: (on) => writePrefs({ chatAnimations: on }),
                })),
              h(Row, {
                title: t('reasoningTitle'),
                desc: t('reasoningDesc'),
                disabled: motionOff,
                control: h(Segment, {
                  value: prefs.reasoningDisplay,
                  label: t('reasoningTitle'),
                  disabled: motionOff,
                  options: [
                    { value: 'stepped', label: t('reasoningStepped') },
                    { value: 'continuous', label: t('reasoningContinuous') },
                    { value: 'collapsed', label: t('reasoningCollapsed') },
                  ],
                  onChange: (value) => writePrefs({ reasoningDisplay: value }),
                }),
              }),
              h(Row, {
                title: t('chatRevealTitle'),
                desc: t('chatRevealDesc'),
                disabled: motionOff,
                control: h(Switch, {
                  checked: prefs.chatReveal !== 'off',
                  label: t('chatRevealTitle'),
                  disabled: motionOff,
                  onChange: (on) => writePrefs({ chatReveal: on ? 'on' : 'off' }),
                }),
              }),
              h(Row, {
                title: t('chatSendTitle'),
                desc: t('chatSendDesc'),
                disabled: motionOff,
                control: h(Switch, {
                  checked: prefs.chatSend,
                  label: t('chatSendTitle'),
                  disabled: motionOff,
                  onChange: (on) => writePrefs({ chatSend: on }),
                }),
              }),
              h(Row, {
                title: t('messageEnterTitle'),
                desc: t('messageEnterDesc'),
                sub: true,
                disabled: enterOff,
                control: h(Segment, {
                  value: prefs.messageEnter,
                  label: t('messageEnterTitle'),
                  disabled: enterOff,
                  options: [
                    { value: 'flight', label: t('messageEnterFlight') },
                    { value: 'grow', label: t('messageEnterGrow') },
                  ],
                  onChange: (value) => writePrefs({ messageEnter: value }),
                }),
              })),
          ),
          h('section', { className: 'dsh-jing-settings-group', 'data-settings-group-id': 'reading', 'data-settings-group': 'chat', hidden: hiddenFor('chat', 'reading') },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('readingGroup')),
            h('div', { className: 'dsh-jing-settings-card' },
              h(Row, {
                title: t('processRowsTitle'),
                desc: t('processRowsDesc'),
                disabled: themeOff,
                control: h(Segment, {
                  value: prefs.processRows,
                  label: t('processRowsTitle'),
                  disabled: themeOff,
                  options: [
                    { value: 'flat', label: t('processRowsFlat') },
                    { value: 'column', label: t('processRowsColumn') },
                  ],
                  onChange: (value) => writePrefs({ processRows: value }),
                }),
              }),
              h(Row, {
                title: t('questionCardTitle'),
                desc: t('questionCardDesc'),
                disabled: themeOff,
                control: h(Switch, {
                  checked: prefs.questionCard !== false,
                  label: t('questionCardTitle'),
                  disabled: themeOff,
                  onChange: (on) => writePrefs({ questionCard: on }),
                }),
              }),
              h(Row, {
                title: t('answerAnchorTitle'),
                desc: t('answerAnchorDesc'),
                disabled: peer || themeOff,
                control: h(Switch, {
                  checked: prefs.answerAnchor,
                  label: t('answerAnchorTitle'),
                  disabled: peer || themeOff,
                  onChange: (on) => writePrefs({ answerAnchor: on }),
                }),
              }))),
          h('section', { className: 'dsh-jing-settings-group', 'data-settings-group-id': 'mascot', 'data-settings-group': 'extras', hidden: hiddenFor('extras', 'mascot') },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('mascotGroup')),
            h('div', { className: 'dsh-jing-settings-card' },
              h(Row, {
                title: t('mascotEnabledTitle'),
                desc: t('mascotEnabledDesc'),
                disabled: themeOff || !prefs.mascotPack,
                control: h(Switch, {
                  checked: prefs.mascotEnabled === true,
                  label: t('mascotEnabledTitle'),
                  disabled: themeOff || !prefs.mascotPack,
                  onChange: (on) => writePrefs({ mascotEnabled: on }),
                }),
              }),
              h(Row, {
                title: t('mascotHeightTitle'),
                desc: t('mascotHeightDesc'),
                disabled: themeOff || !prefs.mascotEnabled,
                control: h(Segment, {
                  value: prefs.mascotHeight,
                  label: t('mascotHeightTitle'),
                  disabled: themeOff || !prefs.mascotEnabled,
                  options: [
                    { value: 'small', label: t('mascotHeightSmall') },
                    { value: 'medium', label: t('mascotHeightMedium') },
                    { value: 'large', label: t('mascotHeightLarge') },
                  ],
                  onChange: (value) => writePrefs({ mascotHeight: value }),
                }),
              }),
              h(Row, {
                title: t('mascotSoundTitle'),
                desc: t('mascotSoundDesc'),
                disabled: themeOff || !prefs.mascotEnabled,
                control: h(Switch, {
                  checked: prefs.mascotSound === true,
                  label: t('mascotSoundTitle'),
                  disabled: themeOff || !prefs.mascotEnabled,
                  onChange: (on) => writePrefs({ mascotSound: on }),
                }),
              }),
              h(MascotPanel, { prefs, t, themeOff }))),
          h('section', { className: 'dsh-jing-settings-group', 'data-settings-group-id': 'monitor', 'data-settings-group': 'extras', hidden: hiddenFor('extras', 'monitor') },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('monitorGroup')),
            h('div', { className: 'dsh-jing-settings-card' },
              h(Row, {
                title: t('monitorEnabledTitle'),
                desc: t('monitorEnabledDesc'),
                control: h(Switch, {
                  checked: prefs.monitorEnabled === true,
                  label: t('monitorEnabledTitle'),
                  onChange: (on) => writePrefs({ monitorEnabled: on }),
                }),
              }),
              h(Row, {
                title: t('monitorJournalTitle'),
                desc: t('monitorJournalDesc'),
                disabled: monitorOff,
                control: h(Switch, {
                  checked: prefs.monitorJournal === true,
                  label: t('monitorJournalTitle'),
                  disabled: monitorOff,
                  onChange: (on) => writePrefs({ monitorJournal: on }),
                }),
              }),
              h('div', { className: 'dsh-jing-focus-editor', 'data-disabled': monitorOff ? '' : undefined },
                h('div', { className: 'dsh-jing-focus-head' },
                  h('div', { className: 'dsh-jing-settings-row-title' }, t('monitorFocusTitle')),
                  h('div', { className: 'dsh-jing-settings-row-desc' }, t('monitorFocusDesc'))),
                focusServices.length > 0
                  ? h('div', { className: 'dsh-jing-focus-chips' }, focusServices.map((prefix) => h('span', {
                      key: prefix, className: 'dsh-jing-focus-chip',
                    },
                      prefix,
                      h('button', {
                        type: 'button', disabled: monitorOff,
                        'aria-label': `${t('monitorFocusRemove')} ${prefix}`, title: `${t('monitorFocusRemove')} ${prefix}`,
                        onClick: () => removeFocusService(prefix),
                      }, activityTrashIcon()))))
                  : h('p', { className: 'dsh-jing-focus-empty' }, t('monitorFocusEmpty')),
                h('div', { className: 'dsh-jing-focus-add' },
                  h('input', {
                    className: 'dsh-jing-activity-input', type: 'text', value: newFocusService,
                    placeholder: t('monitorFocusPlaceholder'), 'aria-label': t('monitorFocusTitle'),
                    disabled: monitorOff, enterKeyHint: 'done', inputMode: 'text', autoCapitalize: 'none', spellCheck: false,
                    onChange: (event) => { setNewFocusService(event.target.value); setFocusError('') },
                    onKeyDown: (event) => { if (event.key === 'Enter') { event.preventDefault(); addFocusService() } },
                  }),
                  h('button', {
                    type: 'button', className: 'dsh-jing-activity-button', 'data-primary': '',
                    disabled: monitorOff, onClick: addFocusService,
                  }, t('activitySourceAdd'))),
                focusError !== '' ? h('p', { className: 'dsh-jing-activity-error', role: 'alert' }, focusError) : null)),
          ),
          h('section', { className: 'dsh-jing-settings-group', 'data-settings-group-id': 'activity', 'data-settings-group': 'extras', hidden: hiddenFor('extras', 'activity') },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('activityGroup')),
            h('div', { className: 'dsh-jing-settings-card dsh-jing-activity-config' },
              h('div', { className: 'dsh-jing-activity-legend' },
                h('div', { className: 'dsh-jing-settings-row-title' }, t('activitySourcesTitle')),
                h('div', { className: 'dsh-jing-settings-row-desc' }, t('activitySourcesDesc'))),
              activitySources.length === 0
                ? h('p', { className: 'dsh-jing-activity-empty' }, t('activitySourceEmpty'))
                : activitySources.map((entry, index) => h(ActivitySourceRow, {
                    key: entry.source, entry, t,
                    onUpdate: (patch) => updateActivitySource(index, patch),
                    onRemove: () => removeActivitySource(index),
                  })),
              h('div', { className: 'dsh-jing-activity-add' },
                h('input', {
                  className: 'dsh-jing-activity-input', type: 'text', value: newActivitySource,
                  placeholder: t('activitySourceName'), 'aria-label': t('activitySourceName'),
                  enterKeyHint: 'next',
                  onChange: (event) => { setNewActivitySource(event.target.value); setActivityError('') },
                }),
                h('input', {
                  className: 'dsh-jing-activity-input', type: 'text', value: newActivityLabel,
                  placeholder: t('activitySourceLabel'), 'aria-label': t('activitySourceLabel'),
                  enterKeyHint: 'done',
                  onChange: (event) => setNewActivityLabel(event.target.value),
                }),
                activityIconSelect({
                  value: newActivityIcon,
                  label: t('activitySourceIcon'),
                  onChange: setNewActivityIcon,
                  t,
                }),
                h('button', {
                  type: 'button', className: 'dsh-jing-activity-button', 'data-primary': '',
                  onClick: addActivitySource,
                }, t('activitySourceAdd'))),
              activityError !== ''
                ? h('p', { className: 'dsh-jing-activity-error', role: 'alert' }, activityError)
                : null,
              h('div', { className: 'dsh-jing-activity-rules' },
                h('div', { className: 'dsh-jing-activity-legend' },
                  h('div', { className: 'dsh-jing-settings-row-title' }, t('activityIconRulesTitle')),
                  h('div', { className: 'dsh-jing-settings-row-desc' }, t('activityIconRulesDesc'))),
                activityIconRules.length === 0
                  ? h('p', { className: 'dsh-jing-activity-empty' }, t('activitySourceEmpty'))
                  : activityIconRules.map((rule, index) => h('div', { key: rule.match, className: 'dsh-jing-activity-row' },
                      h('code', { className: 'dsh-jing-activity-source-name', title: rule.match }, rule.match),
                      activityIconSelect({
                        value: rule.icon,
                        label: `${t('activitySourceIcon')}: ${rule.match}`,
                        includeAuto: false,
                        onChange: (icon) => updateActivityIconRule(index, icon),
                        t,
                      }),
                      h('button', {
                        type: 'button', className: 'dsh-jing-activity-button dsh-jing-activity-remove',
                        'aria-label': `${t('activitySourceRemove')} ${rule.match}`, title: `${t('activitySourceRemove')} ${rule.match}`,
                        onClick: () => removeActivityIconRule(index),
                      }, activityTrashIcon()))),
                h('div', { className: 'dsh-jing-activity-rule-add' },
                  h('input', {
                    className: 'dsh-jing-activity-input', type: 'text', value: newActivityRuleMatch,
                    placeholder: t('activityIconRulePlaceholder'), 'aria-label': t('activityIconRuleMatch'),
                    enterKeyHint: 'done',
                    onChange: (event) => { setNewActivityRuleMatch(event.target.value); setActivityRuleError('') },
                    onKeyDown: (event) => { if (event.key === 'Enter') { event.preventDefault(); addActivityIconRule() } },
                  }),
                  activityIconSelect({
                    value: newActivityRuleIcon,
                    label: t('activitySourceIcon'),
                    includeAuto: false,
                    onChange: setNewActivityRuleIcon,
                    t,
                  }),
                  h('button', {
                    type: 'button', className: 'dsh-jing-activity-button', 'data-primary': '',
                    onClick: addActivityIconRule,
                  }, t('activityIconRuleAdd'))),
                activityRuleError !== ''
                  ? h('p', { className: 'dsh-jing-activity-error', role: 'alert' }, activityRuleError)
                  : null))),
          h('section', { className: 'dsh-jing-settings-group', 'data-settings-group-id': 'debug', 'data-settings-group': 'extras', hidden: hiddenFor('extras', 'debug') },
            h('h3', { className: 'dsh-jing-settings-group-title' }, t('debugGroup')),
            h('div', { className: 'dsh-jing-settings-card' },
              h(Row, {
                title: t('debugHudTitle'),
                desc: t('debugHudDesc'),
                disabled: themeOff,
                control: h(Switch, {
                  checked: prefs.debugHud === true,
                  label: t('debugHudTitle'),
                  disabled: themeOff,
                  onChange: (on) => writePrefs({ debugHud: on }),
                }),
              }))),
          h('p', { className: 'dsh-jing-settings-foot' }, t('foot')))
      }
    }

    const SettingsSection = makeSettingsSection()

    function installReasoningStream(prefs) {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      if (prefs.reasoningDisplay !== 'stepped') return () => {}

      const THINK_ROW = '[data-variant="think"]'
      const TEXT = '[data-markdown-variant]'
      const WINDOW = 'data-dsh-jing-reason-window'
      const TEXT_ATTR = 'data-dsh-jing-reason-text'
      const CAPPED = 'data-dsh-jing-reason-capped'
      const HEIGHT_PROP = '--dsh-jing-reason-window-height'
      const STEP_LINES = 2
      const CAP_PX = 280
      // Phones use the same viewport-relative cap as the CSS scroll windows.
      const capPxOf = () => {
        if (!isPhoneViewport()) return CAP_PX
        const viewport = window.visualViewport
        const height = viewport !== null && viewport.height > 0 ? viewport.height : window.innerHeight
        return Math.min(CAP_PX, Math.round(height * 0.4), 260)
      }
      const HOLD_MS = getActiveDesign().motion.reasoningHoldMs
      const STEP_MS = getActiveDesign().motion.reasoningStepMs

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const windows = new Map()
      let queued = false
      let frame = 0

      const textOf = (row) => {
        const text = row.querySelector(TEXT)
        return text !== null && text.offsetHeight > 0 ? text : null
      }

      const windowOf = (row, text) => {
        let node = text.parentElement
        while (node !== null && node !== row) {
          if (getComputedStyle(node).display !== 'contents') return node
          node = node.parentElement
        }
        return null
      }

      const lineHeightOf = (text) => {
        const value = Number.parseFloat(getComputedStyle(text).lineHeight)
        return Number.isFinite(value) && value > 0 ? value : 20
      }

      const clearWindow = (row) => {
        const state = windows.get(row)
        if (state === undefined) return
        clearTimeout(state.timer)
        windows.delete(row)
        state.window.removeAttribute(WINDOW)
        state.window.removeAttribute(CAPPED)
        state.window.style.removeProperty(HEIGHT_PROP)
        state.text.removeAttribute(TEXT_ATTR)
        state.text.style.removeProperty('transform')
        state.text.style.removeProperty('transition-duration')
      }

      const measureOf = (state) => {
        if (state.lineHeight <= 0) state.lineHeight = lineHeightOf(state.text)
        const stepPx = Math.max(1, Math.round(state.lineHeight * STEP_LINES))
        const textHeight = state.text.offsetHeight
        const cap = capPxOf()
        const height = Math.min(textHeight, cap)
        return { height, capped: height >= cap, reachable: Math.max(0, textHeight - height), stepPx }
      }

      const writeHeight = (state, measure) => {
        const value = measure.capped ? `${Math.max(0, measure.height)}px` : ''
        if (state.window.style.getPropertyValue(HEIGHT_PROP) !== value) {
          if (value === '') state.window.style.removeProperty(HEIGHT_PROP)
          else state.window.style.setProperty(HEIGHT_PROP, value)
        }
        if (measure.capped !== state.window.hasAttribute(CAPPED)) {
          state.window.toggleAttribute(CAPPED, measure.capped)
        }
      }

      const writeOffset = (state, offset) => {
        if (offset === state.offset) return
        state.offset = offset
        if (offset === 0) state.text.style.removeProperty('transform')
        else state.text.style.transform = `translateY(${-offset}px)`
      }

      /** Update the window height; when advance is true also catch the text up whole steps toward the newest line. */
      const settle = (state, advance) => {
        const measure = measureOf(state)
        writeHeight(state, measure)
        if (!measure.capped) {
          writeOffset(state, 0)
          return
        }
        let target = state.offset
        if (advance) {
          const steps = Math.max(1, Math.floor((measure.reachable - state.offset) / measure.stepPx))
          target = Math.min(state.offset + steps * measure.stepPx, measure.reachable)
        } else {
          target = Math.min(state.offset, measure.reachable)
        }
        const distance = target - state.offset
        if (reduceMotion.matches) {
          state.text.style.transitionDuration = '0ms'
        } else if (distance > 0) {
          const pace = Math.round(distance * STEP_MS / Math.max(1, measure.stepPx))
          state.text.style.transitionDuration = `${Math.min(HOLD_MS, Math.max(STEP_MS, pace))}ms`
        }
        writeOffset(state, target)
      }

      const scheduleTick = (row, state) => {
        if (state.timer !== 0 || windows.get(row) !== state || document.hidden) return
        state.timer = setTimeout(() => {
          state.timer = 0
          if (windows.get(row) !== state) return
          const expanded = row.hasAttribute('data-expanded')
          const active = row.getAttribute('data-state') === 'running' && expanded
          if (!active) {
            if (state.active) {
              state.active = false
              state.holdUntil = performance.now() + 600
            }
            // Hold the window until the auto-fold's collapse lands (busy) or the grace runs out.
            if (row.isConnected && expanded && (foldIsBusy() || performance.now() < state.holdUntil)) {
              scheduleTick(row, state)
            } else {
              clearWindow(row)
            }
            return
          }
          state.active = true
          state.holdUntil = 0
          settle(state, true)
          scheduleTick(row, state)
        }, HOLD_MS)
      }

      const reconcile = () => {
        queued = false
        frame = 0
        for (const row of document.querySelectorAll(THINK_ROW)) {
          const expanded = row.hasAttribute('data-expanded')
          const active = row.getAttribute('data-state') === 'running' && expanded
          if (!active) {
            const state = windows.get(row)
            if (state === undefined) continue
            if (state.active) {
              state.active = false
              state.holdUntil = performance.now() + 600
            }
            // A fold is rolling (or about to): keep the capped window until the fold lands.
            const holding = expanded && (foldIsBusy() || performance.now() < state.holdUntil)
            if (!holding) {
              clearWindow(row)
              continue
            }
            settle(state, false)
            scheduleTick(row, state)
            continue
          }
          const existing = windows.get(row)
          if (existing !== undefined) {
            existing.active = true
            existing.holdUntil = 0
          }
          const text = textOf(row)
          if (text === null) {
            clearWindow(row)
            continue
          }
          const win = windowOf(row, text)
          if (win === null) {
            clearWindow(row)
            continue
          }
          let state = windows.get(row)
          if (state !== undefined && (state.text !== text || state.window !== win)) {
            clearWindow(row)
            state = undefined
          }
          if (state === undefined) {
            state = { window: win, text, timer: 0, offset: 0, lineHeight: 0, active: true, holdUntil: 0 }
            windows.set(row, state)
            win.setAttribute(WINDOW, '')
            text.setAttribute(TEXT_ATTR, '')
            settle(state, true)
            scheduleTick(row, state)
          } else {
            settle(state, reduceMotion.matches)
          }
        }
        for (const [row] of [...windows]) {
          if (!row.isConnected) clearWindow(row)
        }
      }

      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(reconcile)
      }

      const onVisibility = () => {
        for (const [row, state] of windows) {
          if (document.hidden) {
            if (state.timer !== 0) {
              clearTimeout(state.timer)
              state.timer = 0
            }
          } else {
            scheduleTick(row, state)
          }
        }
      }

      const onReduceChange = () => {
        // Reduced motion only removes the stepping animation; the height cap
        // and latest-line placement stay active.
        queue()
      }

      const onResize = () => { queue() }

      const observer = new MutationObserver(queue)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['data-state', 'data-expanded'],
      })
      document.addEventListener('visibilitychange', onVisibility)
      reduceMotion.addEventListener('change', onReduceChange)
      window.addEventListener('resize', onResize)
      reconcile()

      return () => {
        observer.disconnect()
        document.removeEventListener('visibilitychange', onVisibility)
        reduceMotion.removeEventListener('change', onReduceChange)
        window.removeEventListener('resize', onResize)
        if (frame !== 0) cancelAnimationFrame(frame)
        for (const row of [...windows.keys()]) clearWindow(row)
      }
    }

    /**
     * Fold height glide for thinking rows: opening rolls the body down from 0;
     * closing is intercepted on the host control, rolled up, then replayed so
     * React still performs the real unmount. A cut-down take on the fold glide
     * in an external MIT-licensed theme plugin chat-fold (see NOTICE.md).
     */
    function installFoldGlide() {
      if (typeof document === 'undefined' || document.body === null) return () => {}

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const GLIDE_MS = getActiveDesign().motion.foldGlideMs
      const GLIDE_EASE = getActiveDesign().motion.foldGlideEase
      // Longer folds take longer: 180ms for a small one, up to 380ms for a tall
      // block (about 270ms for the ~170px turn-process fold).
      const durationFor = (distance) => {
        const scale = GLIDE_MS / 180
        return Math.round(Math.min(380 * scale, Math.max(GLIDE_MS, 260 * Math.sqrt(Math.max(distance, 1) / 150) * scale)))
      }
      const closing = new WeakSet()
      let replaying = false
      let disposed = false
      const activeAnims = new Set()
      const frameIds = new Set()
      const later = (fn) => {
        const id = requestAnimationFrame(() => {
          frameIds.delete(id)
          if (!disposed) fn()
        })
        frameIds.add(id)
      }
      // Host-driven collapses (a thinking disclosure reset, a turn process group
      // folding at the answer) land in one frame. Keep the last laid-out height of
      // each fold root and FLIP it from the old height down to the new one.
      const lastHeights = new WeakMap()
      const lastScrollTops = new WeakMap()
      const collapsing = new WeakSet()
      const tracked = new WeakSet()
      const heightObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.target instanceof HTMLElement) lastHeights.set(entry.target, entry.target.getBoundingClientRect().height)
        }
      })
      const track = (element) => {
        if (tracked.has(element)) return
        tracked.add(element)
        heightObserver.observe(element)
        lastHeights.set(element, element.getBoundingClientRect().height)
      }
      const trackNode = (node) => {
        if (!(node instanceof Element)) return
        if (node.matches('[data-variant="think"], [data-step-process], [data-turn-process-member]')) track(node)
        for (const element of node.querySelectorAll('[data-variant="think"], [data-step-process], [data-turn-process-member]')) track(element)
      }
      const smoothCollapse = (root) => {
        if (reduceMotion.matches || collapsing.has(root)) return
        const previous = lastHeights.get(root)
        if (previous === undefined) return
        const scroller = root.closest('[data-conversation-scroll]')
        const savedTop = scroller === null ? null : (lastScrollTops.get(scroller) ?? scroller.scrollTop)
        const current = root.getBoundingClientRect().height
        if (!(previous - current > 4)) return
        collapsing.add(root)
        markFoldBusy(durationFor(previous - current) + 60)
        const previousBox = root.style.boxSizing
        root.style.boxSizing = 'border-box'
        const anim = root.animate(
          [{ height: `${previous}px`, overflow: 'hidden' }, { height: `${current}px`, overflow: 'hidden' }],
          { duration: durationFor(previous - current), easing: GLIDE_EASE },
        )
        activeAnims.add(anim)
        if (scroller !== null && savedTop !== null) {
          // Reading the collapsed height above made the browser clamp scrollTop
          // to the shorter content; once the first animated frame restores the
          // old height, put the reader's position back before this frame paints.
          // When the reader was following the tail, land on the *current* floor:
          // a turn closing can grow the flow (for example its turn-tail row)
          // while this fold glides, and restoring the stale savedTop would pull
          // the view off the tail and make the host drop following-tail.
          void root.getBoundingClientRect()
          const max = scroller.scrollHeight - scroller.clientHeight
          const followingTail = root.closest('[data-chat-following-tail]') !== null
            || scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 25
          const target = followingTail ? max : Math.max(0, Math.min(savedTop, max))
          if (Math.abs(scroller.scrollTop - target) > 1) scroller.scrollTop = target
        }
        const done = () => {
          activeAnims.delete(anim)
          collapsing.delete(root)
          if (previousBox === '') root.style.removeProperty('box-sizing')
          else root.style.boxSizing = previousBox
          lastHeights.set(root, root.getBoundingClientRect().height)
        }
        anim.onfinish = done
        anim.oncancel = done
        anim.jingRestore = done
      }
      const onScrollCapture = (event) => {
        const target = event.target
        if (target instanceof Element && target.matches('[data-conversation-scroll]')) {
          lastScrollTops.set(target, target.scrollTop)
        }
      }

      const bodyOf = (row) => {
        const header = row.querySelector('[data-disclosure-header]')
        if (header === null) return null
        const next = header.nextElementSibling
        return next instanceof HTMLElement ? next : null
      }

      const rollOpen = (body) => {
        if (body === null || !body.isConnected || reduceMotion.matches) return
        const height = body.getBoundingClientRect().height
        if (height <= 0) return
        const duration = durationFor(height)
        markFoldBusy(duration + 60)
        // getBoundingClientRect is border-box; the host boxes are content-box by
        // default, so animate under border-box and restore it afterwards.
        const previousBox = body.style.boxSizing
        body.style.boxSizing = 'border-box'
        const style = getComputedStyle(body)
        const box = {
          paddingTop: style.paddingTop, paddingBottom: style.paddingBottom,
          marginTop: style.marginTop, marginBottom: style.marginBottom,
        }
        const anim = body.animate(
          [
            { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px', overflow: 'hidden' },
            { height: `${height}px`, ...box, overflow: 'hidden' },
          ],
          { duration, easing: GLIDE_EASE },
        )
        activeAnims.add(anim)
        const restore = () => {
          activeAnims.delete(anim)
          if (previousBox === '') body.style.removeProperty('box-sizing')
          else body.style.boxSizing = previousBox
        }
        anim.onfinish = restore
        anim.oncancel = restore
        anim.jingRestore = restore
      }

      const turnMembers = (button) => {
        const flow = button.closest('[data-chat-flow]')
        const turn = button.getAttribute('data-turn-process')
        if (flow === null || turn === null) return []
        return [...flow.querySelectorAll('[data-turn-process-member]')].filter((row) => row.getAttribute('data-chat-turn') === turn)
      }

      const rollOpenRow = (row) => {
        if (reduceMotion.matches || !row.isConnected || row.hasAttribute('hidden')) return
        const height = row.getBoundingClientRect().height
        if (height <= 0) return
        const gap = Number.parseFloat(getComputedStyle(row).marginTop) || 0
        const duration = durationFor(height)
        markFoldBusy(duration + 60)
        const previousBox = row.style.boxSizing
        row.style.boxSizing = 'border-box'
        const anim = row.animate(
          [{ height: '0px', marginTop: '0px', opacity: 0, overflow: 'hidden' }, { height: `${height}px`, marginTop: `${gap}px`, opacity: 1, overflow: 'hidden' }],
          { duration, easing: GLIDE_EASE },
        )
        activeAnims.add(anim)
        const restore = () => {
          activeAnims.delete(anim)
          if (previousBox === '') row.style.removeProperty('box-sizing')
          else row.style.boxSizing = previousBox
        }
        anim.onfinish = restore
        anim.oncancel = restore
        anim.jingRestore = restore
      }

      const closeRows = (owner, rows, scroller, savedTop, atBottom) => {
        if (closing.has(owner)) return false
        const parts = []
        let total = 0
        for (const row of rows) {
          const height = row.getBoundingClientRect().height
          if (height <= 0) continue
          const gap = Number.parseFloat(getComputedStyle(row).marginTop) || 0
          parts.push({ row, height, gap, previousBox: row.style.boxSizing })
          total += height + gap
        }
        if (parts.length === 0) return false
        closing.add(owner)
        const duration = durationFor(total)
        markFoldBusy(duration + 60)
        const animations = []
        for (const part of parts) {
          const { row, height, gap, previousBox } = part
          row.style.boxSizing = 'border-box'
          const anim = row.animate(
            [{ height: `${height}px`, marginTop: `${gap}px`, overflow: 'hidden' }, { height: '0px', marginTop: '0px', overflow: 'hidden' }],
            { duration, easing: GLIDE_EASE, fill: 'forwards' },
          )
          activeAnims.add(anim)
          const restore = () => {
            activeAnims.delete(anim)
            if (previousBox === '') row.style.removeProperty('box-sizing')
            else row.style.boxSizing = previousBox
          }
          animations.push({ anim, restore })
          anim.jingRestore = restore
        }
        const cleanup = () => {
          for (const { anim, restore } of animations) {
            anim.onfinish = null
            anim.oncancel = null
            try { anim.cancel() } catch {}
            restore()
          }
        }
        let replayed = false
        const replay = () => {
          if (replayed) return
          replayed = true
          closing.delete(owner)
          if (disposed || !owner.isConnected || owner.getAttribute('aria-expanded') !== 'true') {
            cleanup()
            return
          }
          replaying = true
          try { owner.click() } finally { replaying = false }
          // Keep the zero height until the host's hidden attribute lands, then clean up.
          later(cleanup)
        }
        const last = animations[animations.length - 1].anim
        last.onfinish = replay
        last.oncancel = replay
        if (scroller !== null && savedTop !== null) {
          const restoreScroll = () => {
            if (!scroller.isConnected) return
            const max = scroller.scrollHeight - scroller.clientHeight
            const target = atBottom ? max : savedTop
            if (Math.abs(scroller.scrollTop - target) > 1) scroller.scrollTop = target
          }
          restoreScroll()
          later(() => {
            restoreScroll()
            if (document.activeElement === owner) owner.blur()
          })
        }
        return true
      }

      const closeGlide = (owner, body, lookupControl, stillOpen) => {
        if (closing.has(owner)) return false
        const height = body.getBoundingClientRect().height
        if (height <= 0) return false
        closing.add(owner)
        const duration = durationFor(height)
        markFoldBusy(duration + 60)
        const previousBox = body.style.boxSizing
        body.style.boxSizing = 'border-box'
        const style = getComputedStyle(body)
        const anim = body.animate(
          [
            { height: `${height}px`, paddingTop: style.paddingTop, paddingBottom: style.paddingBottom, marginTop: style.marginTop, marginBottom: style.marginBottom, overflow: 'hidden' },
            { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px', overflow: 'hidden' },
          ],
          { duration, easing: GLIDE_EASE },
        )
        activeAnims.add(anim)
        const restore = () => {
          activeAnims.delete(anim)
          if (previousBox === '') body.style.removeProperty('box-sizing')
          else body.style.boxSizing = previousBox
        }
        let replayed = false
        const replay = () => {
          if (replayed) return
          replayed = true
          restore()
          closing.delete(owner)
          if (disposed) return
          // The host may fold the finished turn's process group mid-glide and
          // take the body (cancelling the animation): replay the click at once
          // so the state still lands, through a live control if it was replaced.
          if (!owner.isConnected || !stillOpen()) return
          const live = lookupControl()
          if (live === null) return
          replaying = true
          try { live.click() } finally { replaying = false }
        }
        anim.onfinish = replay
        anim.oncancel = replay
        anim.jingRestore = restore
        return true
      }

      const onClick = (event) => {
        if (replaying || reduceMotion.matches) return
        const target = event.target
        if (!(target instanceof Element)) return
        const turnButton = target.closest('button[data-turn-process]')
        if (turnButton !== null) {
          if (turnButton.disabled || turnButton.getAttribute('aria-expanded') !== 'true') return
          const rows = turnMembers(turnButton).filter((row) => !row.hasAttribute('hidden'))
          if (rows.length === 0) return
          const scroller = turnButton.closest('[data-conversation-scroll]')
          const savedTop = scroller === null ? null : scroller.scrollTop
          const atBottom = scroller !== null && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 25
          const started = closeRows(turnButton, rows, scroller, savedTop, atBottom)
          if (started) {
            event.preventDefault()
            event.stopPropagation()
          }
          return
        }
        const processHeader = target.closest('button[data-process-activity]')
        if (processHeader !== null) {
          const group = processHeader.closest('[data-step-process]')
          if (group === null || group.hasAttribute('data-group-expanded-mode')) return
          const body = group.querySelector('[data-step-process-body]')
          if (body === null || body.hasAttribute('hidden')) return
          const started = closeGlide(group, body, () => processHeader.isConnected ? processHeader : group.querySelector('button[data-process-activity]'), () => !body.hasAttribute('hidden'))
          if (started) {
            event.preventDefault()
            event.stopPropagation()
          }
          return
        }
        const control = target.closest('[data-disclosure-row][role="button"], [data-disclosure-row][data-expandable="true"]')
        if (control === null) return
        const root = control.closest('[data-open]')
        if (root === null) return
        const header = root.querySelector(':scope > [data-disclosure-header]')
        const body = header === null ? null : header.nextElementSibling
        if (!(body instanceof HTMLElement)) return
        const started = closeGlide(root, body, () => control.isConnected ? control : root.querySelector('[data-disclosure-row][role="button"], [role="button"], button'), () => root.hasAttribute('data-open'))
        if (started) {
          event.preventDefault()
          event.stopPropagation()
        }
      }

      const observer = new MutationObserver((records) => {
        for (const record of records) {
          for (const node of record.addedNodes) trackNode(node)
          if (record.type !== 'attributes') continue
          const target = record.target
          if (!(target instanceof Element)) continue
          if (record.attributeName === 'data-expanded') {
            if (!target.matches('[data-variant="think"]')) continue
            if (!target.hasAttribute('data-expanded') && target.closest('[data-step-process-body][hidden]') === null) smoothCollapse(target)
          } else if (record.attributeName === 'data-open') {
            if (!target.hasAttribute('data-open')) continue
            const thinking = target.closest('[data-variant="think"]')
            // A running thinking row streams while it opens: animating a height
            // target measured at insertion clips the text that arrived meanwhile
            // and snaps to the real height when the glide ends. Let the natural
            // growth (and the CSS fade) carry it; completed rows still glide.
            if (thinking !== null && thinking.getAttribute('data-state') === 'running') continue
            const header = target.querySelector(':scope > [data-disclosure-header]')
            const body = header === null ? null : header.nextElementSibling
            if (body instanceof HTMLElement) {
              markFoldBusy(GLIDE_MS + 120)
              rollOpen(body)
            }
          } else if (record.attributeName === 'hidden') {
            if (target.matches('[data-turn-process-member]')) {
              if (!target.hasAttribute('hidden')) {
                if (record.oldValue !== null) rollOpenRow(target)
              } else if (target.closest('[data-step-process-body][hidden]') === null) {
                smoothCollapse(target)
              }
              continue
            }
            if (!target.matches('[data-step-process-body]')) continue
            if (!target.hasAttribute('hidden')) {
              if (record.oldValue === null) continue
              rollOpen(target)
            } else {
              const group = target.closest('[data-step-process]')
              if (group !== null) smoothCollapse(group)
            }
          }
        }
      })
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-expanded', 'hidden', 'data-open'],
        attributeOldValue: true,
      })
      document.addEventListener('click', onClick, true)
      document.addEventListener('scroll', onScrollCapture, true)
      for (const element of document.querySelectorAll('[data-variant="think"], [data-step-process], [data-turn-process-member]')) track(element)

      return () => {
        if (disposed) return
        disposed = true
        observer.disconnect()
        heightObserver.disconnect()
        document.removeEventListener('click', onClick, true)
        document.removeEventListener('scroll', onScrollCapture, true)
        for (const id of frameIds) cancelAnimationFrame(id)
        frameIds.clear()
        for (const anim of [...activeAnims]) {
          anim.onfinish = null
          anim.oncancel = null
          try { anim.cancel() } catch {}
          if (typeof anim.jingRestore === 'function') anim.jingRestore()
        }
        activeAnims.clear()
      }
    }

    /**
     * Capped process-group catch-up (chat-follow): when a capped process body
     * overflows and the reader is not holding it, ease its own scroll to the end
     * as content grows. Behaviour after an external MIT-licensed plugin chat-follow (see NOTICE.md).
     */
    function installProcessFollow() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const BODY = '[data-step-process-body]'
      const CONTENT = '[data-step-process-content]'
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const CATCH_UP_GAP = 40
      const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])
      const held = new WeakSet()
      const live = new Map()
      const pending = new Set()
      let queued = false
      let frame = 0

      const gapOf = (body) => body.scrollHeight - body.clientHeight - body.scrollTop
      const followable = (body) => body.isConnected
        && body.closest('[hidden]') === null
        && body.closest('[data-group-expanded-mode]') === null
        && body.scrollHeight - body.clientHeight > 0
      const check = (body) => {
        if (!followable(body) || held.has(body)) return
        if (gapOf(body) <= CATCH_UP_GAP) return
        if (reduceMotion.matches) body.scrollTop = body.scrollHeight
        else body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' })
      }
      const queue = (body) => {
        if (!body.isConnected) return
        pending.add(body)
        if (queued) return
        queued = true
        frame = requestAnimationFrame(() => {
          queued = false
          frame = 0
          const list = [...pending]
          pending.clear()
          for (const item of list) check(item)
        })
      }
      const onIntent = (event) => {
        const body = event.currentTarget
        if (event.type === 'keydown' && !(event instanceof KeyboardEvent && SCROLL_KEYS.has(event.key))) return
        held.add(body)
      }
      const onScroll = (event) => {
        const body = event.currentTarget
        if (gapOf(body) <= 4) held.delete(body)
      }
      const watchContent = (state, body) => {
        const content = body.querySelector(CONTENT)
        if (content === state.content) return
        if (state.content !== null) state.ro.unobserve(state.content)
        state.content = content
        if (content !== null) state.ro.observe(content)
      }
      const attach = (body) => {
        if (live.has(body)) return
        const ro = new ResizeObserver(() => queue(body))
        live.set(body, { ro, content: null })
        ro.observe(body)
        watchContent(live.get(body), body)
        body.addEventListener('scroll', onScroll, { passive: true })
        body.addEventListener('wheel', onIntent, { passive: true })
        body.addEventListener('touchstart', onIntent, { passive: true })
        body.addEventListener('pointerdown', onIntent, { passive: true })
        body.addEventListener('keydown', onIntent)
        queue(body)
      }
      const detach = (body) => {
        const state = live.get(body)
        if (state === undefined) return
        live.delete(body)
        held.delete(body)
        state.ro.disconnect()
        body.removeEventListener('scroll', onScroll)
        body.removeEventListener('wheel', onIntent)
        body.removeEventListener('touchstart', onIntent)
        body.removeEventListener('pointerdown', onIntent)
        body.removeEventListener('keydown', onIntent)
      }
      const scan = () => {
        for (const body of document.querySelectorAll(BODY)) attach(body)
        for (const body of [...live.keys()]) {
          if (!body.isConnected) detach(body)
          else watchContent(live.get(body), body)
        }
      }
      const observer = new MutationObserver((records) => {
        for (const record of records) {
          if (record.type === 'childList') {
            const body = record.target instanceof Element ? record.target.closest(BODY) : null
            if (body !== null) queue(body)
          } else if (record.attributeName === 'hidden' || record.attributeName === 'data-group-expanded-mode') {
            const target = record.target
            const body = target instanceof Element && target.matches(BODY)
              ? target
              : target instanceof Element ? target.querySelector(BODY) : null
            if (body !== null) queue(body)
          }
        }
        scan()
      })
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden', 'data-group-expanded-mode'],
      })
      scan()
      return () => {
        observer.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
        for (const body of [...live.keys()]) detach(body)
        pending.clear()
      }
    }

    /**
     * Reposition the host's own "back to bottom" button above the lowest visible
     * composer card, centred on the conversation column. The host keeps the
     * button's visibility and click. (After an external plugin chat-follow.)
     */
    /**
     * New conversation rows (thinking, tool calls, commands, process rows)
     * rise in slightly instead of popping: a short fade with a 4px upward
     * settle. Only rows added while the flow is already mounted animate;
     * session switches and hidden rows are left alone.
     */
    function installRowEnter() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const ROW = '[data-chat-flow-kind]'
      const SKIP_KIND = new Set(['user', 'steering', 'turn-tail', 'question-reply'])
      const running = new Set()
      const animateRow = (row) => {
        if (!(row instanceof Element) || !row.isConnected) return
        const kind = row.getAttribute('data-chat-flow-kind')
        if (kind === null || SKIP_KIND.has(kind)) return
        if (row.hasAttribute('hidden') || row.closest('[hidden]') !== null) return
        if (row.closest('[data-chat-running]') !== null) return
        if (row.getBoundingClientRect().height <= 0) return
        const anim = row.animate(
          [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0px)' }],
          { duration: getActiveDesign().motion.rowEnterMs, easing: getActiveDesign().motion.rowEnterEase },
        )
        running.add(anim)
        const done = () => running.delete(anim)
        anim.onfinish = done
        anim.oncancel = done
      }
      const observer = new MutationObserver((records) => {
        if (reduceMotion.matches) return
        for (const record of records) {
          if (record.type !== 'childList') continue
          const parent = record.target
          if (!(parent instanceof Element) || parent.closest('[data-chat-flow]') === null) continue
          for (const node of record.addedNodes) {
            if (!(node instanceof Element)) continue
            if (node.matches('[data-chat-flow]') || node.querySelector('[data-chat-flow]') !== null) continue
            if (node.matches(ROW)) animateRow(node)
            for (const row of node.querySelectorAll(ROW)) animateRow(row)
          }
        }
      })
      observer.observe(document.body, { subtree: true, childList: true })
      return () => {
        observer.disconnect()
        for (const anim of running) {
          try { anim.cancel() } catch {}
        }
        running.clear()
      }
    }

    /**
     * Sent-message entrances (chat-send): the reader's message either grows in
     * place from its bubble corner ("grow") or flies up from the composer input
     * as a ghost copy of the bubble ("flight", default; after an external plugin
     * chat-send, MIT). The provisional submission echo and its replacement user
     * row keep their layout box (visibility: hidden) while the entrance plays.
     */
    function installChatSend(prefs) {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      if (prefs === undefined || prefs.chatSend === false) return () => {}
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const HIDDEN = 'data-dsh-jing-sending'
      const GHOST = 'data-dsh-jing-ghost'
      const FLOW = '[data-chat-flow]'
      const ECHO = '[data-submission-echo]'
      const USER_ROW = '[data-chat-flow-kind="user"]'
      const mode = prefs.messageEnter === 'grow' ? 'grow' : 'flight'
      const handled = new WeakSet()
      for (const echo of document.querySelectorAll(ECHO)) handled.add(echo)
      let active = null
      let rescue = 0
      const clearRescue = () => {
        if (rescue !== 0) {
          clearTimeout(rescue)
          rescue = 0
        }
      }
      const hide = (state, element) => {
        if (!(element instanceof HTMLElement)) return
        if (!element.hasAttribute(HIDDEN)) {
          element.setAttribute(HIDDEN, '')
          state.hidden.add(element)
        }
      }
      const reveal = (state) => {
        for (const element of state.hidden) element.removeAttribute(HIDDEN)
        state.hidden.clear()
      }
      const cleanup = (state) => {
        for (const anim of state.anims) {
          try { anim.cancel() } catch {}
        }
        state.anims.length = 0
        if (state.ghost !== null) {
          state.ghost.remove()
          state.ghost = null
        }
        reveal(state)
      }
      const finish = (state) => {
        if (active !== state) return
        active = null
        clearRescue()
        cleanup(state)
      }
      const rectOf = (element) => {
        if (!(element instanceof Element)) return null
        const rect = element.getBoundingClientRect()
        return rect.width > 0 && rect.height > 0
          ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
          : null
      }
      const bubbleOf = (row) => (row instanceof Element ? row.querySelector('[data-message-bubble]') : null)
      const composerOrigin = () => {
        const card = document.querySelector('[data-composer-card]') ?? document.querySelector('[data-composer-seat]')
        if (!(card instanceof HTMLElement)) return null
        const rect = card.getBoundingClientRect()
        if (rect.width <= 0 || rect.height <= 0) return null
        return {
          left: rect.left + 14,
          top: rect.top + 10,
          width: Math.max(80, rect.width - 28),
          height: 38,
        }
      }
      const growBubble = (state, row) => {
        if (active !== state) return
        reveal(state)
        const target = bubbleOf(row) ?? (row instanceof HTMLElement ? row : null)
        if (target === null || reduceMotion.matches) {
          finish(state)
          return
        }
        const anim = target.animate(
          [{ transform: 'scale(0)' }, { transform: 'scale(1)' }],
          { duration: getActiveDesign().motion.sendGrowMs, easing: getActiveDesign().motion.sendGrowEase, transformOrigin: '100% 100%' },
        )
        state.anims.push(anim)
        anim.onfinish = () => finish(state)
        anim.oncancel = () => finish(state)
      }
      const startGrow = (echo) => {
        const state = { mode: 'grow', echo, row: null, hidden: new Set(), anims: [], ghost: null }
        active = state
        const bubble = bubbleOf(echo)
        if (bubble === null || reduceMotion.matches) {
          active = null
          return
        }
        hide(state, echo)
        rescue = setTimeout(() => finish(state), Math.max(1500, getActiveDesign().motion.sendGrowMs + 500))
        state.growInto = (row) => growBubble(state, row)
      }
      const startFlight = (echo) => {
        const bubble = bubbleOf(echo)
        const destination = rectOf(bubble)
        const origin = composerOrigin()
        if (bubble === null || destination === null || origin === null || reduceMotion.matches) return false
        const state = {
          mode: 'flight', echo, row: null, hidden: new Set(), anims: [], ghost: null,
          destination, flightEnded: false, landed: false,
        }
        active = state
        hide(state, echo)
        const ghost = bubble.cloneNode(true)
        ghost.setAttribute(GHOST, '')
        ghost.removeAttribute('id')
        for (const child of ghost.querySelectorAll('[id]')) child.removeAttribute('id')
        Object.assign(ghost.style, {
          position: 'fixed',
          left: `${origin.left}px`,
          top: `${origin.top}px`,
          width: `${origin.width}px`,
          height: `${origin.height}px`,
          margin: '0',
          boxSizing: 'border-box',
          overflow: 'hidden',
          pointerEvents: 'none',
          zIndex: '9999',
        })
        document.body.appendChild(ghost)
        state.ghost = ghost
        const flight = ghost.animate(
          [
            { left: `${origin.left}px`, top: `${origin.top}px`, width: `${origin.width}px`, height: `${origin.height}px`, opacity: 0.65 },
            { left: `${destination.left}px`, top: `${destination.top}px`, width: `${destination.width}px`, height: `${destination.height}px`, opacity: 1 },
          ],
          { duration: getActiveDesign().motion.sendFlightMs, easing: getActiveDesign().motion.sendFlightEase, fill: 'forwards' },
        )
        state.anims.push(flight)
        rescue = setTimeout(() => finish(state), getActiveDesign().motion.sendRescueMs)
        const land = () => {
          if (active !== state || state.landed) return
          state.landed = true
          const row = state.row ?? (state.echo.isConnected ? state.echo : null)
          const target = rectOf(bubbleOf(row))
          const aligned = target !== null
            && Math.abs(target.left - destination.left) < 1
            && Math.abs(target.top - destination.top) < 1
            && Math.abs(target.width - destination.width) < 1
            && Math.abs(target.height - destination.height) < 1
          if (target === null || aligned || reduceMotion.matches) {
            finish(state)
            return
          }
          const landing = ghost.animate(
            [
              { left: `${destination.left}px`, top: `${destination.top}px`, width: `${destination.width}px`, height: `${destination.height}px`, opacity: 1 },
              { left: `${target.left}px`, top: `${target.top}px`, width: `${target.width}px`, height: `${target.height}px`, opacity: 1 },
            ],
            { duration: getActiveDesign().motion.sendLandMs, easing: getActiveDesign().motion.sendLandEase, fill: 'forwards' },
          )
          state.anims.push(landing)
          landing.onfinish = () => finish(state)
          landing.oncancel = () => finish(state)
        }
        flight.onfinish = () => {
          if (active === state) land()
        }
        flight.oncancel = () => {
          if (active === state) finish(state)
        }
        return true
      }
      const start = (echo) => {
        if (reduceMotion.matches) {
          handled.add(echo)
          return
        }
        if (active !== null) finish(active)
        handled.add(echo)
        if (mode === 'grow') {
          startGrow(echo)
          return
        }
        if (!startFlight(echo)) startGrow(echo)
      }
      const noticeUserRow = (row) => {
        if (active === null || active.row === row) return
        active.row = row
        if (active.mode === 'grow') {
          if (typeof active.growInto === 'function') active.growInto(row)
        } else if (active.mode === 'flight') {
          if (!active.flightEnded) hide(active, row)
        }
      }
      const scan = () => {
        for (const echo of document.querySelectorAll('[data-chat-flow] [data-submission-echo]')) {
          if (!handled.has(echo)) start(echo)
        }
        if (active === null) return
        const rows = document.querySelectorAll('[data-chat-flow] [data-chat-flow-kind="user"]')
        const row = rows.length === 0 ? null : rows[rows.length - 1]
        if (row !== null) noticeUserRow(row)
      }
      const observer = new MutationObserver((records) => {
        let relevant = false
        for (const record of records) {
          const target = record.target
          if (record.type === 'childList') {
            if (target instanceof Element && target.closest(FLOW) !== null) {
              relevant = true
              break
            }
          } else if (record.type === 'attributes' && record.attributeName === 'data-chat-flow-kind'
            && target instanceof Element && target.closest(FLOW) !== null) {
            relevant = true
            break
          }
        }
        if (relevant) scan()
      })
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-chat-flow-kind'],
      })
      return () => {
        observer.disconnect()
        clearRescue()
        if (active !== null) {
          const state = active
          active = null
          cleanup(state)
        }
      }
    }

    /**
     * Answer-first-line anchor (chat-anchor, opt-in via prefs.answerAnchor):
     * when the live answer's streaming mark appears while the reader follows
     * the tail, carry the answer's first line to the top of the transcript and
     * hold the position there while it grows, instead of chasing its last line.
     */
    function installAnswerAnchor(prefs) {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      if (prefs === undefined || prefs.answerAnchor !== true) return () => {}
      const FLOW = '[data-chat-flow]'
      const ANSWER = '[data-chat-flow-kind="assistant-step"]:not([data-turn-process-member])'
      const STREAMING = '[data-streaming]'
      const anchoredRows = new WeakSet()
      let anchored = null
      let observer = null
      let lastWritten = null
      let cancelFrame = 0
      let finishTimer = 0
      const scrollerOf = (row) => row.closest('[data-conversation-scroll]')
      const stopWatch = () => {
        if (observer !== null) {
          observer.disconnect()
          observer = null
        }
        if (cancelFrame !== 0) {
          cancelAnimationFrame(cancelFrame)
          cancelFrame = 0
        }
        if (finishTimer !== 0) {
          clearTimeout(finishTimer)
          finishTimer = 0
        }
        answerAnchorHold = false
        lastWritten = null
      }
      const release = () => {
        anchored = null
        stopWatch()
      }
      const align = () => {
        const row = anchored
        if (row === null || !row.isConnected) {
          release()
          return
        }
        const scroller = scrollerOf(row)
        if (scroller === null) {
          release()
          return
        }
        // Leave a small breathing gap below the top bar; customCss can tune
        // it with --dsh-jing-answer-anchor-gap.
        let gap = 12
        try {
          const raw = getComputedStyle(scroller).getPropertyValue('--dsh-jing-answer-anchor-gap').trim()
          const parsed = raw === '' ? Number.NaN : parseFloat(raw)
          if (Number.isFinite(parsed)) gap = Math.max(0, Math.min(96, parsed))
        } catch {}
        const top = scroller.scrollTop + row.getBoundingClientRect().top - scroller.getBoundingClientRect().top
        const target = Math.max(0, Math.min(top - gap, scroller.scrollHeight - scroller.clientHeight))
        if (Math.abs(scroller.scrollTop - target) > 1) {
          lastWritten = target
          scroller.scrollTop = target
        }
      }
      const liveAnswer = () => {
        const flow = document.querySelector(FLOW)
        if (flow === null) return null
        const rows = flow.querySelectorAll(ANSWER)
        for (let i = rows.length - 1; i >= 0; i -= 1) {
          if (rows[i].querySelector(STREAMING) !== null) return rows[i]
        }
        return null
      }
      const anchorNow = () => {
        cancelFrame = 0
        if (anchored !== null) {
          if (!anchored.isConnected) {
            release()
          } else if (anchored.querySelector(STREAMING) === null) {
            // The streaming mark can be swapped while the answer re-renders;
            // only give up when it stays gone (the answer finished).
            if (finishTimer === 0) {
              finishTimer = setTimeout(() => {
                finishTimer = 0
                if (anchored !== null && anchored.querySelector(STREAMING) === null) release()
              }, 400)
            }
            return
          } else if (finishTimer !== 0) {
            clearTimeout(finishTimer)
            finishTimer = 0
          }
        }
        const row = liveAnswer()
        if (row === null || anchoredRows.has(row)) return
        const flow = row.closest(FLOW)
        if (flow === null || flow.closest('[data-chat-following-tail]') === null) return
        const scroller = scrollerOf(row)
        if (scroller === null) return
        release()
        anchoredRows.add(row)
        anchored = row
        answerAnchorHold = true
        align()
        observer = new ResizeObserver(() => {
          if (anchored === row) align()
        })
        observer.observe(row)
        const column = row.closest(FLOW)
        if (column !== null) observer.observe(column)
      }
      const schedule = () => {
        if (cancelFrame === 0) cancelFrame = requestAnimationFrame(anchorNow)
      }
      const onReaderIntent = (event) => {
        if (anchored === null) return
        if (event.type === 'keydown') {
          const target = event.target
          const tag = target instanceof Element ? target.tagName : ''
          if (tag === 'INPUT' || tag === 'TEXTAREA' || (target instanceof Element && target.isContentEditable)) return
          if (!['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) return
        } else if (event.type === 'pointerdown') {
          const scroller = scrollerOf(anchored)
          if (scroller === null || event.target !== scroller) return
        }
        release()
      }
      const mutationObserver = new MutationObserver((records) => {
        let relevant = false
        for (const record of records) {
          const target = record.target
          const element = target instanceof Element ? target : target.parentElement
          if (element === null || element.closest(FLOW) === null) continue
          if (record.type === 'attributes'
            && (record.attributeName === 'data-streaming' || record.attributeName === 'data-chat-flow-kind')) {
            relevant = true
            break
          }
          if (record.type === 'childList') {
            for (const node of record.addedNodes) {
              if (node instanceof Element && (node.matches(STREAMING) || node.querySelector(STREAMING) !== null)) {
                relevant = true
                break
              }
            }
            if (relevant) break
          }
        }
        if (relevant) schedule()
      })
      mutationObserver.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-streaming', 'data-chat-flow-kind'],
      })
      document.addEventListener('wheel', onReaderIntent, { passive: true, capture: true })
      document.addEventListener('touchstart', onReaderIntent, { passive: true, capture: true })
      document.addEventListener('pointerdown', onReaderIntent, true)
      document.addEventListener('keydown', onReaderIntent, true)
      return () => {
        mutationObserver.disconnect()
        document.removeEventListener('wheel', onReaderIntent, true)
        document.removeEventListener('touchstart', onReaderIntent, true)
        document.removeEventListener('pointerdown', onReaderIntent, true)
        document.removeEventListener('keydown', onReaderIntent, true)
        release()
      }
    }

    /**
     * Pin the live running row just above the composer while the reader
     * follows the tail, so growing content (and the stream slide, which the
     * row counter-slides) never pushes the "深度求索中…" line around.
     */
    /**
     * Flow cards: paint the themed panel as a positioned sibling behind the
     * top-level chat column. Keeping the card outside the column means our
     * chat-follow translateY (and its counter-slide on the running row) cannot
     * drag the card's bottom edge downward every time streamed content grows.
     */
    function installFlowPanel() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const COLUMN = '[data-conversation-scroll] [data-chat-flow]:not([data-step-process-content])'
      const PANEL_ATTR = 'data-dsh-jing-flow-panel'
      const entries = new Map()
      let queued = false
      let frame = 0
      let resizeObserver = null
      let observer = null

      const translateYOf = (element) => {
        const transform = getComputedStyle(element).transform
        if (!transform || transform === 'none') return 0
        const match = /matrix\(([^)]+)\)/.exec(transform)
        if (match === null) return 0
        const ty = Number.parseFloat(match[1].split(',')[5])
        return Number.isFinite(ty) ? ty : 0
      }
      const detach = (column) => {
        const entry = entries.get(column)
        if (entry === undefined) return
        entries.delete(column)
        entry.panel.remove()
        if (resizeObserver !== null) {
          resizeObserver.unobserve(column)
          resizeObserver.unobserve(entry.parent)
        }
        let parentUsed = false
        for (const other of entries.values()) if (other.parent === entry.parent) parentUsed = true
        if (!parentUsed) {
          if (entry.prevPosition === '') entry.parent.style.removeProperty('position')
          else entry.parent.style.setProperty('position', entry.prevPosition, entry.prevPriority)
        }
      }
      const attach = (column) => {
        const parent = column.parentElement
        if (parent === null) return null
        const prevPosition = parent.style.getPropertyValue('position')
        const prevPriority = parent.style.getPropertyPriority('position')
        if (getComputedStyle(parent).position === 'static') parent.style.setProperty('position', 'relative')
        const panel = document.createElement('div')
        panel.className = 'dsh-jing-flow-panel'
        panel.setAttribute(PANEL_ATTR, '')
        panel.setAttribute('aria-hidden', 'true')
        parent.insertBefore(panel, column)
        const entry = { panel, parent, prevPosition, prevPriority }
        entries.set(column, entry)
        if (resizeObserver !== null) {
          resizeObserver.observe(column)
          resizeObserver.observe(parent)
        }
        return entry
      }
      const place = (column, entry) => {
        const rect = column.getBoundingClientRect()
        if (rect.width === 0 && rect.height === 0) {
          if (entry.panel.style.display !== 'none') entry.panel.style.display = 'none'
          return
        }
        if (entry.panel.style.display === 'none') entry.panel.style.removeProperty('display')
        const ty = translateYOf(column)
        const parentRect = entry.parent.getBoundingClientRect()
        const parentStyle = getComputedStyle(entry.parent)
        const originLeft = parentRect.left + (Number.parseFloat(parentStyle.borderLeftWidth) || 0)
        const originTop = parentRect.top + (Number.parseFloat(parentStyle.borderTopWidth) || 0)
        // Stop the panel above the composer seat with a small gap when the
        // transcript scrolls up under the sticky footer; otherwise its bottom
        // edge would sit flush against (and behind) the input card.
        const content = column.closest('[data-conversation-content]')
        const seat = content === null ? null : content.querySelector('[data-composer-seat]')
        const seatRect = seat === null ? null : seat.getBoundingClientRect()
        let bottom = rect.bottom
        if (seatRect !== null && seatRect.height > 0) {
          const phone = typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 560px)').matches
          const statusEl = seat.querySelector('[data-dsh-jing-composer-status]')
          const cardEl = seat.querySelector('[data-composer-card]')
          const statusRect = statusEl === null ? null : statusEl.getBoundingClientRect()
          const cardRect = cardEl === null ? null : cardEl.getBoundingClientRect()
          const limit = phone
            ? ((statusRect !== null && statusRect.height > 0)
                ? statusRect.top - 8
                : (cardRect !== null && cardRect.height > 0 ? cardRect.top - 8 : seatRect.top - 1))
            : seatRect.top - 1
          // On phones, close a near-tail gap above the running row/input card;
          // when the transcript is much shorter than the viewport, keep the
          // panel content-sized instead of painting a large empty card.
          const nearTail = phone && limit - bottom <= 120
          bottom = nearTail ? limit : Math.min(bottom, limit)
        }
        const height = Math.max(0, bottom - rect.top)
        if (height <= 0) {
          if (entry.panel.style.display !== 'none') entry.panel.style.display = 'none'
          return
        }
        if (entry.panel.style.display === 'none') entry.panel.style.removeProperty('display')
        entry.panel.style.left = `${rect.left - originLeft}px`
        entry.panel.style.top = `${rect.top - ty - originTop}px`
        entry.panel.style.width = `${rect.width}px`
        entry.panel.style.height = `${height}px`
      }
      const update = () => {
        queued = false
        frame = 0
        const columns = new Set(document.querySelectorAll(COLUMN))
        for (const column of [...entries.keys()]) {
          if (!columns.has(column) || !column.isConnected || entries.get(column)?.parent !== column.parentElement) detach(column)
        }
        for (const column of columns) {
          if (!column.isConnected) continue
          const entry = entries.get(column) ?? attach(column)
          if (entry !== null) place(column, entry)
        }
      }
      const schedule = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(update)
      }
      resizeObserver = new ResizeObserver(() => {
        // Keep the card's height in step with the column in the same frame as
        // streamed growth and fold animations.
        if (frame !== 0) { cancelAnimationFrame(frame); frame = 0 }
        queued = false
        update()
      })
      observer = new MutationObserver(schedule)
      observer.observe(document.body, { childList: true, subtree: true })
      window.addEventListener('resize', schedule)
      window.addEventListener('scroll', schedule, true)
      const viewportEvents = window.visualViewport ?? null
      viewportEvents?.addEventListener('resize', schedule)
      viewportEvents?.addEventListener('scroll', schedule)
      schedule()
      return () => {
        observer.disconnect()
        window.removeEventListener('resize', schedule)
        window.removeEventListener('scroll', schedule, true)
        viewportEvents?.removeEventListener('resize', schedule)
        viewportEvents?.removeEventListener('scroll', schedule)
        if (frame !== 0) cancelAnimationFrame(frame)
        if (resizeObserver !== null) resizeObserver.disconnect()
        for (const column of [...entries.keys()]) detach(column)
        entries.clear()
      }
    }


    /**
     * Composer running status: mirror the host running row's icon/text/badge
     * into a left-aligned status line directly above the input card, hide the
     * in-panel host running row, and let the conversation panel end above it.
     * The host row stays mounted and keeps updating, so its timers, word swaps
     * and wait badge remain authoritative; we only mirror their result.
     */
    // The running row is driven by the Session state (`useSession`/`useChat`)
    // instead of mirroring the host's in-transcript row. It owns its clock,
    // activity wording, wait badge and icon so a host row re-render or omission
    // cannot hide the visible row. The host row is only hidden while this row
    // is mounted (see CSS :has()).
    const RUNNING_STATUS_WHALE_PATH = 'M8.844 13.742C8.967 12.328 8.45 10.4 8.45 9.65C8.45 8.94 8.88 8.43 9.6 8.43C11.285 8.43 12.106 8.281 12.685 8.104C13.71 7.791 14.585 6.768 15.055 5.945C15.137 5.803 14.99 5.641 14.829 5.671C13.829 5.86 12.828 5.376 11.827 4.978C10.659 4.514 9.491 4.707 8.935 4.876C8.805 4.915 8.658 4.819 8.636 4.686C8.468 3.643 7.405 2.615 5.498 2.238C4.54 2.048 3.748 1.574 3.347 1.202C3.252 1.113 3.088 1.125 3.03 1.242C2.628 2.059 2.168 3.82 5.248 6.115C5.82 6.494 6.31 6.785 6.574 7.637C6.72 8.104 6.157 9.168 6.061 9.368C5.157 11.27 5.089 12.19 4.926 13.742'
    const runningStatusIsZh = () => (document.documentElement.lang || navigator.language || '').toLowerCase().startsWith('zh')
    const runningStatusDefaultPhrase = () => (runningStatusIsZh() ? '深度求索中' : 'Deep diving')
    const runningStatusWaitBadgeText = () => (runningStatusIsZh() ? '暂未响应' : 'No response yet')
    const runningStatusWordsOf = () => runningStatusIsZh()
      ? {
          read: '正在读取文件', readImage: '正在读取图片', search: '正在搜索代码', write: '正在写入文件',
          edit: '正在编辑文件', commands: '正在运行命令', code: '正在运行代码', webSearch: '正在搜索网页',
          webFetch: '正在访问网页', subagents: '正在协调子智能体', plan: '正在更新计划', questions: '等待你的操作',
          tools: '正在调用工具',
          'preparing.read': '准备读取文件', 'preparing.readImage': '准备读取图片', 'preparing.search': '准备搜索代码',
          'preparing.write': '准备写入文件', 'preparing.edit': '准备编辑文件', 'preparing.commands': '准备运行命令',
          'preparing.code': '准备运行代码', 'preparing.webSearch': '准备搜索网页', 'preparing.webFetch': '准备访问网页',
          'preparing.subagents': '准备协调子智能体', 'preparing.plan': '准备更新计划',
          'preparing.questions': '准备提问', 'preparing.tools': '准备调用工具',
        }
      : {
          read: 'Reading files', readImage: 'Reading images', search: 'Searching code', write: 'Writing files',
          edit: 'Editing files', commands: 'Running commands', code: 'Running code',
          webSearch: 'Searching the web', webFetch: 'Visiting web pages', subagents: 'Coordinating subagents',
          plan: 'Updating the plan', questions: 'Waiting for your action', tools: 'Calling tools',
          'preparing.read': 'Preparing to read files', 'preparing.readImage': 'Preparing to read images',
          'preparing.search': 'Preparing to search code', 'preparing.write': 'Preparing to write files',
          'preparing.edit': 'Preparing to edit files', 'preparing.commands': 'Preparing to run commands',
          'preparing.code': 'Preparing to run code', 'preparing.webSearch': 'Preparing to search the web',
          'preparing.webFetch': 'Preparing to visit web pages', 'preparing.subagents': 'Preparing to coordinate subagents',
          'preparing.plan': 'Preparing to update the plan', 'preparing.questions': 'Preparing questions',
          'preparing.tools': 'Preparing tool calls',
        }
    const runningStatusActivityOf = (name) => {
      if (name === 'read') return 'read'
      if (name === 'read_image') return 'readImage'
      if (name === 'grep' || name === 'glob' || name.endsWith('_inspect')) return 'search'
      if (name === 'write') return 'write'
      if (name === 'edit' || name === 'apply_patch') return 'edit'
      if (['bash', 'pwsh', 'exec_command', 'write_stdin'].includes(name) || name.startsWith('terminal_')) return 'commands'
      if (name === 'run_code' || name === 'cua_run_code') return 'code'
      if (name === 'web_search') return 'webSearch'
      if (name === 'web_fetch') return 'webFetch'
      if (name === 'subagent' || name.startsWith('subagent_')) return 'subagents'
      if (['todo_write', 'create_goal', 'update_goal', 'get_goal'].includes(name)) return 'plan'
      if (name === 'ask_user_question' || name === 'request_user_input') return 'questions'
      return 'tools'
    }
    const RUNNING_STATUS_STATE_WORDS = ['运行中', 'Running', '実行中', 'corriendo', '正在运行']
    const runningStatusSummaryOf = (row) => {
      if (!(row instanceof HTMLElement)) return ''
      const lines = row.innerText.split('\n').map((line) => line.trim()).filter(Boolean)
      while (lines.length > 0 && RUNNING_STATUS_STATE_WORDS.includes(lines[0])) lines.shift()
      if (lines.length < 2) return ''
      return lines.slice(1).join(' · ').replace(/\s+/g, ' ').trim()
    }
    const runningStatusActivityNow = (flow) => {
      if (flow === null || flow === undefined) return null
      const rows = flow.querySelectorAll('[data-tool][data-state], [data-program-call][data-state], [data-variant="others"][data-state], [data-sample][data-state], [data-team-command][data-state]')
      for (let i = rows.length - 1; i >= 0; i -= 1) {
        const row = rows[i]
        const state = row.getAttribute('data-state')
        if (state !== 'running' && state !== 'preparing') continue
        let activity = 'commands'
        if (row.hasAttribute('data-tool')) activity = runningStatusActivityOf(row.getAttribute('data-tool') || '')
        else if (row.hasAttribute('data-program-call')) activity = runningStatusActivityOf(row.getAttribute('data-program-call') || '')
        else if (row.hasAttribute('data-sample')) activity = row.getAttribute('data-sample') === 'bash' ? 'commands' : 'tools'
        return { activity, preparing: state === 'preparing', detail: state === 'running' ? runningStatusSummaryOf(row) : '' }
      }
      return null
    }
    const runningStatusSameActivity = (left, right) => {
      if (left === right) return true
      if (left === null || right === null) return false
      return left.activity === right.activity && left.preparing === right.preparing && left.detail === right.detail
    }
    const runningStatusTargetWord = (activity) => {
      if (activity === null) return null
      const table = runningStatusWordsOf()
      const word = table[(activity.preparing ? 'preparing.' : '') + activity.activity] ?? table[activity.activity] ?? null
      if (activity.preparing || activity.detail === '' || word === null) return word
      const clean = activity.detail.length > 32 ? `${activity.detail.slice(0, 31).trimEnd()}…` : activity.detail
      if (activity.activity === 'read' || activity.activity === 'readImage') return runningStatusIsZh() ? `正在读取 ${clean}` : `Reading ${clean}`
      if (activity.activity === 'edit') return runningStatusIsZh() ? `正在编辑 ${clean}` : `Editing ${clean}`
      if (activity.activity === 'write') return runningStatusIsZh() ? `正在写入 ${clean}` : `Writing ${clean}`
      return runningStatusIsZh() ? `${word}：${clean}` : `${word}: ${clean}`
    }
    const runningStatusDurationText = (ms, zhLang) => {
      const total = Math.max(0, Math.floor(ms / 1000))
      const hours = Math.floor(total / 3600)
      const minutes = Math.floor(total / 60) % 60
      const seconds = total % 60
      if (zhLang) {
        const parts = []
        if (hours > 0) parts.push(`${hours}小时`)
        if (total >= 60) parts.push(`${minutes}分`)
        parts.push(`${seconds}秒`)
        return parts.join('')
      }
      const parts = []
      if (hours > 0) parts.push(`${hours}h `)
      if (total >= 60) parts.push(`${minutes}m `)
      parts.push(`${seconds}s`)
      return parts.join('')
    }
    function createRunningStatusRow(React, h) {
      const readRunning = (snapshot) => Boolean(snapshot && snapshot.running)
      const readTurnStart = (snapshot) => {
        const timeline = snapshot && snapshot.timeline
        if (timeline === undefined || timeline === null) return null
        const order = timeline.turnOrder
        const last = order[order.length - 1]
        const turn = last === undefined ? undefined : timeline.turns.get(last)
        return turn && turn.status === 'open' && turn.start && typeof turn.start.time === 'number' ? turn.start.time : null
      }
      return function RunningStatusRow(props) {
        const running = typeof props.useSession === 'function'
          ? props.useSession(readRunning)
          : Boolean(props.session && props.session.running)
        const turnStart = typeof props.useChat === 'function' ? props.useChat(readTurnStart) : null
        const [now, setNow] = React.useState(() => Date.now())
        const [activity, setActivity] = React.useState(null)
        const [badge, setBadge] = React.useState(false)
        const [localStart, setLocalStart] = React.useState(null)
        const [renderedWord, setRenderedWord] = React.useState(() => runningStatusDefaultPhrase())
        const rootRef = React.useRef(null)
        const wordRef = React.useRef(null)
        const activityRef = React.useRef(null)
        const idleSinceRef = React.useRef(0)
        const appliedWordRef = React.useRef(null)
        const swapRef = React.useRef(null)
        const pendingWordRef = React.useRef(null)

        const [active, setActive] = React.useState(running)
        // Keep the row for one frame after `running` turns false. The host
        // follows the tail with native scrolling while its turn closes; if the
        // row unmounts in that same commit the composer shrinks first and the
        // host can drop `data-chat-following-tail`. The old DOM-mirror path
        // unmounted on the next animation frame, so match that timing.
        React.useLayoutEffect(() => {
          if (running) {
            if (!active) setActive(true)
            return undefined
          }
          if (!active) return undefined
          let frame = 0
          frame = requestAnimationFrame(() => { setActive(false) })
          return () => { if (frame !== 0) cancelAnimationFrame(frame) }
        }, [running, active])
        const shown = running || active
        const cancelSwap = () => {
          const swap = swapRef.current
          swapRef.current = null
          if (swap === null) return
          try { swap.outAnim?.cancel() } catch {}
          try { swap.inAnim?.cancel() } catch {}
        }
        const runSwap = (from, to) => {
          const el = wordRef.current
          if (!(el instanceof HTMLElement)) return
          const motion = getActiveDesign().motion
          const swap = { from, to, phase: 'out', outAnim: null, inAnim: null }
          swapRef.current = swap
          el.textContent = from
          swap.outAnim = el.animate(
            [
              { transform: 'translateY(0px)', opacity: 1, filter: 'blur(0px)' },
              { transform: 'translateY(-8px)', opacity: 0, filter: 'blur(2px)' },
            ],
            { duration: motion.wordOutMs, easing: motion.wordEase, fill: 'forwards' },
          )
          swap.outAnim.finished.then(() => {
            if (swapRef.current !== swap || !el.isConnected) return undefined
            try { swap.outAnim.cancel() } catch {}
            swap.phase = 'in'
            el.textContent = to
            setRenderedWord(to)
            swap.inAnim = el.animate(
              [
                { transform: 'translateY(8px)', opacity: 0, filter: 'blur(2px)' },
                { transform: 'translateY(0px)', opacity: 1, filter: 'blur(0px)' },
              ],
              { duration: motion.wordInMs, easing: motion.wordEase },
            )
            return swap.inAnim.finished
          }).then(() => {
            if (swapRef.current !== swap) return
            try { swap.outAnim?.cancel() } catch {}
            try { swap.inAnim?.cancel() } catch {}
            swapRef.current = null
            const next = pendingWordRef.current
            pendingWordRef.current = null
            if (next !== null && next !== undefined && el.isConnected && next !== appliedWordRef.current) {
              const previous = appliedWordRef.current
              appliedWordRef.current = next
              runSwap(previous, next)
            } else if (el.isConnected && el.textContent !== appliedWordRef.current) {
              el.textContent = appliedWordRef.current
              setRenderedWord(appliedWordRef.current)
            }
          }).catch(() => {
            if (swapRef.current !== swap) return
            swapRef.current = null
            try { swap.outAnim?.cancel() } catch {}
            try { swap.inAnim?.cancel() } catch {}
            if (el.isConnected && appliedWordRef.current !== null) {
              el.textContent = appliedWordRef.current
              setRenderedWord(appliedWordRef.current)
            }
          })
        }

        React.useEffect(() => {
          if (!shown) {
            cancelSwap()
            appliedWordRef.current = null
            pendingWordRef.current = null
            setRenderedWord(runningStatusDefaultPhrase())
            setActivity(null)
            activityRef.current = null
            idleSinceRef.current = 0
            setBadge(false)
            setLocalStart(null)
            return
          }
          if (typeof turnStart === 'number') {
            setLocalStart(null)
            return
          }
          setLocalStart((previous) => previous === null ? Date.now() : previous)
        }, [shown, turnStart])

        React.useEffect(() => {
          if (!shown) return undefined
          const root = rootRef.current
          const content = root === null ? null : root.closest('[data-conversation-content]')
          if (content === null) return undefined
          content.setAttribute('data-dsh-jing-composer-running', '')
          return () => {
            if (content.hasAttribute('data-dsh-jing-composer-running')) content.removeAttribute('data-dsh-jing-composer-running')
          }
        }, [shown])

        React.useEffect(() => {
          if (!shown) return undefined
          const root = rootRef.current
          const content = root === null ? null : root.closest('[data-conversation-content]')
          const flowOf = () => content === null ? null : content.querySelector('[data-chat-flow]')
          let disposed = false
          let raf = 0
          const syncActivity = () => {
            if (disposed) return null
            const flow = flowOf()
            const act = flow === null ? null : runningStatusActivityNow(flow)
            if (!runningStatusSameActivity(activityRef.current, act)) {
              activityRef.current = act
              setActivity(act)
            }
            if (act !== null) {
              idleSinceRef.current = 0
              setBadge(false)
            }
            return act
          }
          const sample = () => {
            if (disposed) return
            const act = syncActivity()
            const flow = flowOf()
            const idle = act === null && (flow === null
              || (flow.querySelector('[data-variant="think"][data-state="running"]') === null
                && flow.querySelector('[data-streaming]') === null))
            if (idle) {
              if (idleSinceRef.current === 0) idleSinceRef.current = performance.now()
              setBadge(performance.now() - idleSinceRef.current >= getActiveDesign().motion.overtimeMs)
            } else {
              idleSinceRef.current = 0
              setBadge(false)
            }
            setNow(Date.now())
          }
          syncActivity()
          sample()
          const observer = content === null || typeof MutationObserver !== 'function' ? null : new MutationObserver(() => {
            if (raf !== 0) return
            raf = requestAnimationFrame(() => { raf = 0; syncActivity() })
          })
          if (observer !== null && content !== null) {
            observer.observe(content, {
              subtree: true, childList: true, attributes: true,
              attributeFilter: ['data-state', 'data-tool', 'data-program-call', 'data-sample', 'data-team-command', 'data-variant', 'data-streaming', 'hidden'],
            })
          }
          const timer = setInterval(sample, 400)
          return () => {
            disposed = true
            if (observer !== null) observer.disconnect()
            if (raf !== 0) cancelAnimationFrame(raf)
            clearInterval(timer)
            activityRef.current = null
            idleSinceRef.current = 0
          }
        }, [shown])

        const word = runningStatusTargetWord(activity) ?? runningStatusDefaultPhrase()
        React.useEffect(() => {
          if (!shown) return
          const el = wordRef.current
          if (!(el instanceof HTMLElement)) return
          if (appliedWordRef.current === null) {
            appliedWordRef.current = word
            pendingWordRef.current = null
            if (el.textContent !== word) el.textContent = word
            if (renderedWord !== word) setRenderedWord(word)
            return
          }
          if (appliedWordRef.current === word) {
            pendingWordRef.current = null
            return
          }
          const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
          if (reduce || typeof el.animate !== 'function') {
            appliedWordRef.current = word
            pendingWordRef.current = null
            cancelSwap()
            el.textContent = word
            if (renderedWord !== word) setRenderedWord(word)
            return
          }
          if (swapRef.current !== null) {
            pendingWordRef.current = word
            return
          }
          const from = appliedWordRef.current
          appliedWordRef.current = word
          pendingWordRef.current = null
          runSwap(from, word)
        }, [word, shown])

        React.useEffect(() => () => {
          cancelSwap()
        }, [])

        if (!shown) return null
        const zhLang = runningStatusIsZh()
        const startTime = typeof turnStart === 'number' ? turnStart : (typeof localStart === 'number' ? localStart : null)
        const elapsed = startTime === null ? null : Math.max(1000, now - startTime)
        const duration = elapsed === null ? null : runningStatusDurationText(elapsed, zhLang)
        const prefix = duration === null ? '' : (zhLang ? `用时 ${duration}，` : `for ${duration} · `)
        const suffix = duration === null ? '' : ' ···'
        const icon = h('span', { className: 'dsh-jing-composer-status-icon', 'aria-hidden': 'true' },
          h('span', { className: 'dsh-jing__runningIcon' },
            h('span', { className: 'dsh-jing-whale-animated', 'aria-hidden': 'true' }),
            h('svg', { className: 'dsh-jing-whale-still', viewBox: '0 0 16 16', fill: 'none', width: '100%', height: '100%' },
              h('path', { d: RUNNING_STATUS_WHALE_PATH, stroke: 'currentColor', strokeWidth: 1 }))))
        const badgeEl = h('span', {
          className: 'dsh-jing-wait-badge', 'data-dsh-jing-composer-badge': '',
          style: { display: badge ? 'inline-flex' : 'none' },
        }, badge ? runningStatusWaitBadgeText() : '')
        return h('div', { ref: rootRef, className: 'dsh-jing-composer-status', 'data-dsh-jing-composer-status': '' },
          icon,
          h('span', { className: 'dsh-jing-composer-status-text' },
            prefix === '' ? null : h('span', { key: 'prefix', className: 'dsh-jing-composer-status-part' }, prefix),
            h('span', { key: 'word', ref: wordRef, className: 'dsh-jing-composer-status-word', 'data-dsh-jing-composer-word': '' }, renderedWord),
            suffix === '' ? null : h('span', { key: 'suffix', className: 'dsh-jing-composer-status-part' }, suffix)),
          badgeEl,
          h('span', { className: 'dsh-jing-sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, runningStatusDefaultPhrase()))
      }
    }

    /**
     * Question-card restyle: move the host's model question card (the
     * section inside [data-question-key]) to the end of the conversation flow,
     * restyle it via CSS, add an "Other" label beside the host's custom answer
     * field, and add an Enter hint to the submit button. The host keeps owning
     * the card's state and events; cleanup moves the section back.
     */
    function installMascot(prefs) {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      if (prefs.themeEnabled === false || !prefs.mascotEnabled || !prefs.mascotPack) return () => {}
      let disposed = false
      let wrapper = null
      let canvas = null
      let ctx = null
      let raf = 0
      let lastTs = 0
      let placeTimer = 0
      let placeFrame = 0
      let current = null
      let activeKey = ''
      let baseState = 'idle'
      let reactionState = null
      let dragging = false
      let dragInfo = null
      let activeCard = null
      let embeddedCard = null
      let currentPool = []
      let audio = null
      let imageAbort = null
      const imageCache = new Map()
      let imageBytes = 0
      const IMAGE_BUDGET = 128 * 1024 * 1024
      const indexById = new Map()
      const heights = { small: 110, medium: 150, large: 200 }
      const motionQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
      const smallScreenQuery = typeof window.matchMedia === 'function'
        ? window.matchMedia('(max-width: 768px), (orientation: landscape) and (max-height: 480px)')
        : null
      let reduced = motionQuery ? motionQuery.matches : false
      let hiddenSmall = smallScreenQuery ? smallScreenQuery.matches : false
      let pack = null

      const stopAudio = () => {
        if (audio !== null) {
          try { audio.pause(); audio.removeAttribute('src'); audio.load?.() } catch {}
          audio = null
        }
      }
      const closeCache = () => {
        if (imageAbort !== null) { try { imageAbort.abort() } catch {} imageAbort = null }
        for (const entry of imageCache.values()) {
          try { entry.image.close?.() } catch {}
        }
        imageCache.clear()
        imageBytes = 0
      }
      const evictCache = (keepIndex) => {
        while (imageBytes > IMAGE_BUDGET && imageCache.size > 1) {
          let victim = null
          for (const [index, entry] of imageCache) {
            if (index !== keepIndex && (current === null || index !== current.index)) { victim = [index, entry]; break }
          }
          if (victim === null) break
          imageCache.delete(victim[0])
          imageBytes -= victim[1].bytes
          try { victim[1].image.close?.() } catch {}
        }
      }
      const loadImage = async (index) => {
        const existing = imageCache.get(index)
        if (existing) {
          imageCache.delete(index)
          imageCache.set(index, existing)
          return existing
        }
        const action = pack.actions[index]
        const controller = new AbortController()
        imageAbort = controller
        const response = await fetch(mascotFileUrl(pack.id, pack.rev, index), {
          credentials: 'same-origin', signal: controller.signal,
        })
        if (!response.ok) throw new Error(`角色图加载失败（${response.status}）`)
        const blob = await response.blob()
        const image = await mascotImageFromBlob(blob)
        if (disposed) { image.close?.(); throw new Error('disposed') }
        const bytes = Math.max(1, image.width * image.height * 4)
        const entry = { image, bytes }
        imageCache.set(index, entry)
        imageBytes += bytes
        evictCache(index)
        return entry
      }
      const frameDuration = (action, frame) => {
        const value = action.durs && typeof action.durs[frame] === 'number' ? action.durs[frame] : 1000 / action.fps
        return Math.max(8, Math.min(5000, value))
      }
      const buildOrder = (action, once) => {
        const order = []
        for (let i = 0; i < action.frames; i += 1) order.push(i)
        if (action.mode === 'pingpong' && !once) {
          for (let i = action.frames - 2; i > 0; i -= 1) order.push(i)
        }
        const clips = pack.defaultClips
        const clip = clips && Array.isArray(clips[action.id]) ? clips[action.id] : null
        if (clip && clip[0] >= 0 && clip[0] < clip[1] && clip[1] <= order.length) return order.slice(clip[0], clip[1])
        return order
      }
      const drawFrame = (action, image, frame) => {
        if (ctx === null) return
        const columns = action.columns
        const sx = (frame % columns) * action.width
        const sy = Math.floor(frame / columns) * action.height
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.imageSmoothingEnabled = true
        try { ctx.drawImage(image.source, sx, sy, action.width, action.height, 0, 0, action.width, action.height) } catch {}
      }
      const cardVisible = (card) => {
        if (!(card instanceof Element) || !card.isConnected) return false
        const rect = card.getBoundingClientRect()
        if (rect.width < 40 || rect.height < 16) return false
        const style = getComputedStyle(card)
        return style.visibility !== 'hidden' && style.display !== 'none'
      }
      const findCard = () => {
        if (cardVisible(activeCard)) return activeCard
        const cards = [...document.querySelectorAll('[data-composer-card]')]
        let best = null
        let bestArea = 0
        for (const card of cards) {
          if (!cardVisible(card)) continue
          const rect = card.getBoundingClientRect()
          const area = rect.width * rect.height
          if (area > bestArea) { bestArea = area; best = card }
        }
        return best
      }
      const trackComposer = (event) => {
        const target = event.target instanceof Element ? event.target : null
        const card = target === null ? null : target.closest('[data-composer-card]')
        if (card === null || !(card instanceof Element) || !card.isConnected) return
        if (activeCard === card) return
        activeCard = card
        schedulePlace()
      }
      const syncEmbeddedCard = () => {
        const current = document.querySelector('[data-conversation-content][data-conversation-variant="embedded"] [data-composer-card]')
        if (current === embeddedCard) return false
        embeddedCard = current
        if (current !== null) {
          activeCard = current
        } else if (activeCard !== null && activeCard.closest('[data-conversation-variant="embedded"]') !== null) {
          activeCard = null
        }
        return true
      }
      const place = () => {
        if (disposed || wrapper === null || canvas === null) return
        const card = findCard()
        if (card === null || hiddenSmall) { wrapper.style.visibility = 'hidden'; return }
        const rect = card.getBoundingClientRect()
        const height = heights[prefs.mascotHeight] || heights.medium
        if (canvas.style.height !== `${height}px`) canvas.style.height = `${height}px`
        const cw = canvas.getBoundingClientRect().width
        const ch = canvas.getBoundingClientRect().height
        if (cw < 2 || ch < 2 || rect.width < 2) { wrapper.style.visibility = 'hidden'; return }
        const left = Math.max(6, Math.min(window.innerWidth - cw - 6, rect.right - cw - 12))
        const top = Math.max(6, Math.min(window.innerHeight - ch - 6, rect.top - ch - 2))
        wrapper.style.visibility = 'visible'
        wrapper.style.left = `${Math.round(left)}px`
        wrapper.style.top = `${Math.round(top)}px`
      }
      const schedulePlace = () => {
        if (disposed || placeFrame !== 0) return
        placeFrame = requestAnimationFrame(() => {
          placeFrame = 0
          place()
        })
      }
      const poolFor = (state, fallbackIdle) => {
        const defaults = pack.defaults || {}
        const ids = Array.isArray(defaults[state]) ? defaults[state].filter(id => indexById.has(id)) : []
        if (ids.length > 0) return ids
        if (fallbackIdle && state !== 'idle') {
          const idle = Array.isArray(defaults.idle) ? defaults.idle.filter(id => indexById.has(id)) : []
          if (idle.length > 0) return idle
        }
        return []
      }
      const chooseIndex = (state, fallbackIdle, exclude) => {
        const ids = poolFor(state, fallbackIdle)
        if (ids.length === 0) return -1
        const available = ids.filter(id => id !== exclude)
        const pool = available.length > 0 ? available : ids
        return indexById.get(pool[Math.floor(Math.random() * pool.length)])
      }
      const baseDesired = () => {
        const running = document.querySelector('[data-chat-running]:not([data-holding]), [data-dsh-jing-composer-status]')
        return running !== null ? 'thinking' : 'idle'
      }
      const sceneKey = () => {
        if (dragging) return 'drag'
        if (reactionState !== null) return `reaction:${reactionState}`
        return `base:${baseState}`
      }
      const startAction = async (index, options = {}) => {
        if (disposed || pack === null || index < 0 || index >= pack.actions.length) return
        const action = pack.actions[index]
        const key = options.key ?? sceneKey()
        const token = (startAction.token = (startAction.token || 0) + 1)
        try {
          const entry = await loadImage(index)
          if (disposed || token !== startAction.token || wrapper === null) return
          const once = options.once === true
          const order = buildOrder(action, once)
          if (canvas.width !== action.width) canvas.width = action.width
          if (canvas.height !== action.height) canvas.height = action.height
          canvas.style.height = `${heights[prefs.mascotHeight] || heights.medium}px`
          wrapper.setAttribute('data-pack-id', pack.id)
          wrapper.setAttribute('data-action', action.id)
          wrapper.setAttribute('data-scene', key)
          wrapper.setAttribute('data-ready', '')
          current = {
            index, action, image: entry.image, order, pos: 0, elapsed: 0,
            once, key, drawn: -1, scene: options.scene ?? key,
          }
          activeKey = key
          currentPool = poolFor(options.poolState ?? '', false).map(id => indexById.get(id))
          place()
          if (reduced || hiddenSmall) {
            const still = once ? order[0] : Math.min(action.still, action.frames - 1)
            drawFrame(action, entry.image, order.includes(still) ? still : order[0])
            current.drawn = still
            return
          }
          drawFrame(action, entry.image, order[0])
          current.drawn = order[0]
          stopAudio()
          if (prefs.mascotSound && action.audio) {
            try {
              const nextAudio = new Audio(mascotFileUrl(pack.id, pack.rev, index, { sound: true }))
              nextAudio.volume = 0.35
              audio = nextAudio
              void nextAudio.play().catch(() => {})
            } catch {}
          }
          cancelAnimationFrame(raf)
          raf = requestAnimationFrame(tick)
        } catch (error) {
          if (!disposed && error && error.message !== 'disposed') console.warn('[oh-my-jing] mascot action failed:', error)
        }
      }
      const pickReaction = () => {
        const states = ['poke-left', 'poke-right', 'tickle', 'happy']
        const available = states.filter(state => poolFor(state, false).length > 0)
        if (available.length === 0) return null
        const state = available[Math.floor(Math.random() * available.length)]
        return { state, index: chooseIndex(state, false) }
      }
      const finishCurrent = () => {
        cancelAnimationFrame(raf)
        raf = 0
        if (current !== null && current.key.startsWith('reaction:')) {
          reactionState = null
          current = null
          activeKey = ''
          ensureScene()
          return
        }
        if (current !== null && current.scene === 'drag' && dragging) {
          const next = chooseIndex('drag', true, current.action.id)
          if (next >= 0) { void startAction(next, { once: false, key: 'drag', scene: 'drag', poolState: 'drag' }); return }
        }
        current = null
        activeKey = ''
        ensureScene()
      }
      const tick = (ts) => {
        if (disposed || reduced || hiddenSmall || current === null) { raf = 0; return }
        if (document.hidden) { raf = 0; return }
        if (lastTs === 0) lastTs = ts
        const delta = Math.max(0, Math.min(250, ts - lastTs))
        lastTs = ts
        current.elapsed += delta
        let guard = 0
        while (current !== null && guard < 64) {
          const frame = current.order[current.pos]
          const duration = frameDuration(current.action, frame)
          if (current.elapsed < duration) break
          current.elapsed -= duration
          current.pos += 1
          if (current.pos >= current.order.length) {
            if (current.once) { finishCurrent(); return }
            current.pos = 0
            const pool = currentPool.length > 0 ? currentPool : poolFor(current.key.startsWith('base:') ? current.key.slice(5) : '', true).map(id => indexById.get(id))
            if (pool.length > 1) {
              const nextId = pool.filter(idx => idx !== current.index)[Math.floor(Math.random() * Math.max(1, pool.length - 1))]
              const next = nextId ?? pool[0]
              const key = current.key
              const scene = current.scene
              const poolState = key.startsWith('base:') ? key.slice(5) : key === 'drag' ? 'drag' : ''
              void startAction(next, { once: false, key, scene, poolState })
              return
            }
          }
          guard += 1
        }
        if (current === null) return
        const frame = current.order[current.pos]
        if (current.drawn !== frame) {
          drawFrame(current.action, current.image, frame)
          current.drawn = frame
        }
        raf = requestAnimationFrame(tick)
      }
      const ensureScene = () => {
        if (disposed || pack === null) return
        const nextBase = baseDesired()
        if (nextBase !== baseState) baseState = nextBase
        const key = sceneKey()
        if (key === activeKey && current !== null) return
        activeKey = key
        if (dragging) {
          const index = chooseIndex('drag', true)
          if (index >= 0) {
            void startAction(index, { once: false, key, scene: 'drag', poolState: 'drag' })
            return
          }
        }
        if (reactionState !== null) {
          const index = chooseIndex(reactionState, false)
          if (index >= 0) {
            void startAction(index, { once: true, key, scene: 'reaction', poolState: reactionState })
            return
          }
          reactionState = null
        }
        const state = baseState
        const poolState = state
        const index = chooseIndex(state, true)
        if (index < 0) return
        void startAction(index, { once: false, key: `base:${state}`, scene: state, poolState })
      }
      const triggerReaction = () => {
        if (dragging || reactionState !== null) return
        const pick = pickReaction()
        if (pick === null) return
        reactionState = pick.state
        activeKey = `reaction:${pick.state}`
        void startAction(pick.index, { once: true, key: activeKey, scene: 'reaction', poolState: pick.state })
      }
      const resetResume = () => {
        lastTs = 0
        if (current !== null && current.key.startsWith('reaction:')) {
          if (reduced || hiddenSmall) drawFrame(current.action, current.image, current.order[0])
          else { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick) }
          return
        }
        activeKey = ''
        current = null
        ensureScene()
      }
      const onMotionChange = () => {
        reduced = motionQuery ? motionQuery.matches : false
        if (reduced) {
          cancelAnimationFrame(raf)
          raf = 0
          if (current !== null) drawFrame(current.action, current.image, Math.min(current.action.still, current.action.frames - 1))
          stopAudio()
        } else resetResume()
      }
      const onSmallChange = () => {
        hiddenSmall = smallScreenQuery ? smallScreenQuery.matches : false
        if (hiddenSmall) {
          cancelAnimationFrame(raf); raf = 0
          wrapper.style.visibility = 'hidden'
          stopAudio()
        } else {
          place()
          lastTs = 0
          if (current !== null && !reduced) { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick) }
        }
      }
      const onVisibility = () => {
        if (document.hidden) { stopAudio(); cancelAnimationFrame(raf); raf = 0 }
        else if (current !== null && !reduced && !hiddenSmall) { lastTs = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick) }
      }
      const onPointerDown = (event) => {
        if (event.button !== 0) return
        event.preventDefault()
        const rect = wrapper.getBoundingClientRect()
        dragInfo = { id: event.pointerId, startX: event.clientX, startY: event.clientY, originLeft: rect.left, originTop: rect.top, moved: false }
        try { canvas.setPointerCapture(event.pointerId) } catch {}
      }
      const onPointerMove = (event) => {
        if (dragInfo === null || event.pointerId !== dragInfo.id) return
        const dx = event.clientX - dragInfo.startX
        const dy = event.clientY - dragInfo.startY
        if (!dragInfo.moved && Math.hypot(dx, dy) > 4) {
          dragInfo.moved = true
          dragging = true
          reactionState = null
          activeKey = ''
          current = null
          ensureScene()
        }
        if (dragInfo.moved) {
          wrapper.style.left = `${Math.round(Math.max(6, Math.min(window.innerWidth - 40, dragInfo.originLeft + dx)))}px`
          wrapper.style.top = `${Math.round(Math.max(6, Math.min(window.innerHeight - 40, dragInfo.originTop + dy)))}px`
        }
      }
      const endPointer = (event) => {
        if (dragInfo === null || event.pointerId !== dragInfo.id) return
        const moved = dragInfo.moved
        dragInfo = null
        try { canvas.releasePointerCapture(event.pointerId) } catch {}
        if (moved) {
          dragging = false
          place()
          lastTs = 0
          if (current !== null) { activeKey = sceneKey(); current = null }
          activeKey = ''
          ensureScene()
        } else {
          triggerReaction()
        }
      }
      const start = async () => {
        try {
          const catalogue = await fetchMascotCatalogue()
          if (disposed) return
          const summary = catalogue.packs.find(item => item.id === prefs.mascotPack)
          if (!summary) return
          pack = await fetchMascotPack(summary.id, summary.rev)
          if (disposed || pack === null || !Array.isArray(pack.actions)) return
          pack.actions.forEach((action, index) => indexById.set(action.id, index))
          wrapper = document.createElement('div')
          wrapper.className = 'dsh-jing-mascot'
          wrapper.setAttribute('data-dsh-jing-mascot-root', '')
          wrapper.setAttribute('data-pack-id', pack.id)
          wrapper.setAttribute('data-dsh-jing-mascot-ready', '')
          wrapper.style.visibility = 'hidden'
          wrapper.title = pack.name || pack.id
          canvas = document.createElement('canvas')
          canvas.className = 'dsh-jing-mascot-canvas'
          canvas.width = 1
          canvas.height = 1
          canvas.style.height = `${heights[prefs.mascotHeight] || heights.medium}px`
          ctx = canvas.getContext('2d')
          canvas.addEventListener('pointerdown', onPointerDown)
          canvas.addEventListener('pointermove', onPointerMove)
          canvas.addEventListener('pointerup', endPointer)
          canvas.addEventListener('pointercancel', endPointer)
          wrapper.append(canvas)
          document.body.append(wrapper)
          document.body.setAttribute('data-dsh-jing-mascot', '')
          window.addEventListener('resize', schedulePlace)
          window.addEventListener('scroll', schedulePlace, true)
          document.addEventListener('visibilitychange', onVisibility)
          document.addEventListener('focusin', trackComposer, true)
          document.addEventListener('pointerdown', trackComposer, true)
          motionQuery?.addEventListener?.('change', onMotionChange)
          smallScreenQuery?.addEventListener?.('change', onSmallChange)
          placeTimer = window.setInterval(schedulePlace, 600)
          syncEmbeddedCard()
          place()
          baseState = baseDesired()
          ensureScene()
        } catch (error) {
          if (!disposed) console.warn('[oh-my-jing] mascot unavailable:', error)
        }
      }
      const dispose = () => {
        if (disposed) return
        disposed = true
        cancelAnimationFrame(raf)
        raf = 0
        if (placeFrame !== 0) cancelAnimationFrame(placeFrame)
        if (placeTimer !== 0) window.clearInterval(placeTimer)
        document.removeEventListener('focusin', trackComposer, true)
        document.removeEventListener('pointerdown', trackComposer, true)
        activeCard = null
        embeddedCard = null
        stopAudio()
        closeCache()
        window.removeEventListener('resize', schedulePlace)
        window.removeEventListener('scroll', schedulePlace, true)
        document.removeEventListener('visibilitychange', onVisibility)
        motionQuery?.removeEventListener?.('change', onMotionChange)
        smallScreenQuery?.removeEventListener?.('change', onSmallChange)
        if (canvas !== null) {
          canvas.removeEventListener('pointerdown', onPointerDown)
          canvas.removeEventListener('pointermove', onPointerMove)
          canvas.removeEventListener('pointerup', endPointer)
          canvas.removeEventListener('pointercancel', endPointer)
        }
        if (wrapper !== null) wrapper.remove()
        wrapper = null
        canvas = null
        ctx = null
        document.body.removeAttribute('data-dsh-jing-mascot')
      }
      const observer = new MutationObserver(() => {
        if (disposed || pack === null) return
        const embeddedChanged = syncEmbeddedCard()
        const next = baseDesired()
        if (next !== baseState) {
          baseState = next
          if (reactionState === null && !dragging) ensureScene()
        }
        if (embeddedChanged) {
          place()
        } else {
          schedulePlace()
        }
      })
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-chat-running', 'data-holding', 'data-content-phase'] })
      void start()
      const disposeAll = () => {
        observer.disconnect()
        dispose()
      }
      return disposeAll
    }

    const CARET_PROBE_PROPERTIES = ['padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height']
    const CARET_MIRRORED_PROPERTIES = [
      'direction', 'font-family', 'font-size', 'font-size-adjust', 'font-stretch', 'font-style',
      'font-variant', 'font-weight', 'font-feature-settings', 'font-variation-settings', 'font-kerning',
      'letter-spacing', 'word-spacing', 'line-height', 'text-align', 'text-indent', 'text-transform',
      'tab-size', 'white-space', 'word-break', 'overflow-wrap', 'hyphens',
      'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    ]
    const caretChildIndex = (parent, child) => {
      let index = 0
      for (let node = parent.firstChild; node !== null; node = node.nextSibling) {
        if (node === child) return index
        index += 1
      }
      return -1
    }
    const caretNearestBreak = (range) => {
      const container = range.startContainer
      const offset = range.startOffset
      if (container instanceof HTMLBRElement) return { lineBreak: container, before: offset === 0 }
      if (container instanceof Text) {
        const parent = container.parentNode
        if (parent === null) return null
        const index = caretChildIndex(parent, container)
        if (index < 0) return null
        if (offset === container.data.length) {
          const next = parent.childNodes[index + 1]
          if (next instanceof HTMLBRElement) return { lineBreak: next, before: true }
        }
        if (offset === 0) {
          const previous = parent.childNodes[index - 1]
          if (previous instanceof HTMLBRElement) return { lineBreak: previous, before: false }
        }
        return null
      }
      const next = container.childNodes[offset]
      if (next instanceof HTMLBRElement) return { lineBreak: next, before: true }
      const previous = container.childNodes[offset - 1]
      if (previous instanceof HTMLBRElement) return { lineBreak: previous, before: false }
      return null
    }
    const caretFamilyNames = (list) => list.split(',').map(name => name.trim().replace(/^["']|["']$/g, '').toLowerCase())
    let caretFaceGeneration = 0
    let caretNotedSurfaces = new WeakSet()
    const caretMeasuredFamilies = new Set()
    const caretEmptyLineSpots = new Map()
    const caretPlainSpots = new WeakMap()
    const noteCaretFamily = (surface) => {
      if (caretNotedSurfaces.has(surface)) return
      caretNotedSurfaces.add(surface)
      caretMeasuredFamilies.add(getComputedStyle(surface).fontFamily)
    }
    const resetCaretFamilies = () => { caretNotedSurfaces = new WeakSet() }
    const noteCaretFacesLoaded = (faces) => {
      const loaded = new Set()
      for (const face of faces) loaded.add(caretFamilyNames(face.family)[0])
      let named = false
      for (const list of caretMeasuredFamilies) {
        if (caretFamilyNames(list).some(name => loaded.has(name))) { named = true; break }
      }
      if (!named) return false
      caretFaceGeneration += 1
      caretEmptyLineSpots.clear()
      caretNotedSurfaces = new WeakSet()
      return true
    }
    const takeCaretEmptySpot = (copied, probeRoot) => {
      const probe = document.createElement('div')
      probe.style.cssText = 'position:fixed;top:0;left:0;visibility:hidden;pointer-events:none'
      for (let i = 0; i < CARET_PROBE_PROPERTIES.length; i += 1) probe.style.setProperty(CARET_PROBE_PROPERTIES[i], copied[i])
      probe.style.whiteSpace = 'pre-wrap'
      probe.appendChild(document.createElement('br'))
      probeRoot.appendChild(probe)
      const probeRect = probe.getBoundingClientRect()
      const breakElement = probe.firstElementChild
      const breakRect = breakElement === null ? null : breakElement.getBoundingClientRect()
      probe.remove()
      if (breakRect === null) return null
      return { dx: breakRect.left - probeRect.left, dy: breakRect.top - probeRect.top, height: breakRect.height }
    }
    const caretEmptyLineBox = (input, probeRoot) => {
      if (probeRoot === null) return null
      const style = getComputedStyle(input)
      const copied = CARET_PROBE_PROPERTIES.map(name => style.getPropertyValue(name))
      const key = copied.join('\u0000')
      let spot = caretEmptyLineSpots.get(key)
      if (spot === undefined) {
        spot = takeCaretEmptySpot(copied, probeRoot)
        caretEmptyLineSpots.set(key, spot)
      }
      if (spot === null) return null
      const inputRect = input.getBoundingClientRect()
      return { left: inputRect.left + spot.dx, top: inputRect.top + spot.dy, height: spot.height }
    }
    const caretRangeCharWidth = (range) => {
      try {
        const container = range.startContainer
        const offset = range.startOffset
        const probe = range.cloneRange()
        if (container instanceof Text) {
          const data = container.data
          if (data.length === 0) return 0
          if (offset < data.length) {
            const cp = data.codePointAt(offset) ?? 0
            probe.setEnd(container, Math.min(data.length, offset + (cp > 0xffff ? 2 : 1)))
          } else {
            let start = offset - 1
            const low = data.charCodeAt(start)
            if (start > 0 && low >= 0xdc00 && low <= 0xdfff) {
              const high = data.charCodeAt(start - 1)
              if (high >= 0xd800 && high <= 0xdbff) start -= 1
            }
            probe.setStart(container, Math.max(0, start))
            probe.setEnd(container, offset)
          }
          const rect = probe.getBoundingClientRect()
          return rect.width > 0 ? rect.width : 0
        }
      } catch {}
      return 0
    }
    const caretMeasureRichBase = (input, range, probeRoot) => {
      const rect = range.getBoundingClientRect()
      if (rect.height > 0) return { box: { left: rect.left, top: rect.top, height: rect.height }, field: null }
      const anchor = caretNearestBreak(range)
      if (anchor === null) {
        if (input.firstChild !== null) return null
        const box = caretEmptyLineBox(input, probeRoot)
        return box === null ? null : { box, field: null }
      }
      const breakRect = anchor.lineBreak.getBoundingClientRect()
      if (anchor.before) return { box: { left: breakRect.left, top: breakRect.top, height: breakRect.height }, field: null }
      // Lexical's managed <br> at the end of a paragraph is not a real new line;
      // its own rect is the right line box, while adding line-height would push
      // the drawn caret a whole line down.
      if (anchor.lineBreak.hasAttribute('data-lexical-managed-linebreak')) {
        return { box: { left: breakRect.left, top: breakRect.top, height: breakRect.height }, field: null }
      }
      const block = anchor.lineBreak.parentElement
      if (block === null) return null
      const lineHeight = Number.parseFloat(getComputedStyle(block).lineHeight)
      return {
        box: {
          left: block.getBoundingClientRect().left,
          top: breakRect.top + (Number.isFinite(lineHeight) ? lineHeight : breakRect.height),
          height: breakRect.height,
        },
        field: null,
      }
    }
    const caretMeasureRich = (input, range, probeRoot) => {
      const reading = caretMeasureRichBase(input, range, probeRoot)
      if (reading === null) return null
      return { ...reading, blockWidth: caretRangeCharWidth(range) }
    }
    const takeCaretPlainSpot = (input, caretAt, endKeyed, width, copied, probeRoot) => {
      const mirror = document.createElement('div')
      mirror.style.cssText = 'position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;margin:0;border:0;box-sizing:content-box;height:auto;overflow:hidden'
      for (let i = 0; i < CARET_MIRRORED_PROPERTIES.length; i += 1) mirror.style.setProperty(CARET_MIRRORED_PROPERTIES[i], copied[i])
      mirror.style.width = `${width}px`
      const marker = document.createElement('span')
      mirror.textContent = input.value.slice(0, caretAt)
      marker.textContent = input.value.slice(caretAt) || '\u200b'
      mirror.appendChild(marker)
      probeRoot.appendChild(mirror)
      const mirrorRect = mirror.getBoundingClientRect()
      let spot = marker.getClientRects()[0]
      let edge = spot === undefined ? undefined : spot.left
      const before = mirror.firstChild
      if (endKeyed && spot !== undefined && before instanceof Text && caretAt > 0 && input.value[caretAt - 1] !== '\n') {
        const previous = document.createRange()
        previous.setStart(before, caretAt - 1)
        previous.setEnd(before, caretAt)
        const rects = previous.getClientRects()
        const last = rects[rects.length - 1]
        if (last !== undefined && last.top < spot.top - 1) { spot = last; edge = last.right }
      }
      let blockWidth = 0
      try {
        const probe = document.createRange()
        const after = marker.firstChild
        const beforeText = mirror.firstChild
        if (input.value.length > caretAt && after instanceof Text && after.data.length > 0) {
          const cp = after.data.codePointAt(0) ?? 0
          probe.setStart(after, 0)
          probe.setEnd(after, Math.min(after.data.length, cp > 0xffff ? 2 : 1))
          blockWidth = probe.getBoundingClientRect().width
        } else if (beforeText instanceof Text && beforeText.data.length > 0) {
          let start = beforeText.data.length - 1
          const low = beforeText.data.charCodeAt(start)
          if (start > 0 && low >= 0xdc00 && low <= 0xdfff) {
            const high = beforeText.data.charCodeAt(start - 1)
            if (high >= 0xd800 && high <= 0xdbff) start -= 1
          }
          probe.setStart(beforeText, start)
          probe.setEnd(beforeText, beforeText.data.length)
          blockWidth = probe.getBoundingClientRect().width
        }
      } catch {}
      mirror.remove()
      if (spot === undefined || edge === undefined) return null
      let dy = spot.top - mirrorRect.top
      if (input instanceof HTMLInputElement) {
        const contentHeight = input.clientHeight - (Number.parseFloat(getComputedStyle(input).paddingTop) || 0) - (Number.parseFloat(getComputedStyle(input).paddingBottom) || 0)
        dy += Math.max(0, (contentHeight - spot.height) / 2)
      }
      let height = spot.height
      if (!(height > 0)) {
        const style = getComputedStyle(input)
        const line = Number.parseFloat(style.lineHeight)
        height = Number.isFinite(line) ? line : Number.parseFloat(style.fontSize) * 1.4
      }
      return { dx: edge - mirrorRect.left, dy, height, blockWidth }
    }
    const caretMeasurePlain = (input, endKeyed, probeRoot) => {
      if (probeRoot === null) return null
      const field = DOMRect.fromRect(input.getBoundingClientRect())
      const style = getComputedStyle(input)
      const paddingX = Number.parseFloat(style.paddingLeft) + Number.parseFloat(style.paddingRight)
      const width = Math.max(0, input.clientWidth - (Number.isFinite(paddingX) ? paddingX : 0))
      const caretAt = input.selectionEnd
      if (caretAt === null) return null
      const copied = CARET_MIRRORED_PROPERTIES.map(name => style.getPropertyValue(name))
      const key = `${caretFaceGeneration}\u0000${endKeyed ? 'end' : 'plain'}\u0000${caretAt}\u0000${width}\u0000${input.value}\u0000${copied.join('\u0000')}`
      const remembered = caretPlainSpots.get(input)
      let spot = remembered !== undefined && remembered.key === key ? remembered.spot : null
      if (remembered === undefined || remembered.key !== key) {
        spot = takeCaretPlainSpot(input, caretAt, endKeyed, width, copied, probeRoot)
        caretPlainSpots.set(input, { key, spot })
      }
      if (spot === null) return null
      return {
        box: {
          left: field.left + input.clientLeft + spot.dx - input.scrollLeft,
          top: field.top + input.clientTop + spot.dy - input.scrollTop,
          height: spot.height,
        },
        field,
        blockWidth: spot.blockWidth ?? 0,
      }
    }
    const caretClipToField = (input, field, box) => {
      const clipTop = field.top + input.clientTop
      const clipBottom = clipTop + input.clientHeight
      const top = Math.max(box.top, clipTop)
      const bottom = Math.min(box.top + box.height, clipBottom)
      if (bottom - top < 1) return null
      return { left: box.left, top, height: bottom - top }
    }

    function installCaretMotion(prefs) {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      if (prefs.themeEnabled === false || prefs.caretMotion === 'off') return () => {}
      const CARET_ATTR = 'data-dsh-jing-caret'
      const HOST_ATTR = 'data-dsh-jing-caret-host'
      const LAYER_ATTR = 'data-dsh-jing-caret-layer'
      const VISIBLE_ATTR = 'data-dsh-jing-caret-visible'
      const COLOR_PROP = '--dsh-jing-caret-color'
      const BLINK_NAME = 'dsh-jing-caret-blink'
      const FOCUS_SETTLE_MS = getActiveDesign().motion.focusSettleMs
      const motionQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
      let reducedMotion = motionQuery ? motionQuery.matches : false
      let disposed = false
      let queued = false
      let raf = 0
      let focusTimer = 0
      let transitionRaf = 0
      let compositionRaf = 0
      let endKeyed = false
      const layers = new Map()
      const watched = new Map()
      const probeHome = document.createElement('div')
      probeHome.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;contain:layout style;pointer-events:none;visibility:hidden'
      probeHome.setAttribute('aria-hidden', 'true')
      const probeRoot = probeHome.attachShadow({ mode: 'open' })
      document.body.appendChild(probeHome)

      const deepestActiveElement = () => {
        let active = document.activeElement
        while (active !== null && active.shadowRoot !== null && active.shadowRoot.activeElement !== null) active = active.shadowRoot.activeElement
        return active
      }
      const caretSurfaceOf = (element) => {
        if (!(element instanceof HTMLElement)) return null
        if (element.matches('[data-composer-input]')) return 'rich'
        if (element instanceof HTMLTextAreaElement &&
            (element.closest('[data-composer-seat]') !== null ||
             element.closest('[data-dsh-jing-question-surface]') !== null ||
             element.closest('[data-question-key]') !== null)) {
          if (element.disabled || element.readOnly) return null
          return 'plain'
        }
        return null
      }
      const queue = () => {
        if (disposed || queued) return
        queued = true
        raf = requestAnimationFrame(() => {
          raf = 0
          queued = false
          if (!disposed) syncCaret()
        })
      }
      const markTyped = () => { endKeyed = false }
      const noteKey = (event) => {
        if (event.key === 'Shift' || event.key === 'Control' || event.key === 'Meta' || event.key === 'Alt') return
        endKeyed = event.key === 'End' && !event.shiftKey
      }
      const clearEndKey = () => { endKeyed = false }
      const followPlainScroll = (event) => {
        const target = event.composedPath()[0] ?? event.target
        if (!(target instanceof HTMLTextAreaElement) && !(target instanceof HTMLInputElement)) return
        if (layers.has(target)) queue()
      }
      const stopWatching = (input) => {
        const stop = watched.get(input)
        if (stop === undefined) return
        stop()
        watched.delete(input)
      }
      const watchRich = (input) => {
        for (const [surface] of watched) {
          if (!surface.isConnected) stopWatching(surface)
        }
        if (watched.has(input)) return
        const observer = new MutationObserver(queue)
        observer.observe(input, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['contenteditable', 'data-composer-input', 'data-composer-chip-selected'] })
        const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(queue) : null
        resize?.observe(input)
        watched.set(input, () => { observer.disconnect(); resize?.disconnect() })
      }
      const syncAfterFocusChange = () => {
        queue()
        if (focusTimer !== 0) window.clearTimeout(focusTimer)
        focusTimer = window.setTimeout(() => {
          focusTimer = 0
          if (disposed) return
          const active = deepestActiveElement()
          if (active instanceof HTMLElement && caretSurfaceOf(active) !== null && !active.hasAttribute(CARET_ATTR)) queue()
        }, FOCUS_SETTLE_MS)
      }
      const hideLayer = (layer) => {
        if (!layer.visible) return
        layer.caret.removeAttribute(VISIBLE_ATTR)
        layer.visible = false
      }
      const releaseLayer = (input, layer) => {
        layer.caret.remove()
        input.removeAttribute(CARET_ATTR)
        if (layer.markedHost) layer.host.removeAttribute(HOST_ATTR)
      }
      const layerFor = (input) => {
        const host = input.parentElement
        if (host === null) return null
        const known = layers.get(input)
        if (known !== undefined && known.host === host) {
          if (!known.caret.isConnected) {
            host.appendChild(known.caret)
            known.visible = false
          }
          return known
        }
        if (known !== undefined) { releaseLayer(input, known); layers.delete(input) }
        const hostStyle = getComputedStyle(host)
        if (hostStyle.display === 'contents') return null
        const markedHost = hostStyle.position === 'static'
        if (markedHost) host.setAttribute(HOST_ATTR, '')
        const caret = document.createElement('div')
        caret.setAttribute(LAYER_ATTR, '')
        caret.setAttribute('aria-hidden', 'true')
        host.appendChild(caret)
        const layer = { caret, visible: false, host, markedHost, lastTransform: '', lastHeight: '', lastWidth: '' }
        layers.set(input, layer)
        return layer
      }
      const nativeCaretColour = (input) => {
        const style = getComputedStyle(input)
        return style.caretColor === 'auto' || style.caretColor === 'rgba(0, 0, 0, 0)' || style.caretColor === 'transparent'
          ? style.color
          : style.caretColor
      }
      const syncCaret = () => {
        if (disposed) return
        if (reducedMotion) {
          for (const [input, layer] of layers) { releaseLayer(input, layer); input.removeAttribute(CARET_ATTR) }
          layers.clear()
          for (const surface of [...watched.keys()]) stopWatching(surface)
          return
        }
        const selection = document.getSelection()
        const active = deepestActiveElement()
        const kind = caretSurfaceOf(active)
        if (kind === 'rich' && active instanceof HTMLElement) watchRich(active)
        let target = null
        let range = null
        if (kind === 'rich' && active instanceof HTMLElement && active.isContentEditable &&
            !active.hasAttribute('data-composer-chip-selected') &&
            selection !== null && selection.isCollapsed && selection.rangeCount > 0) {
          const candidate = selection.getRangeAt(0)
          if (active.contains(candidate.startContainer)) { target = active; range = candidate }
        }
        if (kind === 'plain' && active instanceof HTMLTextAreaElement && active.selectionStart === active.selectionEnd) {
          target = active
        }
        for (const [input, layer] of layers) {
          if (!input.isConnected) {
            releaseLayer(input, layer)
            layers.delete(input)
            stopWatching(input)
            continue
          }
          if (input === target) continue
          hideLayer(layer)
          input.removeAttribute(CARET_ATTR)
        }
        if (target === null) return
        const layer = layerFor(target)
        if (layer === null) { target.removeAttribute(CARET_ATTR); return }
        const reading = target instanceof HTMLTextAreaElement
          ? caretMeasurePlain(target, endKeyed, probeRoot)
          : range === null ? null : caretMeasureRich(target, range, probeRoot)
        noteCaretFamily(target)
        if (reading === null) { target.removeAttribute(CARET_ATTR); hideLayer(layer); return }
        const box = reading.field === null ? reading.box : caretClipToField(target, reading.field, reading.box)
        if (box === null || !(box.height > 0)) { target.removeAttribute(CARET_ATTR); hideLayer(layer); return }
        const hostRect = layer.host.getBoundingClientRect()
        const left = Math.round(box.left - hostRect.left - layer.host.clientLeft + layer.host.scrollLeft)
        const top = Math.round(box.top - hostRect.top - layer.host.clientTop + layer.host.scrollTop)
        const transform = `translate(${left}px, ${top}px)`
        const height = `${box.height}px`
        const shape = prefs.caretShape === 'block' ? 'block' : 'line'
        const fallbackWidth = Math.max(4, (Number.parseFloat(getComputedStyle(target).fontSize) || 14) * 0.6)
        const measuredWidth = typeof reading.blockWidth === 'number' && reading.blockWidth > 0 ? reading.blockWidth : fallbackWidth
        const width = shape === 'block' ? `${Math.round(Math.max(4, measuredWidth) * 100) / 100}px` : '2px'
        const fresh = !layer.visible
        if (!target.hasAttribute(CARET_ATTR)) {
          const colour = prefs.caretColor === 'brand'
            ? 'var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary, currentColor))'
            : prefs.caretColor === 'warm'
              ? 'var(--dsw-alias-state-warn-label, var(--dsh-jing-running-color, currentColor))'
              : prefs.caretColor === 'secondary'
                ? 'var(--dsw-alias-label-secondary, currentColor)'
                : nativeCaretColour(target)
          if (colour !== '') layer.caret.style.setProperty(COLOR_PROP, colour)
        }
        if (layer.caret.getAttribute('data-dsh-jing-caret-shape') !== shape) layer.caret.setAttribute('data-dsh-jing-caret-shape', shape)
        const moved = layer.lastTransform !== transform || layer.lastHeight !== height || layer.lastWidth !== width
        if (!fresh && moved) {
          // Restart the blink from the read phase before the write lands, so
          // the caret never blinks dark while the reader is still typing.
          for (const animation of layer.caret.getAnimations()) {
            if (animation instanceof CSSAnimation && animation.animationName === BLINK_NAME) {
              try { animation.currentTime = 0 } catch {}
            }
          }
        }
        if (fresh) layer.caret.style.transitionProperty = 'none'
        if (layer.lastTransform !== transform) { layer.lastTransform = transform; layer.caret.style.transform = transform }
        if (layer.lastHeight !== height) { layer.lastHeight = height; layer.caret.style.height = height }
        if (layer.lastWidth !== width) { layer.lastWidth = width; layer.caret.style.width = width }
        if (fresh) {
          if (transitionRaf !== 0) cancelAnimationFrame(transitionRaf)
          transitionRaf = requestAnimationFrame(() => {
            transitionRaf = 0
            if (!disposed) layer.caret.style.transitionProperty = ''
          })
          layer.visible = true
          layer.caret.setAttribute(VISIBLE_ATTR, '')
          target.setAttribute(CARET_ATTR, '')
        } else {
          target.setAttribute(CARET_ATTR, '')
        }
      }
      const onFieldInput = (event) => {
        const target = event.composedPath()[0] ?? event.target
        if (target instanceof Element && caretSurfaceOf(target) !== null) queue()
      }
      const onCompositionStart = () => queue()
      const onCompositionEnd = () => {
        if (compositionRaf !== 0) cancelAnimationFrame(compositionRaf)
        compositionRaf = requestAnimationFrame(() => { compositionRaf = 0; queue() })
      }
      const onScroll = (event) => followPlainScroll(event)
      const onFacesLoaded = (event) => { if (noteCaretFacesLoaded(event.fontfaces)) queue() }
      const onMotionChange = () => {
        reducedMotion = motionQuery ? motionQuery.matches : false
        queue()
      }
      const bodyObserver = new MutationObserver(() => {
        for (const [input, layer] of layers) {
          input.removeAttribute(CARET_ATTR)
          layer.caret.style.removeProperty(COLOR_PROP)
        }
        resetCaretFamilies()
        queue()
      })
      bodyObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-ds-dark-theme', 'data-dsh-jing-font-ui', 'data-dsh-jing-font-prose', 'data-dsh-jing-composer-scope', 'data-dsh-jing-composer-gap'],
      })
      document.addEventListener('selectionchange', queue)
      document.addEventListener('focusin', syncAfterFocusChange)
      document.addEventListener('focusout', syncAfterFocusChange)
      document.addEventListener('beforeinput', markTyped)
      document.addEventListener('input', onFieldInput, true)
      document.addEventListener('compositionstart', onCompositionStart, true)
      document.addEventListener('compositionend', onCompositionEnd, true)
      document.addEventListener('keydown', noteKey, true)
      document.addEventListener('pointerdown', clearEndKey, true)
      document.addEventListener('scroll', onScroll, true)
      window.addEventListener('resize', queue)
      motionQuery?.addEventListener?.('change', onMotionChange)
      if (document.fonts && typeof document.fonts.addEventListener === 'function') document.fonts.addEventListener('loadingdone', onFacesLoaded)
      queue()
      return () => {
        if (disposed) return
        disposed = true
        if (raf !== 0) cancelAnimationFrame(raf)
        if (transitionRaf !== 0) cancelAnimationFrame(transitionRaf)
        if (compositionRaf !== 0) cancelAnimationFrame(compositionRaf)
        if (focusTimer !== 0) window.clearTimeout(focusTimer)
        document.removeEventListener('selectionchange', queue)
        document.removeEventListener('focusin', syncAfterFocusChange)
        document.removeEventListener('focusout', syncAfterFocusChange)
        document.removeEventListener('beforeinput', markTyped)
        document.removeEventListener('input', onFieldInput, true)
        document.removeEventListener('compositionstart', onCompositionStart, true)
        document.removeEventListener('compositionend', onCompositionEnd, true)
        document.removeEventListener('keydown', noteKey, true)
        document.removeEventListener('pointerdown', clearEndKey, true)
        document.removeEventListener('scroll', onScroll, true)
        window.removeEventListener('resize', queue)
        motionQuery?.removeEventListener?.('change', onMotionChange)
        if (document.fonts && typeof document.fonts.removeEventListener === 'function') document.fonts.removeEventListener('loadingdone', onFacesLoaded)
        bodyObserver.disconnect()
        for (const [input, layer] of layers) releaseLayer(input, layer)
        layers.clear()
        for (const surface of [...watched.keys()]) stopWatching(surface)
        watched.clear()
        probeHome.remove()
        resetCaretFamilies()
      }
    }

  const NS = 'sessionActivity'
  const ACTIVITY_ID = 'session-activity'
  const RPC_CHANNEL = '/session-activity'
  const STYLE_ID = 'session-activity-panel-style'
  const STATUSES = ['running', 'attention', 'waiting', 'done', 'failed', 'canceled', 'inactive']
  const STATUS_PRIORITY = ['attention', 'running', 'waiting', 'failed', 'canceled', 'done', 'inactive']
  const MAX_LINE_ENTRIES = 64
  const MAX_LINE_CHARS = 16 * 1024
  const EMPTY_ITEMS = Object.freeze([])

  const SESSION_ACTIVITY_ZH = {
    'section.title': '补充信息',
    'content.source': '来源',
    'content.empty': '暂无详情',
    'group.generic': '{label}（{count}）',
  }
  const SESSION_ACTIVITY_EN = {
    'section.title': 'Supplemental activity',
    'content.source': 'Source',
    'content.empty': 'No details',
    'group.generic': '{label} ({count})',
  }

  const PANEL_CSS = `
.session-activity-details { display: flex; flex-direction: column; gap: 2px; min-width: 0; max-width: 100%; box-sizing: border-box; padding: 2px 0 4px; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-secondary); word-break: break-word; }
.session-activity-collapse { display: grid; grid-template-rows: 0fr; opacity: 0; min-width: 0; transition: grid-template-rows 180ms ease, opacity 160ms ease; }
.session-activity-collapse[data-open] { grid-template-rows: 1fr; opacity: 1; }
.session-activity-collapse > .session-activity-collapse-inner { overflow: hidden; min-height: 0; min-width: 0; }
.session-activity-line { white-space: pre-wrap; overflow-wrap: anywhere; }
.session-activity-lines { display: flex; flex-direction: column; gap: 2px; min-width: 0; max-width: 100%; box-sizing: border-box; max-height: min(260px, 35vh); overflow: auto; overscroll-behavior: auto; padding: 4px 6px; border-radius: 4px; background: color-mix(in srgb, var(--dsw-alias-label-secondary) 6%, transparent); font-family: var(--ds-font-family-code, var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)); font-size: 11px; line-height: 1.5; }
.session-activity-empty { font-size: 12px; color: var(--dsw-alias-label-tertiary); }
.session-activity-flow { display: flex; flex-direction: column; min-width: 0; }
.session-activity-flow[hidden] { display: none !important; }
.session-activity-flow-item { min-width: 0; }
.session-activity-flow-summary { display: flex; width: 100%; align-items: center; gap: 6px; min-height: var(--dsh-design-session-row-min-height); padding: var(--dsh-design-session-row-padding); border: 0; border-radius: var(--dsh-design-session-row-radius); background: none; color: var(--dsw-alias-label-secondary); font: inherit; font-size: var(--dsh-content-font-size, 14px); line-height: calc(var(--dsh-design-session-row-line-height) + var(--dsh-content-font-delta, 0px)); text-align: left; cursor: pointer; }
.session-activity-flow-summary:focus-visible { color: var(--dsw-alias-label-primary); }
@media (hover: hover) {
  .session-activity-flow-summary:hover { color: var(--dsw-alias-label-primary); }
}
.session-activity-flow-summary:focus-visible { outline: 1px solid var(--dsw-alias-link, currentColor); outline-offset: 1px; }
.session-activity-flow-group-items { display: grid; grid-template-rows: 0fr; opacity: 0; min-width: 0; transition: grid-template-rows 180ms ease, opacity 160ms ease; }
.session-activity-flow-group-items[data-open] { grid-template-rows: 1fr; opacity: 1; }
.session-activity-flow-group-inner { display: flex; flex-direction: column; min-width: 0; min-height: 0; overflow: hidden; padding-left: 18px; padding-right: 12px; }
.session-activity-flow-group-items[data-open] > .session-activity-flow-group-inner { max-height: var(--dsh-design-session-group-max); overflow-x: hidden; overflow-y: auto; overscroll-behavior-y: auto; scrollbar-gutter: stable; }
.session-activity-flow-group-items .session-activity-flow-summary { min-height: var(--dsh-design-session-sub-min-height); padding: var(--dsh-design-session-sub-padding); }
.session-activity-flow[data-session-activity-standalone] { padding: 2px 0 4px; }
.session-activity-flow-leading { position: relative; flex: none; width: 16px; height: 16px; display: inline-flex; align-items: center; justify-content: center; color: var(--dsw-alias-label-tertiary); }
.session-activity-flow-leading > * { position: absolute; inset: 0; margin: auto; width: 14px; height: 14px; }
.session-activity-flow-icon { display: inline-flex; opacity: 1; transition: opacity 100ms ease; }
.session-activity-flow-chevron-down, .session-activity-flow-chevron-up { opacity: 0; transition: opacity 100ms ease; }
.session-activity-flow-summary[aria-expanded="true"] .session-activity-flow-icon { opacity: 0; }
.session-activity-flow-summary[aria-expanded="true"] .session-activity-flow-chevron-up { opacity: 1; }
@media (hover: hover) {
  .session-activity-flow-summary:hover .session-activity-flow-icon { opacity: 0; }
  .session-activity-flow-summary[aria-expanded="false"]:hover .session-activity-flow-chevron-down { opacity: 1; }
}
.session-activity-details[hidden] { display: none !important; }
.session-activity-flow-text { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: inherit; }
.session-activity-flow-summary[data-running] .session-activity-flow-text {
  background-image: linear-gradient(105deg, currentColor 0%, currentColor 38%, color-mix(in srgb, currentColor 45%, #FFFFFF) 50%, currentColor 62%, currentColor 100%);
  background-size: 260% 100%;
  background-position: 100% 50%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: session-activity-shimmer var(--dsh-design-session-shimmer) linear infinite;
}
@keyframes session-activity-shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: -60% 50%; }
}
@media (prefers-reduced-motion: reduce) {
  .session-activity-flow-summary[data-running] .session-activity-flow-text {
    background-image: none;
    -webkit-background-clip: border-box;
    background-clip: border-box;
    -webkit-text-fill-color: currentColor;
    animation: none;
  }
}
.session-activity-flow-meta { flex: none; max-width: 42%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
.session-activity-flow .session-activity-details { padding: 0; }
.session-activity-flow .session-activity-details-inner { padding: 0 0 0 24px; min-width: 0; }
.session-activity-flow .session-activity-details-inner > :last-child { padding-bottom: 6px; }
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] > .session-activity-flow { padding-inline: 12px; }
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] > [data-chat-flow-kind] + .session-activity-flow { border-top: 0.5px solid var(--dsw-alias-border-l1, transparent); }
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] > .session-activity-flow .session-activity-flow-summary { min-height: 36px; box-sizing: border-box; padding-block: 6px; }
body[data-oh-my-jing][data-dsh-jing-process-column] [data-step-process-content] > .session-activity-flow .session-activity-flow-item + .session-activity-flow-item { border-top: 0.5px solid var(--dsw-alias-border-l1, transparent); }
@media (max-width: 560px) {
  .session-activity-flow-group-inner { padding-left: 10px; padding-right: 10px; }
  .session-activity-flow .session-activity-details-inner { padding-left: 14px; }
  .session-activity-lines { max-height: 200px; }
}
@media (prefers-reduced-motion: reduce) {
  .session-activity-flow-leading > *, .session-activity-collapse, .session-activity-flow-group-items { transition: none; }
}
`

  function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
  }

  function clipText(text, max) {
    if (text.length <= max) return text
    if (max <= 1) return '…'
    let cut = max - 1
    const code = text.charCodeAt(cut - 1)
    if (code >= 0xD800 && code <= 0xDBFF) cut -= 1
    return `${text.slice(0, cut)}…`
  }

  function cleanSingleLine(value, max) {
    if (typeof value !== 'string') return undefined
    const text = value.replace(/\s+/g, ' ').trim()
    if (text === '') return undefined
    return clipText(text, max)
  }

  function cleanMultiLine(value, max) {
    if (typeof value !== 'string') return undefined
    const text = value.replace(/\r\n?/g, '\n').trimEnd()
    if (text.trim() === '') return undefined
    return clipText(text, max)
  }

  /** Defensively normalize one Host-provided item; malformed entries are dropped. */
  function normalizeServerItem(value) {
    if (!isRecord(value)) return null
    const id = cleanSingleLine(value.id, 200)
    const source = cleanSingleLine(value.source, 64)
    const text = cleanSingleLine(value.text, 300)
    if (id === undefined || source === undefined || text === undefined) return null
    if (typeof value.status !== 'string' || !STATUSES.includes(value.status)) return null
    if (typeof value.time !== 'number' || !Number.isFinite(value.time) || value.time < 0) return null
    const item = { id, source, status: value.status, text, time: Math.round(value.time) }
    if (Number.isInteger(value.turn) && value.turn >= 0) item.turn = value.turn
    if (typeof value.icon === 'string' && /^[a-z0-9_-]{1,32}$/.test(value.icon.trim())) item.icon = value.icon.trim()
    const statusText = cleanSingleLine(value.statusText, 120)
    if (statusText !== undefined) item.statusText = statusText
    if (Array.isArray(value.description)) {
      const description = value.description
        .map(entry => cleanSingleLine(entry, 300))
        .filter(entry => entry !== undefined)
        .slice(0, 8)
      if (description.length > 0) item.description = description
    }
    if (Array.isArray(value.lines)) {
      const lines = value.lines
        .map(entry => cleanMultiLine(entry, MAX_LINE_CHARS))
        .filter(entry => entry !== undefined)
        .slice(0, MAX_LINE_ENTRIES)
      if (lines.length > 0) item.lines = lines
    }
    if (typeof value.durationMs === 'number' && Number.isFinite(value.durationMs) && value.durationMs >= 0) {
      item.durationMs = Math.round(value.durationMs)
    }
    return item
  }

  /** Map the persisted item onto the SessionPanelActivityItem contract. */
  function mapServerItem(item) {
    const details = {}
    if (item.statusText !== undefined) details.statusText = item.statusText
    if (item.description !== undefined) details.description = item.description
    if (item.durationMs !== undefined) details.usage = { durationMs: item.durationMs }
    const mapped = {
      id: item.id,
      status: item.status,
      text: item.text,
      time: item.time,
      action: { kind: 'expand' },
    }
    if (Object.keys(details).length > 0) mapped.details = details
    return mapped
  }

  function installStyles() {
    if (typeof document === 'undefined' || !document.head) return () => {}
    if (document.getElementById(STYLE_ID)) return () => {}
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = PANEL_CSS
    document.head.appendChild(style)
    return () => {
      if (style.parentNode) style.parentNode.removeChild(style)
    }
  }

  function formatActivityTime(time) {
    try {
      return new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return ''
    }
  }

  function splitDetails(item) {
    const lines = Array.isArray(item.lines) ? item.lines : []
    const seen = new Set(lines)
    const description = (Array.isArray(item.description) ? item.description : []).filter(entry => !seen.has(entry))
    return { description, lines }
  }

  function detailsUseCodeBlock(item) {
    const lines = item.lines ?? []
    return lines.some(line => line.includes('\n') || line.length > 200)
  }

  function fillDetails(details, item, sourceLabel, scrollMemory, scrollKey) {
    details.replaceChildren()
    const sourceRow = document.createElement('div')
    sourceRow.className = 'session-activity-line'
    sourceRow.textContent = `${sourceLabel}: ${item.source}`
    details.appendChild(sourceRow)
    const { description, lines } = splitDetails(item)
    for (const entry of description) {
      const row = document.createElement('div')
      row.className = 'session-activity-line'
      row.textContent = entry
      details.appendChild(row)
    }
    if (lines.length === 0) return
    const appendLine = (parent, line) => {
      const row = document.createElement('div')
      row.className = 'session-activity-line'
      row.textContent = line
      parent.appendChild(row)
    }
    if (detailsUseCodeBlock(item)) {
      const box = document.createElement('div')
      box.className = 'session-activity-lines'
      for (const line of lines) appendLine(box, line)
      details.appendChild(box)
      if (scrollMemory !== undefined && scrollKey !== undefined) {
        box.setAttribute('data-session-activity-scroll-key', scrollKey)
        box.addEventListener('scroll', () => {
          scrollMemory.set(scrollKey, box.scrollTop)
        }, { passive: true })
      }
    } else {
      for (const line of lines) appendLine(details, line)
    }
  }

  function restoreDetailScrolls(root, scrollMemory) {
    if (root === null || root === undefined || !root.isConnected) return
    for (const box of root.querySelectorAll('.session-activity-lines[data-session-activity-scroll-key]')) {
      const key = box.getAttribute('data-session-activity-scroll-key')
      if (key !== null && scrollMemory !== undefined) box.scrollTop = scrollMemory.get(key) ?? 0
    }
  }

  const SESSION_ACTIVITY_ICONS = {
    sparkle: '<path d="M8 2.2l1.4 4.4L13.8 8l-4.4 1.4L8 13.8l-1.4-4.4L2.2 8l4.4-1.4Z"/>',
    terminal: '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M5 6.5 7 8 5 9.5M8.5 9.5H11"/>',
    file: '<path d="M4.5 2.5H9l2.5 2.5V13.5H4.5Z"/><path d="M9 2.5V5h2.5M6.5 8h3M6.5 10.5h3"/>',
    memory: '<path d="M4 3.2h8v9.6H4z"/><path d="M6 3.2v9.6M11 7H8.5"/>',
    web: '<circle cx="8" cy="8" r="5.4"/><path d="M2.6 8h10.8M8 2.6c1.8 1.8 1.8 9 0 10.8M8 2.6c-1.8 1.8-1.8 9 0 10.8"/>',
    bolt: '<path d="M9 2.5 4.5 9H8l-1 4.5L11.5 7H8Z"/>',
  }

  function activityIconRuleFor(toolName, rules) {
    const name = toolName.trim().toLowerCase()
    if (name === '' || !Array.isArray(rules)) return null
    for (const rule of rules) {
      const match = typeof rule?.match === 'string' ? rule.match.trim().toLowerCase() : ''
      if (match === '') continue
      if (match.endsWith('*')) {
        if (name.startsWith(match.slice(0, -1))) return rule.icon
      } else if (name === match) {
        return rule.icon
      }
    }
    return null
  }

  function activityItemIcon(item, iconRules = []) {
    const icon = typeof item?.icon === 'string' ? item.icon : ''
    if (icon !== '' && icon !== 'auto' && Object.hasOwn(SESSION_ACTIVITY_ICONS, icon)) return icon
    const toolName = typeof item?.text === 'string' ? item.text.split(' · ')[0].trim() : ''
    const ruled = activityIconRuleFor(toolName, iconRules)
    return typeof ruled === 'string' && ruled !== 'auto' && Object.hasOwn(SESSION_ACTIVITY_ICONS, ruled) ? ruled : 'bolt'
  }

  function sourceGroupMeta(source, items, translate, activitySources = [], activityIconRules = []) {
    const configured = (Array.isArray(activitySources) ? activitySources : []).find((entry) => entry.source === source)
    const label = configured !== undefined && typeof configured.label === 'string' && configured.label.trim() !== ''
      ? configured.label
      : source
    const icon = configured !== undefined && typeof configured.icon === 'string' && configured.icon !== 'auto'
      ? configured.icon
      : activityItemIcon(items[0], activityIconRules)
    return {
      icon,
      label: translate('group.generic').replace('{label}', label).replace('{count}', String(items.length)),
    }
  }

  function sessionActivityLeading(kind) {
    const leading = document.createElement('span')
    leading.className = 'session-activity-flow-leading'
    leading.setAttribute('aria-hidden', 'true')
    leading.setAttribute('data-activity-icon', kind)
    const icon = document.createElement('span')
    icon.className = 'session-activity-flow-icon'
    icon.innerHTML = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${SESSION_ACTIVITY_ICONS[kind] ?? SESSION_ACTIVITY_ICONS.bolt}</svg>`
    const down = document.createElement('span')
    down.className = 'session-activity-flow-chevron-down'
    down.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5 8 10.5 12 6.5"/></svg>'
    const up = document.createElement('span')
    up.className = 'session-activity-flow-chevron-up'
    up.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 8 5.5 12 9.5"/></svg>'
    leading.append(icon, down, up)
    return leading
  }

  function renderFlowItem(item, context) {
    const { sessionId, turnKey, expanded, translate, scrollMemory, sourceLabel } = context
    const itemKey = `item|${sessionId}|${turnKey}|${item.id}`
    const scrollKey = `${sessionId}|${turnKey}|${item.id}`
    const open = expanded.has(itemKey)
    const itemEl = document.createElement('div')
    itemEl.className = 'session-activity-flow-item'
    itemEl.setAttribute('data-session-activity-item', item.id)
    const summary = document.createElement('button')
    summary.type = 'button'
    summary.className = 'session-activity-flow-summary'
    summary.setAttribute('aria-expanded', open ? 'true' : 'false')
    const leading = sessionActivityLeading(activityItemIcon(item, context.activityIconRules))
    if (item.status === 'running') summary.setAttribute('data-running', '')
    const text = document.createElement('span')
    text.className = 'session-activity-flow-text'
    text.textContent = item.text
    const metaText = [item.statusText, formatActivityTime(item.time)].filter(Boolean).join(' · ')
    const meta = document.createElement('span')
    meta.className = 'session-activity-flow-meta'
    if (metaText !== '') meta.textContent = metaText
    else meta.hidden = true
    summary.append(leading, text, meta)
    const details = document.createElement('div')
    details.className = 'session-activity-details session-activity-collapse'
    const detailsInner = document.createElement('div')
    detailsInner.className = 'session-activity-collapse-inner session-activity-details-inner'
    details.appendChild(detailsInner)
    if (open) details.setAttribute('data-open', '')
    details.inert = !open
    if (open) fillDetails(detailsInner, item, sourceLabel, scrollMemory, scrollKey)
    summary.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()
      const nowOpen = !expanded.has(itemKey)
      if (nowOpen) {
        expanded.add(itemKey)
        if (detailsInner.childElementCount === 0) fillDetails(detailsInner, item, sourceLabel, scrollMemory, scrollKey)
      } else {
        expanded.delete(itemKey)
      }
      summary.setAttribute('aria-expanded', nowOpen ? 'true' : 'false')
      details.toggleAttribute('data-open', nowOpen)
      details.inert = !nowOpen
      if (nowOpen) restoreDetailScrolls(details, scrollMemory)
    })
    itemEl.append(summary, details)
    return itemEl
  }

  function aggregateStatus(items) {
    for (const status of STATUS_PRIORITY) {
      if (items.some(item => item.status === status)) return status
    }
    return 'inactive'
  }

  function renderSourceGroup(source, items, context) {
    const { sessionId, turnKey, expanded, translate, sourceLabel, scrollMemory } = context
    const groupKey = `group|${sessionId}|${turnKey}|${source}`
    const sorted = [...items].sort((left, right) => left.time - right.time || left.id.localeCompare(right.id))
    const groupIsActive = sorted.some(item => item.status === 'running' || item.status === 'attention' || item.status === 'waiting')
    const groupOverrides = context.groupOverrides ?? new Map()
    const groupAuto = context.groupActive ?? new Map()
    // Parent groups stay expanded while the turn is processing (even after their
    // own items finish); they collapse while the assistant answer row is streaming.
    // Active items still force-open a group when the turn signal is unavailable.
    let autoOpen = context.turnActive === true || groupIsActive
    const previousAuto = groupAuto.get(groupKey)
    // A running item that finishes while the answer is already streaming used to
    // collapse the group and shrink content above the followed tail, which made
    // the whole conversation scroll up by the collapsed height. Keep that group
    // open while the reader is following the tail; it collapses after the reader
    // scrolls away, the next turn starts, or the reader folds it manually.
    if (!autoOpen && previousAuto === true && (context.followTail === true || context.answerStreaming === true)
      && context.isLatestTurn === true && context.turnWasActive !== true) {
      autoOpen = true
    }
    if (previousAuto !== undefined && previousAuto !== autoOpen) {
      // Keep a manual collapse for the whole group lifetime; clear a manual
      // expand whenever the automatic state switches.
      if (groupOverrides.get(groupKey) === true) groupOverrides.delete(groupKey)
    }
    groupAuto.set(groupKey, autoOpen)
    const override = groupOverrides.get(groupKey)
    const targetOpen = override === undefined ? autoOpen : override
    const autoAnimate = previousAuto !== undefined && previousAuto !== autoOpen && override === undefined
    const initialOpen = autoAnimate ? previousAuto : targetOpen
    let open = targetOpen
    const meta = sourceGroupMeta(source, sorted, translate, context.activitySources, context.activityIconRules)
    const groupEl = document.createElement('div')
    groupEl.className = 'session-activity-flow-item session-activity-flow-group'
    groupEl.setAttribute('data-session-activity-group', source)
    const summary = document.createElement('button')
    summary.type = 'button'
    summary.className = 'session-activity-flow-summary'
    summary.setAttribute('aria-expanded', targetOpen ? 'true' : 'false')
    const leading = sessionActivityLeading(meta.icon)
    summary.setAttribute('data-status', aggregateStatus(sorted))
    if (sorted.some(item => item.status === 'running')) summary.setAttribute('data-running', '')
    const text = document.createElement('span')
    text.className = 'session-activity-flow-text'
    text.textContent = meta.label
    const latest = Math.max(...sorted.map(item => item.time))
    const metaEl = document.createElement('span')
    metaEl.className = 'session-activity-flow-meta'
    metaEl.textContent = formatActivityTime(latest)
    summary.append(leading, text, metaEl)
    const body = document.createElement('div')
    body.className = 'session-activity-flow-group-items session-activity-collapse'
    const bodyInner = document.createElement('div')
    bodyInner.className = 'session-activity-collapse-inner session-activity-flow-group-inner'
    body.appendChild(bodyInner)
    if (initialOpen) body.setAttribute('data-open', '')
    body.inert = !initialOpen
    const childContext = { ...context }
    const ensureChildren = () => {
      if (bodyInner.childElementCount > 0) return
      const fragment = document.createDocumentFragment()
      for (const item of sorted) fragment.appendChild(renderFlowItem(item, childContext))
      bodyInner.replaceChildren(fragment)
    }
    if (initialOpen || targetOpen) ensureChildren()
    const autoScroll = targetOpen && override === undefined
    const scrollToLatest = () => {
      if (!bodyInner.isConnected || !body.hasAttribute('data-open')) return
      // Parent groups have a capped internal scroller; while the turn is active
      // and the group is auto-expanded, keep the newest child visible at the bottom.
      bodyInner.scrollTop = bodyInner.scrollHeight
    }
    if (autoAnimate) {
      const animations = context.mountAnims
      if (Array.isArray(animations)) {
        animations.push(() => {
          body.inert = !targetOpen
          requestAnimationFrame(() => {
            if (!body.isConnected) return
            body.toggleAttribute('data-open', targetOpen)
            if (autoScroll) requestAnimationFrame(scrollToLatest)
          })
        })
      }
    } else if (autoScroll && Array.isArray(context.mountAnims)) {
      context.mountAnims.push(() => { requestAnimationFrame(scrollToLatest) })
    }
    summary.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()
      open = !open
      groupOverrides.set(groupKey, open)
      if (open) ensureChildren()
      summary.setAttribute('aria-expanded', open ? 'true' : 'false')
      body.toggleAttribute('data-open', open)
      body.inert = !open
      if (open) restoreDetailScrolls(body, scrollMemory)
    })
    groupEl.append(summary, body)
    return groupEl
  }

  function renderFlowBlock(block, items, sessionId, turnKey, expanded, translate, scrollMemory = new Map(), groupOverrides = new Map(), groupActive = new Map(), activitySources = [], activityIconRules = [], turnActive = false, followTail = false, turnWasActive = false, isLatestTurn = false, answerStreaming = false) {
    const fragment = document.createDocumentFragment()
    const sourceLabel = translate('content.source')
    const grouped = new Map()
    for (const item of [...items].sort((left, right) => left.time - right.time || left.id.localeCompare(right.id))) {
      const list = grouped.get(item.source)
      if (list === undefined) grouped.set(item.source, [item])
      else list.push(item)
    }
    const mountAnims = []
    const context = { sessionId, turnKey, expanded, translate, scrollMemory, sourceLabel, groupOverrides, groupActive, mountAnims, activitySources, activityIconRules, turnActive, followTail, turnWasActive, isLatestTurn, answerStreaming }
    for (const [source, list] of grouped) fragment.appendChild(renderSourceGroup(source, list, context))
    // WebKit clamps the outer scroller to the shorter content while
    // replaceChildren has temporarily removed the old block children; restore
    // the reader position (or the followed floor) after the new children land.
    const scroller = block.closest('[data-conversation-scroll]')
    const previousTop = scroller instanceof HTMLElement ? scroller.scrollTop : null
    const wasAtBottom = scroller instanceof HTMLElement
      && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 25
    const wasFollowing = block.closest('[data-chat-following-tail]') !== null || wasAtBottom === true
    block.replaceChildren(fragment)
    if (scroller instanceof HTMLElement && previousTop !== null) {
      const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
      const target = wasFollowing ? max : Math.min(previousTop, max)
      if (Math.abs(scroller.scrollTop - target) > 0.5) scroller.scrollTop = target
    }
    for (const animate of mountAnims) animate()
    restoreDetailScrolls(block, scrollMemory)
  }

  /**
   * Client-only decoration: mirror session activity items below the process
   * content of every Turn (and fall back to a standalone flow child when a
   * Turn has no process group). No Session events are written; the block
   * lives inside process content so host and theme fold animations hide it
   * naturally with the process body, and migrates back once a group appears.
   */
  function createFlowDecoration(store, translate, getActivityConfig) {
    const hasDom = () => typeof document !== 'undefined' && document.body !== null
    let started = false
    let disposed = false
    let observer = null
    let frame = 0
    let renderEpoch = 0
    const roots = new Map()

    const cleanupRoot = (root) => {
      if (root.offSource !== null) { root.offSource(); root.offSource = null }
      if (root.offAggregate !== null) { root.offAggregate(); root.offAggregate = null }
      for (const state of root.blocks.values()) state.block.remove()
      root.blocks.clear()
      root.expanded.clear()
      root.scrollMemory.clear()
      root.groupOverrides.clear()
      root.groupActive.clear()
      root.turnActivePrev.clear()
      if (root.sessionId !== null && typeof store.setSessionRunning === 'function') store.setSessionRunning(root.sessionId, false)
      root.sessionId = null
    }

    const bindRoot = (root, sessionId) => {
      root.sessionId = sessionId
      if (sessionId === null || sessionId === undefined || sessionId === '') return
      const source = store.observe(sessionId)
      root.offSource = source.subscribe(schedule)
      root.offAggregate = store.aggregate.subscribe(schedule)
      schedule()
    }

    const schedule = () => {
      if (!started || disposed || !hasDom() || frame !== 0) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (started && !disposed) sync()
      })
    }

    const refresh = () => {
      renderEpoch += 1
      schedule()
    }

    const FLOW_RELEVANT_ATTRS = ['data-conversation-session', 'data-chat-running', 'data-streaming', 'data-shimmer', 'data-holding', 'data-chat-flow-kind', 'data-chat-turn', 'data-chat-group-part', 'data-state', 'data-chat-following-tail']
    const onMutations = (records) => {
      let relevant = false
      for (const record of records) {
        if (record.type === 'attributes') {
          const target = record.target instanceof Element ? record.target : null
          if (target !== null && target.closest('.session-activity-flow') !== null) continue
          if (record.attributeName === 'data-state' && (target === null || target.getAttribute('data-variant') !== 'think')) continue
          if (FLOW_RELEVANT_ATTRS.includes(record.attributeName)) { relevant = true; break }
          continue
        }
        const target = record.target instanceof Element ? record.target : record.target.parentElement
        if (target !== null && target.closest('.session-activity-flow') !== null) continue
        const changed = [...record.addedNodes, ...record.removedNodes]
        if (changed.length > 0 && changed.every(node => node instanceof Element && node.classList.contains('session-activity-flow'))) continue
        relevant = true
        break
      }
      if (relevant) schedule()
    }

    const syncRoot = (content, root) => {
      if (root.sessionId === null) return
      if (typeof store.setSessionRunning === 'function') {
        store.setSessionRunning(root.sessionId, content.querySelector('[data-chat-running]:not([data-holding])') !== null)
      }
      const allRaw = store.aggregate.getSnapshot().get(root.sessionId)
      const allItems = allRaw === undefined ? [] : Array.from(allRaw.values())
      if (allItems.length === 0) {
        for (const state of root.blocks.values()) state.block.remove()
        root.blocks.clear()
        return
      }
      const flow = content.querySelector('[data-slot="conversation.chat.flow"]')
      if (flow === null) {
        for (const state of root.blocks.values()) state.block.remove()
        root.blocks.clear()
        return
      }
      const structural = [...flow.children].filter(el => !(el instanceof Element && el.classList.contains('session-activity-flow')))
      const groups = structural.filter(el => el.hasAttribute('data-step-process'))
      // A Turn can have several process groups; anchor at the last group of the
      // Turn. Turns without any process group fall back to the flow itself.
      const lastByTurn = new Map()
      for (const group of groups) {
        const turnKey = group.getAttribute('data-chat-turn') ?? group.getAttribute('data-chat-group-key') ?? group.getAttribute('data-chat-flow-key') ?? ''
        lastByTurn.set(turnKey, group)
      }
      const turnNumbers = new Set()
      for (const item of allItems) {
        if (Number.isInteger(item.turn) && item.turn >= 0) turnNumbers.add(item.turn)
      }
      const turnKeys = new Set([...turnNumbers].map(String))
      for (const el of structural) {
        const value = el.getAttribute('data-chat-turn')
        if (value !== null) turnKeys.add(value)
      }
      let latestTurnKey = null
      let latestTurnNumber = Number.NEGATIVE_INFINITY
      for (const key of turnKeys) {
        const num = Number(key)
        if (Number.isFinite(num) && num > latestTurnNumber) { latestTurnNumber = num; latestTurnKey = key }
      }
      if (latestTurnKey === null && turnKeys.size > 0) latestTurnKey = [...turnKeys][turnKeys.size - 1]
      const isAnswerRow = (el) => !el.hasAttribute('data-step-process')
        && el.getAttribute('data-chat-flow-kind') === 'assistant-step'
        && el.getAttribute('data-chat-group-part') !== 'reasoning'
      const turnIsActive = (turnKey) => {
        const turnElements = structural.filter((el) => el.getAttribute('data-chat-turn') === turnKey)
        if (turnElements.some((el) => el.getAttribute('data-chat-flow-kind') === 'turn-tail')) return false
        const processGroups = groups.filter((group) => (group.getAttribute('data-chat-turn') ?? group.getAttribute('data-chat-group-key') ?? group.getAttribute('data-chat-flow-key') ?? '') === turnKey)
        // A live process group or a streaming reasoning tail means the turn is
        // still processing, even after an interim reply or finished activity.
        if (processGroups.some((group) => {
          const header = group.querySelector('button[data-process-activity]')
          return header !== null && header.querySelector('[data-shimmer]') !== null
        })) return true
        if (turnElements.some((el) => el.querySelector('[data-variant="think"][data-state="running"]') !== null)) return true
        const answerRows = turnElements.filter(isAnswerRow)
        // Collapse only while the answer row is actually streaming its text.
        if (answerRows.some((row) => row.querySelector('[data-streaming]') !== null)) return false
        if (turnElements.some((el) => el.matches('[data-streaming]') || el.querySelector('[data-streaming]') !== null)) return true
        const running = content.querySelector('[data-chat-running]:not([data-holding])') !== null
        if (latestTurnKey === turnKey && answerRows.length === 0 && running) return true
        return false
      }
      const wanted = new Map()
      for (const turnNumber of turnNumbers) {
        const turnKey = String(turnNumber)
        const items = allItems.filter(item => item.turn === turnNumber)
        if (items.length === 0) continue
        const group = lastByTurn.get(turnKey)
        let placement = null
        if (group !== undefined) {
          const body = group.querySelector(':scope > [data-step-process-body]')
          const contentEl = body === null ? null : body.querySelector(':scope > [data-step-process-content]')
          if (contentEl !== null) placement = { mode: 'process', anchor: contentEl }
        }
        if (placement === null) {
          const turnElements = structural.filter(el => el.getAttribute('data-chat-turn') === turnKey)
          if (turnElements.length === 0) continue
          const assistants = turnElements.filter(el => el.getAttribute('data-chat-flow-kind') === 'assistant-step')
          const assistant = assistants.find(el => el.getAttribute('data-chat-group-part') !== 'reasoning') ?? assistants[0]
          if (assistant !== undefined) {
            placement = { mode: 'flow', before: assistant }
          } else {
            const last = turnElements[turnElements.length - 1]
            let after = last.nextElementSibling
            while (after !== null && after instanceof Element && after.classList.contains('session-activity-flow')) after = after.nextElementSibling
            placement = { mode: 'flow', before: after }
          }
        }
        wanted.set(turnKey, { turnKey, items, ...placement })
      }
      for (const [turnKey, state] of [...root.blocks]) {
        if (!wanted.has(turnKey) || !state.block.isConnected) {
          state.block.remove()
          root.blocks.delete(turnKey)
        }
      }
      const aggregateVersion = typeof store.aggregate.version === 'function' ? store.aggregate.version(root.sessionId) : 0
      const t = translate
      for (const [turnKey, want] of wanted) {
        let state = root.blocks.get(turnKey)
        if (state === undefined) {
          const block = document.createElement('div')
          block.className = 'session-activity-flow'
          block.setAttribute('data-session-activity-flow', '')
          state = { block, turnKey, key: '' }
          root.blocks.set(turnKey, state)
        }
        state.block.setAttribute('data-session-activity-turn', turnKey)
        if (want.mode === 'process') {
          state.block.removeAttribute('data-session-activity-standalone')
          if (want.anchor.lastElementChild !== state.block) want.anchor.appendChild(state.block)
        } else {
          state.block.setAttribute('data-session-activity-standalone', '')
          if (want.before !== null && want.before !== undefined && want.before.isConnected) {
            const parent = want.before.parentElement
            if (parent !== null && (state.block.parentElement !== parent || state.block.nextSibling !== want.before)) {
              parent.insertBefore(state.block, want.before)
            }
          } else if (state.block.parentElement !== flow || state.block.nextSibling !== null) {
            flow.appendChild(state.block)
          }
        }
        const activeTurn = turnIsActive(turnKey)
        const previousTurnActive = root.turnActivePrev.get(turnKey) === true
        const scroller = flow.closest('[data-conversation-scroll]')
        const followTail = flow.closest('[data-chat-following-tail]') !== null
          || (scroller !== null && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 25)
        const isLatestTurn = turnKey === latestTurnKey
        const answerStreaming = structural.some((el) => el.getAttribute('data-chat-turn') === turnKey
          && isAnswerRow(el)
          && el.querySelector('[data-streaming]') !== null)
        const renderKey = `${aggregateVersion}|${renderEpoch}|${turnKey}|${t('group.generic')}|${activeTurn ? '1' : '0'}|${followTail ? '1' : '0'}|${isLatestTurn ? '1' : '0'}|${answerStreaming ? '1' : '0'}`
        if (state.key !== renderKey) {
          state.key = renderKey
          state.turnKey = turnKey
          const activityConfig = typeof getActivityConfig === 'function' ? getActivityConfig() : {}
          renderFlowBlock(state.block, want.items, root.sessionId, turnKey, root.expanded, t, root.scrollMemory, root.groupOverrides, root.groupActive, activityConfig.activitySources ?? [], activityConfig.activityIconRules ?? [], activeTurn, followTail, previousTurnActive, isLatestTurn, answerStreaming)
        }
        root.turnActivePrev.set(turnKey, activeTurn)
      }
    }

    const sync = () => {
      if (!hasDom()) return
      const contents = [...document.querySelectorAll('[data-conversation-content]')].filter((content) => {
        const variant = content.getAttribute('data-conversation-variant')
        return variant === 'main' || variant === 'embedded'
      })
      const seen = new Set(contents)
      for (const [content, root] of [...roots]) {
        if (!seen.has(content) || !content.isConnected) {
          cleanupRoot(root)
          roots.delete(content)
        }
      }
      for (const content of contents) {
        let root = roots.get(content)
        if (root === undefined) {
          root = {
            content, sessionId: null, offSource: null, offAggregate: null,
            blocks: new Map(), expanded: new Set(), scrollMemory: new Map(),
            groupOverrides: new Map(), groupActive: new Map(), turnActivePrev: new Map(),
          }
          roots.set(content, root)
        }
        const sessionId = content.getAttribute('data-conversation-session')
        if (root.sessionId !== sessionId) {
          cleanupRoot(root)
          bindRoot(root, sessionId)
        }
        syncRoot(content, root)
      }
    }

    const start = () => {
      if (started || disposed || !hasDom()) return
      started = true
      observer = new MutationObserver(onMutations)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: FLOW_RELEVANT_ATTRS,
      })
      sync()
    }

    const dispose = () => {
      if (disposed) return
      disposed = true
      started = false
      if (frame !== 0) { cancelAnimationFrame(frame); frame = 0 }
      if (observer !== null) { observer.disconnect(); observer = null }
      for (const root of roots.values()) cleanupRoot(root)
      roots.clear()
    }

    return { start, dispose, refresh }
  }

  /**
   * Client store + polling activity source. Polling runs only while the panel
   * or header island subscribes to a session; hidden pages pause it.
   */
  function createActivityStore(connection, options = {}) {
    const activeIntervalMs = options.activeIntervalMs ?? 1500
    const idleIntervalMs = options.idleIntervalMs ?? 8000
    const errorIntervalMs = options.errorIntervalMs ?? 15000
    const requestTimeoutMs = options.requestTimeoutMs ?? 10000
    const entries = new Map()
    const aggregateListeners = new Set()
    let published = new Map()
    let publishVersion = 0
    const publishVersions = new Map()
    let disposed = false

    const publish = (sessionId, rawMap) => {
      published = new Map(published)
      published.set(sessionId, rawMap)
      publishVersion += 1
      publishVersions.set(sessionId, (publishVersions.get(sessionId) ?? 0) + 1)
      for (const listener of [...aggregateListeners]) listener()
    }

    const ensureEntry = (sessionId) => {
      let entry = entries.get(sessionId)
      if (entry === undefined) {
        entry = {
          sessionId,
          items: EMPTY_ITEMS,
          raw: new Map(),
          signature: '',
          revision: null,
          runId: null,
          turnKey: null,
          subscribers: new Set(),
          timer: undefined,
          controller: undefined,
          visibilityHandler: undefined,
          paused: false,
          sessionRunning: false,
          refresh: undefined,
        }
        entries.set(sessionId, entry)
      }
      return entry
    }

    const hasActive = (items) => items.some(item => item.status === 'running' || item.status === 'attention' || item.status === 'waiting')
    const pollDelay = (entry) => (hasActive(entry.items) || entry.sessionRunning) ? activeIntervalMs : idleIntervalMs
    const isHidden = () => typeof document !== 'undefined'
      && (document.hidden === true || document.visibilityState === 'hidden')

    const clearTimer = (entry) => {
      if (entry.timer !== undefined) {
        clearTimeout(entry.timer)
        entry.timer = undefined
      }
    }

    const schedule = (entry, delay) => {
      clearTimer(entry)
      if (disposed || entry.subscribers.size === 0 || entry.paused || isHidden()) return
      entry.timer = setTimeout(() => {
        entry.timer = undefined
        refresh(entry)
      }, delay)
    }

    const stop = (entry) => {
      clearTimer(entry)
      const controller = entry.controller
      entry.controller = undefined
      if (controller !== undefined) controller.abort()
      if (entry.visibilityHandler !== undefined && typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
        document.removeEventListener('visibilitychange', entry.visibilityHandler)
      }
      entry.visibilityHandler = undefined
    }

    const start = (entry) => {
      if (disposed || entry.subscribers.size === 0) return
      if (entry.visibilityHandler === undefined && typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        entry.visibilityHandler = () => {
          if (isHidden()) {
            clearTimer(entry)
            const controller = entry.controller
            entry.controller = undefined
            if (controller !== undefined) controller.abort()
          } else {
            clearTimer(entry)
            if (!entry.paused) refresh(entry)
          }
        }
        document.addEventListener('visibilitychange', entry.visibilityHandler)
      }
      if (!entry.paused) refresh(entry)
    }

    const applyResult = (entry, result) => {
      if (disposed) return
      if (isRecord(result) && result.ok !== true && isRecord(result.error)
        && result.error.code === 'session-activity/forbidden') {
        entry.paused = true
        clearTimer(entry)
        return
      }
      if (!isRecord(result) || result.ok !== true || !isRecord(result.value)) {
        schedule(entry, errorIntervalMs)
        return
      }
      const value = result.value
      if (value.unchanged === true) {
        if (entry.revision === null || entry.runId === null || entry.turnKey === null) {
          // We had no baseline to skip from (or a broken server sent unchanged
          // for a full request): back off instead of spinning at 0ms.
          schedule(entry, errorIntervalMs)
        } else if (value.revision === entry.revision && value.runId === entry.runId && value.turnKey === entry.turnKey) {
          schedule(entry, pollDelay(entry))
        } else {
          entry.revision = null
          entry.runId = null
          entry.turnKey = null
          clearTimer(entry)
          schedule(entry, 0)
        }
        return
      }
      if (!Array.isArray(value.items)) {
        schedule(entry, errorIntervalMs)
        return
      }
      const rawList = []
      for (const candidate of value.items) {
        const normalized = normalizeServerItem(candidate)
        if (normalized !== null) rawList.push(normalized)
      }
      if (typeof value.revision === 'number' && typeof value.runId === 'string' && typeof value.turnKey === 'string') {
        entry.revision = value.revision
        entry.runId = value.runId
        entry.turnKey = value.turnKey
      } else {
        entry.revision = null
        entry.runId = null
        entry.turnKey = null
      }
      const signature = JSON.stringify(rawList)
      if (signature !== entry.signature) {
        const rawMap = new Map()
        for (const item of rawList) rawMap.set(item.id, item)
        entry.raw = rawMap
        entry.signature = signature
        entry.items = Object.freeze(rawList.map(mapServerItem))
        for (const listener of [...entry.subscribers]) listener()
        publish(entry.sessionId, rawMap)
      }
      schedule(entry, pollDelay(entry))
    }

    const refresh = (entry) => {
      if (disposed || entry.subscribers.size === 0 || entry.paused || isHidden() || entry.timer !== undefined) return
      if (entry.controller !== undefined) return
      const controller = new AbortController()
      entry.controller = controller
      let settled = false
      const timeoutTimer = setTimeout(() => {
        finish(() => schedule(entry, errorIntervalMs))
        controller.abort()
      }, requestTimeoutMs)
      const finish = (callback) => {
        if (settled) return
        settled = true
        clearTimeout(timeoutTimer)
        if (entry.controller !== controller) return
        entry.controller = undefined
        callback()
      }
      controller.signal.addEventListener('abort', () => clearTimeout(timeoutTimer), { once: true })
      let pending
      try {
        const payload = { sessionId: entry.sessionId }
        if (entry.revision !== null && entry.runId !== null && entry.turnKey !== null) {
          payload.sinceRevision = entry.revision
          payload.sinceRunId = entry.runId
          payload.sinceTurnKey = entry.turnKey
        }
        pending = connection.rpc.call(RPC_CHANNEL, 'list', payload, controller.signal)
      } catch (error) {
        pending = Promise.reject(error)
      }
      Promise.resolve(pending).then((result) => {
        finish(() => applyResult(entry, result))
      }, (error) => {
        if (controller.signal.aborted) {
          finish(() => {})
          return
        }
        const message = error instanceof Error ? error.message : String(error)
        if (/HTTP 401|HTTP 403/.test(message)) {
          finish(() => {
            entry.paused = true
            clearTimer(entry)
          })
        } else {
          finish(() => schedule(entry, errorIntervalMs))
        }
      })
    }

    const resumeAll = () => {
      for (const entry of entries.values()) {
        if (entry.subscribers.size === 0) continue
        entry.paused = false
        clearTimer(entry)
        const controller = entry.controller
        entry.controller = undefined
        if (controller !== undefined) controller.abort()
        if (!isHidden()) refresh(entry)
      }
    }

    const setSessionRunning = (sessionId, running) => {
      if (disposed) return
      const entry = entries.get(sessionId)
      if (entry === undefined) return
      const next = running === true
      if (entry.sessionRunning === next) return
      entry.sessionRunning = next
      if (!next || entry.subscribers.size === 0 || entry.paused || isHidden()) return
      clearTimer(entry)
      if (entry.controller === undefined) refresh(entry)
    }

    const observe = (sessionId) => {
      const entry = ensureEntry(sessionId)
      return {
        getSnapshot: () => entry.items,
        subscribe: (listener) => {
          if (disposed) return () => {}
          entry.subscribers.add(listener)
          if (entry.subscribers.size === 1) start(entry)
          return () => {
            if (!entry.subscribers.delete(listener)) return
            if (entry.subscribers.size === 0) stop(entry)
          }
        },
      }
    }

    const aggregate = {
      getSnapshot: () => published,
      version: (sessionId) => sessionId === undefined ? publishVersion : publishVersions.get(sessionId) ?? 0,
      subscribe: (listener) => {
        aggregateListeners.add(listener)
        return () => { aggregateListeners.delete(listener) }
      },
    }

    function dispose() {
      disposed = true
      for (const entry of entries.values()) {
        entry.subscribers.clear()
        stop(entry)
      }
      aggregateListeners.clear()
      entries.clear()
      published = new Map()
    }

    return { observe, aggregate, dispose, resumeAll, setSessionRunning }
  }


    const EFFORT_TIER_ATTR = 'data-dsh-jing-effort-tier'
    const CONTEXT_TIER_ATTR = 'data-dsh-jing-context-tier'
    const effortTierOf = (label) => {
      const text = String(label || '').trim().toLowerCase()
      if (text === '') return null
      if (/(max|maximum|highest|ultra|最高|极高|最大)/.test(text)) return 'max'
      if (/(high|高|强)/.test(text)) return 'high'
      if (/(medium|mid|中|均衡)/.test(text)) return 'medium'
      if (/(low|minimal|min|低|最低|轻)/.test(text)) return 'low'
      return null
    }
    const contextRampPaint = (percent, dark) => {
      const stops = dark ? getActiveDesign().dock.contextStops.dark : getActiveDesign().dock.contextStops.light
      if (percent <= stops[0].at) return { color: stops[0].color, tier: 'calm' }
      if (percent >= stops[stops.length - 1].at) return { color: stops[stops.length - 1].color, tier: 'danger' }
      let i = 0
      while (i < stops.length - 2 && percent >= stops[i + 1].at) i += 1
      const a = stops[i]
      const b = stops[i + 1]
      const t = (percent - a.at) / (b.at - a.at)
      const bp = Math.round(Math.max(0, Math.min(1, t)) * 100)
      return {
        color: `color-mix(in oklch, ${a.color} ${100 - bp}%, ${b.color})`,
        tier: i === 0 ? 'mid' : 'hot',
      }
    }
    const statRampPaint = (value, thresholds, dark) => {
      const colors = dark ? getActiveDesign().dock.statToneColors.dark : getActiveDesign().dock.statToneColors.light
      if (value <= thresholds[0]) return { color: colors[0], tier: 'low' }
      if (value >= thresholds[thresholds.length - 1]) return { color: colors[colors.length - 1], tier: 'high' }
      let i = 0
      while (i < thresholds.length - 2 && value >= thresholds[i + 1]) i += 1
      const a = thresholds[i]
      const b = thresholds[i + 1]
      const p = Math.round(Math.max(0, Math.min(1, (value - a) / (b - a))) * 100)
      const ci = Math.min(colors.length - 1, i)
      const cj = Math.min(colors.length - 1, i + 1)
      return { color: `color-mix(in oklch, ${colors[ci]} ${100 - p}%, ${colors[cj]})`, tier: String(i) }
    }
    function installDockColors() {
      let frame = 0
      const probe = document.createElement('span')
      probe.setAttribute('aria-hidden', 'true')
      probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;visibility:hidden;color:var(--dsw-alias-label-secondary)'
      document.body.appendChild(probe)
      const baseInk = () => {
        const color = getComputedStyle(probe).color
        return color && color !== 'rgba(0, 0, 0, 0)' ? color : 'currentColor'
      }
      const statLabels = new Set()
      const resizeObserver = typeof ResizeObserver === 'function'
        ? new ResizeObserver(() => schedule())
        : null
      const schedule = () => {
        if (frame !== 0) return
        frame = window.requestAnimationFrame(() => {
          frame = 0
          scan()
        })
      }
      const applyEffort = (el) => {
        const tier = effortTierOf(el.textContent)
        if (tier === null) {
          if (el.hasAttribute(EFFORT_TIER_ATTR)) el.removeAttribute(EFFORT_TIER_ATTR)
        } else if (el.getAttribute(EFFORT_TIER_ATTR) !== tier) {
          el.setAttribute(EFFORT_TIER_ATTR, tier)
        }
      }
      const applyContext = (el, dark) => {
        const label = `${el.getAttribute('aria-label') || ''} ${el.textContent || ''}`
        const match = /(\d+(?:[.,]\d+)?)\s*%/.exec(label)
        if (match === null) {
          if (el.hasAttribute(CONTEXT_TIER_ATTR)) el.removeAttribute(CONTEXT_TIER_ATTR)
          el.style.removeProperty('--dsh-jing-context-ink')
          el.style.removeProperty('--dsh-jing-context-graphic')
          return
        }
        const percent = Math.max(0, Math.min(100, Number(match[1].replace(',', '.'))))
        if (!Number.isFinite(percent)) return
        const paint = contextRampPaint(percent, dark)
        if (el.getAttribute(CONTEXT_TIER_ATTR) !== paint.tier) el.setAttribute(CONTEXT_TIER_ATTR, paint.tier)
        if (el.style.getPropertyValue('--dsh-jing-context-ink') !== paint.color) {
          el.style.setProperty('--dsh-jing-context-ink', paint.color)
          el.style.setProperty('--dsh-jing-context-graphic', paint.color)
        }
      }
      const secondTextOf = (label) => {
        const sep = label.querySelector('[class*="_sep"]')
        if (sep === null) return null
        let node = sep.nextSibling
        while (node !== null) {
          if (node.nodeType === 3 && node.nodeValue.trim() !== '') return node
          node = node.nextSibling
        }
        return null
      }
      const clearStatLabel = (label) => {
        label.removeAttribute('data-dsh-jing-stat')
        label.removeAttribute('data-dsh-jing-stat-tier')
        for (const prop of ['background-image', 'background-clip', '-webkit-background-clip', 'color', '-webkit-text-fill-color']) {
          label.style.removeProperty(prop)
        }
      }
      const applyStatLabel = (label, stat, textNode, paint) => {
        label.setAttribute('data-dsh-jing-stat', stat)
        label.setAttribute('data-dsh-jing-stat-tier', paint.tier)
        if (resizeObserver !== null && !statLabels.has(label)) {
          statLabels.add(label)
          resizeObserver.observe(label)
        }
        const range = document.createRange()
        range.selectNodeContents(textNode)
        const tr = range.getBoundingClientRect()
        const lr = label.getBoundingClientRect()
        if (tr.width <= 0 || lr.width <= 0) return
        const x1 = Math.max(0, Math.round(tr.left - lr.left))
        const x2 = Math.min(Math.round(lr.width), Math.max(x1, Math.round(tr.right - lr.left)))
        const base = baseInk()
        const bg = `linear-gradient(90deg, ${base} 0px, ${base} ${x1}px, ${paint.color} ${x1}px, ${paint.color} ${x2}px, ${base} ${x2}px, ${base} 100%)`
        if (label.style.backgroundImage !== bg) label.style.backgroundImage = bg
        label.style.backgroundClip = 'text'
        label.style.webkitBackgroundClip = 'text'
        label.style.color = 'transparent'
        label.style.webkitTextFillColor = 'transparent'
      }
      const scan = () => {
        if (!document.body.hasAttribute('data-oh-my-jing')) return
        const dark = document.body.hasAttribute('data-ds-dark-theme')
        for (const root of document.querySelectorAll('[data-composer-card]')) {
          for (const el of root.querySelectorAll('[class*="_triggerEffort"], [class*="_triggerCaption"]')) applyEffort(el)
        }
        for (const el of document.querySelectorAll('[data-model-menu] [class*="_cellValue"]')) applyEffort(el)
        for (const dock of document.querySelectorAll('[data-composer-dock]')) {
          for (const el of dock.querySelectorAll('[class*="_trigger"][aria-label*="%"]')) applyContext(el, dark)
          for (const pill of dock.querySelectorAll('[data-composer-stat]')) {
            const stat = pill.getAttribute('data-composer-stat')
            if (stat !== 'activity' && stat !== 'usage') continue
            const label = pill.querySelector('[class*="_label"]')
            if (label === null) continue
            const node = secondTextOf(label)
            if (node === null) { clearStatLabel(label); continue }
            const text = node.nodeValue || ''
            if (stat === 'activity') {
              const m = /(\d+(?:[.,]\d+)?)\s*tok\/s/i.exec(text)
              if (m === null) { clearStatLabel(label); continue }
              const value = Number(m[1].replace(',', '.'))
              if (!Number.isFinite(value)) { clearStatLabel(label); continue }
              applyStatLabel(label, 'speed', node, statRampPaint(value, getActiveDesign().dock.speedStops, dark))
            } else {
              const m = /(\d+(?:[.,]\d+)?)\s*%/.exec(text)
              if (m === null) { clearStatLabel(label); continue }
              const value = Number(m[1].replace(',', '.'))
              if (!Number.isFinite(value)) { clearStatLabel(label); continue }
              applyStatLabel(label, 'cache', node, statRampPaint(value, getActiveDesign().dock.cacheHitStops, dark))
            }
          }
        }
      }
      const related = (node) => {
        if (node === document.body) return true
        const el = node.nodeType === 1 ? node : node.parentElement
        if (el === null) return false
        if (el.closest('[data-composer-card], [data-composer-dock], [data-model-menu]') !== null) return true
        return el.matches('[data-composer-card], [data-composer-dock], [data-model-menu]') || el.querySelector('[data-composer-card], [data-composer-dock], [data-model-menu]') !== null
      }
      const observer = new MutationObserver((records) => {
        for (const record of records) {
          if (record.type === 'childList') {
            for (const node of record.addedNodes) if (related(node)) { schedule(); return }
            for (const node of record.removedNodes) if (related(node)) { schedule(); return }
          } else if (related(record.target)) {
            schedule()
            return
          }
        }
      })
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['aria-label', 'data-ds-dark-theme', 'data-dsh-jing-palette', 'data-dsh-jing-theme-rev', 'style'],
      })
      window.addEventListener('resize', schedule)
      scan()
      return () => {
        observer.disconnect()
        window.removeEventListener('resize', schedule)
        if (resizeObserver !== null) resizeObserver.disconnect()
        statLabels.clear()
        probe.remove()
        if (frame !== 0) {
          window.cancelAnimationFrame(frame)
          frame = 0
        }
        for (const el of document.querySelectorAll(`[${EFFORT_TIER_ATTR}]`)) el.removeAttribute(EFFORT_TIER_ATTR)
        for (const el of document.querySelectorAll(`[${CONTEXT_TIER_ATTR}]`)) {
          el.removeAttribute(CONTEXT_TIER_ATTR)
          el.style.removeProperty('--dsh-jing-context-ink')
          el.style.removeProperty('--dsh-jing-context-graphic')
        }
        for (const el of document.querySelectorAll('[data-dsh-jing-stat]')) clearStatLabel(el)
      }
    }
    function installQuestionCard() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const QUESTION = '[data-question-key]'
      const FLOW_SLOT = '[data-slot="conversation.chat.flow"]'
      const CONTENT = '[data-conversation-content]'
      const COMPOSER = '[data-composer-seat]'
      const RELOCATED = 'data-dsh-jing-question-relocated'
      const SURFACE = 'data-dsh-jing-question-surface'
      const CUSTOM = 'data-dsh-jing-question-custom'
      const CUSTOM_ACTIVE = 'data-dsh-jing-question-custom-active'
      const CUSTOM_CHOICE = 'data-dsh-jing-question-custom-choice'
      const CUSTOM_LABEL = 'dsh-jing-question-custom-label'
      const SHORTCUT = 'dsh-jing-question-submit-shortcut'
      const FLOW_ITEM = 'dsh-jing-question-flow-item'
      const TITLED = 'dsh-jing-question-titled'
      const PAGER_IDLE = 'dsh-jing-question-pager-idle'
      const FULL = 'data-dsh-jing-question-full'
      const EXPAND = 'data-dsh-jing-question-expand'
      const EXPAND_BTN = 'dsh-jing-question-expand-btn'
      const FULL_TOP = '--dsh-jing-question-full-top'
      const FULL_LEFT = '--dsh-jing-question-full-left'
      const FULL_WIDTH = '--dsh-jing-question-full-width'
      const FULL_HEIGHT = '--dsh-jing-question-full-height'
      const CUSTOM_ROW = ':is([role="radiogroup"], [role="group"]) > div:has(textarea)'
      const FREE_TEXT = ':is([role="radiogroup"], [role="group"]) > div:has(> textarea)'
      const zh = () => (document.documentElement.lang || navigator.language || '').toLowerCase().startsWith('zh')
      const mobileMedia = typeof window.matchMedia === 'function' ? window.matchMedia('(max-width: 560px), (orientation: landscape) and (max-height: 480px)') : null
      let released = false
      let geometryFrame = 0
      let bandObserver = null
      const placements = new Map()
      const surfacePlacements = new WeakMap()
      const bandTargets = new Set()
      const labels = new Map()
      let customSelected = new WeakSet()
      const pendingFrames = new Set()
      const queue = (write) => {
        const id = requestAnimationFrame(() => {
          pendingFrames.delete(id)
          if (!released) write()
        })
        pendingFrames.add(id)
      }
      const buildShortcut = () => {
        const shortcut = document.createElement('span')
        shortcut.className = SHORTCUT
        shortcut.setAttribute('aria-hidden', 'true')
        const label = document.createElement('span')
        label.textContent = 'Enter'
        const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        icon.setAttribute('viewBox', '0 0 16 16')
        icon.setAttribute('width', '12')
        icon.setAttribute('height', '12')
        icon.setAttribute('aria-hidden', 'true')
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        path.setAttribute('d', 'M12 3v5.5H4M6.5 6 4 8.5 6.5 11')
        path.setAttribute('fill', 'none')
        path.setAttribute('stroke', 'currentColor')
        path.setAttribute('stroke-width', '1.4')
        path.setAttribute('stroke-linecap', 'round')
        path.setAttribute('stroke-linejoin', 'round')
        icon.append(path)
        shortcut.append(label, icon)
        return shortcut
      }
      const place = (frame) => {
        const standing = placements.get(frame)
        if (standing !== undefined) return standing
        const surface = frame.querySelector(':scope > section')
        if (surface === null) return null
        const content = frame.closest(CONTENT)
        const flow = content?.querySelector(FLOW_SLOT) ?? null
        const seat = frame.closest(COMPOSER)
        if (content === null || flow === null || flow.parentElement === null || seat === null) return null
        const mount = document.createElement('div')
        mount.className = FLOW_ITEM
        frame.setAttribute(RELOCATED, '')
        surface.setAttribute(SURFACE, '')
        flow.parentElement.insertBefore(mount, flow.nextSibling)
        mount.append(surface)
        const placement = { surface, mount, seat, content, full: false, button: null, origLeft: 0, origWidth: 0 }
        placements.set(frame, placement)
        surfacePlacements.set(surface, placement)
        return placement
      }
      const resetFull = (placement) => {
        placement.full = false
        placement.mount.removeAttribute(FULL)
        for (const prop of [FULL_TOP, FULL_LEFT, FULL_WIDTH, FULL_HEIGHT]) placement.mount.style.removeProperty(prop)
        placement.mount.style.removeProperty('height')
      }
      const headerOf = (placement) => {
        const phase = placement.content instanceof Element ? placement.content.closest('[data-phase]') : null
        return phase instanceof Element ? phase.querySelector('[data-slot="conversation.header"] header') : null
      }
      const measureFull = (placement) => {
        if (released || !placement.full) return
        const vv = window.visualViewport ?? null
        if (vv !== null && Math.abs((vv.scale ?? 1) - 1) > 0.02) return
        const mount = placement.mount
        const seat = placement.seat
        const seatRect = seat instanceof Element ? seat.getBoundingClientRect() : null
        const header = headerOf(placement)
        const headerRect = header instanceof Element ? header.getBoundingClientRect() : null
        const vvTop = vv?.offsetTop ?? 0
        const vvHeight = vv?.height ?? window.innerHeight
        const bandTop = vvTop
        const bandBottom = vvTop + vvHeight
        const topEdge = headerRect !== null && headerRect.height > 0 ? headerRect.bottom : bandTop
        const bottomEdge = seatRect !== null && seatRect.height > 0 ? seatRect.top : bandBottom
        const top = Math.max(topEdge, bandTop) + 8
        const bottom = Math.min(bottomEdge, bandBottom) - 8
        const height = Math.max(0, Math.round(bottom - top))
        let left = placement.origLeft
        let width = placement.origWidth
        const card = seat instanceof Element ? seat.querySelector('[data-composer-card]') : null
        if (card instanceof Element) {
          const rect = card.getBoundingClientRect()
          if (rect.width > 0) {
            left = rect.left
            width = rect.width
          }
        }
        const values = [
          [FULL_TOP, `${Math.round(top)}px`],
          [FULL_LEFT, `${Math.round(left)}px`],
          [FULL_WIDTH, `${Math.round(width)}px`],
          [FULL_HEIGHT, `${height}px`],
        ]
        for (const [prop, value] of values) {
          if (mount.style.getPropertyValue(prop) !== value) mount.style.setProperty(prop, value)
        }
      }
      const disposeBands = () => {
        if (bandObserver !== null) {
          bandObserver.disconnect()
          bandObserver = null
        }
        bandTargets.clear()
      }
      const syncBandTargets = () => {
        const wanted = new Set()
        let anyFull = false
        for (const placement of placements.values()) {
          if (!placement.full) continue
          anyFull = true
          if (placement.seat instanceof Element) wanted.add(placement.seat)
          const header = headerOf(placement)
          if (header instanceof Element) wanted.add(header)
          const card = placement.seat instanceof Element ? placement.seat.querySelector('[data-composer-card]') : null
          if (card instanceof Element) wanted.add(card)
        }
        if (!anyFull) {
          disposeBands()
          return
        }
        const frame = document.querySelector('#root > [data-slot="root"] > div')
        if (frame instanceof Element) wanted.add(frame)
        if (bandObserver === null) {
          if (typeof ResizeObserver !== 'function') return
          bandObserver = new ResizeObserver(() => scheduleGeometry())
        }
        for (const target of [...bandTargets]) {
          if (wanted.has(target)) continue
          bandObserver.unobserve(target)
          bandTargets.delete(target)
        }
        for (const target of wanted) {
          if (bandTargets.has(target)) continue
          bandObserver.observe(target, { box: 'border-box' })
          bandTargets.add(target)
        }
      }
      const buildExpandIcon = (className, d) => {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        svg.setAttribute('viewBox', '0 0 16 16')
        svg.setAttribute('width', '16')
        svg.setAttribute('height', '16')
        svg.setAttribute('aria-hidden', 'true')
        svg.setAttribute('class', className)
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        path.setAttribute('d', d)
        path.setAttribute('fill', 'none')
        path.setAttribute('stroke', 'currentColor')
        path.setAttribute('stroke-width', '1.4')
        path.setAttribute('stroke-linecap', 'round')
        path.setAttribute('stroke-linejoin', 'round')
        svg.append(path)
        return svg
      }
      const focusedField = () => {
        const active = document.activeElement
        if (!(active instanceof HTMLElement)) return null
        if (active.matches('textarea') === false && active.isContentEditable === false) return null
        const surface = active.closest(`[${SURFACE}]`)
        if (surface === null) return null
        return { active, surface }
      }
      const keepAnswerVisible = () => {
        if (released) return
        if (mobileMedia === null || !mobileMedia.matches) return
        const vv = window.visualViewport ?? null
        if (vv !== null && Math.abs((vv.scale ?? 1) - 1) > 0.02) return
        const target = focusedField()
        if (target === null) return
        const { active, surface } = target
        const placement = surfacePlacements.get(surface) ?? null
        const overflowY = getComputedStyle(surface).overflowY
        const container = overflowY === 'auto' || overflowY === 'scroll'
          ? surface
          : surface.querySelector(':scope > [data-question-scroll]')
        if (!(container instanceof HTMLElement)) return
        const seat = placement?.seat ?? surface.closest(COMPOSER)
        const header = placement !== null ? headerOf(placement) : null
        const footer = surface.querySelector(':scope > footer')
        const vvTop = vv?.offsetTop ?? 0
        const bandBottom = vvTop + (vv?.height ?? window.innerHeight)
        const headerRect = header instanceof Element ? header.getBoundingClientRect() : null
        const headerBottom = headerRect !== null && headerRect.height > 0 ? headerRect.bottom : vvTop
        const visibleBox = () => {
          const rect = container.getBoundingClientRect()
          const seatRect = seat instanceof Element ? seat.getBoundingClientRect() : null
          const footerRect = footer instanceof Element ? footer.getBoundingClientRect() : null
          let bottom = Math.min(rect.bottom, bandBottom)
          if (seatRect !== null) bottom = Math.min(bottom, seatRect.top)
          if (footerRect !== null && footerRect.height > 0) bottom = Math.min(bottom, footerRect.top)
          return { top: Math.max(rect.top, vvTop, headerBottom), bottom }
        }
        const deltaFor = () => {
          const box = visibleBox()
          const room = box.bottom - box.top
          if (room < 4) return 0
          const margin = Math.min(8, room / 2)
          const field = active.getBoundingClientRect()
          if (field.height >= room - margin * 2) return field.top < box.top + margin ? field.top - (box.top + margin) : 0
          if (field.bottom > box.bottom - margin) return field.bottom - (box.bottom - margin)
          if (field.top < box.top + margin) return field.top - (box.top + margin)
          return 0
        }
        let delta = deltaFor()
        if (Math.abs(delta) < 0.5) return
        const maxInner = Math.max(0, container.scrollHeight - container.clientHeight)
        if (maxInner > 0) {
          const next = Math.min(Math.max(container.scrollTop + delta, 0), maxInner)
          if (Math.abs(next - container.scrollTop) >= 0.5) container.scrollTop = next
        }
        if (placement?.full === true) return
        delta = deltaFor()
        if (Math.abs(delta) < 0.5) return
        const outer = surface.closest('[data-conversation-scroll]')
        if (!(outer instanceof HTMLElement)) return
        const maxOuter = Math.max(0, outer.scrollHeight - outer.clientHeight)
        const nextOuter = Math.min(Math.max(outer.scrollTop + delta, 0), maxOuter)
        if (Math.abs(nextOuter - outer.scrollTop) >= 0.5) outer.scrollTop = nextOuter
      }
      const scheduleGeometry = () => {
        if (released || geometryFrame !== 0) return
        geometryFrame = requestAnimationFrame(() => {
          geometryFrame = 0
          if (released) return
          for (const placement of placements.values()) {
            if (placement.full) measureFull(placement)
          }
          keepAnswerVisible()
        })
      }
      const releasePlacement = (frame, placement) => {
        if (placement.button !== null) {
          placement.button.removeEventListener('click', placement.onToggle)
          placement.button.remove()
          placement.button = null
        }
        resetFull(placement)
        if (placement.surface.parentElement === placement.mount) frame.append(placement.surface)
        placement.surface.removeAttribute(SURFACE)
        placement.surface.removeAttribute(CUSTOM_CHOICE)
        surfacePlacements.delete(placement.surface)
        placement.surface.querySelector(':scope > header')?.classList.remove(TITLED)
        placement.surface.querySelector(':scope > footer > div:first-child')?.classList.remove(PAGER_IDLE)
        for (const shortcut of placement.surface.querySelectorAll(`.${SHORTCUT}`)) shortcut.remove()
        for (const row of placement.surface.querySelectorAll(`[${CUSTOM}]`)) {
          row.removeAttribute(CUSTOM)
          row.removeAttribute(CUSTOM_ACTIVE)
        }
        frame.removeAttribute(RELOCATED)
        placement.mount.remove()
      }
      const syncCustomAnswers = (surface, seen, placement) => {
        const questionId = surface.getAttribute('aria-labelledby') ?? ''
        if (placement.questionId !== undefined && placement.questionId !== questionId) {
          for (const row of surface.querySelectorAll(CUSTOM_ROW)) customSelected.delete(row)
        }
        placement.questionId = questionId
        let customChoice = false
        for (const row of surface.querySelectorAll(CUSTOM_ROW)) {
          seen.add(row)
          const freeText = row.matches(FREE_TEXT)
          const role = row.parentElement?.getAttribute('role') === 'group' ? 'checkbox' : 'radio'
          let label = labels.get(row)
          if (label === undefined) {
            label = document.createElement('button')
            label.type = 'button'
            label.className = CUSTOM_LABEL
            labels.set(row, label)
          }
          label.setAttribute('role', role)
          if (freeText) {
            if (label.isConnected) label.remove()
            labels.delete(row)
          } else {
            if (row.children[1] !== label) row.insertBefore(label, row.children[1] ?? null)
            const text = zh() ? '其他' : 'Other'
            if (label.textContent !== text) label.textContent = text
          }
          row.setAttribute(CUSTOM, freeText ? 'free' : 'row')
          const textarea = row.querySelector('textarea')
          const active = customSelected.has(row) || (textarea !== null && textarea.value.trim() !== '')
          row.toggleAttribute(CUSTOM_ACTIVE, active)
          const checkedText = String(active)
          if (label.getAttribute('aria-checked') !== checkedText) label.setAttribute('aria-checked', checkedText)
          if (active && customSelected.has(row) && role === 'radio') customChoice = true
        }
        surface.toggleAttribute(CUSTOM_CHOICE, customChoice)
      }
      const syncSurfaceChrome = (placement) => {
        const surface = placement.surface
        const header = surface.querySelector(':scope > header')
        const titled = header !== null && header.querySelector('h2') !== null
        if (header !== null) header.classList.toggle(TITLED, titled)
        const hasScroll = surface.querySelector(':scope > [data-question-scroll]') !== null
        const canExpand = mobileMedia !== null && mobileMedia.matches && !titled && hasScroll
        let actions = null
        let closeBtn = null
        if (canExpand && header !== null) {
          actions = header.querySelector(':scope > div:last-child')
          if (actions !== null) closeBtn = actions.querySelector(':scope > button:last-of-type')
        }
        if (!canExpand || actions === null) {
          if (placement.button !== null && placement.button.parentElement !== null) placement.button.remove()
          if (placement.full) {
            resetFull(placement)
            syncBandTargets()
          }
        } else {
          let button = placement.button
          if (button === null) {
            button = document.createElement('button')
            button.type = 'button'
            button.className = EXPAND_BTN
            button.setAttribute(EXPAND, '')
            button.append(
              buildExpandIcon('dsh-jing-question-full-enter-icon', 'M6 2H2v4M2 2l4.5 4.5M10 14h4v-4M14 14l-4.5-4.5'),
              buildExpandIcon('dsh-jing-question-full-exit-icon', 'M2 6h4V2M6 6L2 2M14 10h-4v4M10 10l4 4'),
            )
            placement.button = button
            placement.onToggle = () => {
              if (released) return
              if (!placement.full) {
                if (mobileMedia === null || !mobileMedia.matches) return
                const surfaceRect = surface.getBoundingClientRect()
                const mountRect = placement.mount.getBoundingClientRect()
                placement.origLeft = surfaceRect.left
                placement.origWidth = surfaceRect.width
                placement.full = true
                placement.mount.setAttribute(FULL, '')
                if (mountRect.height > 0) placement.mount.style.height = `${Math.round(mountRect.height)}px`
                measureFull(placement)
              } else {
                resetFull(placement)
              }
              syncBandTargets()
              syncSurfaceChrome(placement)
              scheduleGeometry()
            }
            button.addEventListener('click', placement.onToggle)
          }
          const placed = button.parentElement === actions
            && (closeBtn !== null ? button.nextElementSibling === closeBtn : button.nextElementSibling === null)
          if (!placed) {
            if (closeBtn !== null) actions.insertBefore(button, closeBtn)
            else actions.append(button)
          }
          const expanded = placement.full ? 'true' : 'false'
          if (button.getAttribute('aria-expanded') !== expanded) button.setAttribute('aria-expanded', expanded)
          const label = zh() ? (placement.full ? '收起回答' : '展开回答') : (placement.full ? 'Collapse answer' : 'Expand answer')
          if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label)
          if (button.getAttribute('title') !== label) button.setAttribute('title', label)
        }
        const pager = surface.querySelector(':scope > footer > div:first-child')
        let pagerIdle = false
        if (pager !== null) {
          const first = pager.querySelector(':scope > button:first-child')
          const last = pager.querySelector(':scope > button:last-child')
          const bothDisabled = first instanceof HTMLButtonElement && last instanceof HTMLButtonElement && first.disabled && last.disabled
          pagerIdle = bothDisabled
          pager.classList.toggle(PAGER_IDLE, bothDisabled)
        }
        const submit = surface.querySelector(':scope > footer > div:last-child > button:not([aria-label]):last-child')
        if (submit !== null) {
          const existing = submit.querySelector(`.${SHORTCUT}`)
          const want = pagerIdle && !submit.disabled
          if (!want) existing?.remove()
          else if (existing === null) submit.append(buildShortcut())
        }
      }
      const onChoice = (event) => {
        if (released || !(event.target instanceof Element)) return
        const surface = event.target.closest(`[${SURFACE}]`)
        if (surface === null) return
        const custom = event.target.closest(CUSTOM_ROW)
        if (custom !== null && surface.contains(custom)) {
          customSelected.add(custom)
          queue(() => {
            if (!custom.isConnected) return
            sync()
            custom.querySelector('textarea')?.focus()
          })
          return
        }
        if (event.target.closest('[data-option-row] > button[role]') === null) return
        for (const row of surface.querySelectorAll(CUSTOM_ROW)) customSelected.delete(row)
        queue(sync)
      }
      const onInput = (event) => {
        if (released || !(event.target instanceof Element)) return
        if (event.target.closest(`[${SURFACE}]`) === null) return
        if (event.target.matches('textarea') || event.target.querySelector?.('textarea') !== null) queue(sync)
      }
      const sync = () => {
        if (released) return
        const seenRows = new Set()
        const seenFrames = new Set()
        for (const frame of document.querySelectorAll(QUESTION)) {
          const placement = place(frame)
          if (placement === null) continue
          seenFrames.add(frame)
          syncCustomAnswers(placement.surface, seenRows, placement)
          syncSurfaceChrome(placement)
        }
        for (const [frame, placement] of [...placements]) {
          if (seenFrames.has(frame)) continue
          releasePlacement(frame, placement)
          placements.delete(frame)
        }
        for (const [row, label] of [...labels]) {
          if (seenRows.has(row)) continue
          label.remove()
          row.removeAttribute(CUSTOM)
          row.removeAttribute(CUSTOM_ACTIVE)
          customSelected.delete(row)
          labels.delete(row)
        }
        for (const placement of placements.values()) {
          if (placement.full) measureFull(placement)
        }
        syncBandTargets()
        scheduleGeometry()
      }
      const scopeOf = (el) => el instanceof Element && (
        el.closest(QUESTION) !== null
        || el.closest(`[${SURFACE}]`) !== null
        || el.closest(`.${FLOW_ITEM}`) !== null
        || el.matches(FLOW_SLOT)
        || el.closest(FLOW_SLOT) !== null
      )
      const relevantNode = (node) => node instanceof Element && (
        node.matches(QUESTION) || node.querySelector(QUESTION) !== null
        || node.matches(FLOW_SLOT) || node.querySelector(FLOW_SLOT) !== null
        || node.matches(`.${FLOW_ITEM}`) || node.querySelector(`.${FLOW_ITEM}`) !== null
        || node.matches(`[${SURFACE}]`) || node.querySelector(`[${SURFACE}]`) !== null
      )
      const observer = new MutationObserver((records) => {
        let relevant = false
        for (const record of records) {
          if (scopeOf(record.target)) { relevant = true; break }
          if (record.type === 'childList') {
            for (const node of [...record.addedNodes, ...record.removedNodes]) {
              if (relevantNode(node)) { relevant = true; break }
            }
            if (relevant) break
          }
        }
        if (relevant) sync()
      })
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['disabled', 'aria-labelledby'],
      })
      document.addEventListener('click', onChoice)
      document.addEventListener('input', onInput)
      const onViewportChange = () => scheduleGeometry()
      const onFocusChange = () => scheduleGeometry()
      const onMediaChange = () => {
        sync()
        scheduleGeometry()
      }
      window.addEventListener('resize', onViewportChange)
      window.addEventListener('orientationchange', onViewportChange)
      document.addEventListener('focusin', onFocusChange, true)
      document.addEventListener('focusout', onFocusChange, true)
      const viewport = window.visualViewport ?? null
      if (viewport !== null) {
        viewport.addEventListener('resize', onViewportChange)
        viewport.addEventListener('scroll', onViewportChange)
      }
      if (mobileMedia !== null) mobileMedia.addEventListener('change', onMediaChange)
      sync()
      return () => {
        released = true
        for (const id of pendingFrames) cancelAnimationFrame(id)
        pendingFrames.clear()
        if (geometryFrame !== 0) {
          cancelAnimationFrame(geometryFrame)
          geometryFrame = 0
        }
        disposeBands()
        document.removeEventListener('click', onChoice)
        document.removeEventListener('input', onInput)
        document.removeEventListener('focusin', onFocusChange, true)
        document.removeEventListener('focusout', onFocusChange, true)
        window.removeEventListener('resize', onViewportChange)
        window.removeEventListener('orientationchange', onViewportChange)
        if (viewport !== null) {
          viewport.removeEventListener('resize', onViewportChange)
          viewport.removeEventListener('scroll', onViewportChange)
        }
        if (mobileMedia !== null) mobileMedia.removeEventListener('change', onMediaChange)
        observer.disconnect()
        for (const [frame, placement] of placements) releasePlacement(frame, placement)
        placements.clear()
        for (const [row, label] of labels) {
          label.remove()
          row.removeAttribute(CUSTOM)
          row.removeAttribute(CUSTOM_ACTIVE)
        }
        labels.clear()
        customSelected = new WeakSet()
      }
    }

    /**
     * Composer restyle v1: mark the main composer cards that the current scope
     * covers (hero vs conversation), so the stylesheet can restyle them without
     * touching the host editor, paste, or IME behaviour. Embedded subagent
     * composers are left alone, and phase changes (hero ↔ active) re-mark.
     */
    function installComposerMarks(prefs) {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const scope = prefs.composerScope
      if (scope !== 'hero' && scope !== 'conversation' && scope !== 'all') return () => {}
      const ATTR = 'data-dsh-jing-composer'
      const ROOT_ATTR = 'data-dsh-jing-composer-root'
      const ROW_VAR = '--dsh-jing-composer-row-h'
      const DOCK_INLINE = 'data-dsh-jing-composer-dock-inline'
      const DOCK_SHIFT = '--dsh-jing-composer-dock-shift'
      const INTERESTING = '[data-composer-card], [data-conversation-content], [data-composer-seat]'
      const watchedRows = new Map()
      const watchedCards = new Set()
      const updateDockInline = (card) => {
        const root = card.parentElement
        if (root === null) return
        if (card.getAttribute(ATTR) !== 'conversation') {
          root.removeAttribute(DOCK_INLINE)
          root.style.removeProperty(DOCK_SHIFT)
          return
        }
        const dock = root.querySelector(':scope > [data-composer-dock]')
        const row = card.querySelector(':scope > [class*="_row"]')
        const tools = row === null ? null : row.querySelector(':scope > [class*="_tools"]')
        const controls = row === null ? null : row.querySelector(':scope > [class*="_trailing"] > [class*="_standardControls"]')
        if (dock === null || tools === null || controls === null) {
          root.removeAttribute(DOCK_INLINE)
          root.style.removeProperty(DOCK_SHIFT)
          return
        }
        const cardRect = card.getBoundingClientRect()
        const toolsRect = tools.getBoundingClientRect()
        const controlsRect = controls.getBoundingClientRect()
        const dockWidth = dock.getBoundingClientRect().width
        const space = controlsRect.left - toolsRect.right
        const need = toolsRect.width + controlsRect.width + dockWidth + 20
        if (dockWidth > 0 && cardRect.width >= need && space >= dockWidth + 8) {
          const shift = (toolsRect.right + controlsRect.left) / 2 - (cardRect.left + cardRect.right) / 2
          root.style.setProperty(DOCK_SHIFT, `${Math.round(shift * 10) / 10}px`)
          root.setAttribute(DOCK_INLINE, '')
        } else {
          root.removeAttribute(DOCK_INLINE)
          root.style.removeProperty(DOCK_SHIFT)
        }
      }
      const rowObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const row = entry.target
          const card = watchedRows.get(row)
          if (card === undefined) continue
          card.style.setProperty(ROW_VAR, `${row.getBoundingClientRect().height}px`)
          updateDockInline(card)
        }
      })
      const cardObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const target = entry.target
          if (!(target instanceof Element)) continue
          const card = target.matches('[data-composer-card]')
            ? target
            : target.parentElement?.querySelector(':scope > [data-composer-card]') ?? null
          if (card instanceof Element) updateDockInline(card)
        }
      })
      const setRowWatch = (card, row) => {
        for (const [watched, owner] of [...watchedRows]) {
          if (owner === card && watched !== row) {
            rowObserver.unobserve(watched)
            watchedRows.delete(watched)
          }
        }
        if (row === null) {
          card.style.removeProperty(ROW_VAR)
          return
        }
        if (!watchedRows.has(row)) {
          watchedRows.set(row, card)
          rowObserver.observe(row, { box: 'border-box' })
        }
        card.style.setProperty(ROW_VAR, `${row.getBoundingClientRect().height}px`)
      }
      const kindOf = (card) => {
        const container = card.closest('[data-conversation-content]')
        if (container === null) return null
        const variant = container.getAttribute('data-conversation-variant')
        const phase = container.getAttribute('data-content-phase')
        if (variant === 'main') {
          if (phase === 'hero') return 'hero'
          if (phase === 'active') return 'conversation'
          return null
        }
        if (variant === 'embedded') {
          // Embedded subagent chats share the conversation composer treatment;
          // the narrow sidebar simply keeps the dock in its own row.
          return phase === 'settling' ? null : 'conversation'
        }
        return null
      }
      const sync = () => {
        for (const [row, card] of [...watchedRows]) {
          if (!row.isConnected || !card.isConnected) {
            rowObserver.unobserve(row)
            watchedRows.delete(row)
          }
        }
        for (const card of [...watchedCards]) {
          if (!card.isConnected) {
            cardObserver.unobserve(card)
            watchedCards.delete(card)
          }
        }
        for (const card of document.querySelectorAll('[data-composer-card]')) {
          const kind = kindOf(card)
          const want = kind !== null && (scope === 'all' || scope === kind) ? kind : null
          if (want === null) {
            if (card.hasAttribute(ATTR)) card.removeAttribute(ATTR)
          } else if (card.getAttribute(ATTR) !== want) {
            card.setAttribute(ATTR, want)
          }
          const root = card.parentElement
          if (root !== null) {
            if (want === 'conversation') {
              if (root.getAttribute(ROOT_ATTR) !== 'conversation') root.setAttribute(ROOT_ATTR, 'conversation')
            } else if (root.hasAttribute(ROOT_ATTR)) {
              root.removeAttribute(ROOT_ATTR)
            }
          }
          const row = want === 'conversation' ? card.querySelector(':scope > [class*="_row"]') : null
          setRowWatch(card, row)
          if (want === 'conversation') {
            if (!watchedCards.has(card)) {
              watchedCards.add(card)
              cardObserver.observe(card)
            }
            const dock = root?.querySelector(':scope > [data-composer-dock]') ?? null
            if (dock !== null) cardObserver.observe(dock)
            updateDockInline(card)
          } else {
            if (watchedCards.delete(card)) cardObserver.unobserve(card)
            if (root !== null) {
              root.removeAttribute(DOCK_INLINE)
              root.style.removeProperty(DOCK_SHIFT)
            }
          }
        }
      }
      const observer = new MutationObserver((records) => {
        let relevant = false
        for (const record of records) {
          if (record.type === 'attributes') {
            relevant = true
            break
          }
          for (const node of [...record.addedNodes, ...record.removedNodes]) {
            if (!(node instanceof Element)) continue
            if (node.matches(INTERESTING) || node.querySelector(INTERESTING) !== null) {
              relevant = true
              break
            }
          }
          if (relevant) break
        }
        if (relevant) sync()
      })
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-content-phase', 'data-conversation-variant'],
      })
      sync()
      return () => {
        observer.disconnect()
        rowObserver.disconnect()
        cardObserver.disconnect()
        watchedRows.clear()
        watchedCards.clear()
        for (const card of document.querySelectorAll(`[${ATTR}]`)) card.removeAttribute(ATTR)
        for (const root of document.querySelectorAll(`[${ROOT_ATTR}]`)) {
          root.removeAttribute(ROOT_ATTR)
          root.removeAttribute(DOCK_INLINE)
          root.style.removeProperty(DOCK_SHIFT)
        }
        for (const card of document.querySelectorAll('[data-composer-card]')) card.style.removeProperty(ROW_VAR)
      }
    }

    /**
     * Collapse repeated adjacent shortcut keycaps in tooltips — the host's stop
     * shortcut is a double Escape (`Esc Esc`), which otherwise reads like a
     * duplicated keycap. Marks the run's first key with a repeat count and hides
     * the following duplicates; CSS renders "Esc ×2".
     */
    function installKeycapDedup() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const DEDUP = 'data-dsh-jing-keycap-dedup'
      const REPEAT = 'data-dsh-jing-keycap-repeat'
      const sync = () => {
        for (const tooltip of document.querySelectorAll('[role="tooltip"]')) {
          const keys = [...tooltip.querySelectorAll('kbd')]
          for (const key of keys) {
            key.removeAttribute(DEDUP)
            key.removeAttribute(REPEAT)
          }
          let i = 0
          while (i < keys.length) {
            const text = (keys[i].textContent ?? '').trim()
            let j = i + 1
            while (j < keys.length && text !== '' && (keys[j].textContent ?? '').trim() === text) j += 1
            if (j - i > 1) {
              keys[i].setAttribute(REPEAT, String(j - i))
              for (let k = i + 1; k < j; k += 1) keys[k].setAttribute(DEDUP, '')
            }
            i = j
          }
        }
      }
      const observer = new MutationObserver((records) => {
        let relevant = false
        for (const record of records) {
          for (const node of [...record.addedNodes, ...record.removedNodes]) {
            if (!(node instanceof Element)) continue
            if (node.matches('[role="tooltip"]') || node.querySelector('[role="tooltip"], kbd') !== null) {
              relevant = true
              break
            }
          }
          if (relevant) break
        }
        if (relevant) sync()
      })
      observer.observe(document.body, { subtree: true, childList: true })
      sync()
      return () => {
        observer.disconnect()
        for (const key of document.querySelectorAll(`[${DEDUP}], [${REPEAT}]`)) {
          key.removeAttribute(DEDUP)
          key.removeAttribute(REPEAT)
        }
      }
    }

    function installRunningPin() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const PIN = 'data-dsh-jing-pin'
      const TAIL = 'data-dsh-jing-tail'
      const BOTTOM = '--dsh-jing-running-bottom'
      let queued = false
      let frame = 0
      let marked = null
      let watchedScroller = null
      let watchedCard = null
      let watchedSeat = null
      const sizeObserver = new ResizeObserver(() => queue())
      const clearMark = (row) => {
        if (row === null) return
        row.removeAttribute(PIN)
        row.removeAttribute(TAIL)
        row.style.removeProperty(BOTTOM)
      }
      const update = () => {
        queued = false
        frame = 0
        const flow = document.querySelector('[data-conversation-scroll] [data-chat-flow]')
        const scroller = flow === null ? null : flow.closest('[data-conversation-scroll]')
        const row = flow === null ? null : flow.querySelector('[data-chat-running]')
        if (marked !== null && marked !== row) {
          clearMark(marked)
          marked = null
        }
        if (row === null || scroller === null) return
        if (row.getBoundingClientRect().height === 0) {
          clearMark(row)
          marked = null
          return
        }
        const visibleCards = [...document.querySelectorAll('[data-composer-card]')].filter((card) => {
          const rect = card.getBoundingClientRect()
          return rect.width > 0 && rect.height > 0
        })
        let card = visibleCards.length === 0 ? null
          : visibleCards.reduce((lowest, item) => item.getBoundingClientRect().top > lowest.getBoundingClientRect().top ? item : lowest)
        if (card === null) card = scroller.querySelector('[data-composer-seat]')
        if (card === null) return
        const scRect = scroller.getBoundingClientRect()
        const cardRect = card.getBoundingClientRect()
        const seat = card.matches('[data-composer-seat]') ? card : card.closest('[data-composer-seat]')
        const anchorTop = seat !== null ? seat.getBoundingClientRect().top - 1 : cardRect.top - 17
        const bottom = Math.round(Math.max(0, scRect.bottom - anchorTop))
        row.setAttribute(PIN, '')
        row.style.setProperty(BOTTOM, `${bottom}px`)
        // The seam cover below the row must not paint over rows that follow it
        // (for example a steering message sent during the turn).
        let hasFollowing = false
        const rowRect = row.getBoundingClientRect()
        const followingNodes = [
          ...flow.querySelectorAll('[data-chat-flow-key], [data-message-bubble], [data-pending-steering], [data-submission-echo]'),
          ...(flow.parentElement?.querySelectorAll('.dsh-jing-question-flow-item') ?? []),
        ]
        for (const element of followingNodes) {
          if (row.contains(element)) continue
          const r = element.getBoundingClientRect()
          if (r.height > 0 && r.top >= rowRect.bottom - 1) {
            hasFollowing = true
            break
          }
        }
        if (hasFollowing) row.removeAttribute(TAIL)
        else row.setAttribute(TAIL, '')
        marked = row
        if (watchedScroller !== scroller) {
          if (watchedScroller !== null) sizeObserver.unobserve(watchedScroller)
          watchedScroller = scroller
          sizeObserver.observe(scroller)
        }
        if (watchedCard !== card) {
          if (watchedCard !== null) sizeObserver.unobserve(watchedCard)
          watchedCard = card
          sizeObserver.observe(card)
        }
        if (watchedSeat !== seat) {
          if (watchedSeat !== null) sizeObserver.unobserve(watchedSeat)
          watchedSeat = seat
          if (seat !== null) sizeObserver.observe(seat)
        }
      }
      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(update)
      }
      const observer = new MutationObserver(queue)
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-chat-following-tail', 'data-chat-running', 'data-expanded', 'data-open', 'hidden', 'data-state'],
      })
      const poll = setInterval(queue, 180)
      document.addEventListener('scroll', queue, true)
      window.addEventListener('resize', queue)
      queue()
      return () => {
        observer.disconnect()
        sizeObserver.disconnect()
        clearInterval(poll)
        document.removeEventListener('scroll', queue, true)
        window.removeEventListener('resize', queue)
        if (frame !== 0) cancelAnimationFrame(frame)
        clearMark(marked)
        marked = null
        watchedScroller = null
        watchedCard = null
        watchedSeat = null
      }
    }

    /**
     * Session switches remount the conversation body and the host restores its
     * saved semantic scroll position in a layout effect before the width
     * control publishes --dsh-conversation-column-width. The transient column
     * width can wrap paragraphs differently, so the host lands at a shifted
     * position and then saves that shifted anchor. Remember each Session's
     * visible anchor row while the reader scrolls and re-align once the column
     * width has settled after a switch.
     */
    function installSessionScrollAnchor() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const MAIN = '[data-conversation-content][data-conversation-variant="main"]'
      const SCROLLER = '[data-conversation-scroll]'
      const records = new Map()
      let session = null
      let switching = false
      let token = 0
      let rememberFrame = 0
      let rememberTimer = 0
      let correctionFrame = 0
      let correctionTries = 0
      let disposed = false
      const contentOf = () => document.querySelector(MAIN)
      const scrollerOf = () => contentOf()?.querySelector(SCROLLER) ?? null
      const flowOf = (scroller) => scroller?.querySelector('[data-chat-flow]:not([data-step-process-content])') ?? null
      const visibleAnchor = (scroller, key) => {
        const sr = scroller.getBoundingClientRect()
        const flow = flowOf(scroller)
        if (flow === null) return null
        if (key !== undefined) {
          for (const row of flow.querySelectorAll('[data-chat-anchor-key]')) {
            if (row.getAttribute('data-chat-anchor-key') !== key || row.hidden) continue
            const rect = row.getBoundingClientRect()
            if (rect.height > 0) return { row, rect }
          }
          return null
        }
        let first = null
        for (const row of flow.querySelectorAll('[data-chat-anchor-key]')) {
          if (row.hidden || row.getAttribute('data-chat-flow-kind') === 'turn-process') continue
          const rect = row.getBoundingClientRect()
          if (rect.height <= 0 || rect.bottom <= sr.top || rect.top >= sr.bottom) continue
          if (first === null || rect.top < first.rect.top) first = { row, rect }
        }
        return first
      }
      const remember = () => {
        rememberFrame = 0
        const content = contentOf()
        const scroller = content?.querySelector(SCROLLER) ?? null
        if (content === null || scroller === null) return
        const sid = content.getAttribute('data-conversation-session')
        if (sid === null || sid === '') return
        const following = scroller.querySelector('[data-chat-following-tail]') !== null
          || scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 25
        if (following) { records.set(sid, null); return }
        const sr = scroller.getBoundingClientRect()
        const found = visibleAnchor(scroller)
        if (found === null) return
        records.set(sid, {
          key: found.row.getAttribute('data-chat-anchor-key'),
          top: found.rect.top - sr.top,
          scrollTop: scroller.scrollTop,
        })
      }
      const queueRemember = () => {
        if (disposed || switching) return
        // The host's own follow sample settles a few frames after the scroll;
        // re-read once it has cleared a stale data-chat-following-tail mark.
        if (rememberTimer !== 0) clearTimeout(rememberTimer)
        rememberTimer = setTimeout(() => { rememberTimer = 0; remember() }, 240)
        if (rememberFrame !== 0) return
        rememberFrame = requestAnimationFrame(remember)
      }
      const applyCorrection = (expected) => {
        correctionFrame = 0
        if (disposed || expected !== token) return
        const content = contentOf()
        const scroller = content?.querySelector(SCROLLER) ?? null
        if (content === null || scroller === null || content.getAttribute('data-conversation-session') !== session) {
          switching = false
          return
        }
        const width = Number.parseFloat(content.style.getPropertyValue('--dsh-conversation-column-width'))
        if (!(width > 0) && correctionTries < 12) {
          correctionTries += 1
          correctionFrame = requestAnimationFrame(() => applyCorrection(expected))
          return
        }
        const record = records.get(session)
        if (record !== undefined && record !== null) {
          const found = visibleAnchor(scroller, record.key)
          if (found !== null) {
            const sr = scroller.getBoundingClientRect()
            const delta = (found.rect.top - sr.top) - record.top
            if (Math.abs(delta) > 1) {
              const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
              scroller.scrollTop = Math.max(0, Math.min(max, scroller.scrollTop + delta))
            }
          } else if (typeof record.scrollTop === 'number') {
            const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
            const target = Math.max(0, Math.min(max, record.scrollTop))
            if (Math.abs(scroller.scrollTop - target) > 1) scroller.scrollTop = target
          }
        }
        switching = false
        queueRemember()
      }
      const scheduleCorrection = () => {
        token += 1
        const expected = token
        correctionTries = 0
        if (correctionFrame !== 0) cancelAnimationFrame(correctionFrame)
        correctionFrame = requestAnimationFrame(() => applyCorrection(expected))
      }
      const sync = () => {
        if (disposed) return
        const content = contentOf()
        const sid = content?.getAttribute('data-conversation-session') ?? null
        if (sid === session) return
        session = sid
        switching = true
        if (sid !== null && sid !== '') scheduleCorrection()
        else switching = false
      }
      const onScroll = (event) => {
        const target = event.target
        if (!(target instanceof Element) || !target.matches(SCROLLER)) return
        if (switching) return
        queueRemember()
      }
      const onUserInput = (event) => {
        if (switching && event.target instanceof Element && event.target.closest(SCROLLER) !== null) {
          switching = false
          token += 1
          return
        }
        // Capture the leaving Session's position synchronously before the
        // click switches the conversation and unmounts its scroller.
        if (event.type === 'pointerdown' && event.target instanceof Element
          && event.target.closest('[data-slot="sidebar"] [data-row-key^="session:"], [data-slot="sidebar"] button') !== null) {
          remember()
        }
      }
      const observer = new MutationObserver(() => { sync() })
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-conversation-session', 'data-conversation-variant'],
      })
      document.addEventListener('scroll', onScroll, true)
      document.addEventListener('wheel', onUserInput, true)
      document.addEventListener('touchmove', onUserInput, true)
      document.addEventListener('keydown', onUserInput, true)
      document.addEventListener('pointerdown', onUserInput, true)
      sync()
      if (session !== null) queueRemember()
      return () => {
        disposed = true
        observer.disconnect()
        document.removeEventListener('scroll', onScroll, true)
        document.removeEventListener('wheel', onUserInput, true)
        document.removeEventListener('touchmove', onUserInput, true)
        document.removeEventListener('keydown', onUserInput, true)
        document.removeEventListener('pointerdown', onUserInput, true)
        if (rememberFrame !== 0) cancelAnimationFrame(rememberFrame)
        if (rememberTimer !== 0) clearTimeout(rememberTimer)
        if (correctionFrame !== 0) cancelAnimationFrame(correctionFrame)
      }
    }

    function installFollowTail() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const ATTR = 'data-dsh-jing-follow-tail'
      const LEFT = '--dsh-jing-follow-tail-left'
      const BOTTOM = '--dsh-jing-follow-tail-bottom'
      let queued = false
      let frame = 0
      let marked = null
      let watchedScroller = null
      let watchedCard = null
      let watchedSeat = null
      const sizeObserver = new ResizeObserver(() => queue())
      const clearMark = (button) => {
        if (button === null) return
        button.removeAttribute(ATTR)
        button.style.removeProperty(LEFT)
        button.style.removeProperty(BOTTOM)
      }
      const update = () => {
        queued = false
        frame = 0
        const flow = document.querySelector('[data-conversation-scroll] [data-chat-flow]')
        const scroller = flow === null ? null : flow.closest('[data-conversation-scroll]')
        const root = flow === null || flow.parentElement === null ? null : flow.parentElement.parentElement
        const slot = root === null ? null : root.nextElementSibling
        const button = slot === null ? null : slot.querySelector('button')
        if (marked !== null && marked !== button) {
          clearMark(marked)
          marked = null
        }
        if (button === null || scroller === null) return
        const visibleCards = [...document.querySelectorAll('[data-composer-card]')].filter((card) => {
          const rect = card.getBoundingClientRect()
          return rect.width > 0 && rect.height > 0
        })
        let card = visibleCards.length === 0 ? null
          : visibleCards.reduce((lowest, item) => item.getBoundingClientRect().top > lowest.getBoundingClientRect().top ? item : lowest)
        if (card === null) card = scroller.querySelector('[data-composer-seat]')
        if (card === null) return
        const scRect = scroller.getBoundingClientRect()
        const flowRect = flow.getBoundingClientRect()
        const cardRect = card.getBoundingClientRect()
        // The outer [data-conversation-scroll] spans the whole content canvas
        // (including the right aside layer); center on the conversation column
        // (flow / composer card) instead.
        const left = Math.round(flowRect.width > 0 ? flowRect.left + flowRect.width / 2 : scRect.left + scRect.width / 2)
        const bottom = composerFloatingBottom(card, scroller)
        button.setAttribute(ATTR, '')
        button.style.setProperty(LEFT, `${left}px`)
        button.style.setProperty(BOTTOM, `${bottom}px`)
        marked = button
        if (watchedScroller !== scroller) {
          if (watchedScroller !== null) sizeObserver.unobserve(watchedScroller)
          watchedScroller = scroller
          sizeObserver.observe(scroller)
        }
        if (watchedCard !== card) {
          if (watchedCard !== null) sizeObserver.unobserve(watchedCard)
          watchedCard = card
          sizeObserver.observe(card)
        }
        const seat = card.matches('[data-composer-seat]') ? card : card.closest('[data-composer-seat]')
        if (watchedSeat !== seat) {
          if (watchedSeat !== null) sizeObserver.unobserve(watchedSeat)
          watchedSeat = seat
          if (seat !== null) sizeObserver.observe(seat)
        }
      }
      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(update)
      }
      const onScroll = () => queue()
      document.addEventListener('scroll', onScroll, true)
      window.addEventListener('resize', queue)
      const viewportEvents = window.visualViewport ?? null
      viewportEvents?.addEventListener('resize', queue)
      viewportEvents?.addEventListener('scroll', queue)
      const observer = new MutationObserver(queue)
      observer.observe(document.body, { childList: true, subtree: true })
      queue()
      return () => {
        document.removeEventListener('scroll', onScroll, true)
        window.removeEventListener('resize', queue)
        viewportEvents?.removeEventListener('resize', queue)
        viewportEvents?.removeEventListener('scroll', queue)
        observer.disconnect()
        sizeObserver.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
        clearMark(marked)
        watchedSeat = null
      }
    }

    /**
     * Process groups fold themselves: a running group stays open; a finished
     * group closes, except the last group of a turn that has not produced its
     * answer yet. A group the reader toggled in its current phase is left alone.
     */
    function installProcessAutoFold() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const GROUPS = '[data-step-process]'
      const HEADER = 'button[data-process-activity]'
      const BODY = '[data-step-process-body]'
      const ANSWER = '[data-chat-flow-kind="assistant-step"]:not([data-turn-process-member])'
      const CLOSED = 'closed'
      const RUNNING = 'running'
      const touched = new WeakMap()
      const pending = new WeakMap()
      let queued = false
      let disposed = false
      let frame = 0
      const frames = new Set()
      const later = (fn) => {
        const id = requestAnimationFrame(() => {
          frames.delete(id)
          if (!disposed) fn()
        })
        frames.add(id)
      }

      const phaseOf = (group) => {
        const header = group.querySelector(HEADER)
        return header !== null && header.querySelector('[data-shimmer]') !== null ? RUNNING : CLOSED
      }
      const hiddenWanted = (group) => {
        if (group.hasAttribute('data-group-expanded-mode')) return null
        if (phaseOf(group) === RUNNING) return false
        const flow = group.closest('[data-chat-flow]')
        const turn = group.getAttribute('data-chat-turn')
        if (flow === null || turn === null) return true
        const sameTurn = [...flow.querySelectorAll(GROUPS)].filter((item) => item.getAttribute('data-chat-turn') === turn)
        const last = sameTurn[sameTurn.length - 1]
        if (last === group) {
          const answered = [...flow.querySelectorAll(ANSWER)].some((row) => row.getAttribute('data-chat-turn') === turn)
          if (!answered) return false
        }
        return true
      }
      const reconcile = () => {
        queued = false
        frame = 0
        for (const group of document.querySelectorAll(GROUPS)) {
          if (!group.isConnected) continue
          const header = group.querySelector(HEADER)
          const body = group.querySelector(BODY)
          if (header === null || body === null) continue
          const phase = phaseOf(group)
          if (touched.get(group) === phase) continue
          const want = hiddenWanted(group)
          if (want === null) continue
          const hidden = body.hasAttribute('hidden')
          if (pending.has(group)) {
            if (hidden === pending.get(group)) pending.delete(group)
            else continue
          }
          if (hidden === want) continue
          const scroller = group.closest('[data-conversation-scroll]')
          const previousTop = scroller === null ? null : scroller.scrollTop
          const atBottom = scroller !== null
            && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 25
          pending.set(group, want)
          markFoldBusy(260)
          header.click()
          if (scroller !== null) {
            const restore = () => {
              if (!scroller.isConnected || previousTop === null) return
              const max = scroller.scrollHeight - scroller.clientHeight
              const target = atBottom ? max : previousTop
              if (Math.abs(scroller.scrollTop - target) > 1) scroller.scrollTop = target
            }
            // The host focuses the header inside its click handler, which scrolls the
            // transcript to it; put the position back in the same task and again next frame.
            restore()
            later(() => {
              restore()
              if (document.activeElement === header) header.blur()
            })
          }
        }
      }
      const queue = () => {
        if (disposed || queued) return
        queued = true
        frame = requestAnimationFrame(reconcile)
      }
      const onPress = (event) => {
        if (!event.isTrusted || !(event.target instanceof Element)) return
        const header = event.target.closest(HEADER)
        if (header === null) return
        const group = header.closest(GROUPS)
        if (group !== null) touched.set(group, phaseOf(group))
      }
      document.addEventListener('click', onPress, true)
      const observer = new MutationObserver(queue)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden', 'data-shimmer', 'data-group-expanded-mode', 'data-chat-flow-kind'],
      })
      reconcile()
      return () => {
        disposed = true
        observer.disconnect()
        document.removeEventListener('click', onPress, true)
        if (frame !== 0) cancelAnimationFrame(frame)
        for (const id of frames) cancelAnimationFrame(id)
        frames.clear()
      }
    }

    /** Long reader messages fold to a 320px cap with a fade and a 展开全文/收起 toggle. */
    function installMessageFold() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const ROW = '[data-chat-flow-kind="user"], [data-chat-flow-kind="steering"], [data-submission-echo]'
      const BUBBLE = '[data-message-bubble]'
      const FOLD = 'data-dsh-jing-message-fold'
      const TOGGLE = 'dsh-jing-message-fold-toggle'
      const CAP = 320
      const FADE = 40
      const choices = new WeakMap()
      const tallBy = new WeakMap()
      const toggles = new Map()
      const owners = new WeakMap()
      let queued = false
      let frame = 0

      const label = (collapsed) => {
        const zh = (document.documentElement.lang || navigator.language || '').toLowerCase().startsWith('zh')
        return collapsed ? (zh ? '展开全文' : 'Show the whole message') : (zh ? '收起' : 'Show less')
      }
      const dropToggle = (bubble) => {
        const toggle = toggles.get(bubble)
        if (toggle === undefined) return
        toggles.delete(bubble)
        owners.delete(toggle)
        toggle.remove()
      }
      const decide = (bubble) => {
        const tall = bubble.scrollHeight >= CAP + FADE
        tallBy.set(bubble, tall)
        return tall
      }
      const apply = (bubble, tall) => {
        const collapsed = tall && choices.get(bubble) !== 'expanded'
        if (collapsed) bubble.setAttribute(FOLD, 'collapsed')
        else bubble.removeAttribute(FOLD)
        if (!tall) {
          dropToggle(bubble)
          return
        }
        let toggle = toggles.get(bubble)
        if (toggle === undefined || !toggle.isConnected) {
          toggle = document.createElement('button')
          toggle.type = 'button'
          toggle.className = TOGGLE
          toggles.set(bubble, toggle)
          owners.set(toggle, bubble)
          bubble.after(toggle)
        }
        const text = label(collapsed)
        if (toggle.textContent !== text) toggle.textContent = text
      }
      const settleBubble = (bubble) => {
        if (!bubble.isConnected) return
        apply(bubble, decide(bubble))
      }
      const reconcile = () => {
        queued = false
        frame = 0
        for (const row of document.querySelectorAll(ROW)) {
          for (const bubble of row.querySelectorAll(BUBBLE)) settleBubble(bubble)
        }
        for (const [bubble] of toggles) {
          if (!bubble.isConnected) dropToggle(bubble)
        }
      }
      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(reconcile)
      }
      const onPress = (event) => {
        if (!(event.target instanceof Element)) return
        const toggle = event.target.closest('.' + TOGGLE)
        if (toggle === null) return
        const bubble = owners.get(toggle)
        if (bubble === undefined) return
        event.preventDefault()
        event.stopPropagation()
        choices.set(bubble, choices.get(bubble) === 'expanded' ? 'collapsed' : 'expanded')
        apply(bubble, tallBy.get(bubble) === true || decide(bubble))
      }
      document.addEventListener('click', onPress, true)
      const observer = new MutationObserver(queue)
      observer.observe(document.body, { childList: true, subtree: true, characterData: true })
      window.addEventListener('resize', queue)
      reconcile()
      return () => {
        document.removeEventListener('click', onPress, true)
        window.removeEventListener('resize', queue)
        observer.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
        for (const bubble of [...toggles.keys()]) dropToggle(bubble)
        for (const bubble of document.querySelectorAll(`[${FOLD}]`)) bubble.removeAttribute(FOLD)
      }
    }

    /** Replace a process group's header words with a count summary (思考×N · 输出×N …). */
    function installProcessSummary() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const GROUPS = '[data-step-process]'
      const HEADER = 'button[data-process-activity]'
      const CONTENT = '[data-step-process-content]'
      const SUMMARY_CLASS = 'dsh-jing-process-summary'
      const REPLACED = 'data-dsh-jing-summary-replaced'
      const ROLL_ATTR = 'data-dsh-jing-roll'
      const ROLL_MS = getActiveDesign().motion.summaryRollMs
      const FIGURES = ['thinking', 'output', 'tool', 'record']
      const states = new WeakMap()
      const active = new Map()
      let queued = false
      let frame = 0

      const zh = () => (document.documentElement.lang || navigator.language || '').toLowerCase().startsWith('zh')
      const templates = () => zh()
        ? {
            full: {
              sep: '，',
              figures: {
                thinking: () => ['执行 ', ' 次思考'], output: () => ['输出 ', ' 段文字'],
                tool: () => ['调用 ', ' 次工具'], record: () => ['记录 ', ' 条'],
              },
            },
            compact: {
              sep: ' · ',
              figures: {
                thinking: () => ['思考×', ''], output: () => ['输出×', ''],
                tool: () => ['工具×', ''], record: () => ['记录×', ''],
              },
            },
          }
        : {
            full: {
              sep: ', ',
              figures: {
                thinking: (n) => ['', n === 1 ? ' thought' : ' thoughts'],
                output: (n) => ['', n === 1 ? ' output' : ' outputs'],
                tool: (n) => ['', n === 1 ? ' tool call' : ' tool calls'],
                record: (n) => ['', n === 1 ? ' record' : ' records'],
              },
            },
            compact: {
              sep: ' · ',
              figures: {
                thinking: () => ['Thinking×', ''], output: () => ['Output×', ''],
                tool: () => ['Tools×', ''], record: () => ['Records×', ''],
              },
            },
          }
      const countsOf = (content) => {
        const counts = { thinking: 0, output: 0, tool: 0, record: 0 }
        for (const row of content.children) {
          const kind = row.getAttribute('data-chat-flow-kind')
          if (kind === null) continue
          if (kind === 'assistant-step') {
            if (row.getAttribute('data-chat-group-part') === 'reasoning') counts.thinking += 1
            else counts.output += 1
          } else if (kind === 'tool-call') counts.tool += 1
          else counts.record += 1
        }
        return counts
      }
      const createPart = (figure) => {
        const el = document.createElement('span')
        el.className = 'dsh-jing-process-summary-part'
        el.setAttribute('data-figure', figure)
        const before = document.createElement('span')
        before.className = 'dsh-jing-process-summary-words'
        const roll = document.createElement('span')
        roll.className = 'dsh-jing-process-summary-roll'
        const sizer = document.createElement('span')
        sizer.className = 'dsh-jing-process-summary-sizer'
        roll.appendChild(sizer)
        const after = document.createElement('span')
        after.className = 'dsh-jing-process-summary-words'
        el.append(before, roll, after)
        return { figure, el, before, roll, sizer, after }
      }
      const setCount = (state, part, count) => {
        const text = String(count)
        if (part.sizer.textContent !== text) part.sizer.textContent = text
        let current = null
        for (const child of part.roll.children) {
          if (child === part.sizer) continue
          const status = child.getAttribute(ROLL_ATTR)
          if (status !== null && status !== 'exit') {
            current = child
            break
          }
        }
        if (current !== null && current.textContent === text) return
        const animate = current !== null && state.settled && !reduceMotion.matches
        if (current !== null) {
          if (animate) {
            current.setAttribute(ROLL_ATTR, 'exit')
            const timer = setTimeout(() => {
              state.timers.delete(timer)
              current.remove()
            }, ROLL_MS)
            state.timers.add(timer)
          } else {
            current.remove()
          }
        }
        const digit = document.createElement('span')
        digit.className = 'dsh-jing-process-summary-digit'
        digit.textContent = text
        digit.setAttribute(ROLL_ATTR, animate ? 'enter' : 'settled')
        part.roll.appendChild(digit)
      }
      const render = (state, counts, form) => {
        const spec = templates()[form]
        let index = 0
        const alive = new Set()
        for (const figure of FIGURES) {
          const count = counts[figure]
          if (count <= 0) continue
          let part = state.parts.get(figure) ?? null
          if (part === null) {
            part = createPart(figure)
            state.parts.set(figure, part)
          }
          const [beforeText, afterText] = spec.figures[figure](count)
          const lead = (index === 0 ? '' : spec.sep) + beforeText
          if (part.before.textContent !== lead) part.before.textContent = lead
          if (part.after.textContent !== afterText) part.after.textContent = afterText
          setCount(state, part, count)
          alive.add(figure)
          index += 1
        }
        for (const [figure, part] of [...state.parts]) {
          if (alive.has(figure)) continue
          part.el.remove()
          state.parts.delete(figure)
        }
        for (const figure of FIGURES) {
          const part = state.parts.get(figure)
          if (part !== undefined) state.span.appendChild(part.el)
        }
        state.form = form
        state.settled = true
      }
      const cleanupGroup = (state) => {
        for (const timer of state.timers) clearTimeout(timer)
        state.timers.clear()
        state.label.removeAttribute(REPLACED)
        state.span.remove()
        active.delete(state.group)
      }
      const reconcile = () => {
        queued = false
        frame = 0
        for (const [group, state] of [...active]) {
          if (group.isConnected) continue
          cleanupGroup(state)
          states.delete(group)
        }
        for (const group of document.querySelectorAll(GROUPS)) {
          if (!group.isConnected) continue
          const header = group.querySelector(HEADER)
          const content = group.querySelector(CONTENT)
          if (header === null || content === null) continue
          const counts = countsOf(content)
          const total = counts.thinking + counts.output + counts.tool + counts.record
          let state = states.get(group)
          if (total === 0) {
            if (state !== undefined) {
              cleanupGroup(state)
              states.delete(group)
            }
            continue
          }
          if (state === undefined) {
            const label = header.querySelector(':scope > :not([aria-hidden="true"])')
            if (label === null) continue
            const span = document.createElement('span')
            span.className = SUMMARY_CLASS
            span.setAttribute('aria-hidden', 'true')
            label.setAttribute(REPLACED, '')
            header.appendChild(span)
            state = { group, label, span, key: '', parts: new Map(), timers: new Set(), form: '', settled: false }
            states.set(group, state)
            active.set(group, state)
          }
          const key = JSON.stringify(counts)
          if (state.key === key) continue
          state.key = key
          render(state, counts, 'full')
          if (header.scrollWidth > header.clientWidth + 1) render(state, counts, 'compact')
        }
      }
      const queue = () => {
        if (queued) return
        queued = true
        frame = requestAnimationFrame(reconcile)
      }
      const observer = new MutationObserver(queue)
      observer.observe(document.body, { childList: true, subtree: true, characterData: true })
      reconcile()
      return () => {
        observer.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
        for (const [group, state] of [...active]) {
          cleanupGroup(state)
          states.delete(group)
        }
        active.clear()
      }
    }

    /**
     * New-text fade (chat-reveal): characters arriving in a streaming container
     * start faint and settle to their own colour. Uses the CSS Custom Highlight
     * API so the streamed text itself is never rewritten. Behaviour after
     * an external MIT-licensed plugin chat-reveal (see NOTICE.md).
     */
    function installChatReveal() {
      if (typeof document === 'undefined' || document.body === null) return () => {}
      const registry = typeof CSS !== 'undefined' ? CSS.highlights : null
      const HighlightCtor = typeof Highlight === 'function' ? Highlight : null
      if (registry == null || HighlightCtor === null) return () => {}
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      if (reduceMotion.matches) return () => {}
      const STEPS = 8
      const FADE_MS = getActiveDesign().motion.revealFadeMs
      const STAGGER_MS = getActiveDesign().motion.revealStaggerMs
      const FIRST_SIGHT_LIMIT = 200
      const REWRITE_LIMIT = 64
      const PREFIX = 'dsh-jing-tok-'
      const RUN_ATTR = 'data-dsh-jing-reveal-run'
      const RUN_COLOR = '--dsh-jing-run-color'
      const CONTAINER = '[data-streaming]'
      const snapshots = new WeakMap()
      const runs = []
      const highlights = new Array(STEPS).fill(null)
      let frame = 0
      let stopped = false

      const markParent = (node) => {
        const parent = node.parentElement
        if (parent === null || parent.hasAttribute(RUN_ATTR)) return
        parent.setAttribute(RUN_ATTR, '')
        parent.style.setProperty(RUN_COLOR, getComputedStyle(parent).color)
      }
      const schedule = () => {
        if (frame !== 0 || stopped) return
        frame = requestAnimationFrame(() => { frame = 0; paint() })
      }
      const paint = () => {
        const at = performance.now()
        const buckets = Array.from({ length: STEPS }, () => [])
        for (let i = runs.length - 1; i >= 0; i -= 1) {
          const run = runs[i]
          if (!run.node.isConnected || run.node.parentElement === null || run.node.parentElement.closest(CONTAINER) === null) {
            runs.splice(i, 1)
            continue
          }
          const age = at - run.bornAt
          if (age >= FADE_MS) {
            runs.splice(i, 1)
            continue
          }
          const step = Math.max(0, Math.min(STEPS - 1, Math.floor((Math.max(age, 0) / FADE_MS) * STEPS)))
          buckets[step].push(run)
        }
        for (let step = 0; step < STEPS; step += 1) {
          let highlight = highlights[step]
          if (buckets[step].length === 0) {
            if (highlight !== null && highlight.size > 0) highlight.clear()
            continue
          }
          if (highlight === null) {
            highlight = new HighlightCtor()
            highlights[step] = highlight
            registry.set(PREFIX + step, highlight)
          } else {
            highlight.clear()
          }
          for (const run of buckets[step]) {
            markParent(run.node)
            try {
              highlight.add(new StaticRange({
                startContainer: run.node, startOffset: run.start,
                endContainer: run.node, endOffset: run.end,
              }))
            } catch {}
          }
        }
        if (runs.length > 0) schedule()
      }
      const addFresh = (entries, from, to) => {
        if (to <= from) return
        // Start every batch from now. A cursor carried across batches drifts
        // into the future under fast streaming (large chunks arriving faster
        // than the stagger budget), leaving text at step 0 (fully transparent)
        // until the cursor catches up.
        const base = performance.now()
        const pieces = []
        let total = 0
        for (const entry of entries) {
          const start = Math.max(from, entry.start)
          const end = Math.min(to, entry.end)
          if (end <= start) continue
          pieces.push({ node: entry.node, start: start - entry.start, end: end - entry.start, length: end - start })
          total += end - start
        }
        if (pieces.length === 0) return
        // Stagger is bounded for the whole batch: one large chunk rendered as many
        // small text nodes must not leave its tail transparent for seconds.
        const spread = Math.min(24, total * STAGGER_MS)
        let offset = 0
        for (const piece of pieces) {
          runs.push({ node: piece.node, start: piece.start, end: piece.end, bornAt: base + (total > 0 ? spread * (offset / total) : 0) })
          offset += piece.length
        }
      }
      const scanContainer = (container) => {
        const previous = snapshots.get(container) ?? null
        const entries = []
        let cur = ''
        const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
        let node = walker.nextNode()
        while (node !== null) {
          const start = cur.length
          cur += node.data
          entries.push({ node, start, end: cur.length })
          node = walker.nextNode()
        }
        snapshots.set(container, { text: cur, entries })
        if (previous === null) {
          // A container first seen after install with little text is a new answer:
          // its opening characters count as new. A long one is history (or a
          // re-rendered code block) and is not replayed.
          if (cur.length > 0 && cur.length <= FIRST_SIGHT_LIMIT) addFresh(entries, 0, cur.length)
          return
        }
        const oldText = previous.text
        if (cur === oldText) return
        // Compare the container's whole text, not per-node: a re-rendered node
        // (inline code spans are rebuilt by the streaming markdown parser) whose
        // characters did not move is layout, not new text, and must not fade again.
        let p = 0
        const maxPrefix = Math.min(oldText.length, cur.length)
        while (p < maxPrefix && oldText[p] === cur[p]) p += 1
        let suffix = 0
        while (suffix < oldText.length - p && suffix < cur.length - p
          && oldText[oldText.length - 1 - suffix] === cur[cur.length - 1 - suffix]) suffix += 1
        const oldMiddle = oldText.length - p - suffix
        const newMiddle = cur.length - p - suffix
        if (newMiddle <= 0) return
        if (oldMiddle === 0) {
          if (newMiddle > FIRST_SIGHT_LIMIT) return
          addFresh(entries, p, cur.length - suffix)
          return
        }
        if (oldMiddle * newMiddle > 4096 || newMiddle > REWRITE_LIMIT) return
        addFresh(entries, p, cur.length - suffix)
      }
      const scanAll = () => {
        for (const container of document.querySelectorAll(CONTAINER)) scanContainer(container)
        if (runs.length > 0) paint()
      }
      const observer = new MutationObserver((records) => {
        let inside = false
        for (const record of records) {
          if (record.type === 'attributes') { inside = true; break }
          const target = record.target
          const element = target instanceof Element ? target : target.parentElement
          if (element !== null && (element.matches(CONTAINER) || element.closest(CONTAINER) !== null)) { inside = true; break }
          for (const node of record.addedNodes) {
            if (node instanceof Element && (node.matches(CONTAINER) || node.querySelector(CONTAINER) !== null)) { inside = true; break }
          }
          if (inside) break
        }
        if (inside) scanAll()
      })
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['data-streaming'],
      })
      scanAll()
      return () => {
        stopped = true
        observer.disconnect()
        if (frame !== 0) cancelAnimationFrame(frame)
        for (let step = 0; step < STEPS; step += 1) {
          const highlight = highlights[step]
          if (highlight !== null) {
            highlight.clear()
            registry.delete(PREFIX + step)
          }
          highlights[step] = null
        }
        runs.length = 0
        for (const parent of document.querySelectorAll(`[${RUN_ATTR}]`)) {
          parent.removeAttribute(RUN_ATTR)
          parent.style.removeProperty(RUN_COLOR)
        }
      }
    }

    /**
     * Keep the live "深度求索中，用时 …" line in step with what the turn is
     * actually doing: running a command, calling a tool, reading a file, ...
     * The host keeps the row, the whale tail and the running clock; only the
     * default phrase is swapped for the current activity (the host re-renders
     * its own text every second, so the swap is re-applied right after each
     * render, before the browser paints).
     */
  const MONITOR_NS = 'systemMonitor'
  const MONITOR_API = '/oh-my-jing/monitor/api'
  const MONITOR_ZH = {
    'view.label': '系统监控',
    'view.heading': '系统监控',
    'monitor.loading': '加载中…',
    'monitor.error': '连接失败，重试中…',
    'monitor.updated': '更新于',
    'monitor.ranges': '历史范围',
    'monitor.range.1h': '1 小时',
    'monitor.range.6h': '6 小时',
    'monitor.range.24h': '24 小时',
    'monitor.sensors': '温度 / 风扇',
    'monitor.cpu': 'CPU',
    'monitor.memory': '内存',
    'monitor.swap': '交换',
    'monitor.disks': '磁盘',
    'monitor.noDisks': '无挂载点',
    'monitor.history': '历史',
    'monitor.network': '网络',
    'monitor.netLive': '实时（最近 60 个采样）',
    'monitor.netDown': '↓ 下行',
    'monitor.netUp': '↑ 上行',
    'monitor.peak': '峰值',
    'monitor.services': 'systemd 服务',
    'monitor.system': '系统',
    'monitor.user': '用户',
    'monitor.showAll': '显示全部系统服务',
    'monitor.filter': '过滤服务名…',
    'monitor.noServices': '没有匹配的服务',
    'monitor.processes': '进程 Top',
    'monitor.byCpu': '按 CPU',
    'monitor.journal': '日志',
    'monitor.journalSub': 'journal 最近 30 行',
    'monitor.journalUserOnly': '仅当前用户日志（运行用户加入 systemd-journal 组后可查看系统日志）',
    'monitor.noJournal': '（无日志）',
    'monitor.containers': '容器',
    'monitor.noContainers': '没有容器',
    'monitor.containersLoading': '正在采集容器…',
    'monitor.name': '名称',
    'monitor.state': '状态',
    'monitor.cpuShort': 'CPU%',
    'monitor.memShort': '内存',
    'monitor.image': '镜像',
    'monitor.ports': '端口',
    'monitor.pid': 'PID',
    'monitor.command': '命令',
    'monitor.memPct': '内存%',
    'monitor.service': '服务',
    'monitor.status': '状态',
    'monitor.description': '描述',
    'monitor.fanRpm': 'RPM',
    'monitor.cpuLegend': 'CPU %',
    'monitor.memLegend': '内存 %',
    'monitor.netLegend': '↓ 下行 · ↑ 上行',
    'monitor.noHistory': '暂无历史数据（采样中…）',
    'monitor.loadFailed': '连接失败（监控服务未响应）',
  }
  const MONITOR_EN = {
    'view.label': 'Monitor',
    'view.heading': 'System Monitor',
    'monitor.loading': 'Loading…',
    'monitor.error': 'Connection failed, retrying…',
    'monitor.updated': 'Updated',
    'monitor.ranges': 'History range',
    'monitor.range.1h': '1 hour',
    'monitor.range.6h': '6 hours',
    'monitor.range.24h': '24 hours',
    'monitor.sensors': 'Temperature / fans',
    'monitor.cpu': 'CPU',
    'monitor.memory': 'Memory',
    'monitor.swap': 'Swap',
    'monitor.disks': 'Disks',
    'monitor.noDisks': 'No mount points',
    'monitor.history': 'History',
    'monitor.network': 'Network',
    'monitor.netLive': 'Live (last 60 samples)',
    'monitor.netDown': '↓ Down',
    'monitor.netUp': '↑ Up',
    'monitor.peak': 'Peak',
    'monitor.services': 'systemd services',
    'monitor.system': 'System',
    'monitor.user': 'User',
    'monitor.showAll': 'Show all system services',
    'monitor.filter': 'Filter service…',
    'monitor.noServices': 'No matching services',
    'monitor.processes': 'Top processes',
    'monitor.byCpu': 'By CPU',
    'monitor.journal': 'Journal',
    'monitor.journalSub': 'Last 30 lines',
    'monitor.journalUserOnly': 'Current user journal only (add the runtime user to systemd-journal to see the system journal)',
    'monitor.noJournal': '(no logs)',
    'monitor.containers': 'Containers',
    'monitor.noContainers': 'No containers',
    'monitor.containersLoading': 'Collecting containers…',
    'monitor.name': 'Name',
    'monitor.state': 'State',
    'monitor.cpuShort': 'CPU%',
    'monitor.memShort': 'Memory',
    'monitor.image': 'Image',
    'monitor.ports': 'Ports',
    'monitor.pid': 'PID',
    'monitor.command': 'Command',
    'monitor.memPct': 'Mem%',
    'monitor.service': 'Service',
    'monitor.status': 'Status',
    'monitor.description': 'Description',
    'monitor.fanRpm': 'RPM',
    'monitor.cpuLegend': 'CPU %',
    'monitor.memLegend': 'Memory %',
    'monitor.netLegend': '↓ Down · ↑ Up',
    'monitor.noHistory': 'No history yet (sampling…)',
    'monitor.loadFailed': 'Connection failed (monitor unavailable)',
  }
  const SYSTEM_MONITOR_STYLE = `
.dsh-jing-mon-view { display: flex; flex-direction: column; z-index: 1; flex: 1 1 0; min-height: 0; overflow: hidden; isolation: isolate; background: var(--dsh-jing-flow-bg, var(--dsw-alias-bg-document-preview, var(--dsw-alias-bg-base))); color: var(--dsw-alias-label-primary); font-family: var(--dsh-jing-font-prose, var(--dsw-font-family)); }
.dsh-jing-mon-scroll { flex: 1 1 auto; min-height: 0; overflow: auto; display: flex; flex-direction: column; gap: 16px; padding: 18px 22px 24px; color: var(--dsw-alias-label-primary); font-size: var(--dsh-content-font-size, 14px); }
/* The System Monitor is a read-only dashboard: no input card while its tab is active. */
[data-conversation-scroll]:has([data-dsh-jing-monitor-view]) > [data-composer-seat] { display: none !important; }
.dsh-jing-mon-grid1 { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
.dsh-jing-mon-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 12px; }
.dsh-jing-mon-head h2 { margin: 0; font-size: var(--dsh-content-font-size, 14px); line-height: 1.5; font-weight: 600; }
.dsh-jing-mon-host { min-width: 0; color: var(--dsw-alias-label-secondary); font-size: var(--dsh-content-font-size, 14px); overflow-wrap: anywhere; }
.dsh-jing-mon-host b { color: var(--dsw-alias-label-primary); font-weight: 600; }
.dsh-jing-mon-muted { color: var(--dsw-alias-label-secondary); font-size: var(--dsh-content-font-size, 14px); }
.dsh-jing-mon-hint { color: var(--dsw-alias-label-tertiary); font-size: var(--dsh-content-font-size, 14px); }
.dsh-jing-mon-error { color: var(--dsw-alias-state-error-primary, var(--dsw-alias-state-warn-label)); font-size: var(--dsh-content-font-size, 14px); }
.dsh-jing-mon-ranges { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-left: auto; }
.dsh-jing-mon-range { height: 28px; padding: 0 9px; border-radius: 6px; border: 1px solid var(--dsw-alias-border-l2, var(--dsw-alias-border-l3)); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: var(--dsh-content-font-size, 14px); cursor: pointer; }
.dsh-jing-mon-range[aria-pressed="true"] { border-color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link)); color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link)); }
.dsh-jing-mon-grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.dsh-jing-mon-grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.dsh-jing-mon-card { min-width: 0; border: 1px solid var(--dsw-alias-border-l2, var(--dsw-alias-border-l3)); border-radius: 12px; padding: 14px 16px; background: var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1)); }
.dsh-jing-mon-card h3 { margin: 0 0 10px; font-size: var(--dsh-content-font-size, 14px); line-height: 1.5; font-weight: 600; display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; }
.dsh-jing-mon-card h4 { margin: 12px 0 8px; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l2, var(--dsw-alias-border-l3)); font-size: var(--dsh-content-font-size, 14px); font-weight: 600; color: var(--dsw-alias-label-secondary); }
.dsh-jing-mon-num { color: var(--dsh-jing-secondary-accent, var(--dsw-alias-link)); font-variant-numeric: tabular-nums; }
.dsh-jing-mon-bar { height: 8px; border-radius: 4px; margin: 7px 0 5px; overflow: hidden; background: color-mix(in srgb, var(--dsw-alias-label-secondary) 16%, transparent); }
.dsh-jing-mon-fill { height: 100%; border-radius: inherit; background: var(--dsw-alias-state-business-primary, var(--dsw-alias-link)); transition: width 240ms ease; }
.dsh-jing-mon-fill.is-warn { background: var(--dsw-alias-state-warn-primary, var(--dsw-alias-state-warn-label)); }
.dsh-jing-mon-fill.is-crit { background: var(--dsw-alias-state-error-primary, var(--dsw-alias-state-error-label)); }
.dsh-jing-mon-fill.is-swap { background: var(--dsw-alias-state-warn-primary, var(--dsw-alias-state-warn-label)); }
.dsh-jing-mon-canvas { width: 100%; display: block; height: 90px; }
.dsh-jing-mon-canvas.is-history { height: 56px; }
.dsh-jing-mon-canvas.is-live { height: 90px; }
.dsh-jing-mon-disks { display: flex; flex-direction: column; gap: 9px; }
.dsh-jing-mon-disk-head { display: flex; justify-content: space-between; gap: 8px; font-size: var(--dsh-content-font-size, 14px); }
.dsh-jing-mon-sensors { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr)); gap: 8px; max-height: 190px; overflow: auto; }
.dsh-jing-mon-sensor { display: flex; justify-content: space-between; gap: 8px; padding: 6px 9px; border: 1px solid var(--dsw-alias-border-l2, var(--dsw-alias-border-l3)); border-radius: 7px; font-size: var(--dsh-content-font-size, 14px); min-width: 0; }
.dsh-jing-mon-sensor span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-jing-mon-sensor span:last-child { font-variant-numeric: tabular-nums; white-space: nowrap; }
.dsh-jing-mon-tables { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.dsh-jing-mon-tables > div { min-width: 0; }
.dsh-jing-mon-card-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; margin-bottom: 10px; }
.dsh-jing-mon-card-head h3 { margin: 0; }
.dsh-jing-mon-toggle { display: inline-flex; align-items: center; gap: 5px; color: var(--dsw-alias-label-secondary); font-size: var(--dsh-content-font-size, 14px); white-space: nowrap; }
.dsh-jing-mon-input { margin-left: auto; width: 190px; max-width: 100%; height: 30px; padding: 0 8px; box-sizing: border-box; border-radius: 7px; border: 1px solid var(--dsw-alias-border-l2, var(--dsw-alias-border-l3)); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: var(--dsh-content-font-size, 14px); }
.dsh-jing-mon-toggle input { accent-color: var(--dsw-alias-brand-primary, var(--dsw-alias-link)); }
.dsh-jing-mon-table-wrap { min-width: 0; max-height: 300px; overflow: auto; -webkit-overflow-scrolling: touch; overscroll-behavior-x: contain; }
.dsh-jing-mon-table { width: 100%; border-collapse: collapse; font-size: var(--dsh-content-font-size, 14px); }
.dsh-jing-mon-table th, .dsh-jing-mon-table td { padding: 4px 7px; text-align: left; border-bottom: 1px solid var(--dsw-alias-border-l2, var(--dsw-alias-border-l3)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 260px; }
.dsh-jing-mon-table th { position: sticky; top: 0; z-index: 1; color: var(--dsw-alias-label-secondary); font-weight: 500; background: var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1)); }
.dsh-jing-mon-table td.is-desc { color: var(--dsw-alias-label-secondary); }
.dsh-jing-mon-table tr.is-stopped td { color: var(--dsw-alias-label-tertiary); }
.dsh-jing-mon-ok { color: var(--dsw-alias-state-success-primary, var(--dsw-alias-state-business-primary, var(--dsw-alias-link))); }
.dsh-jing-mon-warn { color: var(--dsw-alias-state-warn-primary, var(--dsw-alias-state-warn-label)); }
.dsh-jing-mon-bad { color: var(--dsw-alias-state-error-primary, var(--dsw-alias-state-error-label)); }
.dsh-jing-mon-empty { color: var(--dsw-alias-label-tertiary); font-size: var(--dsh-content-font-size, 14px); padding: 8px 0; }
.dsh-jing-mon-journal { margin: 0; max-height: 320px; overflow: auto; padding: 8px 9px; border: 1px solid var(--dsw-alias-border-l2, var(--dsw-alias-border-l3)); border-radius: 8px; background: var(--dsw-alias-markdown-code-block, var(--dsw-alias-bg-base)); color: var(--dsw-alias-label-secondary); font-family: var(--dsh-jing-font-code, var(--ds-font-family-code, var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace))); font-size: var(--dsh-content-font-size, 14px); line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
.dsh-jing-mon-mini { display: flex; flex-direction: column; gap: 4px; width: 100%; min-width: 0; padding: 6px 8px; box-sizing: border-box; border-radius: 6px; font-size: 11px; color: var(--dsw-alias-label-secondary); font-family: var(--dsh-jing-font-ui, var(--dsw-font-family)); user-select: none; }
.dsh-jing-mon-mini-row { display: flex; align-items: center; gap: 6px; min-width: 0; }
.dsh-jing-mon-mini-label { flex: none; width: 30px; }
.dsh-jing-mon-mini-bar { flex: 1 1 auto; height: 4px; min-width: 0; border-radius: 2px; overflow: hidden; background: color-mix(in srgb, var(--dsw-alias-label-secondary) 18%, transparent); }
.dsh-jing-mon-mini-fill { height: 100%; border-radius: inherit; background: var(--dsw-alias-state-business-primary, var(--dsw-alias-link)); }
.dsh-jing-mon-mini-fill.is-warn { background: var(--dsw-alias-state-warn-primary, var(--dsw-alias-state-warn-label)); }
.dsh-jing-mon-mini-fill.is-crit { background: var(--dsw-alias-state-error-primary, var(--dsw-alias-state-error-label)); }
.dsh-jing-mon-mini-val { flex: none; width: 36px; text-align: right; font-variant-numeric: tabular-nums; }
.dsh-jing-mon-mini-net { flex: 1 1 auto; min-width: 0; text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; }
@media (max-width: 980px) {
  .dsh-jing-mon-grid3, .dsh-jing-mon-grid2, .dsh-jing-mon-tables { grid-template-columns: minmax(0, 1fr); }
}
@media (pointer: coarse) {
  .dsh-jing-mon-input { font-size: max(16px, var(--dsh-content-font-size, 14px)); }
}
@media (max-width: 560px) {
  .dsh-jing-mon-scroll { padding: 12px 12px 24px; gap: 12px; }
  .dsh-jing-mon-card { padding: 12px; }
  .dsh-jing-mon-ranges { margin-left: 0; }
  .dsh-jing-mon-range { height: 40px; padding: 0 12px; }
  .dsh-jing-mon-toggle { min-height: 40px; padding-block: 6px; }
  .dsh-jing-mon-toggle input { width: 18px; height: 18px; }
  .dsh-jing-mon-input { width: 100%; margin-left: 0; height: 40px; }
  .dsh-jing-mon-table th, .dsh-jing-mon-table td { padding: 6px 8px; max-width: 180px; }
}
@media (orientation: landscape) and (max-height: 480px) {
  .dsh-jing-mon-scroll { padding: 10px 12px 18px; gap: 10px; }
  .dsh-jing-mon-card { padding: 10px 12px; }
  .dsh-jing-mon-range, .dsh-jing-mon-input { height: 40px; }
  .dsh-jing-mon-toggle { min-height: 40px; padding-block: 6px; }
  .dsh-jing-mon-canvas { height: 72px; }
  .dsh-jing-mon-canvas.is-history { height: 48px; }
  .dsh-jing-mon-canvas.is-live { height: 72px; }
  .dsh-jing-mon-sensors { max-height: 140px; }
  .dsh-jing-mon-journal { max-height: 180px; }
  .dsh-jing-mon-table-wrap { max-height: 220px; }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-jing-mon-fill { transition: none; }
}
`

  function monFmtBytes(value) {
    if (!Number.isFinite(value) || value < 0) return '–'
    const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB']
    let index = 0
    let number = value
    while (number >= 1024 && index < units.length - 1) { number /= 1024; index += 1 }
    return `${number.toFixed(number >= 100 ? 0 : 1)} ${units[index]}`
  }
  function monFmtRate(value) { return `${monFmtBytes(value)}/s` }
  function monFmtUptime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '–'
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return days > 0 ? `${days}d ${hours}h ${minutes}m` : (hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`)
  }
  function monPctClass(value) { return value >= 90 ? 'is-crit' : (value >= 75 ? 'is-warn' : '') }

  function monCssColor(expression, fallback) {
    if (typeof document === 'undefined' || document.body === null) return fallback
    const probe = document.createElement('span')
    probe.style.cssText = 'position:absolute;left:-9999px;top:-9999px;visibility:hidden;pointer-events:none;'
    document.body.appendChild(probe)
    let value = ''
    try {
      probe.style.color = ''
      probe.style.color = expression
      value = getComputedStyle(probe).color
    } catch {}
    probe.remove()
    if (!value || value === 'rgba(0, 0, 0, 0)' || value === 'transparent') return fallback
    return value
  }
  function monColors(canvas) {
    const link = monCssColor('var(--dsw-alias-link)', '#58a6ff')
    return {
      primary: monCssColor('var(--dsw-alias-label-primary)', '#e6edf3'),
      secondary: monCssColor('var(--dsw-alias-label-secondary)', '#8b949e'),
      tertiary: monCssColor('var(--dsw-alias-label-tertiary)', '#8b949e'),
      accent: monCssColor('var(--dsh-jing-secondary-accent, var(--dsw-alias-link))', link),
      link,
      success: monCssColor('var(--dsw-alias-state-success-primary, var(--dsw-alias-state-business-primary, var(--dsw-alias-link)))', '#3fb950'),
      warn: monCssColor('var(--dsw-alias-state-warn-primary, var(--dsw-alias-state-warn-label))', '#d29922'),
      error: monCssColor('var(--dsw-alias-state-error-primary, var(--dsw-alias-state-error-label))', '#f85149'),
      font: (() => { try { return getComputedStyle(canvas).fontFamily || 'sans-serif' } catch { return 'sans-serif' } })(),
      fontSize: (() => { try { const parsed = Number.parseFloat(getComputedStyle(canvas).fontSize); return Number.isFinite(parsed) ? parsed : 14 } catch { return 14 } })(),
    }
  }
  function monSetupCanvas(canvas, fallbackHeight = 80) {
    const dpr = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1
    const width = canvas.clientWidth
    const height = canvas.clientHeight || canvas.height || fallbackHeight
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
    }
    const ctx = canvas.getContext('2d')
    if (ctx === null) return null
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    return { ctx, w: width, h: height }
  }
  function monDrawCpuCores(canvas, values) {
    const size = monSetupCanvas(canvas, 90)
    if (size === null) return
    const { ctx, w, h } = size
    const colors = monColors(canvas)
    ctx.clearRect(0, 0, w, h)
    if (!Array.isArray(values) || values.length === 0) return
    const gap = 2
    const barWidth = Math.max(2, (w - gap * (values.length - 1)) / values.length)
    values.forEach((value, index) => {
      const barHeight = Math.max(2, (h - 4) * Math.min(Math.max(value, 0), 100) / 100)
      const x = index * (barWidth + gap)
      ctx.fillStyle = value >= 90 ? colors.error : (value >= 75 ? colors.warn : colors.success)
      ctx.fillRect(x, h - barHeight, barWidth, barHeight)
    })
  }
  function monDrawHistory(canvas, points, seriesList, opts = {}) {
    const size = monSetupCanvas(canvas, 56)
    if (size === null) return
    const { ctx, w, h } = size
    const colors = monColors(canvas)
    ctx.clearRect(0, 0, w, h)
    const list = Array.isArray(points) ? points : []
    if (list.length === 0) {
      ctx.fillStyle = colors.tertiary
      ctx.font = `${Math.max(10, Math.round(colors.fontSize - 2))}px ${colors.font}`
      ctx.fillText(opts.empty ?? '', 4, h / 2)
      return
    }
    const unit = opts.unit ?? 'bytes'
    const useLog = opts.log === true
    const minMax = opts.minMax ?? 1024
    const values = list.flatMap((point) => seriesList.map((series) => point[series.field] || 0))
    const max = opts.fixedMax ?? Math.max(...values, minMax)
    const first = list[0].ts
    const last = list[list.length - 1].ts || first + 1
    const norm = (value) => {
      const clamped = Math.max(value || 0, 0)
      if (!useLog) return Math.min(clamped / max, 1)
      return Math.log1p(clamped) / Math.log1p(Math.max(max, 1))
    }
    for (const series of seriesList) {
      const color = series.color === 'success' ? colors.success : (series.color === 'accent' ? colors.accent : colors.link)
      ctx.beginPath()
      list.forEach((point, index) => {
        const x = last === first ? 0 : ((point.ts - first) / (last - first)) * (w - 2) + 1
        const y = h - 3 - ((h - 8) * norm(point[series.field]))
        if (index === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.strokeStyle = color
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    ctx.fillStyle = colors.secondary
    ctx.font = `${Math.max(10, Math.round(colors.fontSize - 2))}px ${colors.font}`
    ctx.fillText(unit === 'percent' ? `${max.toFixed(0)}%` : monFmtBytes(max), 2, 10)
    if (opts.legend) {
      ctx.textAlign = 'right'
      ctx.fillText(opts.legend, w - 4, 10)
      ctx.textAlign = 'left'
    }
  }
  function monDrawNetLive(canvas, live, labels) {
    const size = monSetupCanvas(canvas, 90)
    if (size === null) return
    const { ctx, w, h } = size
    const colors = monColors(canvas)
    ctx.clearRect(0, 0, w, h)
    const rx = live?.rx ?? []
    const tx = live?.tx ?? []
    const count = Math.max(rx.length, tx.length)
    if (count === 0) return
    const max = Math.max(live?.max ?? 0, 1024)
    const step = count > 1 ? w / (count - 1) : w
    const line = (array, color) => {
      ctx.beginPath()
      array.forEach((value, index) => {
        const x = index * step
        const y = h - 3 - ((h - 8) * Math.min(value / max, 1))
        if (index === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.strokeStyle = color
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    line(rx, colors.success)
    line(tx, colors.link)
    ctx.fillStyle = colors.secondary
    ctx.font = `${Math.max(10, Math.round(colors.fontSize - 2))}px ${colors.font}`
    ctx.fillText(`${labels.peak} ${monFmtRate(max)}`, 2, 10)
    ctx.textAlign = 'right'
    ctx.fillText(labels.legend, w - 4, 10)
    ctx.textAlign = 'left'
  }

  function createMonitorStore() {
    const listeners = new Set()
    let state = { data: null, error: false, netLive: { rx: [], tx: [], max: 0 } }
    let disposed = false
    let timer = null
    let controller = null
    let inFlight = null
    let visibilityBound = false
    const notify = () => { for (const listener of [...listeners]) listener() }
    const clearTimer = () => { if (timer !== null) { clearTimeout(timer); timer = null } }
    const abort = () => { if (controller !== null) { controller.abort(); controller = null } }
    const schedule = () => {
      clearTimer()
      if (disposed || listeners.size === 0 || document.hidden) return
      timer = setTimeout(() => { timer = null; void tick().finally(schedule) }, 2500)
    }
    const tick = () => {
      if (disposed || inFlight !== null) return inFlight ?? Promise.resolve()
      abort()
      const local = new AbortController()
      controller = local
      inFlight = (async () => {
        try {
          const response = await fetch(`${MONITOR_API}/snapshot`, { cache: 'no-store', signal: local.signal })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          const data = await response.json()
          if (disposed || local.signal.aborted) return
          const rx = [...state.netLive.rx, Number(data.network?.rx_rate ?? 0) / 1].slice(-60)
          const tx = [...state.netLive.tx, Number(data.network?.tx_rate ?? 0) / 1].slice(-60)
          state = { data, error: false, netLive: { rx, tx, max: Math.max(...rx, ...tx, 1024) } }
          notify()
        } catch (error) {
          if (disposed || local.signal.aborted) return
          state = { ...state, error: true }
          notify()
        } finally {
          if (controller === local) controller = null
          inFlight = null
        }
      })()
      return inFlight
    }
    const onVisibility = () => {
      if (document.hidden) { clearTimer(); abort() }
      else if (listeners.size > 0) { void tick().finally(schedule) }
    }
    return {
      getSnapshot: () => state,
      subscribe(listener) {
        if (disposed) return () => {}
        listeners.add(listener)
        if (!visibilityBound) {
          document.addEventListener('visibilitychange', onVisibility)
          visibilityBound = true
        }
        if (listeners.size === 1) { void tick().finally(schedule) }
        return () => {
          if (!listeners.delete(listener)) return
          if (listeners.size === 0) { clearTimer(); abort() }
        }
      },
      dispose() {
        disposed = true
        clearTimer()
        abort()
        listeners.clear()
        if (visibilityBound) {
          document.removeEventListener('visibilitychange', onVisibility)
          visibilityBound = false
        }
      },
    }
  }

  function useMonitorStore(store) {
    const [state, setState] = React.useState(() => store.getSnapshot())
    React.useEffect(() => {
      const update = () => setState(store.getSnapshot())
      update()
      return store.subscribe(update)
    }, [store])
    return state
  }

  function useMonitorThemeTick() {
    const [tick, setTick] = React.useState(0)
    React.useEffect(() => {
      let raf = 0
      const bump = () => {
        if (raf !== 0) return
        raf = requestAnimationFrame(() => { raf = 0; setTick((value) => value + 1) })
      }
      const observer = new MutationObserver(bump)
      for (const element of [document.documentElement, document.body]) {
        if (element !== null) observer.observe(element, {
          attributes: true,
          attributeFilter: ['class', 'style', 'data-ds-dark-theme', 'data-dsh-jing-palette', 'data-dsh-jing-theme-rev', 'data-oh-my-jing'],
        })
      }
      const media = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null
      media?.addEventListener?.('change', bump)
      return () => {
        if (raf !== 0) cancelAnimationFrame(raf)
        observer.disconnect()
        media?.removeEventListener?.('change', bump)
      }
    }, [])
    return tick
  }

  function useMonitorCanvas(ref, draw, deps) {
    React.useEffect(() => {
      const canvas = ref.current
      if (!canvas) return undefined
      const run = () => { try { draw(canvas) } catch {} }
      run()
      let observer = null
      if (typeof ResizeObserver === 'function') {
        observer = new ResizeObserver(run)
        observer.observe(canvas)
      }
      window.addEventListener('resize', run)
      return () => {
        observer?.disconnect()
        window.removeEventListener('resize', run)
      }
    }, deps)
  }

  function useMonitorPoll(load, intervalMs, deps, enabled = true) {
    React.useEffect(() => {
      if (!enabled) return undefined
      let stopped = false
      let timer = null
      let controller = null
      const run = async () => {
        if (stopped) return
        if (!document.hidden) {
          controller?.abort()
          controller = new AbortController()
          try { await load(controller.signal) } catch {}
        }
        if (!stopped) timer = setTimeout(run, intervalMs)
      }
      const onVisibility = () => {
        if (document.hidden || stopped) return
        if (timer !== null) { clearTimeout(timer); timer = null }
        void run()
      }
      document.addEventListener('visibilitychange', onVisibility)
      void run()
      return () => {
        stopped = true
        if (timer !== null) clearTimeout(timer)
        controller?.abort()
        document.removeEventListener('visibilitychange', onVisibility)
      }
    }, [...deps, enabled])
  }

  function monitorPrimaryTemp(sensors) {
    const items = Array.isArray(sensors?.items) ? sensors.items.filter((item) => item.kind === 'temp' && Number.isFinite(item.value)) : []
    if (items.length === 0) return undefined
    return (items.find((item) => /Tctl|Package|Core|CPU|Tdie/i.test(`${item.label} ${item.chip}`)) ?? items[0]).value
  }

  function monitorSensorDisplay(item, items) {
    const base = item.label || item.channel
    const peers = items.filter((other) => other.chip === item.chip && (other.label || other.channel) === base)
    let suffix = ''
    if (peers.length > 1) {
      const hwmons = new Set(peers.map((other) => other.hwmon))
      const channels = new Set(peers.map((other) => other.channel))
      if (hwmons.size === 1) suffix = ` (${item.channel})`
      else if (channels.size === 1 && peers.length === hwmons.size) suffix = ` (${item.hwmon})`
      else suffix = ` (${item.id})`
    }
    return {
      display: `${item.chip} · ${base}${suffix}`,
      title: `${item.chip} (${item.hwmon}) · ${item.channel}${item.label ? ` · ${item.label}` : ''}`,
    }
  }

  function MonitorMini({ wide, store, t: translate }) {
    const state = useMonitorStore(store)
    if (!wide || !state.data) return null
    const data = state.data
    const rows = [
      ['CPU', data.cpu?.percent, '%'],
      ['TEMP', monitorPrimaryTemp(data.sensors), '°C'],
      ['MEM', data.memory?.percent, '%'],
      ['DISK', Array.isArray(data.disks) && data.disks.length > 0 ? data.disks[0].percent : undefined, '%'],
    ]
    return h('div', { className: 'dsh-jing-mon-mini' },
      rows.map(([label, value, unit]) => {
        const text = typeof value !== 'number' || !Number.isFinite(value)
          ? '–'
          : `${value.toFixed(0)}${unit ?? ''}`
        return h('div', { key: label, className: 'dsh-jing-mon-mini-row' },
          h('span', { className: 'dsh-jing-mon-mini-label' }, label),
          unit === '%'
            ? h('div', { className: 'dsh-jing-mon-mini-bar' },
                h('div', { className: `dsh-jing-mon-mini-fill ${monPctClass(Number(value) || 0)}`, style: { width: `${Math.min(Number(value) || 0, 100)}%` } }))
            : h('div', { className: 'dsh-jing-mon-mini-bar' }),
          h('span', { className: 'dsh-jing-mon-mini-val' }, text))
      }),
      h('div', { className: 'dsh-jing-mon-mini-row' },
        h('span', { className: 'dsh-jing-mon-mini-label' }, 'NET'),
        h('span', { className: 'dsh-jing-mon-mini-net' },
          `${monFmtRate(data.network?.rx_rate ?? 0)} / ${monFmtRate(data.network?.tx_rate ?? 0)}`)))
  }

  function MonitorView({ store, t: translate, journalEnabled = true, focusServices = [] }) {
    const t = typeof translate === 'function' ? translate : (key) => MONITOR_ZH[key] ?? key
    const state = useMonitorStore(store)
    const themeTick = useMonitorThemeTick()
    const data = state.data
    const [range, setRange] = React.useState('1h')
    const [history, setHistory] = React.useState([])
    const [processes, setProcesses] = React.useState([])
    const [journal, setJournal] = React.useState({ lines: [], scope: null })
    const [filter, setFilter] = React.useState('')
    const [showAllSystem, setShowAllSystem] = React.useState(false)
    const focusCount = Array.isArray(focusServices) ? focusServices.length : 0
    React.useEffect(() => {
      if (focusCount === 0 && showAllSystem) setShowAllSystem(false)
    }, [focusCount, showAllSystem])
    const cpuCanvas = React.useRef(null)
    const memCanvas = React.useRef(null)
    const cpuHistoryCanvas = React.useRef(null)
    const memHistoryCanvas = React.useRef(null)
    const netLiveCanvas = React.useRef(null)
    const netHistoryCanvas = React.useRef(null)
    const journalRef = React.useRef(null)

    useMonitorPoll(async (signal) => {
      const response = await fetch(`${MONITOR_API}/history?range=${range}`, { cache: 'no-store', signal })
      if (!response.ok) return
      const value = await response.json()
      if (Array.isArray(value)) setHistory(value)
    }, 15000, [range])

    useMonitorPoll(async (signal) => {
      const response = await fetch(`${MONITOR_API}/processes`, { cache: 'no-store', signal })
      if (!response.ok) return
      const value = await response.json()
      if (Array.isArray(value)) setProcesses(value)
    }, 5000, [])

    useMonitorPoll(async (signal) => {
      if (!journalEnabled) return
      const response = await fetch(`${MONITOR_API}/journal?lines=30`, { cache: 'no-store', signal })
      if (!response.ok) return
      const value = await response.json()
      const pre = journalRef.current
      const atBottom = pre === null || pre.scrollTop + pre.clientHeight >= pre.scrollHeight - 20
      setJournal({ lines: Array.isArray(value.lines) ? value.lines : [], scope: value.scope ?? 'system' })
      requestAnimationFrame(() => {
        const element = journalRef.current
        if (element !== null && atBottom) element.scrollTop = element.scrollHeight
      })
    }, 15000, [journalEnabled], journalEnabled)

    useMonitorCanvas(cpuCanvas, (canvas) => {
      if (data?.cpu) monDrawCpuCores(canvas, data.cpu.per_core)
    }, [data?.cpu, themeTick])
    useMonitorCanvas(memHistoryCanvas, (canvas) => {
      monDrawHistory(canvas, history, [{ field: 'mem', color: 'success' }], {
        unit: 'percent', minMax: 10, legend: t('monitor.memLegend'), empty: t('monitor.noHistory'),
      })
    }, [history, themeTick, t])
    useMonitorCanvas(cpuHistoryCanvas, (canvas) => {
      monDrawHistory(canvas, history, [{ field: 'cpu', color: 'accent' }], {
        unit: 'percent', minMax: 10, legend: t('monitor.cpuLegend'), empty: t('monitor.noHistory'),
      })
    }, [history, themeTick, t])
    useMonitorCanvas(netHistoryCanvas, (canvas) => {
      monDrawHistory(canvas, history, [{ field: 'rx', color: 'success' }, { field: 'tx', color: 'link' }], {
        unit: 'bytes', log: true, legend: t('monitor.netLegend'), empty: t('monitor.noHistory'),
      })
    }, [history, themeTick, t])
    useMonitorCanvas(netLiveCanvas, (canvas) => {
      monDrawNetLive(canvas, state.netLive, {
        peak: t('monitor.peak'),
        legend: t('monitor.netLegend'),
      })
    }, [state.netLive, themeTick, t])

    const host = data?.host
    const rangeButtons = ['1h', '6h', '24h']
    const sensorItems = []
    if (data?.sensors) {
      const items = Array.isArray(data.sensors.items) ? data.sensors.items : []
      for (const item of items) {
        const { display, title } = monitorSensorDisplay(item, items)
        const value = item.kind === 'fan'
          ? `${item.value} ${t('monitor.fanRpm')}`
          : `${Number(item.value).toFixed(1)} °C`
        sensorItems.push({ key: item.id, label: display, value, title })
      }
    }
    const filterText = filter.trim().toLowerCase()
    const focusPrefixes = (Array.isArray(focusServices) ? focusServices : []).map((prefix) => String(prefix).toLowerCase()).filter((prefix) => prefix !== '')
    const isFocusService = (name) => {
      const lower = String(name).toLowerCase()
      return focusPrefixes.some((prefix) => lower.startsWith(prefix))
    }
    const buildServiceRows = (rows, system) => (rows ?? [])
      .filter((row) => row.active === 'active' || row.active === 'failed')
      .filter((row) => !system || focusPrefixes.length === 0 || showAllSystem || isFocusService(row.name))
      .filter((row) => !filterText || String(row.name).toLowerCase().includes(filterText) || String(row.description ?? '').toLowerCase().includes(filterText))
    const systemRows = data ? buildServiceRows(data.services_system, true) : []
    const userRows = data ? buildServiceRows(data.services_user, false) : []
    const containerRows = data?.containers ?? []
    const updated = typeof data?.updated_at === 'number'
      ? new Date(data.updated_at * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      : ''
    const serviceTable = (rows, emptyText) => h('div', { className: 'dsh-jing-mon-table-wrap' },
      h('table', { className: 'dsh-jing-mon-table' },
        h('thead', null, h('tr', null,
          h('th', null, t('monitor.service')), h('th', null, t('monitor.status')), h('th', null, t('monitor.description')))),
        h('tbody', null,
          rows.length === 0
            ? h('tr', null, h('td', { colSpan: 3, className: 'dsh-jing-mon-empty' }, emptyText))
            : rows.map((row) => h('tr', { key: row.name },
                h('td', { title: row.name }, row.name),
                h('td', { className: row.active === 'active' ? 'dsh-jing-mon-ok' : (row.active === 'failed' ? 'dsh-jing-mon-bad' : 'dsh-jing-mon-warn') }, `${row.active}/${row.sub}`),
                h('td', { className: 'is-desc', title: row.description ?? '' }, row.description ?? ''))))))

    return h('div', { className: 'dsh-jing-mon-view', 'data-dsh-jing-monitor-view': '' },
      h('div', { className: 'dsh-jing-mon-scroll' },
        h('div', { className: 'dsh-jing-mon-head' },
          h('h2', null, t('view.heading')),
          host !== undefined
            ? h('div', { className: 'dsh-jing-mon-host' },
                h('b', null, host.hostname), ` · ${host.os} · ${host.kernel} · up ${monFmtUptime(host.uptime_seconds)} · load ${(host.load ?? []).join(' / ')}`)
            : null,
          state.error ? h('span', { className: 'dsh-jing-mon-error' }, t('monitor.error')) : null,
          updated !== '' ? h('span', { className: 'dsh-jing-mon-hint' }, `${t('monitor.updated')} ${updated}`) : null,
          h('div', { className: 'dsh-jing-mon-ranges', role: 'group', 'aria-label': t('monitor.ranges') },
            rangeButtons.map((item) => h('button', {
              key: item, type: 'button', className: 'dsh-jing-mon-range', 'aria-pressed': range === item ? 'true' : 'false',
              onClick: () => setRange(item),
            }, t(`monitor.range.${item}`))))),
        !data
          ? h('div', { className: 'dsh-jing-mon-card' },
              h('div', { className: 'dsh-jing-mon-muted' }, state.error ? t('monitor.loadFailed') : t('monitor.loading')))
          : h(React.Fragment, null,
            h('div', { className: 'dsh-jing-mon-card' },
              h('h3', null, t('monitor.sensors')),
              sensorItems.length === 0
                ? h('div', { className: 'dsh-jing-mon-empty' }, '–')
                : h('div', { className: 'dsh-jing-mon-sensors' },
                    sensorItems.map((item) => h('div', { key: item.key, className: 'dsh-jing-mon-sensor', title: item.title },
                      h('span', null, item.label), h('span', null, item.value))))),
            h('div', { className: 'dsh-jing-mon-grid3' },
              h('div', { className: 'dsh-jing-mon-card' },
                h('h3', null, t('monitor.cpu'), h('span', { className: 'dsh-jing-mon-num' }, `${data.cpu?.percent ?? '–'}%`)),
                h('canvas', { ref: cpuCanvas, className: 'dsh-jing-mon-canvas', height: 90 }),
                h('div', { className: 'dsh-jing-mon-muted' }, (data.cpu?.per_core ?? []).map((value) => Number(value).toFixed(0)).join('  ')),
                h('h4', null, t('monitor.history')),
                h('canvas', { ref: cpuHistoryCanvas, className: 'dsh-jing-mon-canvas is-history', height: 56 })),
              h('div', { className: 'dsh-jing-mon-card' },
                h('h3', null, t('monitor.memory'), h('span', { className: 'dsh-jing-mon-num' }, `${Number(data.memory?.percent ?? 0).toFixed(0)}%`)),
                h('div', { className: 'dsh-jing-mon-bar' }, h('div', { className: `dsh-jing-mon-fill ${monPctClass(data.memory?.percent ?? 0)}`, style: { width: `${Math.min(data.memory?.percent ?? 0, 100)}%` } })),
                h('div', { className: 'dsh-jing-mon-muted' }, `${monFmtBytes(data.memory?.used)} / ${monFmtBytes(data.memory?.total)}`),
                h('div', { className: 'dsh-jing-mon-bar' }, h('div', { className: 'dsh-jing-mon-fill is-swap', style: { width: `${Math.min(data.memory?.swap_total ? data.memory.swap_percent : 0, 100)}%` } })),
                h('div', { className: 'dsh-jing-mon-muted' }, data.memory?.swap_total ? `swap ${monFmtBytes(data.memory.swap_used)} / ${monFmtBytes(data.memory.swap_total)}` : t('monitor.swap')),
                h('h4', null, t('monitor.history')),
                h('canvas', { ref: memHistoryCanvas, className: 'dsh-jing-mon-canvas is-history', height: 56 }),
                h('h4', null, t('monitor.disks')),
                (data.disks ?? []).length === 0
                  ? h('div', { className: 'dsh-jing-mon-empty' }, t('monitor.noDisks'))
                  : h('div', { className: 'dsh-jing-mon-disks' },
                      data.disks.map((disk) => h('div', { key: disk.mount },
                        h('div', { className: 'dsh-jing-mon-disk-head' },
                          h('span', null, disk.mount, ' ', h('span', { className: 'dsh-jing-mon-hint' }, `(${disk.fstype})`)),
                          h('span', { className: 'dsh-jing-mon-muted' }, `${monFmtBytes(disk.used)} / ${monFmtBytes(disk.total)} · ${Number(disk.percent).toFixed(0)}%`)),
                        h('div', { className: 'dsh-jing-mon-bar' }, h('div', { className: `dsh-jing-mon-fill ${monPctClass(disk.percent)}`, style: { width: `${Math.min(disk.percent, 100)}%` } })))))),
              h('div', { className: 'dsh-jing-mon-card' },
                h('h3', null, t('monitor.network'),
                  h('span', { className: 'dsh-jing-mon-muted' }, `${t('monitor.netDown')} ${monFmtRate(data.network?.rx_rate)} · ${t('monitor.netUp')} ${monFmtRate(data.network?.tx_rate)}`)),
                h('canvas', { ref: netLiveCanvas, className: 'dsh-jing-mon-canvas is-live', height: 90 }),
                h('div', { className: 'dsh-jing-mon-hint' }, t('monitor.netLive')),
                h('h4', null, t('monitor.history')),
                h('canvas', { ref: netHistoryCanvas, className: 'dsh-jing-mon-canvas is-history', height: 56 }))),
            h('div', { className: 'dsh-jing-mon-card' },
              h('div', { className: 'dsh-jing-mon-card-head' },
                h('h3', null, t('monitor.services')),
                focusPrefixes.length > 0
                  ? h('label', { className: 'dsh-jing-mon-toggle' },
                      h('input', { type: 'checkbox', checked: showAllSystem, onChange: (event) => setShowAllSystem(event.target.checked) }),
                      t('monitor.showAll'))
                  : null,
                h('input', { className: 'dsh-jing-mon-input', type: 'text', value: filter, placeholder: t('monitor.filter'), enterKeyHint: 'search', inputMode: 'search', onChange: (event) => setFilter(event.target.value) })),
              h('div', { className: 'dsh-jing-mon-tables' },
                h('div', null, h('h4', null, t('monitor.system')), serviceTable(systemRows, t('monitor.noServices'))),
                h('div', null, h('h4', null, t('monitor.user')), serviceTable(userRows, t('monitor.noServices'))))),
            h('div', { className: journalEnabled ? 'dsh-jing-mon-grid2' : 'dsh-jing-mon-grid1' },
              h('div', { className: 'dsh-jing-mon-card' },
                h('h3', null, t('monitor.processes'), h('span', { className: 'dsh-jing-mon-hint' }, t('monitor.byCpu'))),
                h('div', { className: 'dsh-jing-mon-table-wrap' },
                  h('table', { className: 'dsh-jing-mon-table' },
                    h('thead', null, h('tr', null,
                      h('th', null, t('monitor.pid')), h('th', null, t('monitor.cpuShort')), h('th', null, t('monitor.memPct')), h('th', null, t('monitor.command')))),
                    h('tbody', null,
                      processes.length === 0
                        ? h('tr', null, h('td', { colSpan: 4, className: 'dsh-jing-mon-empty' }, '–'))
                        : processes.map((process) => h('tr', { key: process.pid },
                            h('td', null, process.pid),
                            h('td', { className: process.cpu >= 50 ? 'dsh-jing-mon-warn' : '' }, Number(process.cpu).toFixed(1)),
                            h('td', null, Number(process.mem).toFixed(1)),
                            h('td', { className: 'is-desc', title: process.command ?? '' }, process.command ?? ''))))))),
              journalEnabled
                ? h('div', { className: 'dsh-jing-mon-card' },
                    h('h3', null, t('monitor.journal'), h('span', { className: 'dsh-jing-mon-hint' }, t('monitor.journalSub'))),
                    journal.scope === 'user' ? h('div', { className: 'dsh-jing-mon-hint', style: { marginBottom: '6px' } }, t('monitor.journalUserOnly')) : null,
                    h('pre', { ref: journalRef, className: 'dsh-jing-mon-journal' }, journal.lines.length > 0 ? journal.lines.join('\n') : t('monitor.noJournal')))
                : null),
            h('div', { className: 'dsh-jing-mon-card' },
              h('h3', null, t('monitor.containers')),
              data.containers_ready === false
                ? h('div', { className: 'dsh-jing-mon-empty' }, t('monitor.containersLoading'))
                : containerRows.length === 0
                  ? h('div', { className: 'dsh-jing-mon-empty' }, t('monitor.noContainers'))
                  : h('div', { className: 'dsh-jing-mon-table-wrap' },
                      h('table', { className: 'dsh-jing-mon-table' },
                        h('thead', null, h('tr', null,
                          h('th', null, t('monitor.name')), h('th', null, t('monitor.state')), h('th', null, t('monitor.cpuShort')),
                          h('th', null, t('monitor.memShort')), h('th', null, t('monitor.image')), h('th', null, t('monitor.ports')))),
                        h('tbody', null, containerRows.map((container) => h('tr', { key: container.name, className: container.state === 'running' ? '' : 'is-stopped' },
                          h('td', { title: container.name }, container.name),
                          h('td', { className: container.state === 'running' ? 'dsh-jing-mon-ok' : 'dsh-jing-mon-bad' }, container.state || '–'),
                          h('td', null, container.cpu_percent || '–'),
                          h('td', null, container.mem_usage ? `${container.mem_usage}${container.mem_percent ? ` (${container.mem_percent})` : ''}` : '–'),
                          h('td', { className: 'is-desc', title: container.image ?? '' }, container.image || '–'),
                          h('td', { className: 'is-desc', title: container.ports ?? '' }, container.ports || '–'))))))))))
  }

    return {
      inject: ['theme', 'slots', 'locale', 'connection'],
      apply(ctx) {
        // Session supplemental activity (integrated from the standalone
        // session-activity plugin): host-owned JSON + owner RPC + session
        // panel source + per-Turn process-row block below the process area.
        const activityStore = createActivityStore(ctx.connection)
        const activityT = ctx.locale.bind(NS)
        const activityFlow = createFlowDecoration(activityStore, activityT, () => ({ activitySources: getPrefs().activitySources, activityIconRules: getPrefs().activityIconRules }))
        // Generic System Monitor: shared poll store for the conversation-view
        // tab and the non-clickable sidebar footer mini status.
        const monitorStore = createMonitorStore()
        const mobileSheet = createMobileSheetStore()
        activeMobileSheetStore = mobileSheet
        const monitorT = ctx.locale.bind(MONITOR_NS)
        ctx.effect(() => ctx.locale.register(MONITOR_NS, { zh: MONITOR_ZH, en: MONITOR_EN }), 'oh-my-jing: system monitor dictionaries')
        ctx.effect(() => {
          const style = document.createElement('style')
          style.id = 'oh-my-jing-monitor-style'
          style.setAttribute('data-plugin', 'oh-my-jing')
          style.textContent = SYSTEM_MONITOR_STYLE
          document.head.appendChild(style)
          return () => style.remove()
        }, 'oh-my-jing: system monitor styles')
        ctx.effect(() => () => monitorStore.dispose(), 'oh-my-jing: system monitor store')
        ctx.effect(() => () => {
          if (activeMobileSheetStore === mobileSheet) activeMobileSheetStore = null
          mobileSheet.dispose()
        }, 'oh-my-jing: mobile sheet store')
        ctx.effect(() => installStyles(), 'oh-my-jing: session-activity styles')
        ctx.effect(() => {
          activityFlow.start()
          return () => activityFlow.dispose()
        }, 'oh-my-jing: session-activity flow')
        if (typeof ctx.locale.subscribe === 'function') {
          ctx.effect(() => ctx.locale.subscribe(() => activityFlow.refresh()), 'oh-my-jing: session-activity locale')
        }
        if (typeof subscribePrefs === 'function') {
          ctx.effect(() => subscribePrefs(() => activityFlow.refresh()), 'oh-my-jing: session-activity prefs')
        }
        ctx.effect(() => ctx.locale.register(NS, { zh: SESSION_ACTIVITY_ZH, en: SESSION_ACTIVITY_EN }), 'oh-my-jing: session-activity dictionaries')
        ctx.effect(() => () => activityStore.dispose(), 'oh-my-jing: session-activity pollers')
        if (typeof ctx.on === 'function') {
          ctx.effect(() => ctx.on('connection/reset', () => activityStore.resumeAll()), 'oh-my-jing: session-activity reset')
        }
        let paletteDispose = null
        let appliedThemeSig = null
        let paletteStyleElement = null
        let customStyleElement = null
        const applyCustomCss = (theme) => {
          const css = buildCustomStyleCss(theme)
          if (css === '') {
            if (customStyleElement !== null) {
              customStyleElement.remove()
              customStyleElement = null
            }
            return
          }
          if (customStyleElement === null) {
            customStyleElement = document.createElement('style')
            customStyleElement.id = 'oh-my-jing-custom-style'
            customStyleElement.setAttribute('data-plugin', 'oh-my-jing')
            document.head.appendChild(customStyleElement)
          }
          if (customStyleElement.textContent !== css) customStyleElement.textContent = css
        }
        const applyPalette = (id) => {
          if (id === null) {
            if (paletteDispose !== null) {
              paletteDispose()
              paletteDispose = null
            }
            appliedThemeSig = null
            activeDesign = resolveDesign(null)
            if (paletteStyleElement !== null) paletteStyleElement.textContent = ''
            applyCustomCss(null)
            return
          }
          const theme = previewTheme !== null ? previewTheme : (typeof id === 'string' ? resolveTheme(id) : id)
          const sig = themeSignature(theme)
          if (sig === appliedThemeSig && paletteDispose !== null && paletteStyleElement !== null) { applyCustomCss(theme); return }
          activeDesign = resolveDesign(theme)
          if (paletteStyleElement !== null) paletteStyleElement.textContent = buildPaletteStyleCss(theme)
          applyCustomCss(theme)
          // overrideTokens replaces the previous same-source layer atomically, so
          // there is no intermediate host-token frame while switching themes.
          paletteDispose = ctx.theme.overrideTokens('oh-my-jing', buildThemeTokens(theme))
          appliedThemeSig = sig
        }
        ctx.effect(() => {
          const style = document.createElement('style')
          style.id = 'oh-my-jing-style'
          style.setAttribute('data-plugin', 'oh-my-jing')
          style.textContent = CHAT_STYLE + mobileTokensCss() + MOBILE_SHEET_STYLE + MASCOT_STYLE + CARET_STYLE
          document.head.appendChild(style)
          const settingsStyle = document.createElement('style')
          settingsStyle.id = 'oh-my-jing-settings-style'
          settingsStyle.setAttribute('data-plugin', 'oh-my-jing')
          settingsStyle.textContent = SETTINGS_STYLE + MASCOT_SETTINGS_STYLE
          document.head.appendChild(settingsStyle)
          const designStyle = document.createElement('style')
          designStyle.id = 'oh-my-jing-design-style'
          designStyle.setAttribute('data-plugin', 'oh-my-jing')
          designStyle.textContent = buildDesignRootCss(DESIGN_DEFAULTS)
          document.head.appendChild(designStyle)
          const paletteStyle = document.createElement('style')
          paletteStyle.id = 'oh-my-jing-palette-style'
          paletteStyle.setAttribute('data-plugin', 'oh-my-jing')
          paletteStyle.textContent = ''
          document.head.appendChild(paletteStyle)
          paletteStyleElement = paletteStyle
          return () => {
            style.remove()
            settingsStyle.remove()
            designStyle.remove()
            paletteStyle.remove()
            paletteStyleElement = null
            if (customStyleElement !== null) {
              customStyleElement.remove()
              customStyleElement = null
            }
            clearTypography()
            clearComposerRestyle()
            document.body.removeAttribute('data-oh-my-jing')
            document.body.removeAttribute('data-dsh-jing-chat-anim')
            document.body.removeAttribute('data-dsh-jing-palette')
            document.body.removeAttribute('data-dsh-jing-theme-rev')
            document.body.removeAttribute('data-dsh-jing-process-column')
            document.body.removeAttribute('data-dsh-jing-question-card')
            document.body.removeAttribute('data-dsh-jing-running-color')
            document.body.removeAttribute('data-dsh-jing-mascot')
            document.body.removeAttribute('data-dsh-jing-caret-tone')
            document.body.removeAttribute('data-dsh-jing-mobile')
            document.body.removeAttribute('data-dsh-jing-safe-area')
            document.body.removeAttribute('data-dsh-jing-vv')
            document.documentElement.removeAttribute('data-dsh-jing-selecting')
          }
        })

        const OwnRunningStatusRow = h !== null && React !== null ? createRunningStatusRow(React, h) : null
        const installOwnRunningStatus = () => {
          if (OwnRunningStatusRow === null || typeof ctx.slots?.inject !== 'function') return () => {}
          const dispose = ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
            name: 'conversation.input.dock',
            id: 'oh-my-jing-running-status',
            order: -100,
          }, OwnRunningStatusRow))
          return () => { if (typeof dispose === 'function') dispose() }
        }
        // Feature groups reconcile by preference signature: a setting change
        // disposes and rebuilds only the groups whose effective condition moved,
        // so unrelated user state (touched folds, expanded messages) survives.
        const groups = new Map()
        const applyFeatures = (prefs) => {
          if (prefs.themeEnabled === false) {
            // "Use DSH default": drop every skin token, style hook and chat
            // feature so the host looks/behaves exactly as it does without us.
            // The settings page stays styled through its own stylesheet.
            applyPalette(null)
            for (const group of groups.values()) group.dispose()
            groups.clear()
            clearTypography()
            clearComposerRestyle()
            document.body.removeAttribute('data-oh-my-jing')
            document.body.removeAttribute('data-dsh-jing-chat-anim')
            document.body.removeAttribute('data-dsh-jing-palette')
            document.body.removeAttribute('data-dsh-jing-theme-rev')
            document.body.removeAttribute('data-dsh-jing-running-color')
            document.body.removeAttribute('data-dsh-jing-mascot')
            document.body.removeAttribute('data-dsh-jing-caret-tone')
            document.body.removeAttribute('data-dsh-jing-mobile')
            document.body.removeAttribute('data-dsh-jing-safe-area')
            document.body.removeAttribute('data-dsh-jing-vv')
            document.documentElement.removeAttribute('data-dsh-jing-selecting')
            foldBusyUntil = 0
            return
          }
          document.body.setAttribute('data-oh-my-jing', '')
          const effectiveTheme = previewTheme !== null ? previewTheme : resolveTheme(prefs.palette)
          const themeSig = themeSignature(effectiveTheme)
          document.body.setAttribute('data-dsh-jing-palette', effectiveTheme?.id ?? prefs.palette)
          document.body.setAttribute('data-dsh-jing-theme-rev', `${previewTheme !== null ? 'preview:' : ''}${themeSig}`)
          document.body.setAttribute('data-dsh-jing-running-color', prefs.runningColor || 'brand')
          applyTypography(prefs)
          if (prefs.composerScope !== 'off') {
            document.body.setAttribute('data-dsh-jing-composer-scope', prefs.composerScope)
            document.body.setAttribute('data-dsh-jing-composer-gap', prefs.composerBottomGap)
          } else {
            document.body.removeAttribute('data-dsh-jing-composer-scope')
            document.body.removeAttribute('data-dsh-jing-composer-gap')
          }
          applyPalette(effectiveTheme)
          const peer = hasChatUxPeer()
          if (prefs.chatAnimations && !peer) document.body.setAttribute('data-dsh-jing-chat-anim', '')
          else document.body.removeAttribute('data-dsh-jing-chat-anim')
          if (!prefs.chatAnimations || peer) foldBusyUntil = 0
          const designSig = JSON.stringify(getActiveDesign())
          const withDesign = (signature) => signature === 'off' ? 'off' : `${signature}:${designSig}`
          const withTheme = (signature) => signature === 'off' ? 'off' : `${signature}:${themeSig}`

          function installMobileViewport() {
            if (typeof document === 'undefined' || document.body === null || typeof window.matchMedia !== 'function') return () => {}
            const media = window.matchMedia('(pointer: coarse)')
            const root = document.documentElement
            const VIEWPORT_CONTENT = 'width=device-width, initial-scale=1, viewport-fit=cover'
            let armed = false
            let originalViewport = null
            let createdViewport = false
            let observedViewport = null
            let applyingViewport = false
            let metaObserver = null
            let headObserver = null
            let raf = 0
            let pendingVisible = ''
            let pendingTop = ''
            let pendingFrames = 0
            let publishedHeight = ''
            let publishedTop = ''
            let publishedStable = ''
            let stableHeight = 0
            let stableWidth = 0
            const viewportMeta = () => {
              const metas = document.querySelectorAll('meta[name="viewport"]')
              return metas.length > 0 ? metas[metas.length - 1] : null
            }
            const assertViewport = () => {
              if (!armed) return
              let meta = viewportMeta()
              if (meta === null) {
                meta = document.createElement('meta')
                meta.setAttribute('name', 'viewport')
                document.head.appendChild(meta)
                createdViewport = true
              }
              if (originalViewport === null && !createdViewport) originalViewport = meta.getAttribute('content') ?? ''
              if (applyingViewport || meta.getAttribute('content') === VIEWPORT_CONTENT) return
              applyingViewport = true
              meta.setAttribute('content', VIEWPORT_CONTENT)
              applyingViewport = false
            }
            const attachMetaObserver = () => {
              const meta = viewportMeta()
              if (meta === observedViewport) return
              if (metaObserver !== null) metaObserver.disconnect()
              observedViewport = meta
              if (meta !== null && metaObserver !== null) metaObserver.observe(meta, { attributes: true, attributeFilter: ['content'] })
            }
            const restoreViewport = () => {
              if (metaObserver !== null) { metaObserver.disconnect(); metaObserver = null }
              if (headObserver !== null) { headObserver.disconnect(); headObserver = null }
              observedViewport = null
              const meta = viewportMeta()
              if (meta === null) return
              if (createdViewport) {
                meta.remove()
                createdViewport = false
                originalViewport = null
                return
              }
              if (originalViewport !== null && meta.getAttribute('content') === VIEWPORT_CONTENT) meta.setAttribute('content', originalViewport)
              originalViewport = null
            }
            const publish = () => {
              raf = 0
              if (!armed) return
              const vv = window.visualViewport
              if (Math.abs((vv?.scale ?? 1) - 1) > 0.02) return
              const height = window.innerHeight
              const width = window.innerWidth
              if (stableHeight === 0 || height > stableHeight || width !== stableWidth) {
                stableHeight = height
                stableWidth = width
                const next = `${Math.max(1, Math.round(height))}px`
                if (next !== publishedStable) {
                  publishedStable = next
                  root.style.setProperty('--dsh-jing-vh-stable', next)
                }
              }
              const visibleHeight = Math.max(1, Math.min(height, vv?.height ?? height))
              const visibleValue = `${Math.round(visibleHeight)}px`
              const topValue = `${Math.round(vv?.offsetTop ?? 0)}px`
              const atRest = pendingFrames >= 2
              pendingFrames = visibleValue === pendingVisible && topValue === pendingTop ? pendingFrames + 1 : 0
              pendingVisible = visibleValue
              pendingTop = topValue
              if ((atRest || pendingFrames >= 2) && (visibleValue !== publishedHeight || topValue !== publishedTop)) {
                if (visibleValue !== publishedHeight) {
                  publishedHeight = visibleValue
                  root.style.setProperty('--dsh-jing-vv-height', visibleValue)
                }
                if (topValue !== publishedTop) {
                  publishedTop = topValue
                  root.style.setProperty('--dsh-jing-vv-top', topValue)
                }
              }
              if (pendingFrames < 2 && raf === 0) raf = requestAnimationFrame(publish)
            }
            const onViewport = () => { if (raf === 0) raf = requestAnimationFrame(publish) }
            const arm = () => {
              if (armed) return
              armed = true
              document.body.setAttribute('data-dsh-jing-safe-area', '')
              document.body.setAttribute('data-dsh-jing-vv', '')
              metaObserver = new MutationObserver(assertViewport)
              headObserver = new MutationObserver(() => { attachMetaObserver(); assertViewport() })
              assertViewport()
              attachMetaObserver()
              headObserver.observe(document.head, { childList: true })
              window.addEventListener('resize', onViewport)
              window.addEventListener('orientationchange', onViewport)
              window.visualViewport?.addEventListener('resize', onViewport)
              window.visualViewport?.addEventListener('scroll', onViewport)
              publish()
            }
            const disarm = () => {
              if (!armed) return
              armed = false
              if (raf !== 0) { cancelAnimationFrame(raf); raf = 0 }
              window.removeEventListener('resize', onViewport)
              window.removeEventListener('orientationchange', onViewport)
              window.visualViewport?.removeEventListener('resize', onViewport)
              window.visualViewport?.removeEventListener('scroll', onViewport)
              restoreViewport()
              document.body.removeAttribute('data-dsh-jing-safe-area')
              document.body.removeAttribute('data-dsh-jing-vv')
              root.style.removeProperty('--dsh-jing-vv-height')
              root.style.removeProperty('--dsh-jing-vv-top')
              root.style.removeProperty('--dsh-jing-vh-stable')
              pendingVisible = ''
              pendingTop = ''
              pendingFrames = 0
              publishedHeight = ''
              publishedTop = ''
              publishedStable = ''
              stableHeight = 0
              stableWidth = 0
            }
            const onMedia = () => { if (media.matches) arm(); else disarm() }
            if (typeof media.addEventListener === 'function') media.addEventListener('change', onMedia)
            onMedia()
            return () => {
              if (typeof media.removeEventListener === 'function') media.removeEventListener('change', onMedia)
              disarm()
            }
          }

          function installSelectionChrome() {
            if (typeof document === 'undefined' || typeof window.getSelection !== 'function') return () => {}
            const ATTR = 'data-dsh-jing-selecting'
            let raf = 0
            const toElement = (node) => node === null || node === undefined ? null : (node.nodeType === 1 ? node : node.parentElement ?? null)
            const editable = (el) => el !== null && el.closest('input, textarea, [contenteditable]:not([contenteditable="false"])') !== null
            const excluded = (el) => el !== null && el.closest('.dsh-jing-flow-panel, .dsh-jing-question-flow-item') !== null
            const inFlow = (el) => el !== null && el.closest('[data-chat-flow]') !== null
            const update = () => {
              raf = 0
              let on = false
              const selection = window.getSelection()
              if (selection !== null && !selection.isCollapsed && selection.rangeCount > 0) {
                const range = selection.getRangeAt(0)
                const start = toElement(range.startContainer)
                const end = toElement(range.endContainer)
                on = !editable(start) && !editable(end) && !excluded(start) && !excluded(end) && (inFlow(start) || inFlow(end))
              }
              const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches
              if (on && coarse) document.documentElement.setAttribute(ATTR, '')
              else document.documentElement.removeAttribute(ATTR)
            }
            const schedule = () => { if (raf === 0) raf = requestAnimationFrame(update) }
            document.addEventListener('selectionchange', schedule)
            document.addEventListener('pointerup', schedule, true)
            window.addEventListener('blur', schedule)
            update()
            return () => {
              document.removeEventListener('selectionchange', schedule)
              document.removeEventListener('pointerup', schedule, true)
              window.removeEventListener('blur', schedule)
              if (raf !== 0) cancelAnimationFrame(raf)
              document.documentElement.removeAttribute(ATTR)
            }
          }

          function installDebugHud(persistent = false) {
            if (typeof document === 'undefined' || typeof window === 'undefined') return () => {}
            const enabled = () => {
              if (persistent === true) return true
              try {
                return location.hash.includes('oh-my-jing-debug') || location.search.includes('oh-my-jing-debug')
              } catch { return false }
            }
            let hud = null
            let pre = null
            let probe = null
            let timer = 0
            let raf = 0
            let removeListeners = null
            const rect = (el) => {
              if (el === null) return '–'
              const r = el.getBoundingClientRect()
              return `${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}×${Math.round(r.height)}`
            }
            const refresh = () => {
              if (pre === null) return
              const vv = window.visualViewport
              const cs = getComputedStyle(document.documentElement)
              const frame = document.querySelector('#root > [data-slot="root"] > div')
              const header = document.querySelector('[data-slot="conversation.header"] header')
              const seat = document.querySelector('[data-composer-seat]')
              const card = document.querySelector('[data-composer-card]')
              const dock = document.querySelector('[data-composer-dock]')
              if (probe === null) {
                probe = document.createElement('div')
                probe.style.cssText = 'position:fixed;left:-9999px;top:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'
                document.body.append(probe)
              }
              const ps = getComputedStyle(probe)
              const frameCs = frame === null ? null : getComputedStyle(frame)
              const seatCs = seat === null ? null : getComputedStyle(seat)
              const meta = document.querySelector('meta[name="viewport"]')?.getAttribute('content') ?? ''
              pre.textContent = [
                `meta: ${meta}`,
                `mode: coarse=${matchMedia('(pointer: coarse)').matches} hoverNone=${matchMedia('(hover: none)').matches} standalone=${matchMedia('(display-mode: standalone)').matches}`,
                `attrs: safe=${document.body.hasAttribute('data-dsh-jing-safe-area')} vv=${document.body.hasAttribute('data-dsh-jing-vv')} selecting=${document.documentElement.hasAttribute('data-dsh-jing-selecting')}`,
                `env: T=${ps.paddingTop} R=${ps.paddingRight} B=${ps.paddingBottom} L=${ps.paddingLeft}`,
                `window: ${innerWidth}×${innerHeight} dpr=${Math.round(devicePixelRatio * 100) / 100}`,
                `visual: ${vv ? `${Math.round(vv.width)}×${Math.round(vv.height)} top=${Math.round(vv.offsetTop)} scale=${Math.round(vv.scale * 100) / 100}` : '–'}`,
                `css: vvH=${cs.getPropertyValue('--dsh-jing-vv-height').trim()} vvTop=${cs.getPropertyValue('--dsh-jing-vv-top').trim()} stable=${cs.getPropertyValue('--dsh-jing-vh-stable').trim()}`,
                `frame: ${rect(frame)} padT/B=${frameCs ? `${frameCs.paddingTop}/${frameCs.paddingBottom}` : '–'}`,
                `header: ${rect(header)}`,
                `seat: ${rect(seat)} padB=${seatCs?.paddingBottom ?? '–'} card=${rect(card)} dock=${rect(dock)}`,
              ].join('\n')
            }
            const schedule = () => {
              if (raf !== 0) return
              raf = requestAnimationFrame(() => { raf = 0; refresh() })
            }
            const mount = () => {
              if (hud !== null) return
              hud = document.createElement('div')
              hud.className = 'dsh-jing-debug-hud'
              hud.setAttribute('data-dsh-jing-debug', '')
              hud.setAttribute('role', 'status')
              const close = document.createElement('button')
              close.type = 'button'
              close.className = 'dsh-jing-debug-hud-close'
              close.textContent = '关闭'
              close.addEventListener('click', () => {
                if (persistent === true) writePrefs({ debugHud: false })
                try {
                  if (location.hash.includes('oh-my-jing-debug')) {
                    const url = new URL(location.href)
                    const rest = url.hash.replace(/^#/, '').split(/[&;]/).filter((part) => !part.includes('oh-my-jing-debug'))
                    history.replaceState(null, '', `${url.pathname}${url.search}${rest.length > 0 ? `#${rest.join('&')}` : ''}`)
                  }
                } catch {}
                unmount()
              })
              pre = document.createElement('pre')
              pre.className = 'dsh-jing-debug-hud-text'
              hud.append(pre, close)
              document.body.append(hud)
              document.body.setAttribute('data-dsh-jing-debug', '')
              const onEvent = () => schedule()
              window.addEventListener('resize', onEvent)
              window.addEventListener('orientationchange', onEvent)
              window.visualViewport?.addEventListener('resize', onEvent)
              window.visualViewport?.addEventListener('scroll', onEvent)
              document.addEventListener('selectionchange', onEvent)
              timer = setInterval(refresh, 350)
              removeListeners = () => {
                window.removeEventListener('resize', onEvent)
                window.removeEventListener('orientationchange', onEvent)
                window.visualViewport?.removeEventListener('resize', onEvent)
                window.visualViewport?.removeEventListener('scroll', onEvent)
                document.removeEventListener('selectionchange', onEvent)
              }
              refresh()
            }
            const unmount = () => {
              if (hud !== null) {
                removeListeners?.()
                removeListeners = null
                if (timer !== 0) { clearInterval(timer); timer = 0 }
                if (raf !== 0) { cancelAnimationFrame(raf); raf = 0 }
                hud.remove()
                hud = null
                pre = null
              }
              if (probe !== null) { probe.remove(); probe = null }
              document.body.removeAttribute('data-dsh-jing-debug')
            }
            const sync = () => { if (enabled()) mount(); else unmount() }
            window.addEventListener('hashchange', sync)
            sync()
            return () => {
              window.removeEventListener('hashchange', sync)
              unmount()
            }
          }

          function installMobileEnterNewline() {
            if (typeof document === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
            const media = window.matchMedia('(pointer: coarse)')
            const COMPOSER_INPUT = '[data-composer-input]'
            const TRIGGER_MENU = '[data-trigger-menu]'
            const FRONT_OF_CRITICAL = 4 | 8
            const hooked = new WeakMap()
            const disposers = new Set()
            let armed = false
            const editorOf = (root) => {
              const editor = root.__lexicalEditor
              if (editor === null || typeof editor !== 'object') return null
              return typeof editor.registerCommand === 'function' && typeof editor.dispatchCommand === 'function' ? editor : null
            }
            const findCommand = (editor, type) => {
              const commands = editor._commands
              if (!(commands instanceof Map)) return null
              for (const command of commands.keys()) {
                if (command !== null && typeof command === 'object' && command.type === type) return command
              }
              return null
            }
            const triggerMenuOpen = () => {
              for (const menu of document.querySelectorAll(TRIGGER_MENU)) {
                const box = menu.getBoundingClientRect()
                if (box.width > 0 && box.height > 0) return true
              }
              return false
            }
            const shouldNewline = (event) => {
              if (triggerMenuOpen()) return false
              if (event === null) return true
              if (event.isComposing) return false
              if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return false
              return true
            }
            const hook = (root) => {
              const editor = editorOf(root)
              if (editor === null || hooked.has(editor)) return
              const enter = findCommand(editor, 'KEY_ENTER_COMMAND')
              const lineBreak = findCommand(editor, 'INSERT_LINE_BREAK_COMMAND')
              if (enter === null || lineBreak === null) return
              const unregister = editor.registerCommand(enter, (payload) => {
                const event = payload instanceof KeyboardEvent ? payload : null
                if (payload !== null && event === null) return false
                if (!shouldNewline(event)) return false
                event?.preventDefault()
                editor.dispatchCommand(lineBreak, false)
                return true
              }, FRONT_OF_CRITICAL)
              const dispose = () => {
                unregister()
                disposers.delete(dispose)
                hooked.delete(editor)
              }
              hooked.set(editor, dispose)
              disposers.add(dispose)
            }
            const ensure = (event) => {
              const target = event.target
              if (!(target instanceof Element)) return
              const root = target.closest(COMPOSER_INPUT)
              if (root !== null) hook(root)
            }
            const arm = () => {
              if (armed) return
              armed = true
              document.addEventListener('focusin', ensure, true)
              document.addEventListener('keydown', ensure, true)
              document.addEventListener('beforeinput', ensure, true)
              const active = document.activeElement
              if (active instanceof Element) {
                const root = active.closest(COMPOSER_INPUT)
                if (root !== null) hook(root)
              }
            }
            const disarm = () => {
              if (!armed) return
              armed = false
              document.removeEventListener('focusin', ensure, true)
              document.removeEventListener('keydown', ensure, true)
              document.removeEventListener('beforeinput', ensure, true)
              for (const dispose of [...disposers]) dispose()
            }
            const onMedia = () => { if (media.matches) arm(); else disarm() }
            if (typeof media.addEventListener === 'function') media.addEventListener('change', onMedia)
            onMedia()
            return () => {
              if (typeof media.removeEventListener === 'function') media.removeEventListener('change', onMedia)
              disarm()
            }
          }

          /**
           * The host's composer toolbar buttons call keepDraftFocus on mousedown,
           * which unconditionally focuses the editor to continue typing. On a
           * phone, when the keyboard is already dismissed, tapping Stop (or Add /
           * Send) would pop it back up. Let the host keep an active draft focused,
           * but swallow mousedown for those buttons when no composer editor owns
           * focus.
           */
          function installMobileToolbarFocusGuard() {
            if (typeof document === 'undefined' || document.body === null) return () => {}
            const COMPOSER_INPUT = '[data-composer-input]'
            const CONTROL = '[data-composer-card] button[class*="_primary"], [data-composer-card] button[class*="_add"]'
            const onMouseDown = (event) => {
              if (event.button !== 0) return
              if (!document.body.hasAttribute('data-dsh-jing-mobile')) return
              const target = event.target
              if (!(target instanceof Element)) return
              if (target.closest(CONTROL) === null) return
              const active = document.activeElement
              if (active instanceof Element && active.closest(COMPOSER_INPUT) !== null) return
              event.stopPropagation()
            }
            document.addEventListener('mousedown', onMouseDown, true)
            return () => document.removeEventListener('mousedown', onMouseDown, true)
          }

          const wanted = [
            ['core', withDesign(!peer && prefs.chatAnimations ? 'on' : 'off'), () => [
              installChatFollow,
              installProcessFollow,
              installSessionScrollAnchor,
              installFollowTail,
              installRunningPin,
              installFoldGlide,
              installProcessAutoFold,
              installMessageFold,
              installProcessSummary,
              installRowEnter,
            ]],
            ['reasoning', withDesign(!peer && prefs.chatAnimations ? prefs.reasoningDisplay : 'off'), () => [
              () => installReasoningAutoFold(prefs),
              () => installReasoningStream(prefs),
            ]],
            ['chatSend', withDesign(!peer && prefs.chatAnimations ? `${prefs.chatSend ? 'on' : 'off'}:${prefs.messageEnter}` : 'off'), () => [
              () => installChatSend(prefs),
            ]],
            ['chatReveal', withTheme(withDesign(!peer && prefs.chatAnimations && prefs.chatReveal !== 'off' ? 'on' : 'off')), () => [
              installChatReveal,
            ]],
            ['answerAnchor', !peer && prefs.answerAnchor ? 'on' : 'off', () => [
              () => installAnswerAnchor(prefs),
            ]],
            ['runningStatus', withDesign(peer ? 'off' : 'on'), () => [
              installOwnRunningStatus,
            ]],
            ['flowPanel', 'on', () => [
              installFlowPanel,
            ]],
            ['composerRestyle', prefs.composerScope === 'off' ? 'off' : prefs.composerScope, () => [
              () => installComposerMarks(prefs),
            ]],
            ['processColumn', prefs.processRows === 'column' ? 'column' : 'off', () => [
              () => {
                document.body.setAttribute('data-dsh-jing-process-column', '')
                return () => document.body.removeAttribute('data-dsh-jing-process-column')
              },
            ]],
            ['questionCard', prefs.questionCard !== false ? 'on' : 'off', () => [
              () => {
                document.body.setAttribute('data-dsh-jing-question-card', '')
                const dispose = installQuestionCard()
                return () => {
                  if (typeof dispose === 'function') dispose()
                  document.body.removeAttribute('data-dsh-jing-question-card')
                }
              },
            ]],
            ['keycapDedup', 'on', () => [
              installKeycapDedup,
            ]],
            ['caret', withDesign(!peer && prefs.caretMotion !== 'off'
              ? `${prefs.palette}:${themeSig}:${prefs.fontScheme}:${prefs.fontUi}:${prefs.fontProse}:${prefs.composerScope}:${prefs.caretColor}:${prefs.caretShape}`
              : 'off'), () => [
              () => installCaretMotion(prefs),
            ]],
            ['caretTone', !peer && prefs.caretColor !== 'native'
              ? prefs.caretColor
              : 'off', () => [
              () => {
                document.body.setAttribute('data-dsh-jing-caret-tone', prefs.caretColor)
                return () => {
                  if (document.body.getAttribute('data-dsh-jing-caret-tone') === prefs.caretColor) {
                    document.body.removeAttribute('data-dsh-jing-caret-tone')
                  }
                }
              },
            ]],
            ['dockColors', `on:${designSig}`, () => [
              installDockColors,
            ]],
            ['mobileViewport', 'on', () => [
              installMobileViewport,
              installSelectionChrome,
            ]],
            ['mobileHeaderCollapse', 'on', () => [
              installMobileHeaderCollapse,
            ]],
            ['lightboxZoom', 'on', () => [
              installLightboxZoom,
            ]],
            ['mobileSessionJump', 'on', () => [
              installMobileSessionJump,
            ]],
            ['mobileMessageActions', 'on', () => [
              () => installMobileMessageActions(mobileSheet),
            ]],
            ['mobileProcessFold', 'on', () => [
              installMobileProcessFold,
            ]],
            ['mobileHostSheets', 'on', () => [
              installMobileHostSheets,
            ]],
            ['mobileSheetHistory', 'on', () => [
              () => installMobileSheetHistory(mobileSheet),
            ]],
            ['mobileSheetScrollLock', 'on', () => [
              installMobileSheetScrollLock,
            ]],
            ['mobileShell', 'on', () => [
              installMobileToolbarFocusGuard,
              () => {
                if (typeof window.matchMedia !== 'function') return () => {}
                const media = window.matchMedia(MOBILE_PHONE_QUERY)
                const sync = () => {
                  if (media.matches) {
                    document.body.setAttribute('data-dsh-jing-mobile', '')
                  } else {
                    document.body.removeAttribute('data-dsh-jing-mobile')
                    mobileSheet.close('disabled')
                  }
                }
                sync()
                if (typeof media.addEventListener === 'function') media.addEventListener('change', sync)
                return () => {
                  if (typeof media.removeEventListener === 'function') media.removeEventListener('change', sync)
                  document.body.removeAttribute('data-dsh-jing-mobile')
                  mobileSheet.close('disabled')
                }
              },
            ]],
            ['debugHud', prefs.debugHud === true ? 'on' : 'hash', () => [
              () => installDebugHud(prefs.debugHud === true),
            ]],
            ['mobileEnterNewline', prefs.mobileEnterNewline !== false ? 'on' : 'off', () => [
              installMobileEnterNewline,
            ]],
            ['mascot', prefs.themeEnabled !== false && prefs.mascotEnabled && prefs.mascotPack
              ? `${prefs.mascotPack}:${prefs.mascotHeight}:${prefs.mascotSound ? '1' : '0'}`
              : 'off', () => [
              () => installMascot(prefs),
            ]],
          ]
          for (const [name, signature, installers] of wanted) {
            const current = groups.get(name)
            if (current !== undefined && current.signature === signature) continue
            if (current !== undefined) {
              groups.delete(name)
              current.dispose()
            }
            if (signature === 'off') continue
            const disposers = []
            for (const install of installers()) {
              const dispose = install()
              if (typeof dispose === 'function') disposers.push(dispose)
            }
            groups.set(name, {
              signature,
              dispose: () => {
                for (const dispose of disposers.reverse()) {
                  try { dispose() } catch (error) { console.error('[oh-my-jing] feature cleanup failed', error) }
                }
              },
            })
          }
        }
        ctx.effect(() => {
          const sync = createPrefsHostSync()
          prefsHost = sync
          sync.start()
          return () => {
            sync.dispose()
            if (prefsHost === sync) prefsHost = null
          }
        }, 'oh-my-jing: prefs host sync')
        ctx.effect(() => {
          const sync = createThemesHostSync()
          themesHost = sync
          sync.start()
          return () => {
            sync.dispose()
            if (themesHost === sync) themesHost = null
          }
        }, 'oh-my-jing: themes host sync')
        ctx.effect(() => {
          const resolveName = (theme) => {
            if (typeof ctx.locale?.resolveText === 'function') return ctx.locale.resolveText(theme.name)
            return localizedThemeName(theme, 'zh')
          }
          themeNameResolver = resolveName
          try { applyFeatures(getPrefs()) } catch (error) { console.error('[oh-my-jing] init failed', error) }
          const unsubscribe = subscribePrefs((next) => {
            try { applyFeatures(next) } catch (error) { console.error('[oh-my-jing] reconcile failed', error) }
            try { themesHost?.onPrefs(next) } catch {}
          })
          const unsubscribeThemes = subscribeThemes(() => {
            try { applyFeatures(getPrefs()) } catch (error) { console.error('[oh-my-jing] theme reconcile failed', error) }
          })
          return () => {
            unsubscribe()
            unsubscribeThemes()
            if (previewTheme !== null) { previewTheme = null; notifyThemes() }
            if (themeNameResolver === resolveName) themeNameResolver = null
            for (const group of groups.values()) group.dispose()
            groups.clear()
            if (paletteDispose !== null) {
              paletteDispose()
              paletteDispose = null
              appliedThemeSig = null
            }
          }
        })
        ctx.effect(() => {
          const onStorage = (event) => {
            if (event.key === null || event.key === PREF_STORAGE_KEY) adoptStoredPrefs()
            if (event.key === THEME_CACHE_KEY) { try { void themesHost?.refreshNow() } catch {} }
          }
          window.addEventListener('storage', onStorage)
          return () => window.removeEventListener('storage', onStorage)
        })

        // Settings page: registered once under settings.section, which the host
        // renders both in the Settings dialog and on the Plugins detail page.
        ctx.effect(() => ctx.locale.register(SETTINGS_NS, THEME_SETTINGS_TEXT))
        if (h !== null) {
          const useMonitorPrefs = () => {
            const [prefs, setPrefs] = React.useState(() => getPrefs())
            React.useEffect(() => subscribePrefs(setPrefs), [])
            return prefs
          }
          const MonitorViewSlot = (props) => {
            const prefs = useMonitorPrefs()
            return h(MonitorView, { ...props, store: monitorStore, journalEnabled: prefs.monitorJournal === true, focusServices: prefs.monitorFocusServices ?? [] })
          }
          const MonitorMiniSlot = (props) => h(MonitorMini, { ...props, store: monitorStore })
          // Master switch: unregister both entries when off so no tab label or
          // mini status remains; the store stops polling once subscribers drop.
          ctx.effect(() => {
            let disposeView = null
            let disposeMini = null
            let enabled = null
            const reconcile = (prefs) => {
              const on = prefs.monitorEnabled === true
              if (on === enabled) return
              enabled = on
              if (disposeView !== null) { disposeView(); disposeView = null }
              if (disposeMini !== null) { disposeMini(); disposeMini = null }
              if (!on) return
              disposeView = ctx.slots.inject('conversation.view', () => ctx.slots.register({
                name: 'conversation.view',
                id: 'oh-my-jing-monitor',
                order: 20,
                locale: MONITOR_NS,
                label: () => monitorT('view.label'),
              }, MonitorViewSlot))
              disposeMini = ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
                name: 'sidebar.footer.action',
                id: 'oh-my-jing-monitor-mini',
                locale: MONITOR_NS,
              }, MonitorMiniSlot))
            }
            reconcile(getPrefs())
            const off = subscribePrefs(reconcile)
            return () => {
              off()
              if (disposeView !== null) disposeView()
              if (disposeMini !== null) disposeMini()
            }
          }, 'oh-my-jing: system monitor slots')

          const t = ctx.locale.bind(SETTINGS_NS)
          const MobileStatsSheet = ({ stats, usage, pressure, breakdown, translate }) => {
            const rows = []
            const dark = typeof document !== 'undefined' && document.body.hasAttribute('data-ds-dark-theme')
            const dockDesign = getActiveDesign().dock
            if (stats !== undefined && stats.steps > 0) {
              rows.push({ key: 'mobileStatTurns', value: String(stats.turns) }, { key: 'mobileStatSteps', value: String(stats.steps) })
              if (stats.decodeMs > 0) {
                const speed = stats.decodeTokens / (stats.decodeMs / 1000)
                const shown = Number.isFinite(speed) ? (speed >= 10 ? Math.round(speed) : Math.round(speed * 10) / 10) : 0
                rows.push({ key: 'mobileStatSpeed', value: `${shown} tok/s`, color: statRampPaint(speed, dockDesign.speedStops, dark).color })
              }
            }
            if (usage !== undefined) {
              const billed = (usage.uncachedInputTokens ?? 0) + (usage.cacheReadTokens ?? 0) + (usage.cacheWriteTokens ?? 0)
              const output = usage.outputTokens ?? 0
              const total = billed + output
              if (total > 0) {
                rows.push({ key: 'mobileStatTokens', value: formatCompactTokenCount(total) })
                if (billed > 0) {
                  const cacheRead = usage.cacheReadTokens ?? 0
                  const cacheText = formatCacheHitPercentExact(cacheRead, billed)
                  const rawPercent = Math.max(0, Math.min(100, cacheRead / billed * 100))
                  rows.push({ key: 'mobileStatCacheHit', value: `${cacheText ?? '0'}%`, color: statRampPaint(rawPercent, dockDesign.cacheHitStops, dark).color })
                }
              }
            }
            if (pressure !== undefined) {
              const used = pressure.projectedTokens ?? pressure.pressureTokens
              if (used !== undefined && pressure.contextWindow !== undefined && pressure.contextWindow > 0) {
                const percent = Math.min(100, Math.round(used / pressure.contextWindow * 100))
                rows.push({ key: 'mobileStatContext', value: `${percent}% (${formatCompactTokenCount(used)} / ${formatCompactTokenCount(pressure.contextWindow)})`, color: contextRampPaint(percent, dark).color })
              }
            }
            if (breakdown !== undefined) {
              const total = (breakdown.systemTokens ?? 0) + (breakdown.toolsTokens ?? 0) + (breakdown.messageTokens ?? 0)
              if (total > 0) {
                const system = `${translate('mobileStatsSystem')} ${formatCompactTokenCount(breakdown.systemTokens ?? 0)}`
                const tools = `${translate('mobileStatsTools')} ${formatCompactTokenCount(breakdown.toolsTokens ?? 0)}`
                const messages = `${translate('mobileStatsMessages')} ${formatCompactTokenCount(breakdown.messageTokens ?? 0)}`
                rows.push({ key: 'mobileStatBreakdown', value: `${system} · ${tools} · ${messages}` })
              }
            }
            if (rows.length === 0) return h('p', { className: 'dsh-jing-sheet-empty' }, translate('mobileStatsEmpty'))
            return h('dl', { className: 'dsh-jing-sheet-stats', 'data-dsh-jing-sheet-stats': '' },
              rows.map((row) => h('div', { key: row.key, className: 'dsh-jing-sheet-stat', 'data-dsh-jing-stat': row.key },
                h('dt', null, translate(row.key)), h('dd', { style: row.color ? { color: row.color } : undefined, 'data-dsh-jing-stat-colored': row.color ? '' : undefined }, row.value))))
          }
          const MobileSheetHostSlot = (props) => {
            const [state, setState] = React.useState(() => mobileSheet.getSnapshot())
            React.useEffect(() => mobileSheet.subscribe(() => setState(mobileSheet.getSnapshot())), [])
            const sheet = state.sheet
            const sheetRef = React.useRef(null)
            const dragRef = React.useRef(null)
            const translate = typeof props.t === 'function' ? props.t : t
            const Portal = typeof props.useDocumentPortal === 'function' ? props.useDocumentPortal() : null
            React.useEffect(() => {
              if (sheet === null) return
              const node = sheetRef.current
              const frame = window.requestAnimationFrame(() => { if (node !== null) node.focus({ preventScroll: true }) })
              const onKeyDown = (event) => {
                if (event.key === 'Escape') {
                  event.preventDefault()
                  event.stopPropagation()
                  mobileSheet.close('escape')
                  return
                }
                if (event.key !== 'Tab' || node === null) return
                const focusable = [...node.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
                  .filter((el) => !el.disabled && el.getAttribute('aria-hidden') !== 'true')
                if (focusable.length === 0) { event.preventDefault(); node.focus({ preventScroll: true }); return }
                const first = focusable[0]
                const last = focusable[focusable.length - 1]
                const active = document.activeElement
                if (event.shiftKey && (active === first || active === node)) { event.preventDefault(); last.focus() }
                else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus() }
              }
              document.addEventListener('keydown', onKeyDown, true)
              return () => {
                window.cancelAnimationFrame(frame)
                document.removeEventListener('keydown', onKeyDown, true)
                dragRef.current = null
                if (node !== null) { node.style.transform = ''; node.style.transition = '' }
              }
            }, [sheet?.id])
            const onDragStart = (event) => {
              if (event.pointerType === 'mouse' && event.button !== 0) return
              if (event.target instanceof Element && event.target.closest('button, a, input, textarea, select, [role="button"]') !== null) return
              const node = sheetRef.current
              if (node === null) return
              dragRef.current = { pointerId: event.pointerId, startY: event.clientY, startTime: performance.now(), dy: 0, lastY: event.clientY, lastTime: performance.now() }
              try { node.setPointerCapture(event.pointerId) } catch {}
            }
            const onDragMove = (event) => {
              const drag = dragRef.current
              if (drag === null || drag.pointerId !== event.pointerId) return
              const dy = Math.max(0, event.clientY - drag.startY)
              drag.dy = dy
              drag.lastY = event.clientY
              drag.lastTime = performance.now()
              const node = sheetRef.current
              if (node !== null) {
                node.style.transition = 'none'
                node.style.transform = `translateY(${Math.round(dy)}px)`
              }
            }
            const onDragEnd = (event) => {
              const drag = dragRef.current
              if (drag === null || drag.pointerId !== event.pointerId) return
              dragRef.current = null
              const node = sheetRef.current
              if (node === null) return
              try { node.releasePointerCapture(event.pointerId) } catch {}
              const height = node.getBoundingClientRect().height || 1
              const elapsed = Math.max(1, performance.now() - drag.startTime)
              const velocity = drag.dy / elapsed
              if (drag.dy > 24 && (drag.dy > height / 3 || velocity > 0.6)) {
                node.style.transform = ''
                node.style.transition = ''
                mobileSheet.close('swipe')
                return
              }
              const reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
              if (reduced) {
                node.style.transition = ''
                node.style.transform = ''
                return
              }
              node.style.transition = 'transform var(--dsh-jing-m-duration-fast) var(--dsh-jing-m-ease-standard)'
              node.style.transform = 'translateY(0px)'
              window.setTimeout(() => { if (node.isConnected) { node.style.transition = ''; node.style.transform = '' } }, 180)
            }
            if (sheet === null) return null
            const content = typeof sheet.content === 'function'
              ? sheet.content({ close: (reason) => mobileSheet.close(reason ?? 'content') })
              : sheet.content
            const triggerRect = sheet.trigger instanceof Element && sheet.trigger.isConnected ? sheet.trigger.getBoundingClientRect() : null
            const viewWidth = typeof window !== 'undefined' ? window.innerWidth : 390
            const sheetWidth = Math.min(viewWidth, 560)
            const sheetLeft = (viewWidth - sheetWidth) / 2
            const originX = triggerRect !== null
              ? Math.min(sheetWidth, Math.max(0, triggerRect.left + triggerRect.width / 2 - sheetLeft))
              : sheetWidth / 2
            const layer = h('div', { className: 'dsh-jing-sheet-layer', 'data-dsh-jing-sheet-layer': '' },
              h('div', {
                className: 'dsh-jing-sheet-backdrop',
                'data-dsh-jing-sheet-backdrop': '',
                onClick: (event) => { if (event.target === event.currentTarget) mobileSheet.close('backdrop') },
              }),
              h('div', { className: 'dsh-jing-sheet-wrap' },
                h('section', {
                  ref: sheetRef,
                  className: `dsh-jing-sheet${sheet.className !== '' ? ` ${sheet.className}` : ''}`,
                  'data-dsh-jing-sheet': '',
                  'data-dsh-jing-sheet-id': sheet.id,
                  role: 'dialog',
                  'aria-modal': 'true',
                  'aria-labelledby': 'dsh-jing-mobile-sheet-title',
                  tabIndex: -1,
                  style: { transformOrigin: `${Math.round(originX)}px 100%` },
                  onPointerMove: onDragMove,
                  onPointerUp: onDragEnd,
                  onPointerCancel: onDragEnd,
                },
                h('div', { className: 'dsh-jing-sheet-grabber', 'aria-hidden': 'true', onPointerDown: onDragStart }),
                h('header', { className: 'dsh-jing-sheet-head', onPointerDown: onDragStart },
                  h('h2', { id: 'dsh-jing-mobile-sheet-title', className: 'dsh-jing-sheet-title' }, sheet.title),
                  h('button', {
                    type: 'button',
                    className: 'dsh-jing-sheet-close',
                    'data-dsh-jing-sheet-close': '',
                    'aria-label': translate('mobileSheetClose'),
                    onClick: () => mobileSheet.close('close-button'),
                  }, h('span', { 'aria-hidden': 'true' }, '×'))),
                h('div', { className: 'dsh-jing-sheet-body', 'data-dsh-jing-sheet-body': '' }, content))))
            return Portal !== null ? h(Portal, null, layer) : layer
          }
          const MobileMoreButtonSlot = (props) => {
            const translate = typeof props.t === 'function' ? props.t : t
            const prefs = useMonitorPrefs()
            const enabled = prefs.themeEnabled !== false
            const phone = typeof props.useMediaQuery === 'function' ? props.useMediaQuery(MOBILE_PHONE_QUERY) : isPhoneViewport()
            const stats = props.useProjection('sessionStats')
            const usage = props.useProjection('tokenUsage')
            const pressure = props.useProjection('contextPressure')
            const breakdown = props.useProjection('contextBreakdown')
            const content = h(MobileStatsSheet, { stats, usage, pressure, breakdown, translate })
            React.useEffect(() => {
              const snapshot = mobileSheet.getSnapshot()
              if (snapshot.sheet?.id === 'oh-my-jing-more' && snapshot.sheet.owner === 'oh-my-jing-more') {
                mobileSheet.update({ content })
              }
            }, [stats, usage, pressure, breakdown, translate])
            if (!enabled || !phone) return null
            return h('button', {
              type: 'button',
              className: 'dsh-jing-mobile-more',
              'data-dsh-jing-mobile-more': '',
              'aria-label': translate('mobileMoreAria'),
              'aria-haspopup': 'dialog',
              onClick: (event) => {
                mobileSheet.open({
                  id: 'oh-my-jing-more',
                  owner: 'oh-my-jing-more',
                  title: translate('mobileStatsTitle'),
                  trigger: event.currentTarget,
                  content,
                })
              },
            }, h('span', { 'aria-hidden': 'true' }, '⋯'))
          }
          ctx.slots.inject('shell.overlay', () => ctx.slots.register({
            name: 'shell.overlay',
            id: 'oh-my-jing-mobile-sheet',
            order: 90,
            locale: SETTINGS_NS,
          }, MobileSheetHostSlot))
          ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
            name: 'conversation.input.left',
            id: 'oh-my-jing-mobile-more',
            order: 10,
            locale: SETTINGS_NS,
          }, MobileMoreButtonSlot))
          const SettingsNavIcon = ({ size = 16 }) => h('svg', {
            className: 'dsh-jing-settings-nav-icon',
            width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true',
          },
            h('path', {
              d: 'M12.2 14.6c-2.4-2.3-3.9-4.8-4.7-7.6 2.1.7 3.8 1.9 5.1 3.5.9-2.1 1.4-4.2 1.5-6.3 1.5 2.4 2.1 5 1.8 7.8-.6 1.1-1.8 2-3.7 2.6Z',
              fill: 'currentColor',
              transform: 'translate(12 15) scale(1.75 1.45) translate(-12 -14.6)',
            }),
            h('path', {
              d: 'M3.4 18.8c2.1-.9 4.1-.9 6.2 0s4.1.9 6.2 0 4.1-.9 6.2 0',
              stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round',
            }),
            h('circle', { cx: 6.2, cy: 14, r: 1.2, fill: 'currentColor' }),
            h('circle', { cx: 18.3, cy: 14.8, r: 0.9, fill: 'currentColor' }))
          ctx.slots.inject('settings.section', () => ctx.slots.register({
            name: 'settings.section',
            id: 'oh-my-jing',
            order: 35,
            label: () => t('nav'),
            locale: SETTINGS_NS,
          }, SettingsSection))
          ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
            name: 'settings.section.icon',
            id: 'oh-my-jing',
            order: 35,
            label: () => t('nav'),
            locale: SETTINGS_NS,
          }, SettingsNavIcon))
        }
      },
    }
  },
})
