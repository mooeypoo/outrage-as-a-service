<template>
  <section class="headline-block">
    <div v-if="kicker" class="kicker">{{ kicker }}</div>
    <!-- Kept on one line so the spaces around the emphasis are rendered exactly. -->
    <h1 class="headline">{{ parts.before }}<mark v-if="parts.emphasis" class="headline-twist">{{ parts.emphasis }}</mark>{{ parts.after }}</h1>
    <p v-if="subheadline" class="subheadline">
      {{ subheadline }}
    </p>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { edition } from '../lib/edition';

const props = defineProps({
  // { before, emphasis, after } from renderHeadlineParts()
  parts: {
    type: Object,
    required: true
  },
  subheadline: {
    type: String,
    default: ''
  },
  section: {
    type: String,
    default: ''
  },
  outrageScore: {
    type: Number,
    default: 0
  }
});

const TABLOID_KICKERS = [
  [90, 'Meltdown'],
  [75, 'Fury'],
  [60, 'Shock'],
  [40, 'Exclusive'],
  [0, 'You decide']
];

const kicker = computed(() => {
  if (edition.value === 'broadsheet') return props.section;
  return TABLOID_KICKERS.find(([min]) => props.outrageScore >= min)[1];
});
</script>

<style scoped>
.headline-block {
  margin-bottom: 1rem;
}

.kicker {
  display: inline-block;
  margin-bottom: 0.6rem;
}

.headline {
  font-family: var(--font-head);
  font-weight: 400;
  font-size: var(--headline-size);
  line-height: var(--headline-leading);
  letter-spacing: var(--headline-tracking);
  text-transform: var(--headline-transform);
  text-wrap: balance;
  margin: 0 0 0.6rem;
}

.headline-twist {
  background: var(--color-highlight);
  color: var(--color-highlight-ink);
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
  padding: 0 0.06em;
}

.subheadline {
  margin: 0;
  font-size: 1.1rem;
  color: var(--color-muted);
}
</style>
