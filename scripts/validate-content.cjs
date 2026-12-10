// Checks content/ for mistakes that would otherwise only show up as odd
// headlines at runtime. Run with `npm run validate` (also runs before build).
const fs = require('fs');
const path = require('path');

const contentDir = path.resolve(__dirname, '..', 'content');
const MAX_EMPHASIS_WORDS = 5;
const errors = [];
const warnings = [];

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    errors.push(`${path.relative(contentDir, file)}: ${e.message}`);
    return null;
  }
}

const index = readJson(path.join(contentDir, 'index.json'));
const categories = index?.categories || [];

for (const { key } of categories) {
  const where = (file) => `${key}/${file}`;
  const items = readJson(path.join(contentDir, key, 'items.json'));
  const statementsFile = readJson(path.join(contentDir, key, 'statements.json'));
  if (!items || !statementsFile) continue;

  const types = items.types || {};
  const seenIds = new Set();

  for (const st of statementsFile.statements || []) {
    const label = `${where('statements.json')} ${st.id}`;
    if (seenIds.has(st.id)) errors.push(`${label}: duplicate id`);
    seenIds.add(st.id);

    const counts = {};
    for (const slot of st.slots || []) {
      if (!types[slot]) errors.push(`${label}: slot type "${slot}" missing from items.json`);
      counts[slot] = (counts[slot] || 0) + 1;
    }
    for (const [slot, n] of Object.entries(counts)) {
      const found = (st.template.match(new RegExp(`\\{${slot}\\}`, 'g')) || []).length;
      if (found !== n) errors.push(`${label}: ${n} "${slot}" slot(s) but ${found} {${slot}} placeholder(s)`);
    }
    const opens = (st.template.match(/\[\[/g) || []).length;
    const closes = (st.template.match(/\]\]/g) || []).length;
    if (opens > 1 || closes > 1) {
      errors.push(`${label}: only one [[emphasis]] is allowed per template`);
    } else if (opens !== closes || (opens && !/\[\[[\s\S]*?\]\]/.test(st.template))) {
      errors.push(`${label}: unbalanced [[ ]] emphasis markers`);
    } else if (/\[\[\s*\]\]/.test(st.template)) {
      errors.push(`${label}: empty [[ ]] emphasis`);
    } else if (opens) {
      // Highlights read best as a short punch; a placeholder counts as one word.
      const words = st.template.match(/\[\[([\s\S]*?)\]\]/)[1].trim().split(/\s+/).length;
      if (words > MAX_EMPHASIS_WORDS) {
        warnings.push(`${label}: emphasis is ${words} words; keep it to ${MAX_EMPHASIS_WORDS} or fewer`);
      }
    }
    if (st.heat !== undefined && !(Number.isFinite(st.heat) && st.heat >= 0 && st.heat <= 100)) {
      errors.push(`${label}: heat must be a number from 0 to 100`);
    }
  }

  const seenPairs = new Set();
  (items.feuds || []).forEach((feud, i) => {
    const label = `${where('items.json')} feuds[${i}]`;
    if (!Array.isArray(feud.pair) || feud.pair.length !== 2) {
      errors.push(`${label}: pair must be two "type:key" strings`);
      return;
    }
    for (const ref of feud.pair) {
      const [type, key] = String(ref).split(':');
      if (!key) errors.push(`${label}: "${ref}" should look like "type:key"`);
      else if (!types[type]?.[key]) errors.push(`${label}: "${ref}" is not an item in items.json`);
    }
    if (!(Number.isFinite(feud.heat) && feud.heat >= 0 && feud.heat <= 100)) {
      errors.push(`${label}: heat must be a number from 0 to 100`);
    }
    const id = [...feud.pair].sort().join('|');
    if (seenPairs.has(id)) warnings.push(`${label}: duplicate pair ${feud.pair.join(' / ')}`);
    seenPairs.add(id);

    const usable = (statementsFile.statements || []).some((st) => {
      const slots = st.slots || [];
      const [a, b] = feud.pair.map((r) => String(r).split(':')[0]);
      return slots.some((s, x) => s === a && slots.some((t, y) => y !== x && t === b));
    });
    if (!usable) warnings.push(`${label}: no statement has slots for ${feud.pair.join(' + ')}, so it never appears`);
  });
}

warnings.forEach((w) => console.warn(`warning: ${w}`));
if (errors.length) {
  errors.forEach((e) => console.error(`error: ${e}`));
  console.error(`\n${errors.length} content error(s).`);
  process.exit(1);
}
console.log(`Content OK: ${categories.length} categories${warnings.length ? `, ${warnings.length} warning(s)` : ''}.`);
