import { ref, computed, readonly } from "vue";

const isDark = ref(false);

function apply(dark) {
  isDark.value = dark;
  document.body.classList.toggle("dark", dark);
  document.body.classList.toggle("light", !dark);
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {}
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", dark ? "#0B1720" : "#F5F8FA");
}

export function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch {}
  const prefers = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  apply(saved ? saved === "dark" : !!prefers);
}

export function useTheme() {
  const isLight = computed(() => !isDark.value);
  return {
    isDark: readonly(isDark),
    isLight,
    toggleTheme: () => apply(!isDark.value),
    setTheme: (d) => apply(!!d),
  };
}
