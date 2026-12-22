<script setup>
import { computed } from "vue";
import WeekTable from "./WeekTable.vue";
import { pluralize } from "../utils/schedule.js";

const props = defineProps({
  weekSchedule: { type: Array, required: true },
  groupName: { type: String, default: "" },
});

const total = computed(() =>
  props.weekSchedule.reduce((s, d) => s + (d.lessons?.length || 0), 0),
);
const range = computed(() => {
  if (!props.weekSchedule.length) return "";
  const a = props.weekSchedule[0].formattedDate;
  const b = props.weekSchedule[props.weekSchedule.length - 1].formattedDate;
  return `${a} – ${b}`;
});
const generated = computed(() =>
  new Date().toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }),
);
</script>

<template>
  <div class="sheet">
    <header class="sheet-head">
      <div>
        <h1>{{ groupName }}</h1>
        <p>
          {{ range }} · {{ total }}
          {{ pluralize(total, "пара", "пары", "пар") }} за неделю
        </p>
      </div>
      <span class="sheet-brand">Расписание ТКПСТ</span>
    </header>

    <WeekTable
      :weekSchedule="weekSchedule"
      exportMode
      density="comfort"
      :live="false"
    />

    <footer class="sheet-foot">
      КЧ — классный час (пн, 1-я и 5-я пары) · Окно — свободная пара ·
      Сформировано {{ generated }}
    </footer>
  </div>
</template>

<style scoped>
.sheet {
  background: var(--bg);
  padding: 28px;
}
.sheet-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}
.sheet-head h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: var(--ink);
}
.sheet-head p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--muted);
}
.sheet-brand {
  font-size: 12px;
  font-weight: 700;
  color: var(--accent);
  white-space: nowrap;
}
.sheet-foot {
  margin-top: 12px;
  font-size: 11px;
  color: var(--muted);
}
</style>
