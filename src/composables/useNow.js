import { ref, onMounted, onUnmounted } from "vue";

export function useNow(intervalMs = 30000) {
  const now = ref(new Date());
  let timer = null;
  onMounted(() => {
    timer = setInterval(() => (now.value = new Date()), intervalMs);
  });
  onUnmounted(() => clearInterval(timer));
  return { now };
}
