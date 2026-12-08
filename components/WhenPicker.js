"use client";

import { addDays, fmtTime } from "@/lib/todo-utils";

const QUICK_DATES = [
  { label: "Hari ini", days: 0 },
  { label: "Besok", days: 1 },
  { label: "Minggu depan", days: 7 },
];

// Pilihan tanggal (opsional), jam (opsional) dan pengingat
export default function WhenPicker({ deadline, setDeadline, time, setTime, remind, setRemind, compact }) {
  const clearDate = () => {
    setDeadline("");
    setTime("");
    setRemind("auto");
  };

  const clearTime = () => {
    setTime("");
    if (remind === "15" || remind === "60") setRemind("auto");
  };

  return (
    <>
      <div className="option-group">
        <span className="option-label">Tanggal</span>
        <div className="date-row">
          {(compact ? QUICK_DATES.slice(0, 2) : QUICK_DATES).map((q) => {
            const val = addDays(q.days);
            return (
              <button
                key={q.label}
                type="button"
                className={`chip ${deadline === val ? "active" : ""}`}
                onClick={() => setDeadline(val)}
              >
                {q.label}
              </button>
            );
          })}
          <input
            type="date"
            className="date-input"
            value={deadline}
            onChange={(e) => (e.target.value ? setDeadline(e.target.value) : clearDate())}
          />
          {deadline ? (
            <button type="button" className="chip ghost" onClick={clearDate}>
              Tanpa tanggal
            </button>
          ) : (
            <span className="hint">Tanpa tanggal</span>
          )}
        </div>
      </div>

      {deadline && (
        <div className="option-group">
          <span className="option-label">Jam (opsional)</span>
          <div className="date-row">
            <input
              type="time"
              className="date-input"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
            {time ? (
              <button type="button" className="chip ghost" onClick={clearTime}>
                Tanpa jam
              </button>
            ) : (
              <span className="hint">Seharian</span>
            )}
          </div>
        </div>
      )}

      {deadline && (
        <div className="option-group">
          <span className="option-label">Pengingat</span>
          <select className="remind-select" value={remind} onChange={(e) => setRemind(e.target.value)}>
            <option value="auto">{time ? `🔔 Tepat jam ${fmtTime(time)}` : "🔔 Pagi hari (07.00)"}</option>
            {time && <option value="15">🔔 15 menit sebelumnya</option>}
            {time && <option value="60">🔔 1 jam sebelumnya</option>}
            <option value="off">🔕 Tanpa pengingat</option>
          </select>
        </div>
      )}
    </>
  );
}
