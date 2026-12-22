<script>
import { ref, nextTick, onMounted } from "vue";
import { useSchedule } from "../composables/useSchedule.js";
import { mondayOf } from "../utils/schedule.js";
import AppHeader from "../components/AppHeader.vue";
import AppFooter from "../components/AppFooter.vue";
import ScheduleFilters from "../components/ScheduleFilters.vue";
import ScheduleCard from "../components/ScheduleCard.vue";
import WeekGrid from "../components/WeekGrid.vue";
import EmptyState from "../components/EmptyState.vue";
import InitialState from "../components/InitialState.vue";
import LoadingSplash from "../components/LoadingSplash.vue";

export default {
  name: "ScheduleView",
  components: {
    AppHeader,
    AppFooter,
    ScheduleFilters,
    ScheduleCard,
    WeekGrid,
    EmptyState,
    InitialState,
    LoadingSplash,
  },
  setup() {
    const s = useSchedule();
    const resultsEl = ref(null);

    onMounted(s.init);

    const handleLoad = () => {
      s.loadCurrent();
      if (window.innerWidth <= 768) {
        nextTick(() => {
          const reduce = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          resultsEl.value?.scrollIntoView({
            behavior: reduce ? "auto" : "smooth",
            block: "start",
          });
        });
      }
    };

    const resetWeek = () => {
      s.weekStart.value = mondayOf(new Date());
      if (s.weekMode.value && s.hasResult.value && s.canLoad.value) {
        s.loadCurrent();
      }
    };

    return { ...s, resultsEl, handleLoad, resetWeek };
  },
};
</script>

