"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import { PEOPLE, findPersonByEmail } from "@/lib/people";
import { computeNotifyAt, daysUntil, sortTodos } from "@/lib/todo-utils";
import TodoForm from "@/components/TodoForm";
import TodoItem from "@/components/TodoItem";
import InstallButton from "@/components/InstallButton";
import NotifyBanner from "@/components/NotifyBanner";

const FILTERS = [
  { value: "aktif", label: "Belum selesai" },
  { value: "selesai", label: "Selesai" },
  { value: "semua", label: "Semua" },
];

const SORTS = [
  { value: "otomatis", label: "Otomatis (paling mendesak)" },
  { value: "deadline", label: "Deadline terdekat" },
  { value: "prioritas", label: "Prioritas tertinggi" },
  { value: "terbaru", label: "Baru ditambahkan" },
];

const notifyField = (t) => {
  const at = computeNotifyAt(t);
  return at ? Timestamp.fromDate(at) : null;
};

const emptyLists = () => Object.fromEntries(PEOPLE.map((p) => [p.id, []]));

function countStats(list) {
  const active = list.filter((t) => !t.done);
  return {
    total: list.length,
    done: list.length - active.length,
    active: active.length,
    late: active.filter((t) => t.deadline && daysUntil(t.deadline) < 0).length,
    today: active.filter((t) => daysUntil(t.deadline) === 0).length,
  };
}

