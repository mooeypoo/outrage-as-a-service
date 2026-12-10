// Small deterministic RNG helpers, so the same URL always renders the same
// byline, timestamp and outrage score.

export function hashString(str) {
  // FNV-1a 32-bit
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function rngFromSeed(seed) {
  // mulberry32
  let a = typeof seed === 'number' ? seed : hashString(String(seed));
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function storySeed(cat, statementId, itemKeys) {
  return `${cat}|${statementId}|${(itemKeys || []).join(',')}`;
}
