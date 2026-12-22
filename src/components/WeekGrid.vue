<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from "vue";
import WeekTable from "./WeekTable.vue";
import LessonCard from "./LessonCard.vue";
import ScheduleCard from "./ScheduleCard.vue";
import EmptyState from "./EmptyState.vue";
import { useExport } from "../composables/useExport.js";
import { useTheme } from "../composables/useTheme.js";
import { useViewport } from "../composables/useViewport.js";
import { useNow } from "../composables/useNow.js";
import {
  buildTimeline,
  pluralize,
  parseIso,
  isoOf,
  todayIso as getTodayIso,
  WEEKDAYS_SHORT,
  WEEKDAYS_FULL,
} from "../utils/schedule.js";

const props = defineProps({
  weekSchedule: { type: Array, required: true },
  groupName: { type: String, default: "" },
  badgeIcon: { type: String, default: "ri-group-line" },
  personIcon: { type: String, default: "ri-user-line" },
  hideExportBtn: Boolean,
  live: { type: Boolean, default: true },
});
const emit = defineEmits(["shift-week", "reset-week"]);

const { isMobile } = useViewport();
const { now } = useNow();
const { isLight } = useTheme();
const { exportToImage } = useExport();

const density = ref(readDensity());
const drawerDate = ref(null);
const mobileIndex = ref(0);
const exporting = ref(false);
const closeBtn = ref(null);
let lastFocused = null;
let prevOverflow = "";
let touchX = 0;
let touchY = 0;

function readDensity() {
  try {
    return localStorage.getItem("webosa.density") === "compact"
      ? "compact"
      : "comfort";
  } catch {
    return "comfort";
  }
}
function setDensity(v) {
  density.value = v;
  try {
    localStorage.setItem("webosa.density", v);
  } catch {}
}

const todayIso = computed(() => (props.live ? isoOf(now.value) : ""));
const total = computed(() =>
  props.weekSchedule.reduce((s, d) => s + (d.lessons?.length || 0), 0),
);
const anyError = computed(() => props.weekSchedule.some((d) => d.error));
const isEmptyWeek = computed(() => total.value === 0 && !anyError.value);
const rangeText = computed(() => {
  if (!props.weekSchedule.length) return "";
  const a = props.weekSchedule[0].formattedDate;
  const b = props.weekSchedule[props.weekSchedule.length - 1].formattedDate;
  return `${a} – ${b}`;
});
const drawerDay = computed(() =>
  props.weekSchedule.find((d) => d.date === drawerDate.value),
);
const currentDay = computed(
  () =>
    props.weekSchedule[mobileIndex.value] ||
    props.weekSchedule[0] || { date: "", formattedDate: "", lessons: [] },
);
const currentTimeline = computed(() =>
  buildTimeline(currentDay.value.lessons, currentDay.value.date),
);

const short = (iso) => (iso ? WEEKDAYS_SHORT[parseIso(iso).getDay()] : "");
const full = (iso) => (iso ? WEEKDAYS_FULL[parseIso(iso).getDay()] : "");

function todayIndex() {
  const t = getTodayIso();
  const i = props.weekSchedule.findIndex((d) => d.date === t);
  return i >= 0 ? i : 0;
}

watch(
  () => props.weekSchedule,
  () => {
    mobileIndex.value = todayIndex();
    drawerDate.value = null;
  },
  { immediate: true },
);

function openDay(date) {
  lastFocused = document.activeElement;
  drawerDate.value = date;
}
function closeDrawer() {
  drawerDate.value = null;
}

watch(drawerDate, async (val) => {
  if (val) {
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    await nextTick();
    closeBtn.value?.focus();
  } else {
    document.body.style.overflow = prevOverflow;
    if (lastFocused instanceof HTMLElement) lastFocused.focus();
    lastFocused = null;
  }
});

function onKeydown(e) {
  if (e.key === "Escape" && drawerDate.value) {
    e.preventDefault();
    closeDrawer();
  }
}
onMounted(() => document.addEventListener("keydown", onKeydown));
onUnmounted(() => {
  document.removeEventListener("keydown", onKeydown);
  document.body.style.overflow = prevOverflow || "";
});

function prevDay() {
  const len = props.weekSchedule.length;
  if (len) mobileIndex.value = (mobileIndex.value - 1 + len) % len;
}
function nextDay() {
  const len = props.weekSchedule.length;
  if (len) mobileIndex.value = (mobileIndex.value + 1) % len;
}
function onTouchStart(e) {
  touchX = e.changedTouches[0].clientX;
  touchY = e.changedTouches[0].clientY;
}
function onTouchEnd(e) {
  const dx = e.changedTouches[0].clientX - touchX;
  const dy = e.changedTouches[0].clientY - touchY;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
    dx < 0 ? nextDay() : prevDay();
  }
}

async function exportWeek() {
  if (exporting.value) return;
  exporting.value = true;
  try {
    await exportToImage(
      [],
      props.groupName,
      "",
      isLight.value,
      true,
      props.weekSchedule,
    );
  } finally {
    exporting.value = false;
  }
}
</script>

