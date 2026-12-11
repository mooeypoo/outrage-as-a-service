<template>
  <details class="story-picker">
    <summary>Pick the fight yourself</summary>
    <div class="sp-body">
      <label class="sp-field sp-wide">
        <span>Headline template</span>
        <select id="sp-statement" :value="statementId" @change="onStatement($event.target.value)">
          <option v-for="st in statements" :key="st.id" :value="st.id">
            {{ blankTemplate(st.template) }}
          </option>
        </select>
      </label>

      <label v-if="availableFeuds.length" class="sp-field sp-wide">
        <span>Known feuds</span>
        <select id="sp-feud" :value="''" @change="onFeud($event)">
          <option value="" disabled>Start a classic fight…</option>
          <option v-for="(f, idx) in availableFeuds" :key="idx" :value="idx">
            {{ feudText(f) }} (heat {{ f.heat }})
          </option>
        </select>
      </label>

      <label v-for="(slot, idx) in slots" :key="`${statementId}-${idx}`" class="sp-field">
        <span>Word {{ idx + 1 }}: {{ slotName(slot) }}</span>
        <select :id="`sp-slot-${idx}`" :value="itemKeys[idx]" @change="onSlot(idx, $event.target.value)">
          <option v-for="opt in optionsFor(slot)" :key="opt.key" :value="opt.key">
            {{ opt.label }}
          </option>
        </select>
      </label>
    </div>
  </details>
</template>

<script setup>
import { computed } from 'vue';
import { feudsForStatement, feudPlacements, parseRef } from '../lib/outrage';

const props = defineProps({
  statements: { type: Array, required: true },
  types: { type: Object, required: true },
  feuds: { type: Array, default: () => [] },
  statementId: { type: String, required: true },
  itemKeys: { type: Array, required: true }
});

const emit = defineEmits(['rig']);

const statement = computed(() => props.statements.find((s) => s.id === props.statementId));
const slots = computed(() => statement.value?.slots || []);
const availableFeuds = computed(() => feudsForStatement(props.feuds, slots.value, props.types));

function blankTemplate(template) {
  return template
    .replace(/\{year\}/g, String(new Date().getFullYear()))
    .replace(/\[\[|\]\]/g, '')
    .replace(/\{[^}]+\}/g, '___');
}

function slotName(slot) {
  return slot.charAt(0).toUpperCase() + slot.slice(1);
}

function labelFor(ref) {
  const { type, key } = parseRef(ref);
  return props.types[type]?.[key] || key;
}

function feudText(feud) {
  return feud.pair.map(labelFor).join(' vs ');
}

function optionsFor(slot) {
  return Object.entries(props.types[slot] || {})
    .map(([key, label]) => ({ key, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

function onStatement(id) {
  emit('rig', { statementId: id, itemKeys: props.itemKeys });
}

function onSlot(idx, key) {
  const next = [...props.itemKeys];
  next[idx] = key;
  emit('rig', { statementId: props.statementId, itemKeys: next });
}

function onFeud(event) {
  const feud = availableFeuds.value[Number(event.target.value)];
  event.target.value = '';
  const placement = feud && feudPlacements(feud, slots.value, props.types)[0];
  if (!placement) return;
  const next = [...props.itemKeys];
  next[placement.i] = placement.a;
  next[placement.j] = placement.b;
  emit('rig', { statementId: props.statementId, itemKeys: next });
}
</script>

<style scoped>
.story-picker {
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  margin: 0 0 1.5rem;
  border-radius: var(--radius);
}

summary {
  cursor: pointer;
  padding: 0.7rem 1rem;
  font-family: var(--font-ui);
  font-weight: 700;
  min-height: 44px;
  display: flex;
  align-items: center;
}

.sp-body {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 0.75rem 1rem;
  padding: 0 1rem 1rem;
}

.sp-wide {
  grid-column: 1 / -1;
}

.sp-field {
  display: grid;
  gap: 0.25rem;
  font-size: 0.85rem;
  color: var(--color-muted);
  min-width: 0;
}

select {
  width: 100%;
  font-size: 16px;
  padding: 0.5rem 0.6rem;
  min-height: 44px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-bg);
  color: var(--color-text);
}
</style>
