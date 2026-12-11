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

## 3. Option E — Discourse-move decorators

Composable rage-bait framing devices that wrap any headline to multiply variety without multiplying templates:

- Prefixes: "Hot take:", "Unpopular opinion:", "We need to talk about…", "BREAKING:"
- Suffixes: "…and the reason will shock you", "— a thread 🧵 (1/47)", "(gone wrong)"
- Sketch: a `decorators` pool with a seeded chance (~25%) of applying one; compatibility tags so decorators don't stack badly with templates that already open with a device ("Opinion:", "Study:").
- Risk to manage: feels pasted-on if overused — keep the chance low and forbid double-framing.

## 4. Smaller ideas (unscheduled backlog)

- **Stakes tags** (`stakes: trivial|serious` on items, `drama` on templates) to *guarantee* stakes inversion in the picker, if authoring discipline turns out not to be enough.
- **Anti-pairing guards** for combos that read sincere rather than parodic, if any slip through at FEUD_CHANCE 0.85.
- **Related stories** could prefer high-heat feuds instead of uniform random.
- **Year reference** in t1 ("in 2026") is hardcoded; consider deriving from the current year.
- **Outrage meter labels** could be themed per category.