<template>
  <section class="wk">
    <div class="wk-toolbar">
      <div class="wk-id">
        <h2 class="wk-title">{{ groupName }}</h2>
        <div class="wk-range">
          <i class="ri-calendar-line" aria-hidden="true"></i>
          {{ rangeText }} · {{ total }}
          {{ pluralize(total, "пара", "пары", "пар") }} за неделю
        </div>
      </div>

      <div class="wk-controls">
        <div class="wk-nav">
          <button
            class="icon-btn"
            type="button"
            aria-label="Предыдущая неделя"
            title="Предыдущая неделя"
            @click="emit('shift-week', -1)"
          >
            <i class="ri-arrow-left-s-line" aria-hidden="true"></i>
          </button>
          <button class="wk-current" type="button" @click="emit('reset-week')">
            Текущая
          </button>
          <button
            class="icon-btn"
            type="button"
            aria-label="Следующая неделя"
            title="Следующая неделя"
            @click="emit('shift-week', 1)"
          >
            <i class="ri-arrow-right-s-line" aria-hidden="true"></i>
          </button>
        </div>

        <div v-if="!isMobile" class="wk-density" role="group" aria-label="Плотность таблицы">
          <button
            type="button"
            :class="{ on: density === 'comfort' }"
            :aria-pressed="density === 'comfort'"
            @click="setDensity('comfort')"
          >
            Комфорт
          </button>
          <button
            type="button"
            :class="{ on: density === 'compact' }"
            :aria-pressed="density === 'compact'"
            @click="setDensity('compact')"
          >
            Компакт
          </button>
        </div>

        <button
          v-if="!hideExportBtn"
          class="btn-primary wk-export"
          type="button"
          :disabled="exporting || !weekSchedule.length"
          @click="exportWeek"
        >
          <span v-if="exporting" class="spinner"></span>
          <i v-else class="ri-image-line" aria-hidden="true"></i>
          {{ exporting ? "Готовим…" : "Сохранить PNG" }}
        </button>
      </div>
    </div>

    <EmptyState
      v-if="isEmptyWeek"
      title="Неделя пуста"
      subtitle="На этой неделе занятий нет — переключите неделю стрелками выше"
    />

    <!-- Мобильная лента -->
    <div v-else-if="isMobile" class="agenda">
      <div class="day-tabs" role="tablist" aria-label="Дни недели">
        <button
          v-for="(d, i) in weekSchedule"
          :key="d.date"
          type="button"
          role="tab"
          class="day-tab"
          :class="{ on: i === mobileIndex, today: d.date === todayIso }"
          :aria-selected="i === mobileIndex"
          @click="mobileIndex = i"
        >
          <span class="dt-dow">{{ short(d.date) }}</span>
          <span class="dt-date">{{ d.formattedDate.slice(0, 5) }}</span>
          <span class="dt-dot" :class="{ has: d.lessons.length > 0 }" aria-hidden="true"></span>
        </button>
      </div>

      <div
        class="agenda-day"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <div class="agenda-head">
          <span class="agenda-name" :class="{ today: currentDay.date === todayIso }">
            {{ full(currentDay.date) }}
          </span>
          <span class="agenda-sub">
            {{ currentDay.formattedDate }} ·
            {{ currentDay.lessons.length }}
            {{ pluralize(currentDay.lessons.length, "пара", "пары", "пар") }}
          </span>
          <div class="agenda-pager">
            <button class="icon-btn" type="button" aria-label="Предыдущий день" @click="prevDay">
              <i class="ri-arrow-left-s-line" aria-hidden="true"></i>
            </button>
            <button class="icon-btn" type="button" aria-label="Следующий день" @click="nextDay">
              <i class="ri-arrow-right-s-line" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        <div v-if="currentDay.error" class="agenda-empty error">
          <i class="ri-wifi-off-line" aria-hidden="true"></i>
          <span>Не удалось загрузить этот день</span>
        </div>
        <div v-else-if="!currentDay.lessons.length" class="agenda-empty">
          <i class="ri-inbox-line" aria-hidden="true"></i>
          <span>Нет занятий</span>
        </div>
        <div v-else class="agenda-list">
          <template v-for="(item, i) in currentTimeline" :key="i">
            <LessonCard
              v-if="item.type === 'lesson'"
              :lesson="item.data"
              :dateIso="currentDay.date"
              :live="live"
              :now="now"
              :personIcon="personIcon"
            />
            <div v-else class="gap" :class="item.kind">
              <span class="gap-line"></span>
              <span class="gap-label">
                {{ item.kind === "window" ? "Окно" : "Перемена" }} · {{ item.minutes }} мин
              </span>
              <span class="gap-line"></span>
            </div>
          </template>
        </div>
      </div>
      <p class="agenda-hint">Листайте свайпом или выберите день выше</p>
    </div>

    <!-- Таблица -->
    <WeekTable
      v-else
      :weekSchedule="weekSchedule"
      :density="density"
      :live="live"
      :now="now"
      @open-day="openDay"
    />

    <!-- Панель дня -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="drawerDay"
          class="drawer-scrim"
          @click="closeDrawer"
          aria-hidden="true"
        ></div>
      </Transition>
      <Transition name="drawer">
        <aside
          v-if="drawerDay"
          class="drawer"
          role="dialog"
          aria-modal="true"
          :aria-label="`${full(drawerDay.date)}, ${drawerDay.formattedDate}`"
        >
          <div class="drawer-head">
            <span class="drawer-title">
              {{ full(drawerDay.date) }}, {{ drawerDay.formattedDate }}
            </span>
            <button
              ref="closeBtn"
              class="icon-btn"
              type="button"
              aria-label="Закрыть"
              @click="closeDrawer"
            >
              <i class="ri-close-line" aria-hidden="true"></i>
            </button>
          </div>
          <div class="drawer-body">
            <ScheduleCard
              v-if="drawerDay.lessons.length"
              :lessons="drawerDay.lessons"
              :groupName="groupName"
              :date="drawerDay.formattedDate"
              :dateIso="drawerDay.date"
              :badgeIcon="badgeIcon"
              :live="live"
            />
            <EmptyState
              v-else
              title="Нет занятий"
              subtitle="В этот день пар нет"
            />
          </div>
        </aside>
      </Transition>
    </Teleport>
  </section>
