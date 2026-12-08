export default function manifest() {
  return {
    name: "Daftar Tugas Kita",
    short_name: "Tugas Kita",
    description: "To-do list berdua dengan prioritas dan deadline",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f4f2ff",
    theme_color: "#6c5ce7",
    lang: "id",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
