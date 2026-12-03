# Smart SOS Dashboard

Dashboard untuk **Smart SOS Gesture Wristband**: gelang yang mengirim SOS lewat gerakan *Triple Wrist Twist* atau sentuhan, lengkap dengan detak jantung, baterai, dan orientasi. Dashboard ini dipakai **penanggap** (caregiver) untuk menanggapi SOS dan **admin** untuk memantau semua gelang.

UAS IoT × ML, Kelompok 2 (Divisi Fullstack).

Stack: React + Vite (JavaScript), Tailwind v4, shadcn/ui, react-router, Recharts, TanStack Table, lucide-react.

---

## Menjalankan

Butuh Node.js 20.19+ atau 22.12+.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi ke `dist/` |
| `npm run preview` | Menjalankan hasil build |
| `npm run lint` | Pemeriksaan kode (oxlint) |

Tanpa `.env`, dashboard berjalan di **mode demo** dan langsung bisa dipakai.

## Akun demo

| Peran | Username | Password | Catatan |
|---|---|---|---|
| Admin | `admin` | `admin123` | Diminta kode OTP: **`123456`** |
| Penanggap | `penanggap` | `penanggap123` | Memegang wristband-01 dan 02 |
| Penanggap | `penanggap2` | `penanggap123` | Memegang wristband-03 |

Masuk juga bisa memakai email. Untuk mencoba pesan galat, akun `sinta` (diundang), `yoga` (nonaktif), dan `fajar` (menunggu persetujuan) memakai password `penanggap123` tetapi tidak bisa masuk.

Login ini hanya **simulasi** di browser. Password contoh tersimpan di data demo, jadi jangan dipakai untuk akun sungguhan.

## Mode data: demo vs firebase

Dipilih lewat `VITE_DATA_MODE` di `.env`.

| | `demo` (bawaan) | `firebase` |
|---|---|---|
| Kondisi gelang & SOS | 6 gelang contoh. Log SOS **kosong** di awal; isi `VITE_DEMO_SOS=contoh` untuk ±60 SOS contoh dalam 14 hari | Dibaca dari Firebase: `devices/<id>` dan `sos_events/<id>` |
| Simulator | Ya. BPM, baterai, dan waktu bergerak tiap 2 detik; sesekali muncul SOS acak | Tidak ada |
| Tanggapan, pengguna, pesan, pengaturan | Disimpan di localStorage | Disimpan di localStorage sebagai lapisan di atas data Firebase |
| Menulis ke Firebase | — | **Tidak pernah**. Dashboard hanya membaca (`onValue`) |

Library Firebase hanya dimuat di mode firebase, jadi bundle mode demo tidak memuatnya.

### Menyiapkan mode firebase

1. Salin `.env.example` menjadi `.env`.
2. Isi nilainya dari Firebase Console → *Project settings* → *Your apps*.
3. Ubah `VITE_DATA_MODE=firebase`, lalu jalankan ulang `npm run dev`.

`.env` sudah masuk `.gitignore`. **Jangan pernah meng-commit `.env`**, dan jangan mengubah `database.rules.json` dari dashboard ini.

Kalau Firebase tidak bisa dibaca, label di header berubah menjadi "Firebase gagal". Gelang tampil abu-abu "Tidak diketahui"; dashboard tidak diam-diam memakai data demo.

### Reset data

Admin → **Pengaturan → Sistem → Reset data demo**. Di mode firebase, tombolnya bernama "Hapus data lokal" dan tidak mengubah Firebase.

## Menghubungkan gelang baru

1. Penanggap membuka **Gelang Saya**, atau admin membuka **Gelang & Penugasan**. Tekan **Hubungkan Gelang**.
2. **Data gelang:** isi ID gelang (huruf kecil, angka, tanda minus, misalnya `wristband-07`), nama pemakai, dan penanggap.
3. **Panduan Engineer:** salin ID gelang dan URL Firebase ke firmware ESP32. Gelang hanya bisa memakai WiFi 2,4 GHz. Daftar field wajib dan contoh JSON ada di langkah ini.
4. **Menunggu sinyal:** dashboard menunggu data pertama di `devices/<id>` selama 60 detik.
   - Mode demo: gelang tersambung sendiri setelah ±5 detik.
   - Kalau gagal, muncul tips pemecahan masalah.

Setelah itu, halaman detail gelang punya tombol **Uji koneksi**. Gelang dianggap terhubung bila mengirim data dalam 15 detik terakhir.

Field yang dikirim gelang:

