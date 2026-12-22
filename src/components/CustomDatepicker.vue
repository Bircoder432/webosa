<script setup>
import { ref, computed, watch } from "vue";
import vClickOutside from "../directives/clickOutside.js";
import {
  MONTHS_FULL,
  WEEKDAYS_SHORT,
  isoOf,
  todayIso,
  parseIso,
  formatRu,
} from "../utils/schedule.js";

const props = defineProps({
  modelValue: { type: String, default: todayIso },
});
const emit = defineEmits(["update:modelValue"]);

const open = ref(false);
const up = ref(false);
const alignRight = ref(false);
const rootEl = ref(null);
const triggerEl = ref(null);

const view = ref({ y: 2026, m: 0 });
const weekdayHeader = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function syncView() {
  const d = props.modelValue ? parseIso(props.modelValue) : new Date();
  view.value = { y: d.getFullYear(), m: d.getMonth() };
}
syncView();
watch(() => props.modelValue, syncView);

const label = computed(() => {
  const t = todayIso();
  const tm = isoOf(new Date(Date.now() + 864e5));
  const ys = isoOf(new Date(Date.now() - 864e5));
  if (props.modelValue === t) return "Сегодня";
  if (props.modelValue === tm) return "Завтра";
  if (props.modelValue === ys) return "Вчера";
  return formatRu(props.modelValue);
});
const sub = computed(() => {
  if (["Сегодня", "Завтра", "Вчера"].includes(label.value)) {
    return formatRu(props.modelValue).slice(0, 5);
  }
  return WEEKDAYS_SHORT[parseIso(props.modelValue).getDay()];
});

const title = computed(
  () => `${MONTHS_FULL[view.value.m]} ${view.value.y}`,
);

const cells = computed(() => {
  const { y, m } = view.value;
  const first = new Date(y, m, 1);
  const offset = (first.getDay() + 6) % 7;
  const t = todayIso();
  const list = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(y, m, 1 - offset + i);
    const iso = isoOf(d);
    list.push({
      iso,
      day: d.getDate(),
      other: d.getMonth() !== m,
      today: iso === t,
      selected: iso === props.modelValue,
      weekend: d.getDay() === 0 || d.getDay() === 6,
    });
  }
  return list;
});

function measure() {
  const rect = rootEl.value.getBoundingClientRect();
  const below = window.innerHeight - rect.bottom;
  const above = rect.top;
  up.value = below < 350 && above > below;
  alignRight.value = rect.left + 300 > window.innerWidth - 12;
}

function toggle() {
  if (!open.value) {
    syncView();
    measure();
  }
  open.value = !open.value;
}
function close() {
  open.value = false;
}
function shiftMonth(dir) {
  const d = new Date(view.value.y, view.value.m + dir, 1);
  view.value = { y: d.getFullYear(), m: d.getMonth() };
}
function select(cell) {
  emit("update:modelValue", cell.iso);
  open.value = false;
  triggerEl.value?.focus();
}
function selectToday() {
  emit("update:modelValue", todayIso());
  open.value = false;
  triggerEl.value?.focus();
}
function onKeydown(e) {
  if (e.key === "Escape" && open.value) {
    e.preventDefault();
    close();
    triggerEl.value?.focus();
  }
}
</script>

<template>
  <div
    ref="rootEl"
    class="dp"
    :class="{ open }"
    v-click-outside="close"
    @keydown="onKeydown"
  >
    <button
      ref="triggerEl"
      type="button"
      class="dp-trigger"
      :aria-expanded="open"
      @click="toggle"
    >
      <span class="dp-value">
        {{ label }}
        <span class="dp-sub">{{ sub }}</span>
      </span>
      <i class="ri-calendar-2-line dp-icon" aria-hidden="true"></i>
    </button>

    <div v-show="open" class="dp-pop" :class="{ up, right: alignRight }">
      <div class="dp-head">
        <button type="button" class="dp-nav" aria-label="Предыдущий месяц" @click="shiftMonth(-1)">
          <i class="ri-arrow-left-s-line" aria-hidden="true"></i>
        </button>
        <span class="dp-title">{{ title }}</span>
        <button type="button" class="dp-nav" aria-label="Следующий месяц" @click="shiftMonth(1)">
          <i class="ri-arrow-right-s-line" aria-hidden="true"></i>
        </button>
      </div>
      <div class="dp-weekdays">
        <span v-for="w in weekdayHeader" :key="w">{{ w }}</span>
      </div>
      <div class="dp-grid">
        <button
          v-for="cell in cells"
          :key="cell.iso"
          type="button"
          class="dp-cell"
          :class="{
            other: cell.other,
            today: cell.today,
            selected: cell.selected,
            weekend: cell.weekend,
          }"
          @click="select(cell)"
        >
          {{ cell.day }}
        </button>
      </div>
      <div class="dp-foot">
        <button type="button" class="dp-today" @click="selectToday">
          Сегодня
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dp {
  position: relative;
}
.dp-trigger {
  width: 100%;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-s);
  background: var(--surface);
  color: var(--ink);
  font-size: 14.5px;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.12s ease;
}
.dp-trigger:hover {
  border-color: var(--border-strong);
}
.dp.open .dp-trigger {
  border-color: var(--accent);
}
.dp-value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}
.dp-sub {
  color: var(--muted);
  font-weight: 400;
  font-size: 12.5px;
  margin-left: 6px;
}
.dp-icon {
  color: var(--muted);
  font-size: 16px;
  flex-shrink: 0;
}
.dp-pop {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  width: 300px;
  max-width: calc(100vw - 32px);
  z-index: 60;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-m);
  padding: 12px;
}
.dp-pop.up {
  top: auto;
  bottom: calc(100% + 6px);
}
.dp-pop.right {
  left: auto;
  right: 0;
}
.dp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.dp-title {
  font-size: 14px;
  font-weight: 700;
}
.dp-nav {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--muted);
  border-radius: 8px;
  font-size: 18px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.12s ease, color 0.12s ease;
}
.dp-nav:hover {
  background: var(--surface-2);
  color: var(--accent);
}
.dp-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-bottom: 4px;
}
.dp-weekdays span {
  text-align: center;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--muted);
  padding: 4px 0;
}
.dp-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}
.dp-cell {
  height: 36px;
  border: 1px solid transparent;
  background: transparent;
  border-radius: 8px;
  color: var(--ink);
  font-size: 13.5px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.12s ease;
  font-variant-numeric: tabular-nums;
}
.dp-cell:hover:not(.selected) {
  background: var(--surface-2);
}
.dp-cell.other {
  color: var(--muted);
  opacity: 0.55;
}
.dp-cell.weekend:not(.selected):not(.other) {
  color: var(--muted);
}
.dp-cell.today {
  border-color: var(--accent);
  font-weight: 700;
}
.dp-cell.selected {
  background: var(--brand);
  color: #fff;
  font-weight: 700;
}
.dp-foot {
  display: flex;
  justify-content: center;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--border);
}
.dp-today {
  border: none;
  background: transparent;
  color: var(--accent);
  font-size: 13.5px;
  font-weight: 600;
  padding: 7px 14px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.12s ease;
}
.dp-today:hover {
  background: var(--surface-2);
}
</style>
