<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import AppHeader from "../components/AppHeader.vue";
import AppFooter from "../components/AppFooter.vue";

const apkUrl = "https://vstor-tech.ru/static/my-schedules.apk";
const qrUrl =
  "https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=https%3A%2F%2Fvstor-tech.ru%2Fapp";
const qrFailed = ref(false);

const isIOS =
  /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

const features = [
  {
    icon: "ri-calendar-2-line",
    title: "Календарь пар",
    text: "Расписание на день, неделю и месяц — как на сайте, только быстрее.",
  },
  {
    icon: "ri-notification-3-line",
    title: "Уведомления",
    text: "Напомнит за несколько минут до пары и до начала занятий.",
  },
  {
    icon: "ri-palette-line",
    title: "Темы оформления",
    text: "Светлая, тёмная и Material You — цвета из обоев Android 12+.",
  },
  {
    icon: "ri-time-line",
    title: "Окна и перемены",
    text: "КЧ по понедельникам, окна и большие перемены между парами.",
  },
  {
    icon: "ri-play-circle-line",
    title: "Что идёт сейчас",
    text: "Текущая пара подсвечена, прошедшие — приглушены.",
  },
  {
    icon: "ri-wifi-off-line",
    title: "Работает офлайн",
    text: "Загруженное расписание доступно без интернета.",
  },
];

const steps = [
  { text: "Нажмите «Скачать APK» и дождитесь загрузки файла." },
  { text: "Откройте скачанный файл — через шторку уведомлений или папку «Загрузки»." },
  {
    text: "Разрешите установку из неизвестных источников, если Android спросит.",
    hint: "Play Protect может предупредить о неизвестном приложении — это нормально для APK вне Play Маркета. Нажмите «Подробнее» → «Всё равно установить».",
  },
  { text: "Откройте приложение, выберите корпус и группу — расписание готово." },
];

const prevTitle = document.title;
onMounted(() => {
  document.title = "Моё Расписание — скачать приложение";
});
onBeforeUnmount(() => {
  document.title = prevTitle;
});
</script>

<template>
  <div class="page">
    <AppHeader>
      <router-link class="top-link" to="/">
        <i class="ri-arrow-left-line" aria-hidden="true"></i>
        <span class="top-link-text">Расписание</span>
      </router-link>
    </AppHeader>

    <main class="container narrow">
      <!-- Hero -->
      <section class="card hero">
        <div class="app-icon">
          <svg viewBox="0 0 108 108" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Иконка приложения">
            <rect width="108" height="108" rx="26" fill="#0B6DAC" />
            <path
              transform="translate(18 18) scale(3)"
              fill="#FFFFFF"
              d="M12,3L1,9L12,15L21,10.09V17H23V9M5,13.18V17.18L12,21L19,17.18V13.18L12,17L5,13.18Z"
            />
          </svg>
        </div>
        <h1>Моё Расписание</h1>
        <p class="tagline">Расписание занятий ТКПСТ — теперь и на Android</p>
        <a class="btn-primary download" :href="apkUrl" download>
          <i class="ri-android-line" aria-hidden="true"></i>Скачать APK
        </a>
        <p class="meta">Android 7.0+ · версия 1.1.0 · бесплатно, без рекламы</p>
        <p class="meta">
          Прямая ссылка:
          <a :href="apkUrl">vstor-tech.ru/static/my-schedules.apk</a>
        </p>
        <div v-if="isIOS" class="note">
          <i class="ri-information-line" aria-hidden="true"></i>
          <span>Приложение доступно только для Android — на iPhone установить не получится. Пользуйтесь веб-версией.</span>
        </div>
      </section>

      <!-- QR -->
      <section v-if="!qrFailed" class="card qr">
        <img :src="qrUrl" alt="QR-код на страницу загрузки" @error="qrFailed = true" />
        <div class="qr-text">
          <h2>Открыть на телефоне</h2>
          <p>Наведите камеру на код — откроется страница загрузки, останется нажать «Скачать APK».</p>
        </div>
      </section>

      <!-- Features -->
      <h2 class="section-title">Что умеет приложение</h2>
      <section class="features">
        <div v-for="f in features" :key="f.title" class="feature">
          <div class="feature-icon"><i :class="f.icon" aria-hidden="true"></i></div>
          <h3>{{ f.title }}</h3>
          <p>{{ f.text }}</p>
        </div>
      </section>

      <!-- Steps -->
      <section class="card steps">
        <h2>Как установить</h2>
        <ol class="step-list">
          <li v-for="(s, i) in steps" :key="i" class="step">
            <span class="step-num">{{ i + 1 }}</span>
            <div>
              <p>{{ s.text }}</p>
              <p v-if="s.hint" class="step-hint">{{ s.hint }}</p>
            </div>
          </li>
        </ol>
      </section>
    </main>

    <AppFooter hide-app-link />
  </div>
