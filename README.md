# Daftar Tugas Kita — to-do list berdua (Next.js + Firebase, bisa di-install)

Dua orang, dua daftar tugas terpisah, satu aplikasi. Masing-masing login pakai akun Google sendiri,
lalu bisa pindah antara daftar sendiri dan daftar pasangan lewat kartu nama di atas.
Bisa di-install ke HP (Android & iPhone) dan laptop seperti aplikasi biasa.

## 1. Siapkan Firebase (sekali saja)

1. Buka https://console.firebase.google.com → **Add project** → beri nama → buat.
2. **Authentication** → Get started → tab **Sign-in method** → aktifkan **Google**.
3. **Firestore Database** → Create database → pilih lokasi (mis. `asia-southeast2` Jakarta) → mode *production*.
4. Buka file `firestore.rules`, **ganti dua email contoh** dengan email Google kalian berdua (huruf kecil),
   lalu tempel isinya di tab **Rules** Firestore → **Publish**.
5. ⚙️ **Project settings** → *Your apps* → ikon **</>** (Web) → daftarkan app → salin `firebaseConfig`.

## 2. Isi pengaturan

```bash
cp .env.local.example .env.local   # Windows: copy .env.local.example .env.local
```

Isi `.env.local`:
- 6 nilai `NEXT_PUBLIC_FIREBASE_...` dari `firebaseConfig`
- Nama & email Google kedua orang (`PERSON1_...` dan `PERSON2_...`).
  Email harus **sama persis** dengan yang ditulis di `firestore.rules`.

## 3. Coba di komputer

```bash
npm install
npm run dev
```

Buka http://localhost:3000. (Tombol *Install aplikasi* baru muncul setelah online, lihat langkah 4.)

## 4. Online-kan & install jadi aplikasi

Aplikasi harus online (https) supaya bisa di-install di HP.

1. Upload folder ini ke GitHub → import di https://vercel.com.
2. Di Vercel → Settings → **Environment Variables** → masukkan semua isi `.env.local` → Redeploy.
3. Di Firebase → Authentication → Settings → **Authorized domains** → tambahkan domain Vercel
   (mis. `tugas-kita.vercel.app`).
4. Buka alamat Vercel di HP:
   - **Android (Chrome):** ketuk tombol **Install aplikasi** di aplikasi, atau menu ⋮ → *Install app*.
   - **iPhone (Safari):** tombol **Bagikan** → **Tambah ke Layar Utama**.
   - **Laptop (Chrome/Edge):** tombol **Install aplikasi**, atau ikon install di address bar.

Ikon "Tugas Kita" muncul di layar utama dan terbuka layar penuh tanpa address bar.

> Ingin file **APK** untuk Play Store? Masukkan alamat Vercel ke https://www.pwabuilder.com → *Package for stores* → Android.

## 5. Aktifkan notifikasi pengingat

Notifikasi dikirim oleh fungsi terjadwal Netlify (`netlify/functions/send-reminders.mjs`) yang jalan
tiap menit, jadi HP tetap bunyi walau aplikasinya ditutup.

**a. Kunci Web Push (VAPID)**
Firebase Console → ⚙️ Project settings → tab **Cloud Messaging** → bagian *Web Push certificates* →
**Generate key pair** → salin kuncinya ke `NEXT_PUBLIC_FIREBASE_VAPID_KEY`.

**b. Kunci server (service account)**
Project settings → tab **Service accounts** → **Generate new private key** → file JSON terunduh. Dari file itu:
- `client_email` → `FIREBASE_CLIENT_EMAIL`
- `private_key` → `FIREBASE_PRIVATE_KEY` (salin utuh, termasuk `-----BEGIN PRIVATE KEY-----` sampai `-----END PRIVATE KEY-----\n`)

Kunci ini RAHASIA: jangan di-upload ke GitHub, cukup masukkan di Netlify.

**c. Netlify**
Tambahkan 3 variabel di atas di Site configuration → Environment variables → **Clear cache and deploy site**.
Cek di Netlify → **Logs → Functions** → `send-reminders` muncul dengan jadwal tiap menit.

> Kalau deploy gagal dengan pesan batas ukuran environment variables (4KB), ubah *Scopes* semua
> variabel `NEXT_PUBLIC_...` menjadi **Builds** saja.

**d. Firestore rules**
Tempel ulang isi `firestore.rules` (sudah ada tambahan bagian `tokens`) → Publish.

**e. Di HP**
Buka aplikasi → ketuk **Aktifkan** di kotak "Aktifkan pengingat" → izinkan notifikasi.
Lakukan di setiap HP/laptop yang ingin dapat notifikasi.
- **iPhone:** notifikasi hanya bisa setelah aplikasi di-install ke Layar Utama (iOS 16.4 ke atas) dan dibuka dari ikonnya.

**Kapan notifikasi dikirim?**
- Tugas dengan tanggal + jam → tepat di jamnya (atau 15 menit / 1 jam sebelumnya, bisa dipilih).
- Tugas dengan tanggal tanpa jam → jam 07.00 pagi di hari deadline.
- Tugas tanpa tanggal, sudah selesai, atau pengingat "Tanpa pengingat" → tidak ada notifikasi.
- Notifikasi tugas dikirim ke HP pemilik daftarnya.

## Cara pakai

- **Pindah daftar:** ketuk kartu nama di atas. Warna aplikasi ikut berubah (ungu / pink) supaya jelas sedang melihat daftar siapa.
  Kamu juga bisa menambah tugas ke daftar pasangan; tugas itu diberi label "dari (nama kamu)".
- **Tambah:** ketik tugas → pilih prioritas → tanggal (opsional) → jam (opsional) → pengingat → Enter.
- **Edit:** ikon pensil → ubah → Simpan.
- **Selesai:** ketuk lingkaran atau teks tugas.
- **Hapus:** ikon tempat sampah → tombol **Batalkan** muncul 5 detik.
- **Urutkan:** *Otomatis* menaruh yang terlambat & deadline hari ini/besok paling atas, lalu prioritas tinggi, lalu deadline terdekat.

Hanya dua email yang terdaftar yang bisa membuka data. Akun Google lain akan melihat pesan "Akun belum terdaftar".

## Struktur

```
app/page.js               halaman utama (login, pilih orang, daftar)
app/manifest.js           pengaturan aplikasi (nama, ikon, warna)
app/globals.css           semua tampilan
components/TodoForm.js    form tambah tugas
components/TodoItem.js    satu baris tugas
components/InstallButton.js tombol install aplikasi
components/RegisterSW.js  mendaftarkan service worker
public/sw.js              service worker (agar bisa di-install & tetap terbuka saat sinyal jelek)
public/icons/             ikon aplikasi
lib/people.js             data dua orang (dari .env.local)
lib/firebase.js           koneksi Firebase
lib/todo-utils.js         logika deadline & pengurutan
firestore.rules           aturan keamanan
```

Data tersimpan di Firestore: `lists/orang1/todos` dan `lists/orang2/todos`.
