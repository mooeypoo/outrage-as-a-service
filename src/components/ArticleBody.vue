<template>
  <div class="article-body">
    <p v-for="(para, idx) in paragraphs" :key="idx">
      {{ para }}
    </p>
  </div>
</template>

<script setup>
defineProps({
  paragraphs: {
    type: Array,
    default: () => []
  }
});
</script>

<style scoped>
.article-body {
  font-size: 1.05rem;
  line-height: 1.7;
  max-width: 68ch;
  margin-bottom: 1.5rem;
}

p {
  margin: 0 0 0.75rem;
}

.article-body p::first-letter {
  text-transform: uppercase;
}
</style>

