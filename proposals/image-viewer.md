Status: accepted · Tracking issue: #258 · Rollout: brignano/driftwood#252, brignano/breakeven#51

# Image viewer: a picture opens full screen to zoom and move

## Why

Docs pictures are drawn at the width of the text column. Driftwood's request
flow is 2,564px wide and shown at 666px on a laptop and 360px on a phone, so
its labels can't be read, and there is no way to enlarge it. Breakeven's
screenshots have the same problem on a phone.

## Approved wireframe

https://claude.ai/artifact/GuJT7iWrjp91thNCGu9owE, a working preview on real
Driftwood and Breakeven pictures, approved 2026-12-22.

- An Enlarge button under the picture; pressing the picture does the same.
- Scroll or pinch zooms about the pointer, drag moves, double click zooms in
  and back out. Buttons and keys do the same.
- Esc, Close or a press outside the picture closes it.
- Every picture opens whole and fitted to the window, and stays fitted when the
  window changes size. A small SVG grows to fill it; a small screenshot stays at
  its own size, where it is sharp. The wireframe opened a wide diagram zoomed in on a
  phone; Anthony tried it and asked for fit first (2026-12-22).

## What ships

`image-viewer.mjs` (the one browser script in the package, ADR-0027), its CSS
in `components.css`, the `maximize-2` icon and a preview page. A site opts in
with `zoomable(images)`. It arrives in the next release; each site then picks
it up in its own PR.

## Rejected

- **Each site writes its own.** The gestures are easy to get wrong in different
  ways in each repo.
- **A lightbox package.** A dependency for about 200 lines, with its own look
  to restyle.
- **A button on the picture's corner.** It hid part of a screenshot on a phone.
- **Sharing Driftwood's diagram viewer.** It moves an inline SVG's `viewBox` and
  selects parts of the diagram, so it can't open an image file.
