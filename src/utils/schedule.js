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
  "янв", "фев", "мар", "апр", "мая", "июн",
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

export function pluralize(n, one, few, many) {
  if (n % 10 === 1 && n % 100 !== 11) return one;
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return few;
  return many;
}

export function breakMinutes(endTime, startTime) {
  if (!endTime || !startTime) return 0;
  const [eh, em] = endTime.split(":").map(Number);
  const [sh, sm] = startTime.split(":").map(Number);
  if ([eh, em, sh, sm].some(Number.isNaN)) return 0;
  let end = eh * 60 + em;
  let start = sh * 60 + sm;
  if (start < end) start += 1440;
  return start - end;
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
      if (Number(next.order) > order + 1) {
        items.push({ type: "gap", kind: "window", minutes });
      } else if (minutes > 10) {
        items.push({ type: "gap", kind: "break", minutes });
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
    return { order, start, end, minutes: breakMinutes(start, end) };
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
