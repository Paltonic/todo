"use client";

import { useRef, useState } from "react";
import { PRIORITIES, addDays } from "@/lib/todo-utils";

const QUICK_DATES = [
  { label: "Hari ini", days: 0 },
  { label: "Besok", days: 1 },
  { label: "Minggu depan", days: 7 },
];

export default function TodoForm({ onAdd, placeholder = "Mau mengerjakan apa?" }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("sedang");
  const [deadline, setDeadline] = useState(addDays(0));
  const inputRef = useRef(null);

  const submit = (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) {
      inputRef.current?.focus();
      return;
    }
    onAdd({ title: clean, priority, deadline });
    setTitle("");
    inputRef.current?.focus();
  };

  return (
    <form className="card form" onSubmit={submit}>
      <div className="form-row">
        <input
          ref={inputRef}
          className="title-input"
          placeholder={placeholder}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={140}
          autoFocus
        />
        <button className="btn-add" type="submit" aria-label="Tambah tugas">
          <span>+</span> Tambah
        </button>
      </div>

      <div className="form-options">
        <div className="option-group">
          <span className="option-label">Prioritas</span>
          <div className="segmented">
            {PRIORITIES.map((p) => (
              <button
                key={p.value}
                type="button"
                className={`seg seg-${p.value} ${priority === p.value ? "active" : ""}`}
                onClick={() => setPriority(p.value)}
              >
                <i className={`dot dot-${p.value}`} />
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="option-group">
          <span className="option-label">Deadline</span>
          <div className="date-row">
            {QUICK_DATES.map((q) => {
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
              onChange={(e) => setDeadline(e.target.value)}
            />
            {deadline && (
              <button type="button" className="chip ghost" onClick={() => setDeadline("")}>
                Tanpa deadline
              </button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
