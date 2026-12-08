// Dua orang pemilik daftar tugas. Atur nama & email Google di .env.local
export const PEOPLE = [
  {
    id: "orang1",
    name: process.env.NEXT_PUBLIC_PERSON1_NAME || "Orang 1",
    email: (process.env.NEXT_PUBLIC_PERSON1_EMAIL || "").toLowerCase().trim(),
    theme: { primary: "#6c5ce7", dark: "#5443d6", soft: "#efecff", grad: "#a66cff" },
  },
  {
    id: "orang2",
    name: process.env.NEXT_PUBLIC_PERSON2_NAME || "Orang 2",
    email: (process.env.NEXT_PUBLIC_PERSON2_EMAIL || "").toLowerCase().trim(),
    theme: { primary: "#e8508b", dark: "#cf3a74", soft: "#ffe9f2", grad: "#ff8a6c" },
  },
];

export function findPersonByEmail(email) {
  const e = (email || "").toLowerCase().trim();
  return PEOPLE.find((p) => p.email && p.email === e) || null;
}
