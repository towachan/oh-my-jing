// Theme preset: Deep Sapphire (deepseek).
// Edit this file, then run `node scripts/build-client.mjs` to inline the config into client.js.
export default {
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
}
