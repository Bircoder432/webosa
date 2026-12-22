import { ref, computed } from "vue";
import axios from "axios";
import { isoOf, todayIso, mondayOf, formatRu } from "../utils/schedule.js";

const API = "https://api.thisishyum.ru/schedule_api/tyumen";
const COLLEGE = 1;

const store = {
  get(k, fallback = "") {
    try {
      return localStorage.getItem(k) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, String(v ?? ""));
    } catch {}
  },
};

export function useSchedule() {
  const mode = ref(store.get("webosa.mode", "group"));
  const weekMode = ref(store.get("webosa.week", "0") === "1");

  const campuses = ref([]);
  const collegeGroups = ref([]);
  const groups = ref([]);

  const selectedCampus = ref("");
  const selectedGroup = ref("");
  const selectedDate = ref(todayIso());
  const weekStart = ref(mondayOf(new Date()));
  const teacherName = ref(store.get("webosa.teacher", ""));

  const schedule = ref([]);
  const weekSchedule = ref([]);
  const teacherSchedule = ref([]);
  const teacherWeekSchedule = ref([]);

  const groupLoaded = ref(false);
  const teacherLoaded = ref(false);
  const groupLoading = ref(false);
  const teacherLoading = ref(false);
  const groupError = ref(false);
  const teacherError = ref(false);

  const displayDate = ref(todayIso());

  const seq = { gd: 0, gw: 0, td: 0, tw: 0 };

  const weekDates = () =>
    Array.from({ length: 6 }, (_, i) => {
      const d = new Date(weekStart.value);
      d.setDate(d.getDate() + i);
      return isoOf(d);
    });

  const skeleton = (dates) =>
    dates.map((date) => ({
      date,
      formattedDate: formatRu(date),
      lessons: [],
      error: false,
    }));

  const selectedGroupName = computed(
    () =>
      groups.value.find((g) => g.studentGroupId === selectedGroup.value)?.name ||
      "",
  );
  const formattedDate = computed(() =>
    displayDate.value ? formatRu(displayDate.value) : "",
  );
  const busy = computed(() =>
    mode.value === "group" ? groupLoading.value : teacherLoading.value,
  );
  const canLoad = computed(() =>
    mode.value === "group"
      ? !!selectedGroup.value
      : !!teacherName.value.trim(),
  );
  const hasResult = computed(() =>
    mode.value === "group" ? groupLoaded.value : teacherLoaded.value,
  );

  async function fetchGroups() {
    groups.value = [];
    if (!selectedCampus.value) return;
    try {
      const res = await axios.get(
        `${API}/campuses/${selectedCampus.value}/groups`,
      );
      groups.value = res.data || [];
    } catch (e) {
      console.error(e);
    }
  }

  function clearGroupResults() {
    schedule.value = [];
    weekSchedule.value = [];
    groupLoaded.value = false;
    groupError.value = false;
  }

  async function init() {
    try {
      const [c, g] = await Promise.all([
        axios.get(`${API}/colleges/${COLLEGE}/campuses`),
        axios.get(`${API}/colleges/${COLLEGE}/groups`),
      ]);
      campuses.value = c.data || [];
      collegeGroups.value = g.data || [];
    } catch (e) {
      console.error(e);
      return;
    }

    const savedCampus = store.get("webosa.campus");
    const campus = campuses.value.find(
      (c) => String(c.campusId) === savedCampus,
    );
    if (campus) {
      selectedCampus.value = campus.campusId;
      await fetchGroups();
      const savedGroup = store.get("webosa.group");
      const group = groups.value.find(
        (g) => String(g.studentGroupId) === savedGroup,
      );
      if (group) selectedGroup.value = group.studentGroupId;
    }

    if (canLoad.value) loadCurrent();
  }

  function chooseCampus(id) {
    if (id === selectedCampus.value) return;
    selectedCampus.value = id;
    store.set("webosa.campus", id);
    selectedGroup.value = "";
    store.set("webosa.group", "");
    clearGroupResults();
    fetchGroups();
  }

  function chooseGroup(id) {
    if (id === selectedGroup.value) return;
    selectedGroup.value = id;
    store.set("webosa.group", id);
    if (id) loadCurrent();
    else clearGroupResults();
  }

  function setMode(m) {
    if (mode.value === m) return;
    mode.value = m;
    store.set("webosa.mode", m);
    if (canLoad.value) loadCurrent();
  }

  function setWeekMode(v) {
    if (weekMode.value === v) return;
    weekMode.value = v;
    store.set("webosa.week", v ? "1" : "0");
    if (canLoad.value) loadCurrent();
  }

  function setDate(iso) {
    if (iso === selectedDate.value) return;
    selectedDate.value = iso;
    if (!weekMode.value && hasResult.value && canLoad.value) loadCurrent();
  }

  function setTeacher(v) {
    teacherName.value = v;
    store.set("webosa.teacher", v);
  }

  function shiftWeek(dir) {
    const d = new Date(weekStart.value);
    d.setDate(d.getDate() + dir * 7);
    weekStart.value = d;
    if (weekMode.value && hasResult.value && canLoad.value) loadCurrent();
  }

  function loadCurrent() {
    if (mode.value === "group") {
      weekMode.value ? loadGroupWeek() : loadGroupDay();
    } else {
      weekMode.value ? loadTeacherWeek() : loadTeacherDay();
    }
  }

  async function loadGroupDay() {
    if (!selectedGroup.value) return;
    const id = ++seq.gd;
    const date = selectedDate.value;
    groupLoading.value = true;
    groupError.value = false;
    try {
      const res = await axios.get(
        `${API}/groups/${selectedGroup.value}/schedules?date=${date}`,
      );
      if (id !== seq.gd) return;
      schedule.value = res.data?.[0]?.lessons || [];
      groupLoaded.value = true;
      displayDate.value = date;
    } catch (e) {
      if (id !== seq.gd) return;
      console.error(e);
      schedule.value = [];
      groupLoaded.value = true;
      groupError.value = true;
      displayDate.value = date;
    } finally {
      if (id === seq.gd) groupLoading.value = false;
    }
  }

  async function loadGroupWeek() {
    if (!selectedGroup.value) return;
    const id = ++seq.gw;
    const dates = weekDates();
    groupLoading.value = true;
    groupError.value = false;
    try {
      const results = await Promise.allSettled(
        dates.map((date) =>
          axios.get(
            `${API}/groups/${selectedGroup.value}/schedules?date=${date}`,
          ),
        ),
      );
      if (id !== seq.gw) return;
      if (results.every((r) => r.status === "rejected")) {
        throw new Error("week failed");
      }
      weekSchedule.value = dates.map((date, i) => {
        const r = results[i];
        return {
          date,
          formattedDate: formatRu(date),
          lessons:
            r.status === "fulfilled" ? r.value.data?.[0]?.lessons || [] : [],
          error: r.status === "rejected",
        };
      });
      groupLoaded.value = true;
      displayDate.value = dates[0];
    } catch (e) {
      if (id !== seq.gw) return;
      console.error(e);
      weekSchedule.value = [];
      groupLoaded.value = true;
      groupError.value = true;
    } finally {
      if (id === seq.gw) groupLoading.value = false;
    }
  }

  const groupNameOf = (groupId) =>
    collegeGroups.value.find((g) => g.studentGroupId === groupId)?.name ||
    `Группа ${groupId}`;

  async function loadTeacherDay() {
    const name = teacherName.value.trim();
    if (!name) return;
    const id = ++seq.td;
    const date = selectedDate.value;
    teacherLoading.value = true;
    teacherError.value = false;
    try {
      const res = await axios.get(
        `${API}/colleges/${COLLEGE}/schedules?date=${date}&teacher=${encodeURIComponent(name)}`,
      );
      if (id !== seq.td) return;
      const map = new Map();
      for (const item of res.data || []) {
        if (!item.lessons?.length) continue;
        const gName = groupNameOf(item.groupId);
        for (const lesson of item.lessons) {
          const t = lesson.teacher || "Без преподавателя";
          if (!map.has(t)) map.set(t, []);
          map.get(t).push({ ...lesson, teacher: gName });
        }
      }
      teacherSchedule.value = [...map.entries()]
        .sort((a, b) => a[0].localeCompare(b[0], "ru"))
        .map(([teacherName, lessons]) => ({
          teacherName,
          lessons: lessons.sort((a, b) => Number(a.order) - Number(b.order)),
        }));
      teacherLoaded.value = true;
      displayDate.value = date;
    } catch (e) {
      if (id !== seq.td) return;
      console.error(e);
      teacherSchedule.value = [];
      teacherLoaded.value = true;
      teacherError.value = true;
      displayDate.value = date;
    } finally {
      if (id === seq.td) teacherLoading.value = false;
    }
  }

  async function loadTeacherWeek() {
    const name = teacherName.value.trim();
    if (!name) return;
    const id = ++seq.tw;
    const dates = weekDates();
    teacherLoading.value = true;
    teacherError.value = false;
    try {
      const results = await Promise.allSettled(
        dates.map((date) =>
          axios.get(
            `${API}/colleges/${COLLEGE}/schedules?date=${date}&teacher=${encodeURIComponent(name)}`,
          ),
        ),
      );
      if (id !== seq.tw) return;
      if (results.every((r) => r.status === "rejected")) {
        throw new Error("week failed");
      }
      const map = new Map();
      results.forEach((r, idx) => {
        if (r.status !== "fulfilled") return;
        for (const item of r.value.data || []) {
          if (!item.lessons?.length) continue;
          const gName = groupNameOf(item.groupId);
          for (const lesson of item.lessons) {
            const t = lesson.teacher || "Без преподавателя";
            if (!map.has(t)) map.set(t, skeleton(dates));
            map.get(t)[idx].lessons.push({ ...lesson, teacher: gName });
          }
        }
      });
      teacherWeekSchedule.value = [...map.entries()]
        .sort((a, b) => a[0].localeCompare(b[0], "ru"))
        .map(([teacherName, days]) => ({
          teacherName,
          weekSchedule: days.map((day) => ({
            ...day,
            lessons: day.lessons.sort(
              (a, b) => Number(a.order) - Number(b.order),
            ),
          })),
        }));
      teacherLoaded.value = true;
      displayDate.value = dates[0];
    } catch (e) {
      if (id !== seq.tw) return;
      console.error(e);
      teacherWeekSchedule.value = [];
      teacherLoaded.value = true;
      teacherError.value = true;
    } finally {
      if (id === seq.tw) teacherLoading.value = false;
    }
  }

  return {
    mode,
    weekMode,
    campuses,
    groups,
    selectedCampus,
    selectedGroup,
    selectedDate,
    weekStart,
    teacherName,
    schedule,
    weekSchedule,
    teacherSchedule,
    teacherWeekSchedule,
    groupLoaded,
    teacherLoaded,
    groupLoading,
    teacherLoading,
    groupError,
    teacherError,
    displayDate,
    formattedDate,
    selectedGroupName,
    busy,
    canLoad,
    hasResult,
    init,
    chooseCampus,
    chooseGroup,
    setMode,
    setWeekMode,
    setDate,
    setTeacher,
    shiftWeek,
    loadCurrent,
  };
}
