# Shelly Wall Display check

The automated suite (`npm run e2e`) already proves the card's behaviour on HA 2024.8 and the
latest release, including a Shelly emulation (960 × 480 at 1.5x, touch, the panel's WebView user
agent) and one check of the colours with `color-mix()` switched off. This checklist covers only
what emulation cannot prove.

## 1. Install the test build

1. Copy `dist/curtain-control-card.js` (from `npm run build`) and `dev/shelly-check.html` to
   `<config>/www/` on your Home Assistant.
2. Settings → Dashboards → ⋮ → Resources → Add: `/local/curtain-control-card.js?v=1`,
   JavaScript module. Bump `?v=` whenever you copy a new build.
3. Create a new dashboard, open it, then ⋮ → Edit dashboard → ⋮ → Raw configuration editor.
   Replace everything with this YAML (your curtain ids instead of `cover.curtain_*`) and save:

```yaml
views:
  - title: Curtains
    path: curtains
    cards:
      - type: custom:curtain-control-card
        entities: [cover.curtain_1, cover.curtain_2, cover.curtain_3, cover.curtain_4]
      - type: custom:curtain-control-card
        style: fabric
        entities: [cover.curtain_1, cover.curtain_2, cover.curtain_3, cover.curtain_4]
  - title: Eight
    path: eight
    cards:
      # Repeat ids if you have fewer than 8 curtains; the card allows it.
      - type: custom:curtain-control-card
        entities:
          [
            cover.curtain_1,
            cover.curtain_2,
            cover.curtain_3,
            cover.curtain_4,
            cover.curtain_1,
            cover.curtain_2,
            cover.curtain_3,
            cover.curtain_4,
          ]
  - title: Panel check
    path: check
    type: panel # the page fills the screen
    cards:
      - type: iframe # "Webpage" card in the card picker
        url: /local/shelly-check.html
```

4. On the Shelly, open that dashboard. If the card doesn't appear, restart the Shelly's HA app (or
   the display) so it drops its cache.

## 2. Check on the panel

| #   | Check               | How                                                                                                                                                                                                                                                                                                                       | Result |
| --- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 1   | WebView engine      | Open **Panel check** and send all its values. Chromium below 111 means the card uses its fallback colours.                                                                                                                                                                                                                |        |
| 2   | Colours             | On **Curtains**, both cards look like the screenshots in the README (no missing track or button backgrounds, readable % text).                                                                                                                                                                                            |        |
| 3   | Screen-switch swipe | Swipe sideways starting **on a slider**, then **off the card**. Write down whether the Shelly switches screens in each case. The card stops the page from scrolling, but it may not be able to stop a swipe the Shelly handles itself; if a slider swipe switches screens, we decide together whether that is acceptable. |        |
| 4   | Vertical drag       | Drag a slider up and down, slowly and fast: the page does not scroll, the value follows your finger, and the curtain moves once you let go.                                                                                                                                                                               |        |
| 5   | Tap                 | Tap the middle of a slider: the curtain goes to about 50 %.                                                                                                                                                                                                                                                               |        |
| 6   | Speed               | The slider follows your finger without visible lag; opening the dashboard takes no longer than other cards.                                                                                                                                                                                                               |        |
| 7   | Fit                 | The cards fit the screen the way you want on your real dashboard (height, columns).                                                                                                                                                                                                                                       |        |
| 8   | Eight curtains      | On **Eight**: the card wraps into 2 rows of 4. Is 2 × 4 what you want, or one row of 8 thinner sliders?                                                                                                                                                                                                                   |        |
| 9   | Moving indicator    | Start a curtain from its own remote/app: the arrow appears until it stops. It pulses, unless Panel check says reduced motion is preferred; then it stays still by design.                                                                                                                                                 |        |

Send back the filled **Result** column (and the Panel check values from row 1). Anything that
fails gets a fix on its own branch, test first; your decisions go into the spec with the date.

## 3. Clean up

Remove the resource and the test dashboard when done. The released version is installed through
HACS instead (see the README).
