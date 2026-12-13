# Panduan menyiapkan Firebase

Langkah sekali jalan untuk memakai data gelang asli dan login sungguhan di project `smart-sos-wistband`. Dikerjakan pemilik project di [Firebase Console](https://console.firebase.google.com).

**Urutannya penting.** Kalau aturan (langkah 5) dipasang sebelum gelang bisa login (langkah 4), gelang berhenti mengirim data, termasuk SOS.

## 1. Aktifkan login email

*Authentication* → *Get started* → *Sign-in method* → **Email/Password** → aktifkan. Gratis, tidak perlu kartu kredit.

Di *Authentication → Settings → Authorized domains*, pastikan domain Vercel (`iotxml.vercel.app`) terdaftar.

## 2. Isi konfigurasi

Nilainya ada di *Project settings → Your apps* (buat app Web kalau belum ada).

- **Di laptop:** salin `.env.example` menjadi `.env`, isi `VITE_FB_*`, ubah `VITE_DATA_MODE=firebase`, lalu jalankan ulang `npm run dev`. Jangan commit `.env`.
- **Di Vercel:** isi variabel yang sama di *Settings → Environment Variables*, lalu deploy ulang. Selama `VITE_DATA_MODE` belum `firebase`, website tetap memakai mode demo.

## 3. Buat admin pertama

Semua pendaftar langsung aktif sebagai penanggap, tetapi belum bisa melihat data gelang mana pun sampai admin menugaskannya. Admin pertama harus diangkat manual:

1. Buka dashboard → **Daftar**, buat akun untuk admin.
2. Di Firebase Console → *Realtime Database* → `users` → akun tadi, ubah `role` menjadi `admin`.

Kalau pendaftaran ditolak karena aturan lama, pasang dulu blok `users` dari `database.rules.json`.

Admin berikutnya cukup diangkat dari halaman **Pengguna**.

## 4. Akun gelang

Untuk tiap gelang:

1. *Authentication → Users → Add user*. Email bebas, misalnya `wristband-01@gelang.smartsos.id` (tidak perlu kotak surat sungguhan), dan password yang panjang.
2. Salin **User UID**-nya.
3. Di Realtime Database tambahkan `device_accounts/<UID>` dengan nilai teks ID gelangnya, misalnya `"wristband-01"`.
4. Berikan email dan password itu ke tim Engineer untuk firmware.

`device_accounts` hanya bisa diisi lewat Console, jadi orang lain tidak bisa mengaku sebagai gelang.

## 5. Pasang aturan

1. *Realtime Database → Rules*. **Simpan salinan aturan lama dulu.**
2. Tempel isi [`database.rules.json`](../database.rules.json), lalu *Publish*.
3. Langsung uji: gelang masih mengirim data, dan SOS percobaan muncul di dashboard. Kalau gagal, pasang kembali aturan lama.

Isi aturannya:

| Path | Baca | Tulis |
|---|---|---|
| `devices/<id>` | Admin, penanggap gelang itu, gelang itu sendiri | Gelang itu sendiri |
| `devices/<id>/command` | sama | Admin dan penanggap gelang itu |
| `devices/<id>/sos_active`, `urgency` | sama | Admin dan penanggap: hanya untuk mematikan alarm |
| `sos_events/<id>` | sama | Gelang: kejadian baru saja. Admin dan penanggap: menanggapi kejadian yang sudah ada, tidak bisa menghapus |
| `users` | Admin | Admin |
| `users/<uid>` | Pemilik akun | Pemilik akun: nama dan nomor HP. Peran, status, dan gelang hanya oleh admin |
| lainnya | Ditolak | Ditolak |

## Batasan yang perlu diketahui

- **Menghapus pengguna** di dashboard hanya menghapus data dan penugasannya; ia masih bisa masuk lagi sebagai penanggap tanpa gelang. Untuk menutup akses, pakai **Nonaktifkan**. Akun loginnya dihapus di *Authentication → Users*.
- **Nama pemakai gelang** dan pengaturan (batas BPM, timeout) tersimpan di browser masing-masing, belum di Firebase.
- **Tetapkan ulang penanggap** pada satu SOS hanya terlihat oleh penanggap yang juga memegang gelangnya.
