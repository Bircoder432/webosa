<script setup>
defineProps({
  hideAppLink: Boolean,
});
</script>

<template>
  <footer class="footer">
    <div class="footer-inner">
      <a href="https://github.com/ThisIsHyum/OpenScheduleApi" target="_blank" rel="noopener">
        <i class="ri-github-line" aria-hidden="true"></i>OpenScheduleApi
      </a>
      <a href="https://storozhiloff.ru" target="_blank" rel="noopener">
        <i class="ri-code-s-slash-line" aria-hidden="true"></i>Разработчик
      </a>
      <a href="https://tkpst.ru" target="_blank" rel="noopener">
        <i class="ri-global-line" aria-hidden="true"></i>Сайт ТКПСТ
      </a>
      <router-link v-if="!hideAppLink" to="/app">
        <i class="ri-smartphone-line" aria-hidden="true"></i>Приложение
      </router-link>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  border-top: 1px solid var(--border);
  padding: 18px 16px;
  padding-bottom: max(18px, env(safe-area-inset-bottom));
}
.footer-inner {
  max-width: 1160px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px 22px;
}
.footer a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  text-decoration: none;
  font-size: 13.5px;
  font-weight: 500;
  padding: 6px 2px;
  transition: color 0.12s ease;
}
.footer a:hover {
  color: var(--accent);
}
.footer a.donate {
  color: var(--accent);
  font-weight: 600;
}
.footer a.donate:hover {
  color: var(--brand-mid);
}
</style>
