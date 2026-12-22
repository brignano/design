# ADR-0027 — The image viewer ships its script

**Status:** accepted · 2026-12-22 · #258

## Context

Docs pictures were drawn too small to read: a 2,564px diagram at 666px on a
laptop and 360px on a phone, with no way to enlarge it. Driftwood and Breakeven
both need the fix. Until now design shipped no JS: a preview page documented the
contract and each product wrote the script (DESIGN.md §14).

That works for a menu's arrow keys. A viewer that zooms about the pointer, takes
a pinch on a phone and on two kinds of trackpad, and keeps the picture on screen
is about 200 lines that are easy to get wrong differently in each repo.

## Decision

- Design ships one browser script, `image-viewer.mjs`: an ES module with no
  dependencies and no build, so a static page can copy it like the CSS.
- Importing it does nothing. `zoomable(images)` opts pictures in.
- The CSS is in `components.css` like every other component.
- The Enlarge button sits under the picture. On a corner of it, the button hid
  part of a screenshot at phone width.
- Scroll zooms rather than pans, as in Driftwood's own diagram viewer.
- That viewer's code is not shared: it moves the `viewBox` of an inline SVG and
  is tied to selecting parts of the diagram, so it can't open an image file.

## Consequences

- "Design ships no JS" now has one exception. A second script needs its own
  record: the test is that the behaviour is the component, not a few keys on it.
- A page that copies files takes the script and `components.css` from the same
  release.
- `scripts/image-viewer-check.mjs` drives it in a browser in CI. It covers
  Chrome only, so Safari's trackpad pinch is checked by hand.
