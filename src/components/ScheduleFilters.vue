<script setup>
import { computed } from "vue";
import CustomDropdown from "./CustomDropdown.vue";
import CustomDatepicker from "./CustomDatepicker.vue";
import { MONTHS_SHORT_GEN } from "../utils/schedule.js";

const props = defineProps({
  mode: { type: String, default: "group" },
  weekMode: Boolean,
  campuses: { type: Array, default: () => [] },
  groups: { type: Array, default: () => [] },
  campus: { type: [String, Number], default: "" },
  group: { type: [String, Number], default: "" },
  date: { type: String, default: "" },
  weekStart: { type: [Date, String], required: true },
  teacher: { type: String, default: "" },
  busy: Boolean,
  canLoad: Boolean,
  hasResult: Boolean,
});

defineEmits([
  "update:mode",
  "update:weekMode",
  "update:campus",
  "update:group",
  "update:date",
  "update:teacher",
  "load",
  "shift-week",
]);

const weekLabel = computed(() => {
  const start = new Date(props.weekStart);
  const end = new Date(start);
  end.setDate(start.getDate() + 5);
  const mS = MONTHS_SHORT_GEN[start.getMonth()];
  const mE = MONTHS_SHORT_GEN[end.getMonth()];
  if (start.getMonth() === end.getMonth()) {
    return `${start.getDate()}–${end.getDate()} ${mS}`;
  }
  return `${start.getDate()} ${mS} – ${end.getDate()} ${mE}`;
});
</script>

<template>
  <section class="filters">
    <div class="filters-modes">
      <div class="seg" aria-label="Режим поиска">
        <button
          type="button"
          :class="{ on: mode === 'group' }"
          :aria-pressed="mode === 'group'"
          @click="$emit('update:mode', 'group')"
        >
          <i class="ri-group-line" aria-hidden="true"></i>Группа
        </button>
        <button
          type="button"
          :class="{ on: mode === 'teacher' }"
          :aria-pressed="mode === 'teacher'"
          @click="$emit('update:mode', 'teacher')"
        >
          <i class="ri-user-line" aria-hidden="true"></i>Преподаватель
        </button>
      </div>
      <div class="seg" aria-label="Период">
        <button
          type="button"
          :class="{ on: !weekMode }"
          :aria-pressed="!weekMode"
          @click="$emit('update:weekMode', false)"
        >
          День
        </button>
        <button
          type="button"
          :class="{ on: weekMode }"
          :aria-pressed="weekMode"
          @click="$emit('update:weekMode', true)"
        >
          Неделя
        </button>
      </div>
    </div>

    <div class="filters-fields" :class="{ teacher: mode === 'teacher' }">
      <template v-if="mode === 'group'">
        <div class="field">
          <label>Корпус</label>
          <CustomDropdown
            :modelValue="campus"
            :items="campuses"
            valueKey="campusId"
            labelKey="name"
            placeholder="Выберите корпус"
            :disabled="!campuses.length"
            @update:modelValue="$emit('update:campus', $event)"
          />
        </div>
        <div class="field">
          <label>Группа</label>
          <CustomDropdown
            :modelValue="group"
            :items="groups"
            valueKey="studentGroupId"
            labelKey="name"
            placeholder="Выберите группу"
            :disabled="!groups.length"
            @update:modelValue="$emit('update:group', $event)"
          />
        </div>
      </template>
      <div v-else class="field field-teacher">
        <label>Преподаватель</label>
        <input
          class="text-input"
          type="text"
          :value="teacher"
          placeholder="Фамилия И. О."
          @input="$emit('update:teacher', $event.target.value)"
          @keydown.enter="$emit('load')"
        />
      </div>

      <div class="field field-date">
        <label>{{ weekMode ? "Неделя" : "Дата" }}</label>
        <CustomDatepicker
          v-if="!weekMode"
          :modelValue="date"
          @update:modelValue="$emit('update:date', $event)"
        />
        <div v-else class="weeknav">
          <button
            type="button"
            class="wn-btn"
            aria-label="Предыдущая неделя"
            @click="$emit('shift-week', -1)"
          >
            <i class="ri-arrow-left-s-line" aria-hidden="true"></i>
          </button>
          <span class="wn-label">{{ weekLabel }}</span>
          <button
            type="button"
            class="wn-btn"
            aria-label="Следующая неделя"
            @click="$emit('shift-week', 1)"
          >
            <i class="ri-arrow-right-s-line" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      <div class="field field-load">
        <label class="label-spacer" aria-hidden="true">&nbsp;</label>
        <button
          class="btn-primary load-btn"
          type="button"
          :disabled="!canLoad || busy"
          @click="$emit('load')"
        >
          <span v-if="busy" class="spinner"></span>
          <i
            v-else
            :class="hasResult ? 'ri-refresh-line' : 'ri-search-line'"
            aria-hidden="true"
          ></i>
          {{ busy ? "Загрузка…" : hasResult ? "Обновить" : "Показать расписание" }}
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.filters {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px;
}
.filters-modes {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}
.seg {
  display: inline-flex;
  gap: 2px;
  background: var(--surface-2);
  border-radius: var(--radius-s);
  padding: 3px;
}
.seg button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: none;
  background: transparent;
  color: var(--muted);
  font-size: 13.5px;
  font-weight: 600;
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.12s ease, color 0.12s ease;
}
.seg button:hover:not(.on) {
  color: var(--ink);
}
.seg button.on {
  background: var(--brand);
  color: #fff;
}
.filters-fields {
  display: grid;
  grid-template-columns: 1fr 1fr 230px auto;
  gap: 14px;
  align-items: end;
}
.filters-fields.teacher {
  grid-template-columns: 1fr 230px auto;
}
.field label {
  display: block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--muted);
  margin-bottom: 6px;
}
.text-input {
  width: 100%;
  height: 44px;
  padding: 0 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-s);
  background: var(--surface);
  color: var(--ink);
  font-size: 14.5px;
  transition: border-color 0.12s ease;
}
.text-input:hover {
  border-color: var(--border-strong);
}
.text-input:focus {
  outline: none;
  border-color: var(--accent);
}
.text-input::placeholder {
  color: var(--muted);
}
.weeknav {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  padding: 0 4px;
  border: 1px solid var(--border);
  border-radius: var(--radius-s);
  background: var(--surface);
}
.wn-btn {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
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
.wn-btn:hover {
  background: var(--surface-2);
  color: var(--accent);
}
.wn-label {
  flex: 1;
  text-align: center;
  font-size: 13.5px;
  font-weight: 600;
  white-space: nowrap;
}
.load-btn {
  width: 100%;
}
@media (max-width: 980px) {
  .filters-fields,
  .filters-fields.teacher {
    grid-template-columns: 1fr 1fr;
  }
  .field-teacher {
    grid-column: 1 / -1;
  }
  .field-date {
    grid-column: 1;
  }
  .field-load {
    grid-column: 2;
  }
}
@media (max-width: 560px) {
  .filters {
    padding: 14px;
  }
  .seg {
    flex: 1;
  }
  .seg button {
    flex: 1;
    justify-content: center;
  }
  .filters-fields,
  .filters-fields.teacher {
    grid-template-columns: 1fr;
  }
  .field-date,
  .field-load {
    grid-column: auto;
  }
  .label-spacer {
    display: none;
  }
}
</style>
