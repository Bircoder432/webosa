<script setup>
defineProps({
  title: { type: String, default: "Расписание не найдено" },
  subtitle: { type: String, default: "На выбранную дату занятий нет" },
  icon: { type: String, default: "ri-inbox-line" },
});
</script>

<template>
  <div class="state">
    <i :class="icon" class="state-icon" aria-hidden="true"></i>
    <h3>{{ title }}</h3>
    <p>{{ subtitle }}</p>
    <div v-if="$slots.default" class="state-action">
      <slot />
    </div>
  </div>
</template>
