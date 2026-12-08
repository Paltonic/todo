"use client";

import { PRIORITIES, deadlineInfo, formatDate } from "@/lib/todo-utils";

export default function TodoItem({ todo, onToggle, onDelete, showAddedBy }) {
  const info = deadlineInfo(todo.deadline);
  const pLabel = PRIORITIES.find((p) => p.value === todo.priority)?.label ?? "Sedang";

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

      <button className="btn-delete" onClick={() => onDelete(todo)} aria-label="Hapus tugas" title="Hapus">
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </li>
  );
}
