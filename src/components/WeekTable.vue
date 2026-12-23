<script setup>
import { computed, ref, watch, nextTick, onMounted } from "vue";
import {
  buildWeekMatrix,
  parseIso,
  isoOf,
  timeProgress,
  WEEKDAYS_SHORT,
  WEEKDAYS_FULL,
} from "../utils/schedule.js";

const props = defineProps({
  weekSchedule: { type: Array, required: true },
  density: { type: String, default: "comfort" },
  exportMode: Boolean,
  live: { type: Boolean, default: true },
  now: { type: Date, default: null },
});

const emit = defineEmits(["open-day"]);
const scrollEl = ref(null);

const matrix = computed(() => buildWeekMatrix(props.weekSchedule));
const todayIso = computed(() =>
  props.live && props.now ? isoOf(props.now) : "",
);

/** Ключ «дата|индекс слота» → прогресс идущей прямо сейчас пары. */
const liveCells = computed(() => {
  const map = new Map();
  if (!props.live || !props.now || props.exportMode) return map;
  for (const day of matrix.value.days) {
    day.cells.forEach((cell, si) => {
      if (cell.type !== "lesson" && cell.type !== "kch") return;
      const s = timeProgress(
        props.now,
        day.date,
        cell.lesson.startTime,
        cell.lesson.endTime,
      );
      if (s?.status === "current") map.set(`${day.date}|${si}`, s);
    });
  }
  return map;
});

const gridStyle = computed(() => ({
  gridTemplateColumns: props.exportMode
    ? `84px repeat(${matrix.value.days.length}, 196px)`
    : `76px repeat(${matrix.value.days.length}, minmax(158px, 1fr))`,
}));

const short = (iso) => WEEKDAYS_SHORT[parseIso(iso).getDay()];
const full = (iso) => WEEKDAYS_FULL[parseIso(iso).getDay()];
const isToday = (iso) => iso === todayIso.value;

function scrollToToday() {
  if (props.exportMode || !scrollEl.value) return;
  const idx = matrix.value.days.findIndex((d) => d.date === todayIso.value);
  if (idx < 0) return;
  const el = scrollEl.value;
  if (el.scrollWidth <= el.clientWidth + 4) return;
  const head = el.querySelector(`[data-col="${idx}"]`);
  if (!head) return;
  el.scrollTo({
    left: Math.max(0, head.offsetLeft - 90),
    behavior: "auto",
  });
}

onMounted(() => nextTick(scrollToToday));
watch(() => props.weekSchedule, () => nextTick(scrollToToday));
</script>

