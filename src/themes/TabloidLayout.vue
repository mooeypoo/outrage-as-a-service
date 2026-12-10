<template>
  <div class="layout tabloid">
    <header class="tb-masthead">
      <div class="tb-inner">
        <a href="#/" class="tb-logo">
          <span class="tb-logo-main">{{ theme.tokens.publicationName }}</span>
          <span class="tb-logo-sub">{{ theme.tokens.tagline }}</span>
        </a>
        <ParodyBadge text="Parody · Not real news" />
      </div>
    </header>

    <nav class="tb-nav">
      <div class="tb-inner">
        <div class="tb-links">
          <a href="#/" :class="{ active: isHome }">Home</a>
          <a href="#/about" :class="{ active: !isHome }">About</a>
        </div>
        <div class="tb-controls">
          <EditionToggle />
          <ModeToggle />
        </div>
      </div>
    </nav>

    <main class="tb-main">
      <slot />
    </main>

    <div class="tb-footer">
      <ParodyFooter />
    </div>
  </div>
</template>

<script setup>
import ParodyBadge from '../components/ParodyBadge.vue';
import ParodyFooter from '../components/ParodyFooter.vue';
import ModeToggle from '../components/ModeToggle.vue';
import EditionToggle from '../components/EditionToggle.vue';

defineProps({
  theme: { type: Object, required: true },
  isHome: { type: Boolean, default: true }
});
</script>

<style scoped>
.tb-inner,
.tb-main,
.tb-footer {
  max-width: 960px;
  margin: 0 auto;
  padding-inline: max(16px, 4vw);
}

.tb-masthead {
  background: var(--color-accent);
  color: #fff;
}

.tb-masthead .tb-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem 1rem;
  flex-wrap: wrap;
  padding-block: 0.9rem;
}

.tb-logo {
  display: flex;
  flex-direction: column;
  color: #fff;
  text-decoration: none;
}

.tb-logo-main {
  font-family: var(--font-head);
  font-size: clamp(2rem, 6vw, 3rem);
  line-height: 0.95;
  text-transform: uppercase;
}

.tb-logo-sub {
  font-weight: 700;
  font-size: 0.85rem;
}

.tb-nav {
  background: #111;
  color: #fff;
}

.tb-nav .tb-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  padding-block: 0.5rem;
}

.tb-links {
  display: flex;
  gap: 1.25rem;
  font-weight: 700;
  text-transform: uppercase;
  font-size: 0.9rem;
}

.tb-links a {
  color: #bbb;
}

.tb-links a.active {
  color: var(--color-highlight);
}

.tb-controls {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-wrap: wrap;
}

.tb-main {
  padding-block: 1.75rem 0;
}

.tb-footer {
  padding-bottom: 3rem;
}
</style>
