<script setup>
import { ref, computed, nextTick, watch } from "vue";
import vClickOutside from "../directives/clickOutside.js";

const props = defineProps({
  modelValue: { type: [String, Number], default: "" },
  items: { type: Array, default: () => [] },
  placeholder: { type: String, default: "Выберите…" },
  disabled: Boolean,
  labelKey: { type: String, default: "name" },
  valueKey: { type: String, default: "id" },
});
const emit = defineEmits(["update:modelValue", "change"]);

const open = ref(false);
const query = ref("");
const activeIndex = ref(0);
const up = ref(false);
const alignRight = ref(false);
const rootEl = ref(null);
const triggerEl = ref(null);
const searchEl = ref(null);
const listEl = ref(null);

const searchable = computed(() => props.items.length > 8);
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return props.items;
  return props.items.filter((i) =>
    String(i[props.labelKey]).toLowerCase().includes(q),
  );
});
const displayValue = computed(() => {
  const item = props.items.find((i) => i[props.valueKey] === props.modelValue);
  return item ? item[props.labelKey] : "";
});

watch(filtered, () => {
  activeIndex.value = 0;
});

function measure() {
  const rect = rootEl.value.getBoundingClientRect();
  const menuH = searchable.value ? 330 : 290;
  const below = window.innerHeight - rect.bottom;
  const above = rect.top;
  up.value = below < menuH + 12 && above > below;
  const menuW = Math.max(rect.width, 240);
  alignRight.value = rect.left + menuW > window.innerWidth - 12;
}

async function toggle() {
  if (props.disabled) return;
  if (!open.value) {
    measure();
    query.value = "";
    const idx = filtered.value.findIndex(
      (i) => i[props.valueKey] === props.modelValue,
    );
    activeIndex.value = idx >= 0 ? idx : 0;
  }
  open.value = !open.value;
  if (open.value && searchable.value) {
    await nextTick();
    searchEl.value?.focus();
    scrollActive();
  }
}

function close() {
  open.value = false;
}

function select(item) {
  emit("update:modelValue", item[props.valueKey]);
  emit("change", item);
  open.value = false;
  triggerEl.value?.focus();
}

function scrollActive() {
  nextTick(() => {
    listEl.value?.children[activeIndex.value]?.scrollIntoView({
      block: "nearest",
    });
  });
}

function onKeydown(e) {
  if (props.disabled || !open.value) return;
  if (e.key === "Escape") {
    e.preventDefault();
    close();
    triggerEl.value?.focus();
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    activeIndex.value = Math.min(
      activeIndex.value + 1,
      filtered.value.length - 1,
    );
    scrollActive();
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    activeIndex.value = Math.max(activeIndex.value - 1, 0);
    scrollActive();
  } else if (e.key === "Enter" || e.key === " ") {
    if (e.key === " " && e.target === searchEl.value) return;
    e.preventDefault();
    const item = filtered.value[activeIndex.value];
    if (item) select(item);
  }
}
</script>

<template>
  <div
    ref="rootEl"
    class="dd"
    :class="{ open, disabled }"
    v-click-outside="close"
    @keydown="onKeydown"
  >
    <button
      ref="triggerEl"
      type="button"
      class="dd-trigger"
      :disabled="disabled"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="toggle"
    >
      <span class="dd-value" :class="{ placeholder: !displayValue }">
        {{ displayValue || placeholder }}
      </span>
      <i class="ri-arrow-down-s-line dd-arrow" aria-hidden="true"></i>
    </button>

    <div v-show="open" class="dd-menu" :class="{ up, right: alignRight }">
      <div v-if="searchable" class="dd-search">
        <i class="ri-search-line" aria-hidden="true"></i>
        <input ref="searchEl" v-model="query" type="text" placeholder="Поиск…" />
      </div>
      <div ref="listEl" class="dd-list" role="listbox">
        <button
          v-for="(item, i) in filtered"
          :key="item[valueKey]"
          type="button"
          class="dd-item"
          :class="{ selected: item[valueKey] === modelValue, active: i === activeIndex }"
          role="option"
          :aria-selected="item[valueKey] === modelValue"
          @click="select(item)"
          @mouseenter="activeIndex = i"
        >
          <span class="dd-item-label">{{ item[labelKey] }}</span>
          <i
            v-if="item[valueKey] === modelValue"
            class="ri-check-line"
            aria-hidden="true"
          ></i>
        </button>
        <div v-if="!filtered.length" class="dd-empty">Ничего не найдено</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dd {
  position: relative;
}
.dd-trigger {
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
.dd-trigger:hover:not(:disabled) {
  border-color: var(--border-strong);
}
.dd.open .dd-trigger {
  border-color: var(--accent);
}
.dd.disabled .dd-trigger {
  opacity: 0.5;
  cursor: not-allowed;
}
.dd-value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.placeholder {
  color: var(--muted);
}
.dd-arrow {
  color: var(--muted);
  font-size: 16px;
  flex-shrink: 0;
  transition: transform 0.12s ease;
}
.dd.open .dd-arrow {
  transform: rotate(180deg);
}
.dd-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  width: 100%;
  min-width: 240px;
  max-width: calc(100vw - 32px);
  z-index: 60;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-m);
  overflow: hidden;
}
.dd-menu.up {
  top: auto;
  bottom: calc(100% + 6px);
}
.dd-menu.right {
  left: auto;
  right: 0;
}
.dd-search {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 42px;
  padding: 0 12px;
  border-bottom: 1px solid var(--border);
  color: var(--muted);
}
.dd-search input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: var(--ink);
  font-size: 14px;
}
.dd-search input::placeholder {
  color: var(--muted);
}
.dd-list {
  max-height: 264px;
  overflow-y: auto;
  padding: 4px;
}
.dd-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 10px;
  border: none;
  background: transparent;
  border-radius: 8px;
  color: var(--ink);
  font-size: 14px;
  cursor: pointer;
  text-align: left;
}
.dd-item.active {
  background: var(--surface-2);
}
.dd-item.selected {
  color: var(--accent);
  font-weight: 600;
}
.dd-item-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dd-empty {
  padding: 14px 10px;
  color: var(--muted);
  font-size: 13.5px;
  text-align: center;
}
</style>