<template>
  <div class="wt" :class="[density, { export: exportMode }]">
    <div ref="scrollEl" class="wt-scroll">
      <div class="wt-grid" :style="gridStyle">
        <div class="wt-corner" :style="{ gridColumn: 1, gridRow: 1 }">
          <span>Пара</span>
          <span class="wt-corner-sub">время</span>
        </div>
        <button
          v-for="(day, di) in matrix.days"
          :key="'h' + day.date"
          type="button"
          class="wt-head"
          :class="{ today: isToday(day.date), error: day.error }"
          :style="{ gridColumn: di + 2, gridRow: 1 }"
          :data-col="di"
          :disabled="exportMode"
          :title="day.error ? 'День не загрузился' : `Открыть ${full(day.date)} подробно`"
          @click="emit('open-day', day.date)"
        >
          <span class="wt-dow">
            {{ short(day.date) }}
            <span v-if="isToday(day.date)" class="wt-today-dot" aria-hidden="true"></span>
          </span>
          <span class="wt-date">{{ day.formattedDate.slice(0, 5) }}</span>
          <span class="wt-count">
            {{ day.error ? "сбой" : day.lessons.length }}
          </span>
        </button>
        <template v-for="(slot, si) in matrix.slots" :key="'s' + slot.order">
          <div class="wt-time" :style="{ gridColumn: 1, gridRow: si + 2 }">
            <span class="wt-order">{{ slot.order }}</span>
            <span class="wt-start">{{ slot.start }}</span>
            <span class="wt-end">{{ slot.end }}</span>
          </div>
          <template v-for="(day, di) in matrix.days" :key="day.date + slot.order">
            <button
              v-if="day.cells[si].type === 'lesson' || day.cells[si].type === 'kch'"
              type="button"
              class="wt-cell filled"
              :class="[
                day.cells[si].type,
                { today: isToday(day.date), live: !!liveCells.get(day.date + '|' + si) },
              ]"
              :style="{ gridColumn: di + 2, gridRow: si + 2 }"
              :disabled="exportMode"
              @click="emit('open-day', day.date)"
            >
              <span class="wt-num" :class="{ kch: day.cells[si].type === 'kch' }">
                {{ day.cells[si].num }}
              </span>
              <span class="wt-title">{{ day.cells[si].lesson.title }}</span>
              <span class="wt-meta">{{ day.cells[si].lesson.cabinet || "—" }}</span>
              <span class="wt-meta">{{ day.cells[si].lesson.teacher || "—" }}</span>
              <span
                v-if="liveCells.get(day.date + '|' + si)"
                class="wt-progress"
                aria-hidden="true"
              >
                <span
                  class="wt-progress-fill"
                  :style="{ width: (liveCells.get(day.date + '|' + si).progress * 100).toFixed(1) + '%' }"
                ></span>
              </span>
            </button>
            <div
              v-else
              class="wt-cell"
              :class="[day.cells[si].type, { today: isToday(day.date) }]"
              :style="{ gridColumn: di + 2, gridRow: si + 2 }"
            >
              <template v-if="day.cells[si].type === 'window'">
                <span class="wt-window">Окно</span>
                <span v-if="day.cells[si].minutes" class="wt-window-sub">
                  {{ day.cells[si].minutes }} мин
                </span>
              </template>
              <span v-else class="wt-dash">—</span>
            </div>
          </template>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wt-scroll {
  overflow-x: auto;
  padding-bottom: 4px;
}
.wt.export .wt-scroll {
  overflow: visible;
  padding-bottom: 0;
}
.wt-grid {
  display: grid;
  gap: 1px;
  background: var(--border);
  border: 1px solid var(--border);
  border-radius: var(--radius-m);
  overflow: hidden;
}
.wt-corner,
.wt-head,
.wt-time,
.wt-cell {
  background: var(--surface);
  min-width: 0;
}
.wt-corner {
  position: sticky;
  left: 0;
  z-index: 3;
  background: var(--surface-2);
  padding: 10px 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
}
.wt-corner-sub {
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.03em;
  text-transform: none;
}
.wt-head {
  border: none;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  background: var(--surface-2);
  padding: 10px 12px;
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-rows: auto auto;
  column-gap: 8px;
  align-items: center;
  transition: background-color 0.12s ease;
}
.wt-head:hover:not(:disabled) {
  background: var(--accent-soft);
}
.wt-head:disabled {
  cursor: default;
}
.wt-dow {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.wt-head.today .wt-dow {
  color: var(--accent);
}
.wt-today-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
}
.wt-date {
  grid-column: 1;
  font-size: 12px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
.wt-count {
  grid-column: 2;
  grid-row: 1 / span 2;
  font-size: 12px;
  font-weight: 700;
  color: var(--muted);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 2px 7px;
  font-variant-numeric: tabular-nums;
}
.wt-head.error .wt-count {
  color: var(--danger);
  border-color: var(--danger);
}
.wt-time {
  position: sticky;
  left: 0;
  z-index: 2;
  background: var(--surface-2);
  padding: 10px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  font-variant-numeric: tabular-nums;
}
.wt.export .wt-corner,
.wt.export .wt-time {
  position: static;
}
.wt-order {
  font-size: 13px;
  font-weight: 800;
  color: var(--accent);
}
.wt-start {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
}
.wt-end {
  font-size: 11px;
  color: var(--muted);
}
.wt-cell {
  position: relative;
  overflow: hidden;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  min-height: 96px;
  border: none;
  font-family: inherit;
  text-align: left;
}
.wt.compact .wt-cell {
  min-height: 72px;
  padding: 8px 10px;
  gap: 2px;
}
.wt-cell.filled {
  cursor: pointer;
  transition: background-color 0.12s ease;
}
.wt-cell.filled:hover:not(:disabled) {
  background: var(--surface-2);
}
.wt-cell.filled:disabled {
  cursor: default;
}
.wt-cell.today {
  background: var(--surface-2);
}
.wt-cell.today.filled:hover:not(:disabled) {
  background: var(--accent-soft);
}
.wt-cell.kch {
  background: var(--accent-soft);
}
.wt-cell.live {
  background: var(--accent-soft);
}
.wt-progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
}
.wt-progress-fill {
  display: block;
  height: 100%;
  background: var(--accent);
  transition: width 0.5s linear;
}
.wt-num {
  align-self: flex-end;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
  margin-bottom: 2px;
}
.wt-cell.today .wt-num,
.wt-cell.live .wt-num {
  background: var(--surface);
}
.wt-num.kch {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
  font-size: 9.5px;
  letter-spacing: 0.03em;
}
.wt-title {
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--ink);
  overflow-wrap: anywhere;
}
.wt.compact .wt-title {
  font-size: 12.5px;
}
.wt-meta {
  font-size: 12px;
  line-height: 1.3;
  color: var(--muted);
  overflow-wrap: anywhere;
}
.wt.compact .wt-meta {
  font-size: 11px;
}
.wt-cell.window {
  align-items: center;
  justify-content: center;
}
.wt-window {
  font-size: 12px;
  font-weight: 700;
  color: var(--accent);
}
.wt-window-sub {
  font-size: 11px;
  color: var(--muted);
}
.wt-cell.empty,
.wt-cell.error {
  align-items: center;
  justify-content: center;
}
.wt-dash {
  color: var(--border-strong);
  font-size: 14px;
}
.wt-legend {
  margin: 10px 2px 0;
  font-size: 11.5px;
  color: var(--muted);
}
</style>
