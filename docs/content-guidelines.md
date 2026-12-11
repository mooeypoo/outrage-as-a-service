# Content guidelines

What makes a story land, and the lines we don't cross.

## Hard rules

1. **Mock opinions and topic decisions, never people.** No personal attacks, nothing about how anyone looks, and nothing about things people can't change. The target is always the *take* (Tabs, Vibe Coding, Daily Standups) or the *holding of the take* — never the human holding it.
2. **It must be clearly parody.** If a generated headline could plausibly appear on a real news site with a straight face, the frame isn't absurd enough. Escalate until it can't.
3. **Keep roles generic and self-selected.** "Thought Leaders", "10x Engineers" and "Vibe Coders" are chosen identities/archetypes, fair game. Don't add items that map onto demographics.
4. **No named real people or companies** as targets.

## What makes a template funny

- **The joke lives in the frame.** A template must be funny with *any* valid slot fill. If it needs a lucky pairing to land, rewrite it. Test: fill it with the dullest items of each type and read it aloud.
- **Stakes inversion.** Authentic journalistic form (studies, experts, correspondents, "at press time") × trivially low stakes (semicolons). The bigger the gap, the better.
- **Confident wrongness.** Rage bait is never hedged. "Experts warn", "declared dead", "a cry for help" — state it like it's settled. Keep the hyperbole absurd but bloodless; skip real-atrocity vocabulary.
- **Fake precision.** "94%", "the 14th time this year", "a poll of four people, 3–1" — oddly specific numbers read funnier than round ones.
- **Escalation in the body.** The body must raise the headline's absurdity, never walk it back with both-sides reasonableness.
- **The punchline goes in `[[ ]]`**, five words max, so the tabloid highlight lands on the funny part.

## Grammar traps

- Item display names must fit every template that can receive them. Keep plural/mass nouns within a type consistent ("Tabs", "Merge Commits") and write templates around them ("using {preference}" rather than "{preference} is").
- Never write `the {n}` or `the {slot}` — items may carry their own article ("The Monolith").
- Subheadline and body tokens (`{1}`, `{2}`) can receive **any** slot value, including people-groups. Phrase side-agnostically: "Team {1} is typing…", not "{1} loyalists are typing…" ("CMOs loyalists").
- Keep types *semantically coherent*: stack = things you use, fad = things you believe in, preference = style wars you defend, ritual = ceremonies you sit through. If an item fits two types, pick the funnier verb.

## Feuds

- Prefer *recognizable* holy wars — the laugh is recognition. Heat reflects how instantly the fight is recognized, not how serious it is (tabs vs. spaces is 98 *because* it's trivial).
- Every feud must be renderable by at least one statement (`npm run validate` warns otherwise).
