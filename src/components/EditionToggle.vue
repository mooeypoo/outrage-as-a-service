<template>
  <div class="edition-toggle" role="group" aria-label="Edition">
    <button
      v-for="opt in options"
      :key="opt.id"
      type="button"
      :aria-pressed="edition === opt.id"
      :class="{ active: edition === opt.id }"
      @click="setEdition(opt.id)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>

<script setup>
import { edition, setEdition } from '../lib/edition';

const options = [
  { id: 'tabloid', label: 'Tabloid' },
  { id: 'broadsheet', label: 'Broadsheet' }
];
</script>

<style scoped>
.edition-toggle {
  display: inline-flex;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  overflow: hidden;
  background: var(--color-surface);
}

button {
  border: 0;
  background: transparent;
  color: var(--color-muted);
  font-size: 0.85rem;
  padding: 0.4rem 0.8rem;
  min-height: 36px;
  cursor: pointer;
}

button.active {
  background: var(--color-text);
  color: var(--color-bg);
  font-weight: 700;
}
</style>
