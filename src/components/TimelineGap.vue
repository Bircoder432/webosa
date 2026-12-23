<script setup>
import { computed } from "vue";
import { timeProgress } from "../utils/schedule.js";

const props = defineProps({
  item: { type: Object, required: true },
  dateIso: { type: String, default: "" },
  live: { type: Boolean, default: true },
  now: { type: Date, default: null },
});

const kindLabel = computed(() =>
  props.item.kind === "window" ? "Окно" : "Перерыв",
);

const liveState = computed(() =>
  props.live
    ? timeProgress(props.now, props.dateIso, props.item.start, props.item.end)
    : null,
);
const active = computed(() => liveState.value?.status === "current");
const pct = computed(() =>
  liveState.value ? Math.round(liveState.value.progress * 1000) / 10 : 0,
);
</script>

<template>
  <div v-if="active" class="gap-live" :class="item.kind">
    <div class="gap-live-head">
      <span class="gap-live-label">
        <span class="gap-live-dot" aria-hidden="true"></span>
        {{ kindLabel }}
      </span>
      <span class="gap-live-left">осталось {{ liveState.remaining }} мин</span>
    </div>
    <div
      class="gap-track"
      role="progressbar"
      :aria-valuenow="pct"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-label="`Прогресс: ${kindLabel.toLowerCase()}`"
    >
      <div class="gap-fill" :style="{ width: pct + '%' }"></div>
    </div>
  </div>
  <div v-else class="gap" :class="item.kind">
    <span class="gap-line"></span>
    <span class="gap-label">{{ kindLabel }} · {{ item.minutes }} мин</span>
    <span class="gap-line"></span>
  </div>
</template>

<style scoped>
.gap-live {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 2px 4px;
}
.gap-live-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.gap-live-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--accent);
}
.gap-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  animation: gap-pulse 1.6s ease-in-out infinite;
}
.gap-live-left {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--muted);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.gap-track {
  height: 3px;
  border-radius: 2px;
  background: var(--surface-2);
  overflow: hidden;
}
.gap-fill {
  height: 100%;
  border-radius: 2px;
  background: var(--accent);
  transition: width 0.5s linear;
}
@keyframes gap-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}
</style>
