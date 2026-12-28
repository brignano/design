# ADR-0030 — The docs site says it plainly first, and wears a look

**Status:** accepted · 2026-12-28 · #184
**Replaces:** the part of #214 that kept the docs site in the house look

## Context

design.brignano.io was built for someone who already knows what a token is. The
home page was a list of 45 cards, a part's page opened on a table of states,
and most people left. Anthony wants someone technical and someone who isn't to
both step through it and get the detail they need. He tried a mockup of this
and asked for three more things: change the look from any page, find every part
easily, and no text spilling out when you make your own look.

## Decision

- **The home page does the job in front of you.** Tap a product and the whole
  site wears its theme. "Make yours" runs the real generator
  (`scripts/theme.mjs`) in the browser, with the same contrast floors.
- **The look follows you.** It is kept from page to page, and a Look button in
  the bar changes it anywhere. The product page demos keep their own look.
- **A part's page is two parts.** First its everyday name, one plain line and
  one live sample. Then everything it had before, folded into "The technical
  part", which stays open on every page once opened.
- **One list, one next step.** `parts.html` lists every part, each with its own
  sample, written from the pages by `npm run search-index`. Every page ends in
  one next step, so none is a dead end.
- **The house look is kept where it is the subject:** `.ds-house` on the colour
  and type pages, the brignano.io theme page and the first cell of a comparison.

## Consequences

- A new part needs a plain line and a sample before its reference, and
  `npm run check` fails without them.
- What is folded is still checked: CI opens those pages with `?tech=1`.
- The menu drawer is gone. On a phone, Parts is the menu.
- Two scripts from `scripts/` are now served by the site (`.assetsignore`).
- Links to the old home page's sections go to `parts.html`.
