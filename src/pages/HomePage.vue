<template>
  <section v-if="ready">
    <ArticlePage
      :categories="categories"
      :category-key="categoryKey"
      :headline="headline"
      :headline-parts="headlineParts"
      :subheadline="subheadline"
      :author="author"
      :published-label="publishedLabel"
      :paragraphs="paragraphs"
      :canonical-url="canonicalUrl"
      :items="itemsData"
      :statements="statements"
      :feuds="feuds"
      :statement-id="currentStatement ? currentStatement.id : ''"
      :item-keys="currentItemKeys"
      :outrage="outrage"
      @update:categoryKey="onCategoryChange"
      @randomize="onRandomize"
      @select-related="onSelectRelated"
      @rig="onRig"
    />
  </section>
  <section v-else>
    <p>Loading outrage...</p>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import ArticlePage from '../components/ArticlePage.vue';
import { loadIndex, loadCategoryItems, loadCategoryStatements } from '../lib/contentLoader';
import { readRawParams, writeCanonicalParams } from '../lib/params';
import { randomItem } from '../lib/random';
import { renderTemplate, renderHeadlineParts } from '../lib/renderTemplate';
import { relativePublishedLabel } from '../lib/time';
import { rngFromSeed, storySeed } from '../lib/seed';
import { computeOutrage, parseRef, pickItemKeys } from '../lib/outrage';
import { buildBodyParagraphs, buildSubheadline, personaLabel } from '../lib/body';
import { pickDecoration, applyDecoration, decoratedText } from '../lib/decorators';

const emit = defineEmits(['update-categories']);

const categories = ref([]);
const categoryKey = ref('');
const itemsData = ref({ types: {} });
const statements = ref([]);
const bodyData = ref(null);
const decoratorsData = ref(null);
const currentStatement = ref(null);
const currentItemKeys = ref([]);
const headline = ref('');
const headlineParts = ref({ before: '', emphasis: '', after: '' });
const subheadline = ref('');
const paragraphs = ref([]);
const canonicalUrl = ref(window.location.href);

const ready = ref(false);

const feuds = computed(() => itemsData.value.feuds || []);

// Everything "random" about a rendered story is seeded from its URL parts,
// so a shared link shows the same byline, timestamp and outrage score.
const seed = computed(() =>
  storySeed(categoryKey.value, currentStatement.value?.id, currentItemKeys.value)
);

// Fallback bylines for categories whose items.json has no authors/personas.
const AUTHORS = [
  'Staff Algorithm',
  'Opinion Desk',
  'Anonymous Engineer',
  'Our Correspondent for Hot Takes',
  'A Concerned Thought Leader',
  'The Comments Section'
];

// Bylines come from content: generic desk names plus recurring personas.
const authorPool = computed(() => {
  const generic = itemsData.value.authors?.length ? itemsData.value.authors : AUTHORS;
  const personas = (itemsData.value.personas || []).map(personaLabel);
  return [...generic, ...personas];
});

const author = computed(() => randomItem(authorPool.value, rngFromSeed(`author|${seed.value}`)));

// Personas available for body quotes: everyone except today's byline.
const quotePersonas = computed(() => {
  const all = itemsData.value.personas || [];
  const rest = all.filter((p) => personaLabel(p) !== author.value);
  return rest.length ? rest : all;
});

const publishedLabel = computed(() => relativePublishedLabel(rngFromSeed(`time|${seed.value}`)));

const outrage = computed(() => {
  const st = currentStatement.value;
  if (!st) return { score: 0, label: '', feudLabel: '' };
  const slots = st.slots || [];
  const result = computeOutrage({
    statement: st,
    slots,
    itemKeys: currentItemKeys.value,
    feuds: feuds.value,
    seed: seed.value
  });
  const types = itemsData.value.types || {};
  const feudLabel = result.feud
    ? result.feud.pair
        .map((ref) => {
          const { type, key } = parseRef(ref);
          return types[type]?.[key] || key;
        })
        .join(' vs ')
    : '';
  return { ...result, feudLabel };
});

function chooseStatement(rawS, allStatements) {
  const found = allStatements.find((s) => s.id === rawS);
  return found || randomItem(allStatements);
}

// Keep any requested keys that are valid for their slot; fill the rest
// (sometimes with a known feud, see FEUD_CHANCE in lib/outrage.js).
function resolveItemsForSlots(rawItemsArray, slots, types) {
  const fixed = slots.map((slotType, index) => {
    const typeMap = types[slotType] || {};
    const candidate = rawItemsArray[index];
    return candidate && Object.prototype.hasOwnProperty.call(typeMap, candidate) ? candidate : null;
  });
  return pickItemKeys(slots, types, { feuds: feuds.value, fixed });
}


