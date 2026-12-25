# Third-party notices

`oh-my-jing` is an independent, from-scratch DSH web-GUI skin. Its architecture,
feature list and chat-area motion behaviour were built with the following
projects as references; no non-MIT assets from them are bundled here.

## dsh-claude-style

- Source: <https://github.com/Nwflower/dsh-claude-style>
- License: MIT License, Copyright (c) 2026 Nwflower
- Use here: architecture, feature planning and behaviour reference for the
  chat-area animations (chat-fold, chat-follow, chat-reveal, chat-send,
  chat-wait, chat-anchor), and the local mascot-pack model (pack manifest/
  actions/mappings validation, scene names, sprite geometry/frame state
  machine, import limits). Behaviour and code were re-implemented in this
  repository; the MIT copyright and permission notice are retained here.
- Excluded from this project: the reference's Sodium rendering engine
  (PolyForm Shield), Anthropic fonts, Clawd/Deepy/whale-girl artwork, Gemini
  preview images and index (CC BY-NC-SA 4.0), and brand/vendor graphics.
- Mascot artwork is not bundled: users may import their own local packs
  (including aboutme-pets packs). aboutme-pets states that its `pets/dsh`
  assets forbid commercial use and require upstream attribution for public
  derivative works, while its other packs inherit `lokicorvus/crosspet`
  artwork under CC BY-NC-SA 4.0. Those terms are not MIT and are not applied
  by this package; importers are responsible for keeping their packs'
  LICENSE and source terms.

## dsh-chat-ux

- License: MIT License, Copyright (c) 2026 Alm
- Use here: chat-fold, chat-reveal, chat-send and chat-follow behaviours
  originate from dsh-chat-ux (noted by dsh-claude-style as their upstream);
  this project re-implemented them and keeps this acknowledgement.

## Transitions.dev

- Copyright (c) 2026 Jakub Antalik / Transitions.dev
- License: Transitions.dev License (free to use and modify in products; not
  for repackaging the library itself as a competing motion library).
- Use here: motion patterns for wording state swaps and digit rolling are
  modelled after the public transitions.dev examples; no library code is
  repackaged.
