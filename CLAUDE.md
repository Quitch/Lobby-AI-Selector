# CLAUDE.md

## What this is

Lobby AI Selector is a client mod for Planetary Annihilation: TITANS. In the `new_game`
lobby, the host picks an AI for each AI slot, then a personality or difficulty from that
AI's own list. There is no build step, only lint and tests.

`docs/design.md` explains how a slot's AI is worked out, and why the mod has its own
dropdown binding. Read it before you change either.

The base game install (a `media` folder under Steam's `.../Planetary Annihilation
Titans/`) is not part of this repo. If it is set up as an additional workspace root, its
own `CLAUDE.md` identifies it. Treat it as read-only reference. Never edit anything there.

## Constraints

This mod supports only PA's CEF interface (Chromium 150). It has no fallback for the
older Coherent interface (Chromium 40), even where a game build still offers it, so the
ES5 rules in other PA mods do not apply here.

- Shipped `ui/**` may use ES2026 and nothing later, which `eslint.config.mjs` enforces. A
  parse error takes out the whole script, not the line.
- A top-level `let`, `const` or `class` is banned. Every script in a scene shares one
  global scope, so a name another script also declares is a SyntaxError. Wrap each script
  in a function.
- lodash is 3.9.3, so v4 names are absent. Prefer the native method where there is one.
- CSS is checked against `chrome 150` by `stylelint.config.mjs`. Beat stock styles by
  specificity, not `!important`.

## Comments

The code carries comments only where the code itself cannot explain something: base-game
or engine behaviour, a bug workaround, a dependency outside the mod, or a counter-intuitive
ordering.

## Verifying a change

`npm run verify` is the pre-submit gate and is what CI runs: `lint:js`, `lint:css`,
`lint:md`, `format:check`, `validate:json`, `test:coverage` (80% line floor on the
`*_core.js` files, which hold logic with no DOM or engine access).

SonarCloud runs from CI (`.github/workflows/build.yml`), not by automatic analysis.

Nothing here starts PA. Every behavioural claim needs the game loaded with the mod
enabled.
