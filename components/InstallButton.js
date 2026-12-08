"use client";

import { useEffect, useState } from "react";

// Tombol "Install aplikasi" (Android/Chrome/Edge) + petunjuk untuk iPhone
export default function InstallButton() {
  const [prompt, setPrompt] = useState(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
    setInstalled(!!standalone);
    setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent));

    const onPrompt = (e) => {
      e.preventDefault();
      setPrompt(e);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed || (!prompt && !isIos)) return null;

  const install = async () => {
    if (prompt) {
      prompt.prompt();
      await prompt.userChoice;
      setPrompt(null);
    } else {
      setShowIosHint((v) => !v);
    }
  };

  return (
    <div className="install-wrap">
      <button className="btn-install" onClick={install}>
        <svg viewBox="0 0 24 24" width="16" height="16">
          <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Install aplikasi
      </button>
      {showIosHint && (
        <div className="ios-hint">
          Di Safari, ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas), lalu pilih{" "}
          <b>Tambah ke Layar Utama</b>.
        </div>
      )}
    </div>
  );
}
