import { createApp, h, nextTick } from "vue";
import html2canvas from "html2canvas";

const MAX_CANVAS_DIM = 8192;
const DAY_W = 196;
const GUTTER_W = 84;
const SHEET_PAD = 28;

const frame = () => new Promise((r) => requestAnimationFrame(() => r()));

export function useExport() {
  async function exportToImage(
    lessons,
    groupName,
    date,
    isLight,
    isWeek = false,
    weekData = [],
    dateIso = "",
  ) {
    const bg = isLight ? "#F5F8FA" : "#0B1720";
    const days = weekData.length || 6;
    const tableW = GUTTER_W + days * DAY_W + days + 2;
    const ghost = document.createElement("div");
    Object.assign(ghost.style, {
      position: "absolute",
      left: "-99999px",
      top: "0",
      width: isWeek ? `${tableW + SHEET_PAD * 2}px` : "760px",
      background: bg,
    });
    document.body.appendChild(ghost);

    const mount = document.createElement("div");
    ghost.appendChild(mount);

    let component;
    let props;
    if (isWeek) {
      component = (await import("../components/WeekSheet.vue")).default;
      props = { weekSchedule: weekData, groupName };
    } else {
      component = (await import("../components/ScheduleCard.vue")).default;
      props = {
        lessons,
        groupName,
        date,
        dateIso,
        hideExportBtn: true,
        live: false,
      };
    }

    const app = createApp({ render: () => h(component, props) });
    app.mount(mount);
    await nextTick();
    try {
      await document.fonts?.ready;
    } catch {}
    await frame();
    await frame();
    await new Promise((r) => setTimeout(r, 120));

    try {
      const width = ghost.scrollWidth;
      const height = ghost.scrollHeight;
      const target = isWeek ? 2 : 3;
      let scale = target;
      const maxDim = Math.max(width, height);
      if (maxDim * scale > MAX_CANVAS_DIM) {
        scale = Math.max(1, Math.floor((MAX_CANVAS_DIM / maxDim) * 10) / 10);
      }
      const canvas = await html2canvas(ghost, {
        backgroundColor: bg,
        scale,
        useCORS: true,
        logging: false,
        width,
        height,
        windowWidth: width + 64,
        windowHeight: height + 64,
        scrollX: 0,
        scrollY: 0,
      });
      const range =
        isWeek && weekData.length
          ? `${weekData[0].formattedDate}-${weekData[weekData.length - 1].formattedDate}`
          : (date || "").replaceAll(".", "-");
      const link = document.createElement("a");
      link.download = isWeek
        ? `Расписание_${groupName}_неделя_${range}.png`
        : `Расписание_${groupName}_${range}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (e) {
      console.error("Export error:", e);
      alert("Не удалось сохранить изображение");
    } finally {
      app.unmount();
      ghost.remove();
    }
  }

  return { exportToImage };
}