- `devices/<id>`: `status`, `last_seen_ms` (epoch ms), `bpm`, `bpm_valid`, `battery_pct`, `sos_active`, `urgency` (`NORMAL`/`HIGH`/`CRITICAL`), `model_version`, `roll_deg`, `pitch_deg`, `heading_deg`, `compass_dir`
- `sos_events/<id>/<eventId>`: `timestamp_ms`, `trigger_source` (`gesture`/`touch`), `gesture`, `urgency`, `bpm`, `bpm_valid`, `acknowledged: false`

## Tema

Ada tiga tema: **Palet Hijau** (bawaan; krem `#f6f0d8`, hijau muda `#c6d99e`, sage `#9dad85`, zaitun `#8a996d`), **Terang**, dan **Gelap**. Pilih di **Pengaturan → Tampilan**. Tombol bulan/matahari di header berpindah antara Gelap dan tema terang terakhir yang dipakai. Font (Figtree, Inter, Manrope, font sistem) dipilih di halaman yang sama.

## Prinsip tampilan darurat

- BPM yang tidak valid tampil "—", bukan 0.
- Gelang offline berwarna abu-abu dengan status "Tidak diketahui", bukan "Aman". Gelang yang tidak mengirim data melewati *timeout offline* (bawaan 60 detik, bisa diatur admin) otomatis dianggap offline.
- Status selalu berupa teks dan ikon, tidak hanya warna. Merah, amber, dan abu-abu dipakai khusus untuk status.
- Banner alarm SOS tidak hilang sebelum ditanggapi. Pengaturan notifikasi hanya mengatur **suara**.

## Daftar halaman

**Umum**

| Route | Halaman |
|---|---|
| `/masuk` | Masuk (+ `/verifikasi` untuk OTP admin) |
| `/daftar`, `/lupa-password`, `/reset-password` | Daftar akun, lupa dan reset password (simulasi) |
| `/galat/401`, `403`, `404`, `500`, `503` | Pratinjau halaman galat |

**Penanggap**

| Route | Halaman |
|---|---|
| `/` | Dashboard: tab Ringkasan, Analitik, Notifikasi |
| `/riwayat-sos` | Riwayat SOS: tabel, filter, ekspor CSV, detail `?sos=SOS-1060` |
| `/gelang-saya`, `/gelang-saya/:id` | Gelang yang dipegang, detail dan koneksi |
| `/pesan` | Pesan dengan admin dan penanggap lain |
| `/pengaturan/*` | Profil, Akun, Tampilan, Notifikasi, Sidebar |
| `/bantuan` | Pusat Bantuan: FAQ, nomor darurat, kontak tim |

**Admin** (prefix `/admin`)

| Route | Halaman |
|---|---|
| `/admin` | Dashboard semua gelang |
| `/admin/monitoring` | Monitoring gelang |
| `/admin/sos` | Log SOS: tugaskan, impor/ekspor CSV |
| `/admin/pengguna` | Pengguna: tambah, undang, setujui, nonaktifkan |
| `/admin/penugasan` | Gelang & Penugasan, Hubungkan Gelang |
| `/admin/laporan` | Laporan dan grafik |
| `/admin/integrasi` | Integrasi (Telegram, WhatsApp, Firebase, …) |
| `/admin/pesan` | Pesan |
| `/admin/gelang/:id/*` | Detail satu gelang (perangkat, riwayat SOS, detak jantung, orientasi) |
| `/admin/pengaturan/*` | Pengaturan, termasuk **Sistem** (batas BPM, timeout offline, simulator, mode pemeliharaan, reset) |
| `/admin/bantuan` | Pusat Bantuan |

Setelah masuk, tekan **Ctrl+K** di halaman mana pun untuk mencari halaman, gelang, atau SOS.

## Struktur folder

```
src/
├── App.jsx, main.jsx      rute utama dan provider (tema, data, auth)
├── menu.js                menu sidebar penanggap & admin
├── context/               DataContext (sumber data tunggal), Auth, Theme
├── data/
│   ├── mock/              data contoh: gelang, pengguna, SOS, notifikasi, pesan
│   ├── simulator.js       langkah simulator mode demo
│   ├── firebaseSource.js  langganan Firebase (hanya baca)
│   └── storage.js         localStorage
├── services/auth.js       login demo, OTP, validasi akun
├── pages/                 halaman penanggap, admin/, auth/, settings/, help/
├── components/            komponen per fitur: sos/, connect/, chat/, users/,
│   │                      analytics/, reports/, data-table/, tiles/
│   └── ui/                komponen shadcn/ui
├── hooks/                 useNow, useAlarmSound, useBpmLimits, …
└── utils/                 format, status, CSV, statistik, preferensi
```

## Deploy

Vercel men-deploy otomatis dari branch `main`. `vercel.json` mengarahkan semua path ke `index.html`, jadi memuat ulang halaman detail tidak menghasilkan 404. Isi variabel `VITE_*` di pengaturan *Environment Variables* Vercel, bukan di repo.
