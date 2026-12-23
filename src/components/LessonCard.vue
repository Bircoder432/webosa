<script setup>
import { computed } from "vue";
import { shortTime, timeProgress } from "../utils/schedule.js";

const props = defineProps({
  lesson: { type: Object, required: true },
  compact: Boolean,
  dateIso: { type: String, default: "" },
  live: { type: Boolean, default: true },
  now: { type: Date, default: null },
  personIcon: { type: String, default: "ri-user-line" },
});

const orderLabel = computed(
  () => props.lesson.displayOrder ?? props.lesson.order,
);
const isKch = computed(() => orderLabel.value === "КЧ");

const liveState = computed(() =>
  props.live
    ? timeProgress(
        props.now,
        props.dateIso,
        props.lesson.startTime,
        props.lesson.endTime,
      )
    : null,
);
const status = computed(() => liveState.value?.status ?? "");
const pct = computed(() =>
  liveState.value ? Math.round(liveState.value.progress * 1000) / 10 : 0,
);
</script>

<template>
  <article
    class="lesson"
    :class="{ compact, current: status === 'current', past: status === 'past' }"
  >
    <div class="l-time">
      <span class="l-start">{{ shortTime(lesson.startTime) }}</span>
      <span class="l-end">{{ shortTime(lesson.endTime) }}</span>
    </div>
    <div class="l-body">
      <div class="l-title">{{ lesson.title }}</div>
      <div class="l-meta">
        <span class="l-meta-item">
          <i class="ri-door-line" aria-hidden="true"></i>{{ lesson.cabinet || "—" }}
        </span>
        <span class="l-meta-item">
          <i :class="personIcon" aria-hidden="true"></i>{{ lesson.teacher || "—" }}
        </span>
        <span v-if="status === 'current'" class="l-live">Сейчас</span>
        <span v-if="status === 'current'" class="l-left">
          осталось {{ liveState.remaining }} мин
        </span>
      </div>
    </div>
    <div class="l-order" :class="{ kch: isKch }">{{ orderLabel }}</div>
    <div
      v-if="status === 'current'"
      class="l-progress"
      role="progressbar"
      :aria-valuenow="pct"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-label="Прогресс пары"
    >
      <div class="l-progress-fill" :style="{ width: pct + '%' }"></div>
    </div>
  </article>
</template>

<style scoped>
.lesson {
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: 52px 1fr auto;
  gap: 14px;
  align-items: start;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius-m);
  background: var(--surface);
  transition: border-color 0.12s ease;
}
.lesson:hover {
  border-color: var(--border-strong);
}
.lesson.current {
  border-color: var(--accent);
}
.lesson.past {
  opacity: 0.6;
}
.l-time {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-variant-numeric: tabular-nums;
}
.l-start {
  font-size: 15px;
  font-weight: 700;
  color: var(--ink);
}
.l-end {
  font-size: 12px;
  color: var(--muted);
}
.l-body {
  min-width: 0;
}
.l-title {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--ink);
  overflow-wrap: anywhere;
}
.l-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 14px;
  margin-top: 5px;
  color: var(--muted);
  font-size: 13px;
}
.l-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}
.l-meta-item i {
  font-size: 14px;
}
.l-live {
  display: inline-flex;
  align-items: center;
  background: var(--brand);
  color: #fff;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 6px;
  letter-spacing: 0.02em;
}
.l-left {
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.l-order {
  min-width: 28px;
  height: 28px;
  padding: 0 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 13px;
  font-weight: 700;
  border-radius: 8px;
}
.l-order.kch {
  font-size: 10px;
  letter-spacing: 0.03em;
}
.l-progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: var(--surface-2);
}
.l-progress-fill {
  height: 100%;
  background: var(--accent);
  transition: width 0.5s linear;
}
.lesson.compact {
  grid-template-columns: 44px 1fr auto;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
}
.compact .l-start {
  font-size: 13px;
}
.compact .l-end {
  font-size: 11px;
}
.compact .l-title {
  font-size: 13.5px;
}
.compact .l-meta {
  font-size: 11.5px;
  gap: 3px 10px;
  margin-top: 3px;
}
.compact .l-meta-item i {
  font-size: 12.5px;
}
.compact .l-left {
  font-size: 11px;
}
.compact .l-order {
  min-width: 22px;
  height: 22px;
  font-size: 11px;
  border-radius: 6px;
}
.compact .l-order.kch {
  font-size: 8.5px;
}
.compact .l-live {
  font-size: 9px;
  padding: 1px 5px;
}
.compact .l-progress {
  height: 2px;
}
@media (max-width: 560px) {
  .lesson:not(.compact) {
    grid-template-columns: 44px 1fr auto;
    gap: 10px;
    padding: 12px;
  }
}
</style>
