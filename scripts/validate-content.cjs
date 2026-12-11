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

  // Personas and authors (optional): bylines and {persona} quote characters.
  if (items.personas !== undefined) {
    if (!Array.isArray(items.personas)) errors.push(`${where('items.json')} personas: must be an array`);
    else items.personas.forEach((p, i) => {
      if (!p || typeof p.name !== 'string' || !p.name.trim() || typeof p.title !== 'string' || !p.title.trim()) {
        errors.push(`${where('items.json')} personas[${i}]: needs non-empty "name" and "title" strings`);
      }
    });
  }
  if (items.authors !== undefined) {
    if (!Array.isArray(items.authors) || items.authors.some((a) => typeof a !== 'string' || !a.trim())) {
      errors.push(`${where('items.json')} authors: must be an array of non-empty strings`);
    }
  }

  // Body pools (optional): templates may reference {headline}, {persona} and {1}..{9}.
  if (statementsFile.body !== undefined) {
    const body = statementsFile.body;
    const hasPersonas = Array.isArray(items.personas) && items.personas.length > 0;
    let usesPersona = false;
    const maxSlots = Math.max(0, ...(statementsFile.statements || []).map((st) => (st.slots || []).length));
    const minSlots = Math.min(Infinity, ...(statementsFile.statements || []).map((st) => (st.slots || []).length));
    const checkTemplate = (template, label, { allowHeadline }) => {
      if (typeof template !== 'string' || !template.trim()) {
        errors.push(`${label}: must be a non-empty string`);
        return 0;
      }
      let max = 0;
      for (const m of template.matchAll(/\{([^}]*)\}/g)) {
        const token = m[1];
        if (token === 'headline') {
          if (!allowHeadline) errors.push(`${label}: {headline} is not allowed here`);
        } else if (token === 'persona') {
          usesPersona = true;
        } else if (/^[1-9]$/.test(token)) {
          max = Math.max(max, Number(token));
        } else {
          errors.push(`${label}: unknown placeholder {${token}} (use {headline}, {persona} or {1}-{9})`);
        }
      }
      return max;
    };

    if (body.sub !== undefined) {
      if (!Array.isArray(body.sub)) errors.push(`${where('statements.json')} body.sub: must be an array`);
      else body.sub.forEach((t, i) => {
        const max = checkTemplate(t, `${where('statements.json')} body.sub[${i}]`, { allowHeadline: false });
        if (max > 2) errors.push(`${where('statements.json')} body.sub[${i}]: subheadlines only have two sides, {1} and {2}`);
      });
    }

    if (body.pools !== undefined) {
      if (!Array.isArray(body.pools) || !body.pools.length) {
        errors.push(`${where('statements.json')} body.pools: must be a non-empty array of pools`);
      } else {
        body.pools.forEach((pool, p) => {
          if (!Array.isArray(pool) || !pool.length) {
            errors.push(`${where('statements.json')} body.pools[${p}]: must be a non-empty array of templates`);
            return;
          }
          let poolMin = Infinity;
          pool.forEach((t, i) => {
            const max = checkTemplate(t, `${where('statements.json')} body.pools[${p}][${i}]`, { allowHeadline: true });
            if (max > maxSlots) {
              warnings.push(`${where('statements.json')} body.pools[${p}][${i}]: uses {${max}} but no statement has ${max} slots`);
            }
            poolMin = Math.min(poolMin, max);
          });
          // Every story draws from every pool, so each pool needs a template
          // usable by the statement with the fewest slots.
          if (Number.isFinite(minSlots) && poolMin > minSlots) {
            warnings.push(`${where('statements.json')} body.pools[${p}]: no template works for ${minSlots}-slot statements`);
          }
        });
      }
    }

    if (usesPersona && !hasPersonas) {
      warnings.push(`${where('statements.json')}: body templates use {persona} but items.json defines no personas, so they never appear`);
    }
  }

  // Decorators (optional): plain framing strings, no placeholders.
  if (statementsFile.decorators !== undefined) {
    const dec = statementsFile.decorators;
    for (const kind of ['prefix', 'suffix']) {
      if (dec[kind] === undefined) continue;
      if (!Array.isArray(dec[kind])) {
        errors.push(`${where('statements.json')} decorators.${kind}: must be an array of strings`);
        continue;
      }
      dec[kind].forEach((t, i) => {
        const label = `${where('statements.json')} decorators.${kind}[${i}]`;
        if (typeof t !== 'string' || !t.trim()) errors.push(`${label}: must be a non-empty string`);
        else if (/\{[^}]*\}/.test(t)) errors.push(`${label}: placeholders are not allowed in decorators`);
      });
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
