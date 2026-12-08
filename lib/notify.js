import { getMessaging, getToken, isSupported } from "firebase/messaging";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";

export async function pushSupported() {
  try {
    return "Notification" in window && "serviceWorker" in navigator && (await isSupported());
  } catch {
    return false;
  }
}

// Minta izin notifikasi, ambil token FCM, simpan ke Firestore (tokens/{token})
export async function enableNotifications(personId, { ask = true } = {}) {
  if (!(await pushSupported())) throw new Error("unsupported");
  const perm = ask ? await Notification.requestPermission() : Notification.permission;
  if (perm !== "granted") throw new Error(perm === "denied" ? "denied" : "dismissed");

  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
  if (!vapidKey) throw new Error("NEXT_PUBLIC_FIREBASE_VAPID_KEY belum diisi");

  await navigator.serviceWorker.register("/sw.js");
  const registration = await navigator.serviceWorker.ready;

  const { app, db } = getFirebase();
  const token = await getToken(getMessaging(app), {
    vapidKey,
    serviceWorkerRegistration: registration,
  });
  if (!token) throw new Error("Token notifikasi kosong");

  await setDoc(doc(db, "tokens", token), {
    token,
    personId,
    userAgent: navigator.userAgent.slice(0, 200),
    updatedAt: serverTimestamp(),
  });
  return token;
}
