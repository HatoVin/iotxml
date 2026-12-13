# Smart SOS Dashboard

Dashboard untuk **Smart SOS Gesture Wristband**: gelang yang mengirim SOS lewat gerakan *Triple Wrist Twist* atau sentuhan, lengkap dengan detak jantung, baterai, dan orientasi. Dashboard ini dipakai **penanggap** (caregiver) untuk menemukan lokasi pemakai dan menanggapi SOS, dan **admin** untuk memantau semua gelang.

UAS IoT × ML, Kelompok 2 (Divisi Fullstack).

Stack: React + Vite (JavaScript), Tailwind v4, shadcn/ui, react-router, Recharts, TanStack Table, Leaflet, lucide-react.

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
| Admin | `admin` | `admin123` | Semua gelang |
| Penanggap | `penanggap` | `penanggap123` | Memegang wristband-01 dan 02 |
| Penanggap | `penanggap2` | `penanggap123` | Memegang wristband-03 |

Masuk juga bisa memakai email. Untuk mencoba pesan galat, akun `yoga` (nonaktif) dan `fajar` (menunggu persetujuan) memakai password `penanggap123` tetapi tidak bisa masuk.

Akun baru lewat **Daftar** langsung aktif sebagai penanggap tanpa gelang; admin yang menugaskan gelangnya.

Login demo hanya **simulasi** di browser; mode firebase memakai Firebase Auth. Password contoh tersimpan di data demo, jadi jangan dipakai untuk akun sungguhan.

## Mode data: demo vs firebase

Dipilih lewat `VITE_DATA_MODE` di `.env`.

| | `demo` (bawaan) | `firebase` |
|---|---|---|
| Kondisi gelang & SOS | 6 gelang contoh. Log SOS **kosong** di awal; isi `VITE_DEMO_SOS=contoh` untuk ±60 SOS contoh dalam 14 hari | Dibaca dari Firebase: `devices/<id>` dan `sos_events/<id>` |
| Simulator | Ya. BPM, baterai, dan waktu bergerak tiap 2 detik; sesekali muncul SOS acak | Tidak ada |
| Login | Akun contoh di browser | Firebase Auth (email + password). Peran, status, dan gelang ada di `users/<uid>` |
| Nama pemakai, pengaturan | Disimpan di localStorage | Disimpan di localStorage browser itu saja |
| Menulis ke Firebase | — | Tanggapan SOS (`sos_events/<id>/<eventId>`, dan `sos_active` + `urgency` dikembalikan normal bila semua SOS selesai), perintah Cari gelang (`devices/<id>/command`), dan data akun (`users/`) |

Library Firebase hanya dimuat di mode firebase, jadi bundle mode demo tidak memuatnya.

### Menyiapkan mode firebase

Langkah lengkapnya (login, admin pertama, akun gelang, aturan, Vercel) ada di [docs/panduan-firebase.md](docs/panduan-firebase.md). Ringkasnya:

1. Salin `.env.example` menjadi `.env`.
2. Isi nilainya dari Firebase Console → *Project settings* → *Your apps*.
3. Ubah `VITE_DATA_MODE=firebase`, lalu jalankan ulang `npm run dev`.

`.env` sudah masuk `.gitignore`. **Jangan pernah meng-commit `.env`.** Usulan aturan Firebase ada di [`database.rules.json`](database.rules.json); tim yang memasangnya lewat Console.

Kalau Firebase tidak bisa dibaca, label di header berubah menjadi "Firebase gagal". Gelang tampil abu-abu "Tidak diketahui"; dashboard tidak diam-diam memakai data demo.

### Reset data

Admin → **Pengaturan → Sistem → Reset data demo**. Di mode firebase, tombolnya bernama "Hapus data lokal" dan tidak mengubah Firebase.

## Lokasi gelang

Gelang menentukan lokasinya dari WiFi di sekitar, jadi hanya bisa diperbarui saat tersambung internet. Di luar itu dashboard menampilkan **lokasi terakhir** beserta waktunya.

- **Peta Gelang** (`/peta`, `/admin/peta`): semua gelang di satu peta.
- Tab **Lokasi** di dashboard: satu gelang, akurasi, dan tombol **Buka di Google Maps**.
- **Cari gelang**: meminta gelang mengirim lokasi sekarang. Kalau tidak menjawab dalam 30 detik, peta tetap menampilkan lokasi terakhir.
- Banner SOS dan detail SOS menampilkan lokasi saat SOS terpicu.

Gambar peta berasal dari OpenStreetMap, jadi server itu menerima wilayah peta yang sedang dibuka (bukan data gelang atau pemakai). Servernya bisa diganti lewat `VITE_MAP_TILE_URL`.

Panduan firmware: [docs/panduan-engineer-lokasi.md](docs/panduan-engineer-lokasi.md).

## Menghubungkan gelang baru

1. Admin membuka **Gelang & Penugasan** (di mode demo, penanggap juga bisa dari **Gelang Saya**). Tekan **Hubungkan Gelang**.
2. **Data gelang:** isi ID gelang (huruf kecil, angka, tanda minus, misalnya `wristband-07`), nama pemakai, dan penanggap.
3. **Panduan Engineer:** salin ID gelang dan URL Firebase ke firmware ESP32. Gelang hanya bisa memakai WiFi 2,4 GHz. Daftar field wajib dan contoh JSON ada di langkah ini.
4. **Menunggu sinyal:** dashboard menunggu data pertama di `devices/<id>` selama 60 detik.
   - Mode demo: gelang tersambung sendiri setelah ±5 detik.
   - Kalau gagal, muncul tips pemecahan masalah.

