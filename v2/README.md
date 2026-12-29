# The version 2 page (`www.js`)

This folder builds the older **version 2** web page, published as `www.js`. It is a
separate, frozen codebase from the keypad pages in `../src` and shares none of their files.
The `web_keypad` component serves it only when a configuration sets `version: 2`; the
default is now `version: 3`.

## Build

From the repository root:

```
npm run build:v2      # builds to _static/v2/www.js, does NOT copy to the website
npm run deploy:v2     # copies _static/v2/www.js to the website folder as www.js
npm run dev:v2        # development server; PROXY_TARGET=mydevice.local npm run dev:v2
```

Unlike `build:general` and `build:dsc`, `build:v2` does **not** copy to the website, so a
routine build can never overwrite the live page by accident. Run `deploy:v2` on purpose.

## Caveat: a rebuild does not reproduce the published page byte-for-byte

The `www.js` currently published on the website was edited by hand after it was last built,
and those edits were never committed. A fresh build from this source differs from the
published file in three small, cosmetic ways. **Publishing a rebuild would revert them**
unless you re-apply them first:

1. **Haptic feedback:** the published page buzzes for 5 ms on a key press; this source uses
   50 ms (`_vibration_duration`).
2. **Key-press refresh:** the published page calls `this.requestUpdate()` after a key press,
   just before `sendKey`. This source does not.
3. **Button ripple:** the published page uses `opacity:.64` for the pressed-button ripple;
   this source uses `opacity:.16`.

If you want a rebuild to match (or deliberately supersede) the live page, apply these three
changes to the source first. Otherwise, leave the published `www.js` as it is and avoid
`deploy:v2`.
