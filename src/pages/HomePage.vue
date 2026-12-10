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

const emit = defineEmits(['update-categories']);

const categories = ref([]);
const categoryKey = ref('');
const itemsData = ref({ types: {} });
const statements = ref([]);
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

const AUTHORS = [
  'Staff Algorithm',
  'Opinion Desk',
  'Anonymous Engineer',
  'Our Correspondent for Hot Takes',
  'A Concerned Thought Leader',
  'The Comments Section'
];

const author = computed(() => randomItem(AUTHORS, rngFromSeed(`author|${seed.value}`)));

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

function buildBodyParagraphs(headlineText, displayValues) {
  const [first = '', second = '', third = ''] = displayValues;
  return [
    `${headlineText} At least, that's what today's discourse would have you believe.`,
    `Proponents of ${second || first} insist that the old ways of ${third || first} are holding the industry back, while critics argue the outrage cycle is mostly branding.`,
    `Regardless, the comparison between ${first} and ${second || third || first} shows no sign of leaving your feeds any time soon.`
  ];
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
  headline.value = text;
  headlineParts.value = renderHeadlineParts(st.template, slots, itemsTypes, itemKeys);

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
  subheadline.value = `Readers pit ${sideA} against ${sideB} yet again.`;
  paragraphs.value = buildBodyParagraphs(text, displayValues);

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

