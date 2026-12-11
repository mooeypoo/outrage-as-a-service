// Discourse-move decorators: rage-bait framing devices that occasionally wrap
// a headline ("HOT TAKE: ..." / "... Experts hate this."). Defined per category
// in statements.json as { decorators: { prefix: [...], suffix: [...] } }.
//
// A seeded roll keeps decoration rare (DECORATE_CHANCE) and deterministic per
// story URL. Templates that already open with their own framing device (an
// early "Word:" or a quotation) never get a prefix, and templates that end in
// engagement bait (emoji) never get a suffix, so devices don't stack.

import { randomItem } from './random';
import { rngFromSeed } from './seed';

export const DECORATE_CHANCE = 0.25;

// "Opinion:", "Study:", "BREAKING:" ... — a colon before any placeholder,
// near the start of the template.
const OPENS_WITH_DEVICE = /^[^{]{0,24}:/;
const OPENS_WITH_QUOTE = /^[‘“'"]/;
const ENDS_BUSY = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]\s*$|[🧵👇…]\s*$/u;

export function pickDecoration(decorators, { template = '', seed = '', chance = DECORATE_CHANCE, rng } = {}) {
  if (!decorators) return null;
  const roll = rng || rngFromSeed(`decor|${seed}`);
  if (roll() >= chance) return null;

  const canPrefix =
    Array.isArray(decorators.prefix) &&
    decorators.prefix.length > 0 &&
    !OPENS_WITH_DEVICE.test(template) &&
    !OPENS_WITH_QUOTE.test(template);
  const canSuffix =
    Array.isArray(decorators.suffix) && decorators.suffix.length > 0 && !ENDS_BUSY.test(template);

  const kinds = [canPrefix && 'prefix', canSuffix && 'suffix'].filter(Boolean);
  const kind = randomItem(kinds, roll);
  if (!kind) return null;
  return { kind, text: randomItem(decorators[kind], roll) };
}

// Applies a decoration to headline parts ({ before, emphasis, after }).
export function applyDecoration(parts, decoration) {
  if (!decoration) return parts;
  if (decoration.kind === 'prefix') {
    return { ...parts, before: `${decoration.text} ${parts.before}` };
  }
  const after = `${parts.after || ''} ${decoration.text}`.replace(/^ +(?=\S)/, ' ');
  return { ...parts, after: parts.after ? after : ` ${decoration.text}` };
}

export function decoratedText(text, decoration) {
  if (!decoration) return text;
  return decoration.kind === 'prefix' ? `${decoration.text} ${text}` : `${text} ${decoration.text}`;
}
