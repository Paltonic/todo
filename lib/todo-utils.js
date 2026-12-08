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

export function deadlineInfo(dateStr) {
  const n = daysUntil(dateStr);
  if (n === null) return { label: "Tanpa deadline", tone: "none" };
  if (n < 0) return { label: `Terlambat ${-n} hari`, tone: "late" };
  if (n === 0) return { label: "Hari ini", tone: "today" };
  if (n === 1) return { label: "Besok", tone: "soon" };
  if (n <= 7) return { label: `${n} hari lagi`, tone: "week" };
  return { label: formatDate(dateStr), tone: "later" };
}

// 0 = terlambat, 1 = hari ini / besok, 2 = sisanya
function urgency(todo) {
  const n = daysUntil(todo.deadline);
  if (n === null) return 2;
  if (n < 0) return 0;
  if (n <= 1) return 1;
  return 2;
}

const rank = (t) => PRIORITY_RANK[t.priority] ?? 1;
const dl = (t) => t.deadline || "9999-12-31";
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
