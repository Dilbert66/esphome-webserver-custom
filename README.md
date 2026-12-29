# Alarm keypad web pages

The web pages for the `web_keypad` component in [esphome-components](https://github.com/Dilbert66/esphome-components). They show an alarm keypad for each partition, the device's entities and its log. This is a customised version of [esphome-webserver](https://github.com/esphome/esphome-webserver).

| Page | Keypad | Source | Published as |
|---|---|---|---|
| `general` | Configurable keypad, used for Vista panels | `src/esp-keypad.ts` | `www_v3.js` |
| `dsc` | DSC keypad | `src/dsc-keypad.ts` | `www_v3_dsc.js` |
| `vista` | Older Vista design, not published | `src/vista-keypad.ts` | `www_v3_vista.js` |
| `v2` | Older page, a separate codebase (see [v2/README.md](v2/README.md)) | `v2/src/` | `www.js` |

You don't need this repository to use the pages. They are published at https://dilbert66.github.io/js_files/, and `web_keypad` uses them from there. See the esphome-components README for the settings.

## Build

You need Node.js 18 (14 also works). With [nvm](https://github.com/nvm-sh/nvm), run these in this folder. They read the version from `.nvmrc`:

```
nvm install   # only the first time
nvm use       # in each new terminal
```

Then install the packages and build:

```
npm ci
npm run build
```

This builds the `general` and `dsc` pages into `_static/`, and copies them to `~/dev/dilbert66.github.io/js_files`. Commit and push that repository to publish them. If your copy is somewhere else, set `JS_FILES_DIR`:

```
JS_FILES_DIR=/path/to/js_files npm run build
```

To build one page, use `npm run build:general`, `npm run build:dsc` or `npm run build:vista`. The `vista` page is only copied if you also run `npm run deploy:vista`.

The older `v2` page (`www.js`, served for `version: 2`) is a separate, frozen codebase in [`v2/`](v2/). Build it with `npm run build:v2`; it is **not** copied to the website unless you run `npm run deploy:v2`. See [v2/README.md](v2/README.md) for an important caveat about reproducing the published page.

To build without copying anything:

```
KEYPAD=dsc npx vite build
```

## Try your changes

This starts a development server on http://localhost:5001 that reloads the page as you edit. It gets its data from a real device:

```
PROXY_TARGET=mydevice.local npm run dev:dsc
```

Use `dev:general` or `dev:vista` for the other pages. The devices used without `PROXY_TARGET` are listed at the top of `vite.config.ts`. **The keypad controls the real panel**, so the keys you press are sent to it.

## Add a keypad

1. Create `src/my-keypad.ts`. It must define the `esp-keypad` element, like the other keypads do. Extend `AlarmKeypad` from `src/alarm-keypad.ts`: it handles the layout, the values from the device, the display and sending keys.
2. Add it to `keypads` at the top of `vite.config.ts`.
3. Add its `build:`, `dev:` and `deploy:` commands to `package.json`, and its file name to `scripts/deploy.sh`.

Everything else in `src/` is shared by all pages.

## License

MIT, see [LICENSE](LICENSE).
