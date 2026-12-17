# ADR-0026 — The platform shell is the app shell plus a bar, and pages cross-fade

**Status:** accepted · 2026-12-17 · #226

## Context

The homelab's own pages (Home, Work, Ideas, Architecture, Status) need one
frame. The app shell (#68) already has a side rail that collapses to icons
and a phone sheet. The wireframe approved on 2026-12-16 asks for a page-name
drop-down on phones instead of a menu button, apps behind a grid icon, and a
cross-fade between pages.

## Decision

- The platform shell is a modifier on the app shell (`.app-shell.platform-shell`),
  not a second layout. Widths, the rail, its tooltips and the detail panel stay
  the app shell's.
- On a phone the page's name in the bar opens the same `<nav>` as the rail,
  as a drop-down under the bar. One list of pages, not two.
- Third-party apps are a popover behind a grid button, a grid of tiles that
  open in a new tab with the external-link icon. They never enter the rail.
- `templates/platform-shell.css` turns on cross-document view transitions.
  The bar and rail are named only when the shell is a direct child of
  `<body>`, so a docs page with several shells doesn't break the transition.
  Their old snapshot is hidden and nothing animates, so they stay put; the
  page cross-fades over `--duration`, and not at all under reduced motion.
- It is for internal, first-party tools only. Public sites keep their header.

## Consequences

- Every page that uses it must be on one origin for the fade to work.
- Speculation rules (prerender on hover) are each page's markup, not CSS.
- The bar's height is 57px where `anchor()` isn't supported; a product that
  changes the bar's height there must move the drop-down too.
