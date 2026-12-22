# ADR-0027 — Every listed project has its own mark

**Status:** accepted · 2026-12-22 · #260
**Extends:** ADR-0014, ADR-0018 (whose "unmarked products stay amber" it narrows)

## Context

brignano.io/projects lists ten projects. Three had a mark, so the other seven
drew in the family amber, which is also the hue of the "beta" pill beside
them. Anthony read it as the same orange everywhere, most of all in the
section on how the work gets made. He picked a colour for every tile over
colouring the products and leaving the setup tiles grey.

## Decision

- Six more marks: `blue`, `green`, `brick`, `plum`, `olive` and a neutral
  `slate`. Each is a full family (the mark, its fills and its surface), so
  `data-mark` behaves the same for every name. DESIGN.md §3 lists who has which.
- A project gets a mark when it is listed beside the others, not only when it
  has a product page. Homelab keeps the amber.
- The contract doesn't change: a mark inks graphics and a stage, and fills
  only on a product page.
- Fills are as light as a white label allows, by the ADR-0017 method.

## Consequences

- Blue, green and brick sit near cobalt, forest and rust. That is safe only
  while state keeps its own tokens and its word.
- Ten is the practical limit. An eleventh project shares amber or retires a
  hue; it doesn't get a near-duplicate.
- Standby, Breakeven and HostStats can set their mark on their own pages, one
  issue per repo.
