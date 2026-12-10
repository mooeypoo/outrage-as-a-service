<template>
  <component :is="layoutComponent" :theme="currentTheme" :is-home="route === 'home'">
    <template #default>
      <HomePage
        v-if="route === 'home'"
        :categories="categories"
        @update-categories="setCategories"
      />
      <AboutPage v-else />
    </template>
  </component>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import HomePage from './pages/HomePage.vue';
import AboutPage from './pages/AboutPage.vue';
import { getThemes } from './themes/registry';
import { initColorMode } from './lib/colorMode';
import { edition, initEdition } from './lib/edition';

const route = ref('home');
// Plain array: theme objects hold components, which must not be made reactive.
const themes = getThemes();
const categories = ref([]);

const setCategories = (val) => {
  categories.value = val;
};

const updateRouteFromHash = () => {
  const hash = window.location.hash || '#/';
  route.value = hash.startsWith('#/about') ? 'about' : 'home';
};

// Read before first render so the layout doesn't flash the default edition.
initEdition();

const currentTheme = computed(() =>
  themes.find((t) => t.id === edition.value) || themes[0] || null
);

const layoutComponent = computed(() => currentTheme.value?.layout || 'div');

const handleHashChange = () => {
  updateRouteFromHash();
};

onMounted(() => {
  initColorMode();
  updateRouteFromHash();
  window.addEventListener('hashchange', handleHashChange);
});

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', handleHashChange);
});
</script>

