<script setup>
import { ref, computed } from "vue";
import LessonCard from "./LessonCard.vue";
import { useExport } from "../composables/useExport.js";
import { useTheme } from "../composables/useTheme.js";
import { useNow } from "../composables/useNow.js";
import {
  buildTimeline,
  pluralize,
  parseIso,
  WEEKDAYS_FULL,
} from "../utils/schedule.js";

const props = defineProps({
  lessons: { type: Array, required: true },
  groupName: { type: String, default: "" },
  date: { type: String, default: "" },
  dateIso: { type: String, default: "" },
  badgeIcon: { type: String, default: "ri-group-line" },
  hideExportBtn: Boolean,
  live: { type: Boolean, default: true },
});

const { now } = useNow();
const { isLight } = useTheme();
const { exportToImage } = useExport();
const exporting = ref(false);

const timeline = computed(() => buildTimeline(props.lessons, props.dateIso));
const personIcon = computed(() =>
  props.badgeIcon === "ri-user-line" ? "ri-group-line" : "ri-user-line",
);
const dateLine = computed(() => {
  if (props.dateIso) {
    const wd = WEEKDAYS_FULL[parseIso(props.dateIso).getDay()];
    return `${wd}, ${props.date}`;
  }
  return props.date;
});

async function onExport() {
  if (exporting.value) return;
  exporting.value = true;
  try {
    await exportToImage(
      props.lessons,
      props.groupName,
      props.date,
      isLight.value,
      false,
      [],
      props.dateIso,
    );
  } finally {
    exporting.value = false;
  }
}
</script>

<template>
  <article class="schedule">
    <header class="sch-head">
      <div class="sch-info">
        <h2 class="sch-title">
          <i :class="badgeIcon" class="sch-title-icon" aria-hidden="true"></i>
          {{ groupName }}
        </h2>
        <div class="sch-date">
          <i class="ri-calendar-line" aria-hidden="true"></i>{{ dateLine }}
        </div>
      </div>
      <div class="sch-side">
        <span class="sch-count">
          {{ lessons.length }}
          {{ pluralize(lessons.length, "пара", "пары", "пар") }}
        </span>
        <button
          v-if="!hideExportBtn"
          class="icon-btn"
          type="button"
          :disabled="exporting"
          title="Сохранить как изображение"
          @click="onExport"
        >
          <i
            :class="exporting ? 'ri-loader-4-line spin' : 'ri-save-line'"
            aria-hidden="true"
          ></i>
        </button>
      </div>
    </header>

    <div class="sch-list">
      <template v-for="(item, i) in timeline" :key="i">
        <LessonCard
          v-if="item.type === 'lesson'"
          :lesson="item.data"
          :dateIso="dateIso"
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
  </article>
</template>

<style scoped>
.schedule {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 22px;
}
.sch-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--border);
}
.sch-info {
  min-width: 0;
}
.sch-title {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-wrap: anywhere;
}
.sch-title-icon {
  color: var(--accent);
  font-size: 18px;
  flex-shrink: 0;
}
.sch-date {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  color: var(--muted);
  font-size: 13px;
}
.sch-side {
  display: flex;
  align-items: center;
  gap: 12px;
}
.sch-count {
  color: var(--muted);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}
.sch-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
@media (max-width: 600px) {
  .schedule {
    padding: 16px;
  }
  .sch-title {
    font-size: 17px;
  }
}
</style>