Setelah itu, halaman detail gelang punya tombol **Uji koneksi**. Gelang dianggap terhubung bila mengirim data dalam 15 detik terakhir.

Field yang dikirim gelang:

- `devices/<id>`: `status`, `last_seen_ms` (epoch ms), `bpm`, `bpm_valid`, `battery_pct`, `sos_active`, `urgency` (`NORMAL`/`HIGH`/`CRITICAL`), `model_version`, `roll_deg`, `pitch_deg`, `heading_deg`, `compass_dir`
- `sos_events/<id>/<eventId>`: `timestamp_ms`, `trigger_source` (`gesture`/`touch`), `gesture`, `urgency`, `bpm`, `bpm_valid`, `acknowledged: false`, `location`
- `devices/<id>/location` dan `command_ack_ms`: lihat panduan lokasi di atas. Kirim dengan update/PATCH, jangan set/PUT.

## Tema

Ada tiga tema: **Palet Hijau** (bawaan; krem `#f6f0d8`, hijau muda `#c6d99e`, sage `#9dad85`, zaitun `#8a996d`), **Terang**, dan **Gelap**. Pilih di **Pengaturan → Tampilan**. Tombol bulan/matahari di header berpindah antara Gelap dan tema terang terakhir yang dipakai.

## Prinsip tampilan darurat

- BPM yang tidak valid tampil "—", bukan 0.
- Gelang offline berwarna abu-abu dengan status "Tidak diketahui", bukan "Aman". Gelang yang tidak mengirim data melewati *timeout offline* (bawaan 60 detik, bisa diatur admin) otomatis dianggap offline.
- Status selalu berupa teks dan ikon, tidak hanya warna. Merah, amber, dan abu-abu dipakai khusus untuk status.
- Banner alarm SOS tidak hilang sebelum ditanggapi. Pengaturan notifikasi hanya mengatur **suara**.

## Daftar halaman

**Umum**

| Route | Halaman |
|---|---|
| `/masuk` | Masuk |
| `/daftar`, `/lupa-password`, `/reset-password` | Daftar akun, lupa password (demo: simulasi; firebase: email sungguhan) |
| `/galat/401`, `403`, `404`, `500` | Pratinjau halaman galat |

**Penanggap**

| Route | Halaman |
|---|---|
| `/` | Dashboard: tab Ringkasan, Lokasi, Analitik, Notifikasi |
| `/peta` | Peta Gelang |
| `/riwayat-sos` | Riwayat SOS: tabel, filter, ekspor CSV, detail `?sos=SOS-1060` |
| `/gelang-saya`, `/gelang-saya/:id` | Gelang yang dipegang (tampilan Lebar, Kotak, atau Ringkas; isi kartu bisa dipilih), detail dan koneksi |
| `/pengaturan/*` | Profil, Tampilan, Notifikasi |
| `/bantuan` | Pusat Bantuan: FAQ, nomor darurat, kontak tim |

**Admin** (prefix `/admin`)

| Route | Halaman |
|---|---|
| `/admin` | Dashboard semua gelang |
| `/admin/peta` | Peta Gelang |
| `/admin/monitoring` | Monitoring gelang |
| `/admin/sos` | Log SOS: tugaskan, impor/ekspor CSV |
| `/admin/pengguna` | Pengguna: edit, nonaktifkan, hapus (tambah: mode demo) |
| `/admin/penugasan` | Gelang & Penugasan, Hubungkan Gelang |
| `/admin/laporan` | Laporan dan grafik |
| `/admin/koneksi` | Status Koneksi: Firebase dan gelang yang masih mengirim data |
| `/admin/gelang/:id/*` | Detail satu gelang (perangkat, riwayat SOS, detak jantung, orientasi) |
| `/admin/pengaturan/*` | Pengaturan, termasuk **Sistem** (batas BPM, timeout offline, simulator, reset) |
| `/admin/bantuan` | Pusat Bantuan |

Setelah masuk, tekan **Ctrl+K** di halaman mana pun untuk mencari halaman, gelang, atau SOS.

## Struktur folder

```
src/
├── App.jsx, main.jsx      rute utama dan provider (tema, data, auth)
├── menu.js                menu sidebar penanggap & admin
├── context/               DataContext (sumber data tunggal), Auth, Theme
├── data/
│   ├── mock/              data contoh: gelang, pengguna, SOS, notifikasi
│   ├── simulator.js       langkah simulator mode demo
│   ├── firebaseSource.js  langganan Firebase + tulis tanggapan SOS dan Cari gelang
│   └── storage.js         localStorage
├── services/              auth.js (login demo, validasi), firebaseAuth.js (Firebase Auth + users/)
├── pages/                 halaman penanggap, admin/, auth/, settings/, help/
├── components/            komponen per fitur: sos/, map/, connect/, users/,
│   │                      analytics/, reports/, data-table/, tiles/
│   └── ui/                komponen shadcn/ui
├── hooks/                 useNow, useAlarmSound, useBpmLimits, …
└── utils/                 format, status, CSV, statistik, preferensi
```

## Deploy

Vercel men-deploy otomatis dari branch `main`. `vercel.json` mengarahkan semua path ke `index.html`, jadi memuat ulang halaman detail tidak menghasilkan 404. Isi variabel `VITE_*` di pengaturan *Environment Variables* Vercel, bukan di repo.
