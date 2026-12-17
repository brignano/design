Status: accepted · Tracking issue: #226 · Rollout: brignano/homelab#461

# Platform shell: one frame around the homelab's own pages

## Why

Work and Ideas already feel like one product: same bar, same origin, a
cross-fade between them. Home, the nightly repo map and a status page each
have their own header, so moving between them feels like leaving one site for
another. The shell becomes a design-system part so every first-party page,
and any future internal tool, uses the same one.

## Approved wireframe

https://claude.ai/artifact/1MmubUv9Vr3Tg9rtUYMDpA (phone 390px and desktop
1280px), approved 2026-12-16. Its decisions are in #226 and kept here:

- Desktop: a thin bar (brand, page name, page actions, app-grid button) and a
  left side rail of pages that collapses to icons. Architecture collapses it.
- Phone: tap the page name in the bar to drop the pages down.
- Third-party apps only behind the app-grid button (and Home's tiles), never in
  the rail, never reskinned, each in a new tab.
- One origin: `home.<domain>/`, `/work`, `/ideas`, `/architecture`, `/status`.
- "Map" is renamed Architecture. Life stays out.

## What ships

`templates/platform-shell.css`, layered on `templates/app-shell.css` (rail,
collapse, tooltips). It adds the bar's crumb and phone page button, the phone
drop-down (the same `<nav>` opened as a popover), the apps popover, and the
cross-document view transition with the bar and rail held still. Docs page
`previews/platform-shell.html`; two-page demo `previews/platform-shell/`.
Five Lucide icons join the set: layout-grid, list-todo, lightbulb, workflow,
activity. See ADR-0026.

## Out of scope

Rolling it out (homelab#461), shared sign-in, a ⌘K palette.
