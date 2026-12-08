"use client";

import { useEffect, useState } from "react";
import { enableNotifications, pushSupported } from "@/lib/notify";

// Banner "Aktifkan pengingat". Hilang sendiri kalau notifikasi sudah aktif.
export default function NotifyBanner({ personId }) {
  const [state, setState] = useState("checking"); // checking | off | on | denied | ios | unsupported | loading
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
      if (!(await pushSupported())) {
        setState(isIos && !standalone ? "ios" : "unsupported");
        return;
      }
      if (Notification.permission === "denied") return setState("denied");
      if (Notification.permission === "granted") {
        // Perbarui token diam-diam
        try {
          await enableNotifications(personId, { ask: false });
          setState("on");
        } catch (e) {
          setMsg(e.message);
          setState("off");
        }
        return;
      }
      setState("off");
    })();
  }, [personId]);

  const enable = async () => {
    setState("loading");
    setMsg("");
    try {
      await enableNotifications(personId);
      setState("on");
    } catch (e) {
      if (e.message === "denied") setState("denied");
      else {
        setMsg(e.message === "dismissed" ? "" : e.message);
        setState("off");
      }
    }
  };

  if (state === "checking" || state === "on" || state === "unsupported") return null;

  return (
    <div className="notify-banner">
      <span className="notify-icon">🔔</span>
      <div className="notify-text">
        {state === "ios" ? (
          <>
            <strong>Mau dapat pengingat di iPhone?</strong>
            <span>Install dulu: Safari → Bagikan → Tambah ke Layar Utama, lalu buka dari ikonnya.</span>
          </>
        ) : state === "denied" ? (
          <>
            <strong>Notifikasi diblokir</strong>
            <span>Izinkan notifikasi untuk situs ini di pengaturan browser/HP, lalu buka ulang aplikasi.</span>
          </>
        ) : (
          <>
            <strong>Aktifkan pengingat</strong>
            <span>HP kamu akan bunyi saat deadline tugas tiba.</span>
            {msg && <span className="notify-err">{msg}</span>}
          </>
        )}
      </div>
      {(state === "off" || state === "loading") && (
        <button className="btn-save" onClick={enable} disabled={state === "loading"}>
          {state === "loading" ? "..." : "Aktifkan"}
        </button>
      )}
    </div>
  );
}
