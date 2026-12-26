// Theme preset: Celestial Violet (gemini).
// Edit this file, then run `node scripts/build-client.mjs` to inline the config into client.js.
export default {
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
}