<template>
  <div class="page">
    <AppHeader>
      <router-link class="top-link" to="/app">
        <i class="ri-smartphone-line" aria-hidden="true"></i>
        <span class="top-link-text">Приложение</span>
      </router-link>
    </AppHeader>

    <main class="container">
      <ScheduleFilters
        :mode="mode"
        :weekMode="weekMode"
        :campuses="campuses"
        :groups="groups"
        :campus="selectedCampus"
        :group="selectedGroup"
        :date="selectedDate"
        :weekStart="weekStart"
        :teacher="teacherName"
        :busy="busy"
        :canLoad="canLoad"
        :hasResult="hasResult"
        @update:mode="setMode"
        @update:week-mode="setWeekMode"
        @update:campus="chooseCampus"
        @update:group="chooseGroup"
        @update:date="setDate"
        @update:teacher="setTeacher"
        @load="handleLoad"
        @shift-week="shiftWeek"
      />

      <section ref="resultsEl" class="results" :class="{ wide: weekMode }">
        <LoadingSplash
          v-if="busy"
          :text="mode === 'group' ? 'Загружаем расписание…' : 'Ищем пары преподавателя…'"
        />

        <!-- Группа -->
        <template v-else-if="mode === 'group'">
          <template v-if="!weekMode">
            <ScheduleCard
              v-if="groupLoaded && schedule.length"
              :lessons="schedule"
              :groupName="selectedGroupName"
              :date="formattedDate"
              :dateIso="displayDate"
            />
            <EmptyState
              v-else-if="groupLoaded && groupError"
              icon="ri-wifi-off-line"
              title="Не удалось загрузить расписание"
              subtitle="Проверьте подключение к интернету и попробуйте ещё раз"
            >
              <button class="btn-outline" type="button" @click="loadCurrent">
                <i class="ri-refresh-line" aria-hidden="true"></i>Повторить
              </button>
            </EmptyState>
            <EmptyState
              v-else-if="groupLoaded"
              title="Расписание не найдено"
              subtitle="На выбранную дату занятий нет"
            />
            <InitialState
              v-else-if="!selectedGroup"
              message="Выберите корпус и группу — расписание появится автоматически"
            />
            <InitialState
              v-else
              message="Нажмите «Показать расписание», чтобы загрузить пары"
            />
          </template>
          <template v-else>
            <WeekGrid
              v-if="groupLoaded && weekSchedule.length"
              :weekSchedule="weekSchedule"
              :groupName="selectedGroupName"
              @shift-week="shiftWeek"
              @reset-week="resetWeek"
            />
            <EmptyState
              v-else-if="groupLoaded && groupError"
              icon="ri-wifi-off-line"
              title="Не удалось загрузить неделю"
              subtitle="Проверьте подключение к интернету и попробуйте ещё раз"
            >
              <button class="btn-outline" type="button" @click="loadCurrent">
                <i class="ri-refresh-line" aria-hidden="true"></i>Повторить
              </button>
            </EmptyState>
            <EmptyState
              v-else-if="groupLoaded"
              title="Неделя пуста"
              subtitle="На этой неделе занятий нет"
            />
            <InitialState
              v-else-if="!selectedGroup"
              message="Выберите корпус и группу — расписание на неделю появится автоматически"
            />
            <InitialState
              v-else
              message="Нажмите «Показать расписание», чтобы загрузить неделю"
            />
          </template>
        </template>

        <!-- Преподаватель -->
        <template v-else>
          <template v-if="!weekMode">
            <div v-if="teacherLoaded && teacherSchedule.length" class="stack">
              <ScheduleCard
                v-for="t in teacherSchedule"
                :key="t.teacherName"
                :lessons="t.lessons"
                :groupName="t.teacherName"
                :date="formattedDate"
                :dateIso="displayDate"
                badgeIcon="ri-user-line"
              />
            </div>
            <EmptyState
              v-else-if="teacherLoaded && teacherError"
              icon="ri-wifi-off-line"
              title="Не удалось загрузить пары"
              subtitle="Проверьте подключение к интернету и попробуйте ещё раз"
            >
              <button class="btn-outline" type="button" @click="loadCurrent">
                <i class="ri-refresh-line" aria-hidden="true"></i>Повторить
              </button>
            </EmptyState>
            <EmptyState
              v-else-if="teacherLoaded"
              title="Пары не найдены"
              subtitle="На выбранную дату пар у преподавателя нет"
            />
            <InitialState
              v-else-if="!teacherName.trim()"
              icon="ri-user-line"
              message="Введите фамилию преподавателя и выберите дату"
            />
            <InitialState
              v-else
              icon="ri-user-line"
              message="Нажмите «Показать расписание» или Enter, чтобы найти пары"
            />
          </template>
          <template v-else>
            <div v-if="teacherLoaded && teacherWeekSchedule.length" class="stack">
              <WeekGrid
                v-for="tw in teacherWeekSchedule"
                :key="tw.teacherName"
                :weekSchedule="tw.weekSchedule"
                :groupName="tw.teacherName"
                badgeIcon="ri-user-line"
                personIcon="ri-group-line"
                @shift-week="shiftWeek"
                @reset-week="resetWeek"
              />
            </div>
            <EmptyState
              v-else-if="teacherLoaded && teacherError"
              icon="ri-wifi-off-line"
              title="Не удалось загрузить неделю"
              subtitle="Проверьте подключение к интернету и попробуйте ещё раз"
            >
              <button class="btn-outline" type="button" @click="loadCurrent">
                <i class="ri-refresh-line" aria-hidden="true"></i>Повторить
              </button>
            </EmptyState>
            <EmptyState
              v-else-if="teacherLoaded"
              title="Пары не найдены"
              subtitle="На этой неделе у преподавателя нет пар"
            />
            <InitialState
              v-else-if="!teacherName.trim()"
              icon="ri-user-line"
              message="Введите фамилию преподавателя и выберите неделю"
            />
            <InitialState
              v-else
              icon="ri-user-line"
              message="Нажмите «Показать расписание» или Enter, чтобы загрузить неделю"
            />
          </template>
        </template>
      </section>
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
.results {
  max-width: 760px;
  margin: 20px auto 0;
  scroll-margin-top: 76px;
}
.results.wide {
  max-width: none;
}
.stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
