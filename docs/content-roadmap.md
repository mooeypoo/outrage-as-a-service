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

- **design**: the `style` type mixes aesthetics (Brutalism), typography (Serif Fonts) and UI
  patterns (Hamburger Menus) — consider splitting it like tech's old `tech` type. Add feuds from
  real holy wars (Figma vs. Adobe, auto-layout believers, "make the logo bigger").
- **workplace**: add current-era practices (AI meeting note-takers, async-first, meeting-free
  Fridays, "we're a startup at heart"); more perk feuds.
- **food**: more methods and dishes; breakfast wars. Guardrail note: stay on the dish, not the
  region — regional/national food-identity fights drift toward identity, which we don't touch.
- **marketing / comms**: item pools are already deep; add statements and grow feud lists.
- **all categories**: grow body pools over time (4 templates per pool today) so frequent visitors
  don't see repeated paragraphs; add more personas and quote templates as voices develop.

## 5. New category candidates (planned, not scheduled)

What makes a good category: instantly recognizable holy wars, genuinely low stakes, a distinct
body-pool voice, and no demographic fault lines (see [guidelines](./content-guidelines.md)).
Follow the README's "Adding a new category" checklist plus body pools, personas, and decorators.

- **Product Management** — strongest candidate. Types sketch: `people` (PMs, Founders, "Visionaries",
  Stakeholders), `artifact` (Roadmaps, OKRs, PRDs, North Star Metrics, Personas), `ritual`
  (Discovery, A/B Tests, Prioritization Frameworks, Quarterly Planning), `buzz` (MVPs, Feature
  Factories, "Data-Driven", Product-Led Growth). Feuds: roadmap vs. reality, discovery vs. delivery,
  RICE vs. gut feeling, "we're data-driven" vs. the HiPPO. Voice: roadmap-review theater.
- **Coffee** — espresso purists vs. pod people, pour-over rituals, oat milk crossover with food.
  Could stay a food sub-theme; standalone only if it earns its own voice.
- **Music gear / audio** — vinyl vs. streaming, audiophile cable discourse. Low stakes, huge passion.
- **Cars** — EV vs. gas edges toward politics; manual vs. automatic is the safe, funny core.
  Needs care in feud selection.

## 6. Smaller ideas (unscheduled backlog)

- **Stakes tags** (`stakes: trivial|serious` on items, `drama` on templates) to *guarantee* stakes inversion in the picker, if authoring discipline turns out not to be enough.
- **Anti-pairing guards** for combos that read sincere rather than parodic, if any slip through at FEUD_CHANCE 0.85.
- **Related stories** could prefer high-heat feuds instead of uniform random.
- **Year reference** in t1 ("in 2026") is hardcoded; consider deriving from the current year.
- **Outrage meter labels** could be themed per category.
