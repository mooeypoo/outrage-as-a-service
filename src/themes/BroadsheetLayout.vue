<template>
  <div class="layout broadsheet">
    <header class="bs-masthead">
      <div class="bs-ears">
        <span class="bs-ear">{{ theme.tokens.edition }}</span>
        <ParodyBadge text="A parody publication" />
      </div>
      <a href="#/" class="bs-nameplate">{{ theme.tokens.publicationName }}</a>
      <div class="bs-strip">
        <span>{{ today }}</span>
        <span>{{ theme.tokens.tagline }}</span>
        <span>{{ theme.tokens.price }}</span>
      </div>
    </header>

    <nav class="bs-nav">
      <div class="bs-links">
        <a href="#/" :class="{ active: isHome }">Front page</a>
        <a href="#/about" :class="{ active: !isHome }">About</a>
      </div>
      <div class="bs-controls">
        <EditionToggle />
        <ModeToggle />
      </div>
    </nav>

    <main class="bs-main">
      <slot />
    </main>

    <ParodyFooter />
  </div>
</template>

<script setup>
import ParodyBadge from '../components/ParodyBadge.vue';
import ParodyFooter from '../components/ParodyFooter.vue';
import ModeToggle from '../components/ModeToggle.vue';
import EditionToggle from '../components/EditionToggle.vue';
import { longDateLabel } from '../lib/time';

defineProps({
  theme: { type: Object, required: true },
  isHome: { type: Boolean, default: true }
});

const today = longDateLabel();
</script>

<style scoped>
.layout {
  max-width: 960px;
  margin: 0 auto;
  padding: 1.25rem max(16px, 4vw) 3rem;
}

.bs-ears {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem 1rem;
  flex-wrap: wrap;
  font-size: 0.85rem;
  font-style: italic;
  color: var(--color-muted);
}

.bs-nameplate {
  display: block;
  text-align: center;
  font-family: var(--font-nameplate);
  font-size: clamp(2.4rem, 8vw, 4.6rem);
  line-height: 1.1;
  padding: 0.4rem 0 0.5rem;
  color: var(--color-text);
  text-decoration: none;
  overflow-wrap: anywhere;
}

.bs-strip {
  display: flex;
  justify-content: space-between;
  gap: 0.25rem 1rem;
  flex-wrap: wrap;
  font-size: 0.8rem;
  border-top: 3px double var(--color-text);
  border-bottom: 1px solid var(--color-text);
  padding: 0.35rem 0;
}

.bs-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--color-border);
}

.bs-links {
  display: flex;
  gap: 1.25rem;
  font-variant: small-caps;
  letter-spacing: 0.04em;
}

.bs-links a {
  color: var(--color-muted);
}

.bs-links a.active {
  color: var(--color-text);
  font-weight: 700;
}

.bs-controls {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-wrap: wrap;
}

.bs-main {
  padding-top: 1.75rem;
}
</style>
