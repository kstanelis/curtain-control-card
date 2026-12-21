# Curtain Control Card

A Home Assistant dashboard card that controls 1–8 curtains (`cover` entities) with vertical
sliders, built for wall panels such as the Shelly Wall Display X2.

![Pill and fabric styles, light theme](docs/images/main-light.png)
![Pill and fabric styles, dark theme](docs/images/main-dark.png)

## Why

Wall panels need big, direct controls. Each curtain gets its own slider: tap anywhere on it to
jump to that position, or drag. The card sends exactly one `cover.set_cover_position` when you
let go, never a stream of commands, and the page never scrolls while you drag. Open, stop and
close buttons sit under every slider.

## Install

**HACS (custom repository):** HACS → ⋮ → Custom repositories → add this repository's URL with
type _Dashboard_, then install **Curtain Control Card** and reload the browser.

**Home Assistant Marketplace (2026.11+):** once listed, install it from the Marketplace like any
other dashboard card.

**Manual:** download `curtain-control-card.js` from the latest release into
`<config>/www/`, then add it under Settings → Dashboards → ⋮ → Resources as
`/local/curtain-control-card.js` (JavaScript module).

Then add the card from the dashboard editor ("Curtain control") or in YAML.

## Configuration

```yaml
type: custom:curtain-control-card
entities:
  - cover.living_left
  - entity: cover.living_right
    name: Right
  - entity: cover.bedroom
    invert: true
style: fabric
theme: auto
height: 360px
```

| Key        | Values                                                | Default                    |
| ---------- | ----------------------------------------------------- | -------------------------- |
| `entities` | 1–8 cover ids, or `{ entity, name, invert }`          | required                   |
| `style`    | `pill` or `fabric`                                    | `pill`                     |
| `theme`    | `auto` (follow the HA theme), `light` or `dark`       | `auto`                     |
| `height`   | any CSS length; a plain number means px. Masonry only | `360px`                    |
| `accent`   | any CSS colour                                        | the theme's primary colour |

In Sections dashboards the card fills its grid cell and `height` is ignored. Narrow cards wrap
the curtains into two rows. Everything is also editable in the visual editor.

### A curtain that runs the other way

If one motor is mounted the other way round, so Home Assistant shows it open when it is closed,
set `invert: true` on that entity, or switch on **Invert direction** for it in the visual editor.
The card then mirrors it: the position (30 % reads as 70 %), the open and closed states, the
moving arrow, and the Open and Close buttons. Only this card changes; the rest of Home Assistant
(the entity's own dialog, automations, voice) still sees the entity as it reports itself. If your
integration can reverse the motor, prefer that.

## Compatibility

Tested automatically against real Home Assistant in Docker (`npm run e2e`, see below):

| Home Assistant | Masonry | Sections | Themes (light, dark, custom) | Visual editor | Shelly emulation |
| -------------- | ------- | -------- | ---------------------------- | ------------- | ---------------- |
| 2024.8.0 (min) | ✓       | ✓        | ✓                            | ✓             | ✓                |
| 2026.11.2      | ✓       | ✓        | ✓                            | ✓             | ✓                |

The Shelly checks emulate the panel (960 × 480 at 1.5x, touch, its WebView user agent, and an engine
without `color-mix()`).

### Shelly Wall Display X2

Checked on the device on 2026-12-20 (Shelly app 2.8.7, Chromium 128 WebView on Android 8.1; the
card sees 960 × 480 CSS px at 1.5x):

| Check                 | Result                                                     |
| --------------------- | ---------------------------------------------------------- |
| Colours (`color-mix`) | ✓                                                          |
| Tap on a slider       | ✓ sets that position                                       |
| Open, stop, close     | ✓                                                          |
| 4 curtains            | ✓ one row in a Masonry column                              |
| 8 curtains            | ✓ wraps into 2 rows of 4                                   |
| Drag                  | ✗ the value follows the finger, then snaps back; see below |
| Speed                 | the slider follows the finger with a slight lag            |

**Dragging does not work on the Shelly Wall Display.** The Shelly app cancels any touch that
travels more than a few pixels, so the card never sees the finger lift and, as for every cancelled
touch, sends nothing. The card cannot prevent it, and other owners report the same for Home
Assistant's own sliders on this panel. Tap the slider where you want the curtain, or use the
buttons. Dragging works in ordinary browsers; the end-to-end tests cover it.

## Development

```sh
npm install
npm run check   # lint, types, unit tests with coverage
npm run build   # dist/curtain-control-card.js
npm run dev     # rebuild on change; harness in dev/ (see dev/README.md)
```

End-to-end tests against real Home Assistant (needs Docker):

```sh
npx playwright install chromium   # once
npm run build
npm run ha:up -- 2024.8.0 8124
npm run ha:up -- stable 8125
npm run e2e
npm run ha:down
```

`ha:up` starts a fresh instance with the demo covers from `dev/`, and the test setup onboards it
headlessly. Point the tests elsewhere with
`HA_TARGETS="<version>=<url>,…"`.

## License

MIT

## Security notes

- `overrides` pins `minimatch` ≥ 11.0.10 under `@typescript-eslint/typescript-estree` and `eslint` for
  [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) and
  [GHSA-3924-r96c-gp9w](https://github.com/advisories/GHSA-3924-r96c-gp9w) (dev dependency only).
- The bundle is built with esbuild instead of Rollup because `@rollup/plugin-node-resolve`
  depends on `deepmerge`, which has an unpatched advisory
  ([GHSA-gcqx-w48m-w2h4](https://github.com/advisories/GHSA-gcqx-w48m-w2h4)).