export default function Home() {
  const [user, setUser] = useState(undefined); // undefined = masih memuat
  const [activeId, setActiveId] = useState(PEOPLE[0].id);
  const [lists, setLists] = useState(emptyLists);
  const [filter, setFilter] = useState("aktif");
  const [sortBy, setSortBy] = useState("otomatis");
  const [toast, setToast] = useState(null);
  const [error, setError] = useState("");
  const toastTimer = useRef(null);

  const me = user ? findPersonByEmail(user.email) : null;
  const active = PEOPLE.find((p) => p.id === activeId) || PEOPLE[0];

  // Cek status login
  useEffect(() => {
    const { auth } = getFirebase();
    getRedirectResult(auth).catch((e) => setError("Login gagal: " + e.message));
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      const person = u ? findPersonByEmail(u.email) : null;
      if (person) setActiveId(person.id); // buka daftar milik sendiri dulu
    });
  }, []);

  // Ambil kedua daftar secara realtime
  useEffect(() => {
    if (!me) {
      setLists(emptyLists());
      return;
    }
    const { db } = getFirebase();
    const unsubs = PEOPLE.map((p) =>
      onSnapshot(
        collection(db, "lists", p.id, "todos"),
        (snap) =>
          setLists((prev) => ({
            ...prev,
            [p.id]: snap.docs.map((d) => ({ id: d.id, ...d.data() })),
          })),
        (err) => setError("Gagal memuat data: " + err.message)
      )
    );
    return () => unsubs.forEach((u) => u());
  }, [me?.id]);

  const colOf = (personId) => collection(getFirebase().db, "lists", personId, "todos");

  const showToast = (data) => {
    clearTimeout(toastTimer.current);
    setToast(data);
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  };

  const handleAdd = async ({ title, priority, deadline, time, remind }) => {
    const data = {
      title,
      priority,
      deadline: deadline || null,
      time: deadline && time ? time : null,
      remind: remind || "auto",
      done: false,
    };
    try {
      await addDoc(colOf(activeId), {
        ...data,
        notifyAt: notifyField(data),
        createdAt: serverTimestamp(),
        addedBy: me?.name || user.email,
      });
      if (filter === "selesai") setFilter("aktif");
    } catch (e) {
      setError("Gagal menambah tugas: " + e.message);
    }
  };

  const handleToggle = async (todo) => {
    try {
      const done = !todo.done;
      await updateDoc(doc(colOf(activeId), todo.id), {
        done,
        notifyAt: notifyField({ ...todo, done }),
      });
    } catch (e) {
      setError("Gagal mengubah tugas: " + e.message);
    }
  };

  const handleUpdate = async (todo, fields) => {
    try {
      await updateDoc(doc(colOf(activeId), todo.id), {
        ...fields,
        notifyAt: notifyField({ ...todo, ...fields }),
      });
    } catch (e) {
      setError("Gagal menyimpan perubahan: " + e.message);
    }
  };

  const handleDelete = async (todo) => {
    const { id, ...data } = todo;
    try {
      await deleteDoc(doc(colOf(activeId), id));
      showToast({ personId: activeId, id, data });
    } catch (e) {
      setError("Gagal menghapus tugas: " + e.message);
    }
  };

  const handleUndo = async () => {
    if (!toast) return;
    const { personId, id, data } = toast;
    setToast(null);
    await setDoc(doc(colOf(personId), id), data);
  };

  const login = async () => {
    setError("");
    const { auth, provider } = getFirebase();
    try {
      await signInWithPopup(auth, provider);
    } catch (e) {
      // Di beberapa HP (mode aplikasi) popup diblokir → pakai redirect
      if (
        e.code === "auth/popup-blocked" ||
        e.code === "auth/operation-not-supported-in-this-environment"
      ) {
        await signInWithRedirect(auth, provider);
      } else if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") {
        setError("Login gagal: " + e.message);
      }
    }
  };

  const logout = () => signOut(getFirebase().auth);

  const allStats = useMemo(
    () => Object.fromEntries(PEOPLE.map((p) => [p.id, countStats(lists[p.id] || [])])),
    [lists]
  );
  const stats = allStats[activeId];

  const visible = useMemo(() => {
    const list = (lists[activeId] || []).filter((t) =>
      filter === "aktif" ? !t.done : filter === "selesai" ? t.done : true
    );
    return sortTodos(list, sortBy);
  }, [lists, activeId, filter, sortBy]);

  // ---------- Tampilan ----------
  if (user === undefined) {
    return (
      <main className="center">
        <div className="spinner" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="center">
        <div className="card login">
          <div className="logo">✓</div>
          <h1>Daftar Tugas Kita</h1>
          <p>
            To-do list untuk {PEOPLE[0].name} &amp; {PEOPLE[1].name}. Atur prioritas dan jangan
            lewatkan deadline lagi.
          </p>
          <button className="btn-google" onClick={login}>
            <svg viewBox="0 0 48 48" width="20" height="20">
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
            </svg>
            Masuk dengan Google
          </button>
          {error && <p className="error">{error}</p>}
          <div className="login-install">
            <InstallButton />
          </div>
        </div>
      </main>
    );
  }

  if (!me) {
    return (
      <main className="center">
        <div className="card login">
          <div className="logo logo-warn">!</div>
          <h1>Akun belum terdaftar</h1>
          <p>
            <b>{user.email}</b> tidak termasuk pengguna aplikasi ini. Masuk dengan akun Google milik{" "}
            {PEOPLE[0].name} atau {PEOPLE[1].name}.
          </p>
          <button className="btn-google" onClick={logout}>
            Ganti akun
          </button>
        </div>
      </main>
    );
  }

  const progress = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
  const todayLabel = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const isMine = activeId === me.id;
  const themeVars = {
    "--primary": active.theme.primary,
    "--primary-dark": active.theme.dark,
    "--primary-soft": active.theme.soft,
    "--grad": active.theme.grad,
  };

  return (
    <main className="container" style={themeVars}>
      <header className="header">
        <div>
          <p className="date">{todayLabel}</p>
          <h1>Halo, {me.name} 👋</h1>
        </div>
        <div className="header-actions">
          <InstallButton />
          <button className="btn-text" onClick={logout}>
            Keluar
          </button>
        </div>
      </header>

      <nav className="people">
        {PEOPLE.map((p) => {
          const s = allStats[p.id];
          return (
            <button
              key={p.id}
              className={`person ${activeId === p.id ? "active" : ""}`}
              style={{ "--pc": p.theme.primary, "--pc-soft": p.theme.soft }}
              onClick={() => setActiveId(p.id)}
            >
              <span className="avatar">{p.name.charAt(0).toUpperCase()}</span>
              <span className="person-text">
                <strong>
                  {p.name}
                  {p.id === me.id && <em> (kamu)</em>}
                </strong>
                <small>
                  {s.active} tugas aktif
                  {s.late > 0 && <span className="late-dot"> · {s.late} terlambat</span>}
                </small>
              </span>
            </button>
          );
        })}
      </nav>

      <NotifyBanner personId={me.id} />

      <section className="card summary">
        <p className="summary-title">
          {isMine ? "Tugasmu" : `Tugas ${active.name}`}
        </p>
        <div className="stats">
          <div className="stat">
            <strong>{stats.active}</strong>
            <span>Belum selesai</span>
          </div>
          <div className={`stat ${stats.today ? "stat-today" : ""}`}>
            <strong>{stats.today}</strong>
            <span>Deadline hari ini</span>
          </div>
          <div className={`stat ${stats.late ? "stat-late" : ""}`}>
            <strong>{stats.late}</strong>
            <span>Terlambat</span>
          </div>
        </div>
        <div className="progress">
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>
        <p className="progress-text">
          {stats.done} dari {stats.total} tugas selesai ({progress}%)
        </p>
      </section>

      <TodoForm
        key={activeId}
        onAdd={handleAdd}
        placeholder={isMine ? "Mau mengerjakan apa?" : `Tambah tugas untuk ${active.name}...`}
      />

      <div className="toolbar">
        <div className="tabs">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              className={`tab ${filter === f.value ? "active" : ""}`}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <label className="sort">
          <span>Urutkan:</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <p className="error" onClick={() => setError("")}>
          {error} (klik untuk tutup)
        </p>
      )}

      {visible.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">{filter === "selesai" ? "📭" : "🎉"}</div>
          <p>
            {filter === "selesai"
              ? "Belum ada tugas yang selesai."
              : filter === "aktif" && stats.total > 0
              ? "Semua tugas beres. Kerja bagus!"
              : isMine
              ? "Belum ada tugas. Tambahkan tugas pertamamu di atas."
              : `${active.name} belum punya tugas.`}
          </p>
        </div>
      ) : (
        <ul className="list">
          {visible.map((t) => (
            <TodoItem
              key={t.id}
              todo={t}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onUpdate={handleUpdate}
              showAddedBy={t.addedBy && t.addedBy !== active.name}
            />
          ))}
        </ul>
      )}

      {toast && (
        <div className="toast">
          <span>Tugas dihapus</span>
          <button onClick={handleUndo}>Batalkan</button>
        </div>
      )}
    </main>
  );
}
