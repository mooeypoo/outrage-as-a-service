# Content roadmap

Follow-ups agreed during the sentence-building brainstorm (2026-12-11). Options A–C
(template overhaul, feuds-as-backbone, body pools) are implemented for **tech** —
see [ADR 0001](./adr/0001-rage-bait-content-system.md). The items below are planned, not started.

## 1. Port the new system to the other five categories — ✅ done (2026-12-11)

All six categories now have joke-carrying templates, per-statement `heat`, and `body.sub`/`body.pools`:

- **design**: full template rewrite (8 flat → 17 joke-carrying frames), design-discourse body voice.
- **workplace**: generational items (Gen Z/Millennials/Boomers) and feuds replaced with chosen archetypes (New Hires, Productivity Gurus, Micromanagers, Thought Leaders) per the [guidelines](./content-guidelines.md) — generations are demographics, not opinions. Statements 8 → 15, corporate-memo body voice.
- **food**: statements 8 → 13, recipe-comment-section body voice.
- **marketing**: templates were already strong; added `heat` and LinkedIn-guru body voice.
- **comms**: templates were already strong; added `heat` and PR-department body voice.

Authoring gotcha discovered while porting: subheadline/body tokens receive *any* slot value,
including people-groups — phrase around it ("Team {1}…" rather than "{1} loyalists…").

## 2. Option D — Recurring fake personas — ✅ done (2026-12-11)

Each category's `items.json` now defines five named fictional personas (name + title) and a set of
byline desk names (`authors`). Bylines draw from both; body quote templates can use `{persona}`
(seeded per story, byline author excluded so nobody quotes themselves). Engine support lives in
`src/lib/body.js` (`personaLabel`, `{persona}` token) and `HomePage.vue` (`authorPool`, `quotePersonas`).

Possible refinements later: persona catchphrases/voice fields, personas appearing in related-story
bylines, cross-category cameos.

## 3. Option E — Discourse-move decorators — ✅ done (2026-12-11)

Each category's `statements.json` defines `decorators.prefix`/`decorators.suffix` framing devices
("HOT TAKE:", "Experts hate this.", "A thread. 🧵 (1/47)"). A seeded roll (`DECORATE_CHANCE` = 0.25
in `src/lib/decorators.js`) wraps the headline; templates that already open with a device or end in
engagement bait are automatically exempt, so framing never stacks. Suffixes are standalone sentences
so they read cleanly after any headline.

## 4. Deeper category revamps (planned, not scheduled)

The port gave every category the new machinery, but depth varies — tech got the full treatment
(21 templates, 18 feuds, 5 coherent types, 7 quote templates), the others got lighter passes.
A dedicated editorial pass per category, one at a time:

- **design**: ✅ done 2026-12-11 — `style` split into `aesthetic` / `typography` / `pattern`, new items
  (Papyrus, Cookie Banners, Infinite Scroll…), feuds 10 → 14 (Comic Sans vs. Papyrus, Infinite Scroll
  vs. Pagination, Clients vs. Canva), statements re-slotted and number-agreement audited, +2 new
  templates (d18, d19).
- **workplace**: ✅ done 2026-12-11 — current-era practices (AI Meeting Note-Takers, Async-First
  Communication, Meeting-Free Fridays), new perks and feuds (Async vs. Standups, Mandatory Fun
  Retreats vs. Unlimited PTO), number-agreement audit (w2/w3/w7), +2 statements (w16, w17).
- **food**: ✅ done 2026-12-11 — breakfast wars (Pancakes vs. Waffles, Decaf vs. Baristas,
  Gluten-Free Everything), number-agreement audit (f1/f2/f3/f9/f12). Guardrail held: jokes stay on
  the dish, never regional/national identity.
- **marketing / comms**: ✅ first pass 2026-12-11 — +2 statements each (m17/m18, c17/c18). Item pools
  were already deep; grow feud lists opportunistically.
- **all categories**: grow body pools over time (4 templates per pool today) so frequent visitors
  don't see repeated paragraphs; add more personas and quote templates as voices develop.

## 5. New category candidates (planned, not scheduled)

What makes a good category: instantly recognizable holy wars, genuinely low stakes, a distinct
body-pool voice, and no demographic fault lines (see [guidelines](./content-guidelines.md)).
Follow the README's "Adding a new category" checklist plus body pools, personas, and decorators.

- **Product Management** — ✅ added 2026-12-11 as the `product` category: `people`/`artifact`/`ritual`/`buzz`
  types, 12 feuds (Roadmaps vs. The Pivot, Being Data-Driven vs. The HiPPO, Actual Users vs. User
  Personas…), 19 statements, roadmap-review-theater body pools, five personas (Roadmap Randy,
  Mila Stone, Agatha Backlog…), and decorators.
- **Coffee** — espresso purists vs. pod people, pour-over rituals, oat milk crossover with food.
  Could stay a food sub-theme; standalone only if it earns its own voice.
- **Music gear / audio** — vinyl vs. streaming, audiophile cable discourse. Low stakes, huge passion.
- **Cars** — EV vs. gas edges toward politics; manual vs. automatic is the safe, funny core.
  Needs care in feud selection.

## 6. Smaller ideas (unscheduled backlog)

- **Per-story social unfurls**: GitHub Pages serves one static `index.html`, so link previews are
  generic. Moving to hosting with edge functions (Cloudflare Pages / Netlify / Vercel) would allow
  rendering the actual generated headline — and even a per-story OG image with the outrage meter —
  into the unfurl, since every story is deterministic from its URL params. Keep the parody label in
  any dynamic og:title (e.g. "… — Outrage as a Service (parody)").
- **Client-side share card**: a "download share image" button rendering the story (headline, meter,
  branding) to a PNG the user attaches manually — works on GitHub Pages today.

- ~~**Year reference** hardcoded in t1~~ — ✅ done 2026-12-11: templates may use `{year}`, rendered as
  the current year (`src/lib/renderTemplate.js`).
- ~~**Related stories** could prefer high-heat feuds~~ — ✅ done 2026-12-11: feud placement is now
  heat-weighted everywhere (`pickItemKeys` in `src/lib/outrage.js`).
- **Stakes tags** (`stakes: trivial|serious` on items, `drama` on templates) to *guarantee* stakes inversion in the picker, if authoring discipline turns out not to be enough.
- **Anti-pairing guards** for combos that read sincere rather than parodic, if any slip through at FEUD_CHANCE 0.85.
- **Outrage meter labels** could be themed per category.
- **Persona refinements**: catchphrases/voice fields, cross-category cameos.
- **Idiom number-agreement**: "X is the new Y"-style idioms read slightly off with plural items
  ("Podcasts is the new SEO") — tolerated as tabloid-ese for now.
