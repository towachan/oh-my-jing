// Central theme configuration — single source of truth for palettes, light/dark
// base colours, typography presets and theme-specific style variables.
// After editing, run `node scripts/build-client.mjs` to inline it into client.js.
// `scripts/build-client.mjs --check` verifies client.js is in sync.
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
    {
      "id": "deepseek",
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
      "id": "gemini",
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
      "id": "kimi",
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
}
