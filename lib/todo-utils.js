export const PRIORITIES = [
  { value: "tinggi", label: "Tinggi" },
  { value: "sedang", label: "Sedang" },
  { value: "rendah", label: "Rendah" },
];

const PRIORITY_RANK = { tinggi: 0, sedang: 1, rendah: 2 };

const pad = (n) => String(n).padStart(2, "0");

export function toDateStr(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(y, m - 1, d);
  return Math.round((target - today) / 86400000);
}

export function formatDate(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export const fmtTime = (t) => (t ? t.replace(":", ".") : "");

function timePassed(time) {
  if (!time) return false;
  const [h, m] = time.split(":").map(Number);
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes() > h * 60 + m;
}

export function deadlineInfo(dateStr, time) {
  const n = daysUntil(dateStr);
  const jam = time ? ` · ${fmtTime(time)}` : "";
  if (n === null) return { label: "Tanpa deadline", tone: "none" };
  if (n < 0) return { label: `Terlambat ${-n} hari`, tone: "late" };
  if (n === 0) {
    if (timePassed(time)) return { label: `Lewat jam ${fmtTime(time)}`, tone: "late" };
    return { label: `Hari ini${jam}`, tone: "today" };
  }
  if (n === 1) return { label: `Besok${jam}`, tone: "soon" };
  if (n <= 7) return { label: `${n} hari lagi${jam}`, tone: "week" };
  return { label: `${formatDate(dateStr)}${jam}`, tone: "later" };
}

// Kapan notifikasi dikirim. null = tidak ada notifikasi.
// remind: "auto" (tepat di jamnya, atau 07.00 pagi kalau tanpa jam), "15", "60", "off"
export function computeNotifyAt({ deadline, time, remind, done }) {
  if (!deadline || done || remind === "off") return null;
  const [y, m, d] = deadline.split("-").map(Number);
  const [h, mi] = time ? time.split(":").map(Number) : [7, 0];
  const at = new Date(y, m - 1, d, h, mi, 0);
  if (time && (remind === "15" || remind === "60")) {
    at.setMinutes(at.getMinutes() - Number(remind));
  }
  return at > new Date() ? at : null;
}

// 0 = terlambat, 1 = hari ini / besok, 2 = sisanya
function urgency(todo) {
  const n = daysUntil(todo.deadline);
  if (n === null) return 2;
  if (n < 0 || (n === 0 && timePassed(todo.time))) return 0;
  if (n <= 1) return 1;
  return 2;
}

const rank = (t) => PRIORITY_RANK[t.priority] ?? 1;
const dl = (t) => (t.deadline || "9999-12-31") + " " + (t.time || "99:99");
const created = (t) => t.createdAt?.toMillis?.() ?? Date.now();

export function sortTodos(list, sortBy) {
  return [...list].sort((a, b) => {
    // Tugas selesai selalu di bawah
    if (!!a.done !== !!b.done) return a.done ? 1 : -1;
    switch (sortBy) {
      case "deadline":
        return dl(a).localeCompare(dl(b)) || rank(a) - rank(b);
      case "prioritas":
        return rank(a) - rank(b) || dl(a).localeCompare(dl(b));
      case "terbaru":
        return created(b) - created(a);
      default:
        // Otomatis: yang mendesak dulu, lalu prioritas, lalu deadline terdekat
        return (
          urgency(a) - urgency(b) ||
          rank(a) - rank(b) ||
          dl(a).localeCompare(dl(b))
        );
    }
  });
}