</template>

<style scoped>
.wk {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
}
.wk-toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--border);
}
.wk-id {
  min-width: 0;
}
.wk-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  overflow-wrap: anywhere;
}
.wk-range {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  color: var(--muted);
  font-size: 13px;
}
.wk-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.wk-nav {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 1px solid var(--border);
  border-radius: var(--radius-s);
  padding: 3px;
}
.wk-nav .icon-btn {
  width: 34px;
  height: 34px;
  border: none;
  background: transparent;
}
.wk-current {
  border: none;
  background: transparent;
  color: var(--accent);
  font-size: 13px;
  font-weight: 700;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.12s ease;
}
.wk-current:hover {
  background: var(--surface-2);
}
.wk-density {
  display: inline-flex;
  gap: 2px;
  background: var(--surface-2);
  border-radius: var(--radius-s);
  padding: 3px;
}
.wk-density button {
  border: none;
  background: transparent;
  color: var(--muted);
  font-size: 13px;
  font-weight: 600;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.12s ease, color 0.12s ease;
}
.wk-density button:hover:not(.on) {
  color: var(--ink);
}
.wk-density button.on {
  background: var(--brand);
  color: #fff;
}
.wk-export {
  height: 40px;
  padding: 0 16px;
  font-size: 13.5px;
}

/* Мобильная лента */
.day-tabs {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 6px;
  margin-bottom: 14px;
}
.day-tab {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 10px;
  padding: 8px 4px 7px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  cursor: pointer;
  font-family: inherit;
  transition: border-color 0.12s ease, background-color 0.12s ease;
}
.day-tab.on {
  border-color: var(--brand);
  background: var(--accent-soft);
}
.dt-dow {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
}
.day-tab.today .dt-dow {
  color: var(--accent);
}
.dt-date {
  font-size: 10.5px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
.dt-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: transparent;
}
.dt-dot.has {
  background: var(--brand-cyan);
}
.agenda-day {
  border: 1px solid var(--border);
  border-radius: var(--radius-m);
  padding: 14px;
}
.agenda-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
  margin-bottom: 12px;
}
.agenda-name {
  font-size: 16px;
  font-weight: 700;
}
.agenda-name.today {
  color: var(--accent);
}
.agenda-sub {
  font-size: 12.5px;
  color: var(--muted);
}
.agenda-pager {
  margin-left: auto;
  display: inline-flex;
  gap: 6px;
}
.agenda-pager .icon-btn {
  width: 36px;
  height: 36px;
}
.agenda-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.agenda-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 40px 12px;
  color: var(--muted);
  font-size: 13.5px;
  text-align: center;
}
.agenda-empty i {
  font-size: 24px;
}
.agenda-empty.error {
  color: var(--danger);
}
.agenda-hint {
  margin: 10px 0 0;
  text-align: center;
  font-size: 12px;
  color: var(--muted);
}

/* Панель дня */
.drawer-scrim {
  position: fixed;
  inset: 0;
  background: rgba(4, 12, 18, 0.5);
  z-index: 190;
}
.drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(480px, 100vw);
  background: var(--bg);
  border-left: 1px solid var(--border-strong);
  z-index: 200;
  display: flex;
  flex-direction: column;
}
.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border);
}
.drawer-title {
  font-size: 15px;
  font-weight: 700;
}
.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}
.drawer-enter-active,
.drawer-leave-active {
  transition: transform 0.16s ease;
}
.drawer-enter-from,
.drawer-leave-to {
  transform: translateX(100%);
}

@media (max-width: 600px) {
  .wk {
    padding: 14px;
  }
  .wk-controls {
    width: 100%;
    justify-content: space-between;
  }
  .wk-export {
    flex: 1;
  }
}
</style>
