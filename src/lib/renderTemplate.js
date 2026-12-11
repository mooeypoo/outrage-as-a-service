// Templates use {slotType} placeholders, filled in order from `slots`/`itemKeys`,
// and may mark their punchline with [[ ... ]] for the tabloid highlight.

const PLACEHOLDER = /\{([^}]+)\}/g;
const EMPHASIS = /\[\[([\s\S]*?)\]\]/;

function displayFor(typesByKey, slotType, key) {
  const typeMap = typesByKey && typesByKey[slotType] ? typesByKey[slotType] : {};
  return typeMap[key] || key || '';
}

// Fill placeholders left to right. The n-th {type} in the text takes the n-th slot of that type,
// so repeated slot types map to the right items. Returns the text and where each value landed.
function fill(template, slots, typesByKey, itemKeys) {
  const used = new Set();
  const spans = [];
  let text = '';
  let last = 0;
  template.replace(PLACEHOLDER, (match, slotType, offset) => {
    text += template.slice(last, offset);
    last = offset + match.length;
    const index = slots.findIndex((t, i) => t === slotType && !used.has(i));
    if (index === -1) {
      text += match;
      return match;
    }
    used.add(index);
    const value = displayFor(typesByKey, slotType, itemKeys[index]);
    spans.push({ start: text.length, end: text.length + value.length });
    text += value;
    return match;
  });
  text += template.slice(last);
  return { text, spans };
}

function valid(template, slots, itemKeys) {
  return template && Array.isArray(slots) && Array.isArray(itemKeys);
}

// {year} always renders as the current year, so "still using X in {year}"
// templates never go stale.
function withYear(template) {
  return String(template).replace(/\{year\}/g, String(new Date().getFullYear()));
}

// Plain headline text, emphasis markers removed.
export function renderTemplate(template, slots, typesByKey, itemKeys) {
  if (!valid(template, slots, itemKeys)) return withYear(template || '').replace(/\[\[|\]\]/g, '');
  return fill(withYear(template).replace(/\[\[|\]\]/g, ''), slots, typesByKey, itemKeys).text;
}

/**
 * Headline split for display as { before, emphasis, after }.
 * - If the template marks [[ ... ]], that part is the emphasis.
 * - Otherwise the last filled-in value is emphasised: the target of the outrage.
 */
export function renderHeadlineParts(template, slots, typesByKey, itemKeys) {
  if (!valid(template, slots, itemKeys)) {
    return { before: renderTemplate(template, slots, typesByKey, itemKeys), emphasis: '', after: '' };
  }

  const tpl = withYear(template);
  const marked = tpl.match(EMPHASIS);
  if (marked) {
    // Use sentinels so the marked range survives placeholder filling.
    const START = '\u0001';
    const END = '\u0002';
    const withSentinels = tpl.replace(EMPHASIS, `${START}$1${END}`).replace(/\[\[|\]\]/g, '');
    const { text } = fill(withSentinels, slots, typesByKey, itemKeys);
    const s = text.indexOf(START);
    const e = text.indexOf(END);
    return {
      before: text.slice(0, s),
      emphasis: text.slice(s + 1, e),
      after: text.slice(e + 1)
    };
  }

  const { text, spans } = fill(tpl, slots, typesByKey, itemKeys);
  const target = spans.reduce((best, span) => (!best || span.start > best.start ? span : best), null);
  if (!target || target.start === target.end) return { before: text, emphasis: '', after: '' };
  return {
    before: text.slice(0, target.start),
    emphasis: text.slice(target.start, target.end),
    after: text.slice(target.end)
  };
}
