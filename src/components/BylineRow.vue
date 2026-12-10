<template>
  <div class="byline-row">
    <div class="primary">
      By <span class="author">{{ author }}</span>
    </div>
    <div class="meta">
      {{ publishedLabel }}
    </div>
  </div>
</template>

<script setup>
defineProps({
  author: {
    type: String,
    required: true
  },
  publishedLabel: {
    type: String,
    required: true
  }
});
</script>

<style scoped>
.byline-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.25rem 1rem;
  font-family: var(--font-ui);
  font-size: 0.9rem;
  color: var(--color-muted);
  margin-bottom: 0.9rem;
}

.author {
  font-weight: 600;
}

.primary::first-letter,
.meta::first-letter {
  text-transform: uppercase;
}
</style>

