// Theme preset: Nocturne Blue (nocturne).
// Edit this file, then run `node scripts/build-client.mjs` to inline the config into client.js.
export default {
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
