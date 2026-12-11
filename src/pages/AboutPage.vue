<template>
  <section class="about">
    <h1>About Outrage as a Service</h1>
    <p>
      This site is a parody headline generator. All of the statements and items that power the
      fake headlines live in simple JSON files in the repository.
    </p>
    <p>
      The source lives on
      <a :href="repoUrl" target="_blank" rel="noreferrer">GitHub</a>. Contributions and playful
      pull requests are welcome.
    </p>
    <p>
      Created by
      <a href="https://moriel.tech" target="_blank" rel="noreferrer">Moriel Schottlender</a>.
    </p>
  </section>
</template>

<script setup>
import { onMounted } from 'vue';

const repoUrl = 'https://github.com/mooeypoo/outrage-as-a-service';

onMounted(() => {
  document.title = 'About — Outrage as a Service';
});
</script>

<style scoped>
.about {
  max-width: 640px;
  font-size: 0.98rem;
  line-height: 1.7;
}

h1 {
  font-family: var(--font-head);
  font-weight: 400;
  font-size: 2rem;
  line-height: 1.1;
  margin-bottom: 1rem;
}

a {
  color: var(--color-accent);
}
</style>

