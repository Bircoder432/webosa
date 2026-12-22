<script setup>
defineProps({
  icon: { type: String, default: "ri-graduation-cap-line" },
  message: {
    type: String,
    default: "Выберите корпус и группу для просмотра расписания",
  },
});
</script>

<template>
  <div class="state">
    <i :class="icon" class="state-icon" aria-hidden="true"></i>
    <p>{{ message }}</p>
  </div>
</template>
