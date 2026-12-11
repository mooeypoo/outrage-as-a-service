import { randomItem } from './random';
import { rngFromSeed } from './seed';

// Score used when a statement has no "heat" and no feud matches.
export const DEFAULT_HEAT = 45;

// Chance that a freshly randomized story is built around a known feud.
// Kept high on purpose: recognizable fights are where the parody lands,
// and pure random pairings tend to read either plausible (dull) or incoherent.
export const FEUD_CHANCE = 0.85;

const LABELS = [
  [95, 'Thermonuclear'],
  [85, 'Incandescent'],
  [70, 'Furious'],
  [50, 'Seething'],
  [30, 'Simmering'],
  [0, 'Mildly peeved']
];

export function outrageLabel(score) {
  return LABELS.find(([min]) => score >= min)[1];
}

// Feud refs are written as "type:key", e.g. "preference:tbs".
export function parseRef(ref) {
  const idx = String(ref).indexOf(':');
  if (idx === -1) return { type: null, key: String(ref) };
  return { type: ref.slice(0, idx), key: ref.slice(idx + 1) };
}

function refExists(ref, types) {
  return !!(ref.type && types?.[ref.type] && Object.prototype.hasOwnProperty.call(types[ref.type], ref.key));
}

// All ways a feud can be placed into two distinct slots of a statement.
export function feudPlacements(feud, slots, types) {
  const [a, b] = (feud.pair || []).map(parseRef);
  if (!a || !b || !refExists(a, types) || !refExists(b, types)) return [];
  const out = [];
  slots.forEach((typeI, i) => {
    slots.forEach((typeJ, j) => {
      if (i !== j && typeI === a.type && typeJ === b.type) out.push({ i, j, a: a.key, b: b.key });
    });
  });
  return out;
}

// Feuds that could appear in this statement at all (for the picker).
export function feudsForStatement(feuds, slots, types) {
  return (feuds || []).filter((r) => feudPlacements(r, slots, types).length > 0);
}

// The strongest feud present in the chosen items, or null.
export function matchFeud(feuds, slots, itemKeys) {
  const chosen = new Set(slots.map((type, i) => `${type}:${itemKeys[i]}`));
  let best = null;
  (feuds || []).forEach((r) => {
    const [a, b] = r.pair || [];
    if (a !== b && chosen.has(a) && chosen.has(b) && (!best || (r.heat || 0) > (best.heat || 0))) {
      best = r;
    }
  });
  return best;
}

/**
 * Pick item keys for a statement's slots.
 * - `fixed[i]` keeps a key already chosen (from the URL or the picker).
 * - With probability `feudChance`, a known feud is placed into two empty slots.
 * - Remaining slots get random keys, avoiding repeats within the same type.
 */
export function pickItemKeys(slots, types, { feuds = [], fixed = [], feudChance = FEUD_CHANCE, rng = Math.random } = {}) {
  const keys = slots.map((_, i) => fixed[i] ?? null);

  if (feuds.length && rng() < feudChance) {
    const options = feuds.flatMap((r) =>
      feudPlacements(r, slots, types)
        .filter((p) => keys[p.i] === null && keys[p.j] === null)
        .map((p) => ({ ...p, heat: r.heat || 1 }))
    );
    // Weight by heat so the hottest known fights headline most often.
    const total = options.reduce((sum, o) => sum + o.heat, 0);
    let roll = rng() * total;
    const pick = options.find((o) => (roll -= o.heat) < 0) || options[options.length - 1];
    if (pick) {
      keys[pick.i] = pick.a;
      keys[pick.j] = pick.b;
    }
  }

  slots.forEach((type, i) => {
    if (keys[i] !== null) return;
    const all = Object.keys(types?.[type] || {});
    const used = new Set(slots.map((t, k) => (t === type ? keys[k] : null)).filter(Boolean));
    const fresh = all.filter((k) => !used.has(k));
    keys[i] = randomItem(fresh.length ? fresh : all, rng);
  });

  return keys;
}

/**
 * Deterministic outrage score for a story.
 * Base heat is the stronger of the statement's "heat" and any matched feud's "heat";
 * a small seeded wobble keeps neighbouring stories from all reading the same number.
 */
export function computeOutrage({ statement, slots, itemKeys, feuds, seed }) {
  const feud = matchFeud(feuds, slots, itemKeys);
  const base = Math.max(statement?.heat ?? DEFAULT_HEAT, feud?.heat ?? 0);
  const rng = rngFromSeed(seed);
  const wobble = Math.round(rng() * 14 - 6); // -6 .. +8
  const score = Math.max(1, Math.min(100, base + wobble));
  return { score, label: outrageLabel(score), feud };
}
