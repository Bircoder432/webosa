<script setup>
defineProps({
  text: { type: String, default: "Загружаем расписание…" },
});
</script>

<template>
  <div class="splash">
    <div class="splash-head">
      <span class="spinner spinner-accent"></span>
      <span>{{ text }}</span>
    </div>
    <div v-for="n in 3" :key="n" class="sk-row">
      <div class="sk-badge"></div>
      <div class="sk-lines">
        <div class="sk-line w40"></div>
        <div class="sk-line w70"></div>
        <div class="sk-line w55"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.splash {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
}
.splash-head {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 14px;
}
.sk-row {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-m);
  animation: pulse 1.2s ease-in-out infinite;
}
.sk-row + .sk-row {
  margin-top: 10px;
}
.sk-badge {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: var(--surface-2);
  flex-shrink: 0;
}
.sk-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.sk-line {
  height: 10px;
  border-radius: 5px;
  background: var(--surface-2);
}
.w40 { width: 40%; }
.w55 { width: 55%; }
.w70 { width: 70%; }
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
}
</style>
