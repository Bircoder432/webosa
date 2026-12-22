<script setup>
import ThemeToggle from "./ThemeToggle.vue";
</script>

<template>
  <header class="topbar">
    <div class="topbar-inner">
      <router-link to="/" class="brand">
        <img src="/favicon.svg" alt="" width="26" height="26" />
        <span>Расписание <b>ТКПСТ</b></span>
      </router-link>
      <nav class="topbar-actions">
        <slot />
        <ThemeToggle />
      </nav>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--bg);
  border-bottom: 1px solid var(--border);
}
.topbar-inner {
  max-width: 1160px;
  margin: 0 auto;
  height: 60px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--ink);
  font-weight: 700;
  font-size: 16.5px;
  letter-spacing: -0.01em;
  white-space: nowrap;
}
.brand b {
  color: var(--accent);
}
.topbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
@media (max-width: 600px) {
  .topbar-inner {
    padding: 0 16px;
    height: 56px;
  }
  .brand {
    font-size: 15px;
  }
}
</style>
