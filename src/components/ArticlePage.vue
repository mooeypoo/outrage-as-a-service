<template>
  <article>
    <div class="top-row">
      <CategorySelect
        v-if="categories && categories.length"
        :categories="categories"
        v-model="categoryModel"
      />
      <button type="button" class="randomize" @click="$emit('randomize')">
        Shuffle story
      </button>
    </div>

    <StoryPicker
      v-if="statements.length && statementId"
      :statements="statements"
      :types="items.types || {}"
      :feuds="feuds"
      :statement-id="statementId"
      :item-keys="itemKeys"
      @rig="$emit('rig', $event)"
    />

    <HeadlineBlock
      :parts="headlineParts"
      :subheadline="subheadline"
      :section="categoryLabel"
      :outrage-score="outrage.score"
    />
    <BylineRow :author="author" :published-label="publishedLabel" />
    <OutrageMeter :score="outrage.score" :label="outrage.label" :feud-label="outrage.feudLabel" />
    <ArticleBody :paragraphs="paragraphs" />
    <ShareBar :url="canonicalUrl" :title="headline" />
    <RelatedStories
      v-if="items && statements && statements.length"
      :items="items"
      :statements="statements"
      :feuds="feuds"
      @select-story="$emit('select-related', $event)"
    />
  </article>
</template>

<script setup>
import { computed } from 'vue';
import CategorySelect from './CategorySelect.vue';
import HeadlineBlock from './HeadlineBlock.vue';
import BylineRow from './BylineRow.vue';
import OutrageMeter from './OutrageMeter.vue';
import StoryPicker from './StoryPicker.vue';
import ArticleBody from './ArticleBody.vue';
import ShareBar from './ShareBar.vue';
import RelatedStories from './RelatedStories.vue';

const props = defineProps({
  categories: { type: Array, default: () => [] },
  categoryKey: { type: String, default: '' },
  headline: { type: String, required: true },
  headlineParts: { type: Object, default: () => ({ before: '', emphasis: '', after: '' }) },
  subheadline: { type: String, default: '' },
  author: { type: String, required: true },
  publishedLabel: { type: String, required: true },
  paragraphs: { type: Array, default: () => [] },
  canonicalUrl: { type: String, required: true },
  items: { type: Object, default: () => ({}) },
  statements: { type: Array, default: () => [] },
  feuds: { type: Array, default: () => [] },
  statementId: { type: String, default: '' },
  itemKeys: { type: Array, default: () => [] },
  outrage: {
    type: Object,
    default: () => ({ score: 0, label: '', feudLabel: '' })
  }
});

const emit = defineEmits(['update:categoryKey', 'randomize', 'select-related', 'rig']);

const categoryLabel = computed(
  () => props.categories.find((c) => c.key === props.categoryKey)?.label || ''
);

const categoryModel = computed({
  get() {
    return props.categoryKey;
  },
  set(val) {
    emit('update:categoryKey', val);
  }
});
</script>

<style scoped>
.top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin-bottom: 1rem;
}

.randomize {
  border-radius: 999px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
  padding: 0.45rem 1rem;
  min-height: 40px;
  font-size: 0.9rem;
  cursor: pointer;
}

.randomize:hover {
  border-color: var(--color-accent);
}
</style>