</template>

<style scoped>
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  margin-bottom: 16px;
}

/* Hero */
.hero {
  padding: 44px 28px 36px;
  text-align: center;
}
.app-icon {
  width: 88px;
  height: 88px;
  margin: 0 auto 18px;
}
.app-icon svg {
  width: 100%;
  height: 100%;
  display: block;
}
h1 {
  margin: 0 0 6px;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.tagline {
  margin: 0 0 24px;
  color: var(--muted);
  font-size: 15px;
}
.download {
  height: 48px;
  padding: 0 30px;
  font-size: 15.5px;
}
.download i {
  font-size: 20px;
}
.meta {
  margin: 14px 0 0;
  font-size: 13px;
  color: var(--muted);
  overflow-wrap: anywhere;
}
.meta a {
  color: var(--accent);
  text-decoration: none;
}
.meta a:hover {
  text-decoration: underline;
}
.note {
  margin: 22px auto 0;
  max-width: 460px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
  text-align: left;
  padding: 12px 14px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-m);
  background: var(--surface-2);
  color: var(--muted);
  font-size: 13.5px;
}
.note i {
  color: var(--accent);
  font-size: 18px;
  flex-shrink: 0;
  margin-top: 1px;
}

/* QR */
.qr {
  display: flex;
  align-items: center;
  gap: 22px;
  padding: 22px;
}
.qr img {
  width: 140px;
  height: 140px;
  flex-shrink: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius-m);
  background: #fff;
  padding: 8px;
}
.qr-text h2 {
  margin: 0 0 6px;
  font-size: 16px;
}
.qr-text p {
  margin: 0;
  color: var(--muted);
  font-size: 13.5px;
}

/* Features */
.section-title {
  font-size: 18px;
  font-weight: 700;
  margin: 28px 0 14px;
}
.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 12px;
}
.feature {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px;
}
.feature-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  background: var(--accent-soft);
  color: var(--accent);
  margin-bottom: 12px;
}
.feature h3 {
  margin: 0 0 5px;
  font-size: 15px;
}
.feature p {
  margin: 0;
  color: var(--muted);
  font-size: 13.5px;
}

/* Steps */
.steps {
  padding: 24px;
  margin-top: 16px;
}
.steps h2 {
  margin: 0 0 16px;
  font-size: 18px;
}
.step-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.step {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}
.step-num {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 700;
  font-size: 13.5px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.step p {
  margin: 0;
  font-size: 14.5px;
}
.step-hint {
  margin-top: 4px !important;
  color: var(--muted);
  font-size: 13px !important;
}

@media (max-width: 560px) {
  .hero {
    padding: 32px 18px 28px;
  }
  h1 {
    font-size: 22px;
  }
  .download {
    width: 100%;
  }
  .qr {
    flex-direction: column;
    text-align: center;
    padding: 20px;
  }
  .steps {
    padding: 20px 16px;
  }
}
</style>
