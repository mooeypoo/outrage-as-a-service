<template>
  <div
    class="outrage-meter"
    role="meter"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="score"
    :aria-valuetext="`${score} out of 100, ${label}`"
  >
    <span class="om-label">Outrage Index</span>
    <span class="om-track" aria-hidden="true">
      <span class="om-fill" :style="{ width: `${score}%` }"></span>
    </span>
    <span class="om-score">{{ score }}</span>
    <span class="om-word">{{ label }}</span>
    <span v-if="feudLabel" class="om-feud">Known feud: {{ feudLabel }}</span>
  </div>
</template>

<script setup>
defineProps({
  score: {
    type: Number,
    required: true
  },
  label: {
    type: String,
    required: true
  },
  feudLabel: {
    type: String,
    default: ''
  }
});
</script>

<style scoped>
.outrage-meter {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.75rem;
  margin: 0 0 1.25rem;
  font-family: var(--font-ui);
  font-size: 0.9rem;
}

.om-label {
  font-weight: 700;
}

.om-track {
  flex: 1 1 140px;
  height: 14px;
  background: var(--color-surface);
  border: 2px solid var(--color-text);
  position: relative;
}

.om-fill {
  position: absolute;
  inset: 0 auto 0 0;
  background: var(--color-accent);
  transition: width 0.4s ease;
}

.om-score {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  min-width: 2ch;
}

.om-feud {
  flex-basis: 100%;
  color: var(--color-muted);
  font-size: 0.85rem;
}

@media (prefers-reduced-motion: reduce) {
  .om-fill {
    transition: none;
  }
}
</style>
