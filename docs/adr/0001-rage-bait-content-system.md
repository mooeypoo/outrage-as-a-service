# ADR 0001 — Rage-bait content system overhaul

- Status: accepted
- Date: 2026-12-11

## Context

The original sentence builder produced headlines that weren't funny or recognizably parody. Diagnosis:

1. **Templates carried no joke.** Frames like "{people} realize: It's time to move on to {tech}." are neutral declaratives; no slot fill can rescue a frame with no punchline.
2. **Random pairings landed in the uncanny valley of sincerity.** Combinations were either *plausible* ("PHP is dead, JavaScript is what everyone is using" — a real opinion, so it read sincere, not parody) or *incoherent* (the old `tech` type mixed languages, tools, and abstract concepts like "Performance", producing word salad).
3. **Feuds were a garnish, not the backbone.** Only 9 feuds, firing 50% of the time — yet recognizable holy wars (tabs vs. spaces) are where the recognition-laughter lives.
4. **The article body deflated the headline.** One generic, even-handed 3-paragraph template was shared by every story in every category.

Research notes (Stanford on "rage bait", corpus studies of clickbait headlines): rage bait is *someone confidently stating something outrageous*; effective outrage headlines use negative emotional vocabulary, intensifiers, fake authority ("study finds", "experts warn"), and withheld information. Parody rage-bait specifically works by **stakes inversion**: authentic journalistic *form* wrapped around absurdly trivial *content*.

## Decision

Three coordinated changes (options A, B, C from the brainstorm):

### A. Content overhaul (tech category first)

- Templates carry the joke in the **frame**, not the slots — fake statistics, fake experts, absurd escalation, confident wrongness. Slots only choose *which* holy war the joke lands on.
- The muddled `tech` type was split into coherent types so every fill is grammatical:
  - `stack` — things you *use* (languages, frameworks, tools: PHP, Vim, Kubernetes…)
  - `fad` — things you *believe in* (Vibe Coding, Microservices, The Monolith…)
  - `preference` — trivial style wars you *defend* (Tabs, Rebasing, YAML…)
  - `ritual` — ceremonies you *sit through* (Daily Standups, Code Review, LeetCode Interviews…)
  - `people` — who's mad (including modern archetypes: Vibe Coders, Prompt Engineers, Thought Leaders…)
- Feuds expanded to 18, drawn from the canonical holy wars (vim/emacs, rebase/merge, dark/light, microservices/monolith, Vibe Coding/Code Review…).
- Every statement has an explicit `heat` (72–92) so non-feud rolls still read hot.

### B. Feuds as the backbone

`FEUD_CHANCE` raised from 0.5 to 0.85. Recognizable fights are the core product; pure random pairings are the spice, not the default. The "accidentally sincere" problem is additionally solved at the authoring level: every frame is absurd enough that even a true-ish pairing reads as parody.

### C. Escalating article bodies (`body` pools)

`statements.json` may carry a `body` section: a `sub` pool for subheadlines and ordered `pools` of paragraph templates (lede → quote → escalation → kicker). One paragraph is drawn per pool, seeded from the story URL, so shared links stay deterministic. Templates reference `{headline}` and `{1}`–`{9}` (the story's filled slot values); templates needing more values than the story has are skipped. Implemented in `src/lib/body.js`; categories without pools fall back to the legacy generic body.

## Consequences

- Old shared tech URLs (`s`/`i` params) no longer resolve and gracefully re-randomize — accepted.
- Authoring rule of thumb: **put the punchline in the template; let slots pick the war.** A template should be funny with *any* valid fill.
- Avoid `the {n}` constructions in templates — item display names may carry their own article ("The Monolith", "The Cloud").
- Other five categories still use the generic body fallback until ported (see [content roadmap](../content-roadmap.md)).
