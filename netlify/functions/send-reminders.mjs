// Fungsi terjadwal Netlify: jalan tiap menit, mengirim notifikasi
// untuk tugas yang waktu pengingatnya (notifyAt) sudah tiba.
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";

const PEOPLE = ["orang1", "orang2"];
const DEAD_TOKEN = [
  "messaging/registration-token-not-registered",
  "messaging/invalid-registration-token",
  "messaging/invalid-argument",
];

function init() {
  if (getApps().length) return;
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
    }),
  });
}

const fmt = (t) => (t ? t.replace(":", ".") : "");

function bodyOf(t) {
  if (!t.time) return `${t.title} — deadline hari ini`;
  if (t.remind === "15") return `${t.title} — 15 menit lagi (jam ${fmt(t.time)})`;
  if (t.remind === "60") return `${t.title} — 1 jam lagi (jam ${fmt(t.time)})`;
  return `${t.title} — sekarang, jam ${fmt(t.time)}`;
}

export default async () => {
  init();
  const db = getFirestore();
  const messaging = getMessaging();
  const now = Timestamp.now();
  let sent = 0;

  for (const personId of PEOPLE) {
    const due = await db
      .collection("lists").doc(personId).collection("todos")
      .where("notifyAt", "<=", now)
      .get();
    if (due.empty) continue;

    const tokenSnap = await db.collection("tokens").where("personId", "==", personId).get();
    const tokenDocs = tokenSnap.docs;
    const tokens = tokenDocs.map((d) => d.data().token);

    for (const todoDoc of due.docs) {
      const t = todoDoc.data();
      // Tandai sudah diproses supaya tidak terkirim dua kali
      await todoDoc.ref.update({ notifyAt: null });

      const lateMs = now.toMillis() - t.notifyAt.toMillis();
      if (t.done || !tokens.length || lateMs > 60 * 60 * 1000) continue;

      const res = await messaging.sendEachForMulticast({
        tokens,
        data: {
          title: t.priority === "tinggi" ? "⏰ Pengingat (prioritas tinggi)" : "⏰ Pengingat tugas",
          body: bodyOf(t),
          url: "/",
          tag: todoDoc.id,
        },
        webpush: { headers: { Urgency: "high", TTL: "3600" } },
      });
      sent += res.successCount;

      await Promise.all(
        res.responses.map((r, i) =>
          !r.success && DEAD_TOKEN.includes(r.error?.code) ? tokenDocs[i].ref.delete() : null
        )
      );
    }
  }

  return new Response(JSON.stringify({ ok: true, sent }), {
    headers: { "content-type": "application/json" },
  });
};

export const config = { schedule: "* * * * *" };
