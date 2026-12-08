"use client";

import { useEffect, useRef, useState } from "react";
import { PRIORITIES, deadlineInfo, formatDate, addDays } from "@/lib/todo-utils";

export default function TodoItem({ todo, onToggle, onDelete, onUpdate, showAddedBy }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);
  const [priority, setPriority] = useState(todo.priority);
  const [deadline, setDeadline] = useState(todo.deadline || "");
  const inputRef = useRef(null);

  const info = deadlineInfo(todo.deadline);
  const pLabel = PRIORITIES.find((p) => p.value === todo.priority)?.label ?? "Sedang";

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const startEdit = () => {
    setTitle(todo.title);
    setPriority(todo.priority);
    setDeadline(todo.deadline || "");
    setEditing(true);
  };

  const save = () => {
    const clean = title.trim();
    if (!clean) {
      inputRef.current?.focus();
      return;
    }
    onUpdate(todo, { title: clean, priority, deadline: deadline || null });
    setEditing(false);
  };

  const onKey = (e) => {
    if (e.key === "Enter") save();
    if (e.key === "Escape") setEditing(false);
  };

  if (editing) {
    return (
      <li className={`item item-${priority} editing`}>
        <div className="edit-box">
          <input
            ref={inputRef}
            className="title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={onKey}
            maxLength={140}
          />
          <div className="edit-options">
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
            <div className="date-row">
              <button
                type="button"
                className={`chip ${deadline === addDays(0) ? "active" : ""}`}
                onClick={() => setDeadline(addDays(0))}
              >
                Hari ini
              </button>
              <button
                type="button"
                className={`chip ${deadline === addDays(1) ? "active" : ""}`}
                onClick={() => setDeadline(addDays(1))}
              >
                Besok
              </button>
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
          <div className="edit-actions">
            <button type="button" className="btn-cancel" onClick={() => setEditing(false)}>
              Batal
            </button>
            <button type="button" className="btn-save" onClick={save}>
              Simpan
            </button>
          </div>
        </div>
      </li>
    );
  }

  return (
    <li className={`item item-${todo.priority} ${todo.done ? "done" : ""}`}>
      <button
        className={`check ${todo.done ? "checked" : ""}`}
        onClick={() => onToggle(todo)}
        aria-label={todo.done ? "Tandai belum selesai" : "Tandai selesai"}
      >
        <svg viewBox="0 0 24 24" width="14" height="14">
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div className="item-body" onClick={() => onToggle(todo)}>
        <p className="item-title">{todo.title}</p>
        <div className="item-meta">
          <span className={`pill pill-${todo.priority}`}>
            <i className={`dot dot-${todo.priority}`} /> {pLabel}
          </span>
          <span
            className={`badge badge-${todo.done ? "none" : info.tone}`}
            title={todo.deadline ? formatDate(todo.deadline) : ""}
          >
            <svg viewBox="0 0 24 24" width="12" height="12">
              <rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="2.2" />
              <path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            {info.label}
          </span>
          {showAddedBy && <span className="badge badge-from">dari {todo.addedBy}</span>}
        </div>
      </div>

      <div className="item-actions">
        <button className="btn-icon btn-edit" onClick={startEdit} aria-label="Edit tugas" title="Edit">
          <svg viewBox="0 0 24 24" width="18" height="18">
            <path d="M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16v4zM13.5 6.5l4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button className="btn-icon btn-delete" onClick={() => onDelete(todo)} aria-label="Hapus tugas" title="Hapus">
          <svg viewBox="0 0 24 24" width="18" height="18">
            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </li>
  );
}