async function initializeFromUrl() {
  const indexData = await loadIndex();
  categories.value = indexData.categories || [];
  emit('update-categories', categories.value);

  const catKeys = categories.value.map((c) => c.key);
  const raw = readRawParams();
  const requestedCat = raw.cat;
  const resolvedCat = catKeys.includes(requestedCat) ? requestedCat : randomItem(catKeys);

  categoryKey.value = resolvedCat;

  const [items, stmts] = await Promise.all([
    loadCategoryItems(resolvedCat),
    loadCategoryStatements(resolvedCat)
  ]);

  itemsData.value = items;
  statements.value = stmts.statements || [];
  bodyData.value = stmts.body || null;
  decoratorsData.value = stmts.decorators || null;

  const st = chooseStatement(raw.s, statements.value);
  currentStatement.value = st;

  const itemKeys = resolveItemsForSlots(raw.itemsArray, st.slots || [], itemsData.value.types || {});
  currentItemKeys.value = itemKeys;

  applyContentFromState();
}

function applyContentFromState() {
  const st = currentStatement.value;
  const itemsTypes = itemsData.value.types || {};
  const slots = st.slots || [];
  const itemKeys = currentItemKeys.value;

  const text = renderTemplate(st.template, slots, itemsTypes, itemKeys);
  // A seeded minority of stories get an extra framing device around the headline.
  const decoration = pickDecoration(decoratorsData.value, { template: st.template, seed: seed.value });
  headline.value = decoratedText(text, decoration);
  // Crawlers see the static OG tags; humans get the generated headline in the tab.
  document.title = `${headline.value} — Outrage as a Service`;
  headlineParts.value = applyDecoration(
    renderHeadlineParts(st.template, slots, itemsTypes, itemKeys),
    decoration
  );

  const displayValues = slots.map((slotType, index) => {
    const typeMap = itemsTypes[slotType] || {};
    const key = itemKeys[index];
    return typeMap[key] || key || '';
  });

  // When the story contains a known feud, the subheadline names the actual fight.
  const feudLabels = outrage.value.feud
    ? outrage.value.feud.pair.map((ref) => {
        const { type, key } = parseRef(ref);
        return itemsTypes[type]?.[key] || key;
      })
    : null;
  const [sideA, sideB] = feudLabels || [displayValues[0], displayValues[1] || displayValues[0]];
  subheadline.value = buildSubheadline(bodyData.value, { sides: [sideA, sideB], seed: seed.value });
  paragraphs.value = buildBodyParagraphs(bodyData.value, {
    headline: text,
    values: displayValues,
    seed: seed.value,
    personas: quotePersonas.value
  });

  canonicalUrl.value = writeCanonicalParams(categoryKey.value, st.id, itemKeys);
  ready.value = true;
}

async function reloadForCategory(newKey) {
  categoryKey.value = newKey;
  const [items, stmts] = await Promise.all([
    loadCategoryItems(newKey),
    loadCategoryStatements(newKey)
  ]);
  itemsData.value = items;
  statements.value = stmts.statements || [];
  bodyData.value = stmts.body || null;
  decoratorsData.value = stmts.decorators || null;
  const st = randomItem(statements.value);
  currentStatement.value = st;
  currentItemKeys.value = resolveItemsForSlots([], st.slots || [], itemsData.value.types || {});
  applyContentFromState();
}

function onCategoryChange(newKey) {
  reloadForCategory(newKey);
}

function onRandomize() {
  const st = randomItem(statements.value);
  currentStatement.value = st;
  currentItemKeys.value = resolveItemsForSlots([], st.slots || [], itemsData.value.types || {});
  applyContentFromState();
}

function onRig({ statementId, itemKeys }) {
  const st = statements.value.find((s) => s.id === statementId);
  if (!st) return;
  currentStatement.value = st;
  currentItemKeys.value = resolveItemsForSlots(itemKeys || [], st.slots || [], itemsData.value.types || {});
  applyContentFromState();
}

function onSelectRelated(story) {
  const st = statements.value.find((s) => s.id === story.statementId);
  if (!st) return;
  currentStatement.value = st;
  currentItemKeys.value = story.itemKeys;
  applyContentFromState();
}

onMounted(() => {
  initializeFromUrl();
});
</script>

