<script setup>
import { useTheme } from "../composables/useTheme.js";
const { isDark, toggleTheme } = useTheme();
</script>

<template>
  <button
    class="icon-btn"
    type="button"
    :title="isDark ? 'Светлая тема' : 'Тёмная тема'"
    :aria-label="isDark ? 'Включить светлую тему' : 'Включить тёмную тему'"
    @click="toggleTheme"
  >
    <i :class="isDark ? 'ri-sun-line' : 'ri-moon-line'" aria-hidden="true"></i>
  </button>
</template>
