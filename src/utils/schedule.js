export const WEEKDAYS_FULL = [
  "Воскресенье", "Понедельник", "Вторник", "Среда",
  "Четверг", "Пятница", "Суббота",
];
export const WEEKDAYS_SHORT = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
export const MONTHS_FULL = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];
export const MONTHS_SHORT_GEN = [
  "янв", "фев", "мар", "апр", "май", "июн",
  "июл", "авг", "сен", "окт", "ноя", "дек",
];

const pad = (n) => String(n).padStart(2, "0");

export const isoOf = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayIso = () => isoOf(new Date());

export const parseIso = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const mondayOf = (d) => {
  const date = new Date(d);
  const day = date.getDay();
  date.setDate(date.getDate() - day + (day === 0 ? -6 : 1));
  return date;
};

export const formatRu = (iso) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
};

/** «08:30:00» → «08:30» — секунды в интерфейсе не показываем. */
export const shortTime = (t) => {
  if (!t) return "";
  const [h, m] = String(t).split(":");
  if (h === undefined || m === undefined) return String(t);
  return `${pad(h)}:${pad(m)}`;
};

/** Минуты от начала суток; NaN для пустых и некорректных значений. */
export const toMinutes = (t) => {
  if (!t) return NaN;
  const [h, m] = String(t).split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return NaN;
  return h * 60 + m;
};

export function pluralize(n, one, few, many) {
  if (n % 10 === 1 && n % 100 !== 11) return one;
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return few;
  return many;
}

export function breakMinutes(endTime, startTime) {
  let end = toMinutes(endTime);
  let start = toMinutes(startTime);
  if (!Number.isFinite(end) || !Number.isFinite(start)) return 0;
  if (start < end) start += 1440;
  return start - end;
}

/**
 * Живой статус интервала относительно now: upcoming | current | past.
 * progress — пройденная доля (0..1), remaining — минут до конца
 * (для upcoming — до начала). null, если интервал не в этот день.
 */
export function timeProgress(now, dateIso, startTime, endTime) {
  if (!now || !dateIso) return null;
  if (isoOf(now) !== dateIso) return null;
  const start = toMinutes(startTime);
  const end = toMinutes(endTime);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return null;
  const cur = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  if (cur < start) {
    return { status: "upcoming", progress: 0, remaining: Math.ceil(start - cur) };
  }
  if (cur <= end) {
    const total = end - start;
    return {
      status: "current",
      progress: total > 0 ? (cur - start) / total : 1,
      remaining: Math.max(1, Math.ceil(end - cur)),
    };
  }
  return { status: "past", progress: 1, remaining: 0 };
}

/** Лента одного дня: пары + окна/перемены, перенумерация КЧ по понедельникам. */
export function buildTimeline(lessons, dateIso) {
  const sorted = [...(lessons || [])].sort(
    (a, b) => Number(a.order) - Number(b.order),
  );
  const monday = dateIso ? parseIso(dateIso).getDay() === 1 : false;
  const items = [];
  sorted.forEach((lesson, i) => {
    const order = Number(lesson.order);
    let displayOrder = order;
    if (monday) {
      if (order === 1 || order === 5) displayOrder = "КЧ";
      else displayOrder = order - (order > 1 ? 1 : 0) - (order > 5 ? 1 : 0);
    }
    items.push({ type: "lesson", data: { ...lesson, displayOrder }, index: i });
    const next = sorted[i + 1];
    if (next) {
      const minutes = breakMinutes(lesson.endTime, next.startTime);
      const gap = {
        start: shortTime(lesson.endTime),
        end: shortTime(next.startTime),
        minutes,
      };
      if (Number(next.order) > order + 1) {
        items.push({ type: "gap", kind: "window", ...gap });
      } else if (minutes > 10) {
        items.push({ type: "gap", kind: "break", ...gap });
      }
    }
  });
  return items;
}

/**
 * Матрица недели: строки — слоты пар (по номеру), колонки — дни.
 * Ячейки: lesson | kch | window | empty | error.
 */
export function buildWeekMatrix(weekSchedule) {
  const days = weekSchedule || [];
  const orderSet = new Set();
  days.forEach((d) =>
    (d.lessons || []).forEach((l) => orderSet.add(Number(l.order))),
  );
  const orders = [...orderSet].sort((a, b) => a - b);
  const slots = orders.map((order) => {
    const variants = new Map();
    days.forEach((d) =>
      (d.lessons || []).forEach((l) => {
        if (Number(l.order) !== order) return;
        const key = `${l.startTime || ""}|${l.endTime || ""}`;
        variants.set(key, (variants.get(key) || 0) + 1);
      }),
    );
    const best = [...variants.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    const [start = "", end = ""] = (best || "|").split("|");
    return {
      order,
      start: shortTime(start),
      end: shortTime(end),
      minutes: breakMinutes(start, end),
    };
  });
  const columns = days.map((day) => {
    const monday = day.date ? parseIso(day.date).getDay() === 1 : false;
    const byOrder = new Map(
      (day.lessons || []).map((l) => [Number(l.order), l]),
    );
    const present = [...byOrder.keys()];
    const min = present.length ? Math.min(...present) : 0;
    const max = present.length ? Math.max(...present) : 0;
    const cells = slots.map((slot) => {
      if (day.error) return { type: "error" };
      const lesson = byOrder.get(slot.order);
      if (lesson) {
        const isKch = monday && (slot.order === 1 || slot.order === 5);
        const num = isKch
          ? "КЧ"
          : monday
            ? slot.order - (slot.order > 1 ? 1 : 0) - (slot.order > 5 ? 1 : 0)
            : slot.order;
        return { type: isKch ? "kch" : "lesson", num, lesson };
      }
      if (present.length && slot.order > min && slot.order < max) {
        return { type: "window", minutes: slot.minutes };
      }
      return { type: "empty" };
    });
    return { ...day, monday, cells };
  });
  return {
    slots,
    days: columns,
    hasKch: columns.some((d) => d.cells.some((c) => c.type === "kch")),
    hasWindows: columns.some((d) => d.cells.some((c) => c.type === "window")),
  };
}
