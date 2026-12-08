"use client";

import { useRef, useState } from "react";
import { PRIORITIES, addDays } from "@/lib/todo-utils";
import WhenPicker from "@/components/WhenPicker";

export default function TodoForm({ onAdd, placeholder = "Mau mengerjakan apa?" }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("sedang");
  const [deadline, setDeadline] = useState(addDays(0));
  const [time, setTime] = useState("");
  const [remind, setRemind] = useState("auto");
  const inputRef = useRef(null);

  const submit = (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) {
      inputRef.current?.focus();
      return;
    }
    onAdd({ title: clean, priority, deadline, time: deadline ? time : "", remind });
    setTitle("");
    setTime("");
    setRemind("auto");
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

        <WhenPicker
          deadline={deadline}
          setDeadline={setDeadline}
          time={time}
          setTime={setTime}
          remind={remind}
          setRemind={setRemind}
        />
      </div>
    </form>
  );
}
