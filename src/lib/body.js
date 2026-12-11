// Builds the article body (and subheadline) from per-category paragraph pools.
//
// A category's statements.json may carry a "body" section:
//   body.sub    – subheadline templates; {1} and {2} are the two feuding sides.
//   body.pools  – ordered pools of paragraph templates (lede, quote, escalation,
//                 kicker, ...). One paragraph is drawn from each pool, seeded,
//                 so a shared link always renders the same article.
//
// Paragraph templates may use {headline}, {1}..{9} (the story's filled-in
// slot values, in order) and {persona} (a recurring fictional character from
// items.json, rendered as "Name, Title"; one persona per story). Templates
// that need more values than the story has — or a persona when the category
// defines none — are skipped for that story.

import { randomItem } from './random';
import { rngFromSeed } from './seed';

const TOKEN = /\{(headline|persona|[1-9])\}/g;

function maxValueIndex(template) {
  let max = 0;
  String(template).replace(TOKEN, (_, token) => {
    if (token !== 'headline' && token !== 'persona') max = Math.max(max, Number(token));
    return _;
  });
  return max;
}

function needsPersona(template) {
  return /\{persona\}/.test(String(template));
}

export function personaLabel(persona) {
  return persona ? `${persona.name}, ${persona.title}` : '';
}

function renderBodyTemplate(template, headline, values, persona = '') {
  return String(template).replace(TOKEN, (match, token) => {
    if (token === 'headline') return headline;
    if (token === 'persona') return persona || match;
    return values[Number(token) - 1] ?? match;
  });
}

// The pre-pools body: one even-handed shape for categories without pools yet.
function genericParagraphs(headline, values) {
  const [first = '', second = '', third = ''] = values;
  return [
    `${headline} At least, that's what today's discourse would have you believe.`,
    `Proponents of ${second || first} insist that the old ways of ${third || first} are holding the industry back, while critics argue the outrage cycle is mostly branding.`,
    `Regardless, the comparison between ${first} and ${second || third || first} shows no sign of leaving your feeds any time soon.`
  ];
}

export function buildBodyParagraphs(body, { headline, values = [], seed = '', personas = [] } = {}) {
  const pools = body?.pools;
  if (!Array.isArray(pools) || !pools.length) return genericParagraphs(headline, values);

  const persona = personas.length
    ? personaLabel(randomItem(personas, rngFromSeed(`persona|${seed}`)))
    : '';
  const rng = rngFromSeed(`body|${seed}`);
  return pools
    .map((pool) => {
      const usable = (pool || []).filter(
        (t) => maxValueIndex(t) <= values.length && (persona || !needsPersona(t))
      );
      const pick = randomItem(usable, rng);
      return pick ? renderBodyTemplate(pick, headline, values, persona) : null;
    })
    .filter(Boolean);
}

export function buildSubheadline(body, { sides = [], seed = '' } = {}) {
  const [a = '', b = ''] = sides;
  const twoSides = !!b && b !== a;
  // Without two distinct sides, only use templates that mention one side.
  const limit = twoSides ? 2 : 1;
  const templates = (body?.sub || []).filter((t) => maxValueIndex(t) <= limit);
  if (!templates.length) {
    return twoSides ? `Readers pit ${a} against ${b} yet again.` : `${a}: the discourse has escalated again.`;
  }
  const pick = randomItem(templates, rngFromSeed(`sub|${seed}`));
  return renderBodyTemplate(pick, '', [a, b]);
}
