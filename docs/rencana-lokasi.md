# Rencana 2 — Dashboard ramping: Find Location + Firebase Auth

Lanjutan dari `rencana-dashboard.md`. Fokus produk: **menemukan lokasi pemakai gelang**, terutama saat SOS. Fitur yang tidak mendukung tujuan itu dibuang.

## Keputusan tim (2026-12-13)

- **Sumber lokasi: opsi A, posisi dari WiFi.** ESP32 memindai access point di sekitarnya dan mengirim daftarnya ke layanan geolokasi (beaconDB atau Google Geolocation API). Hasil lat/lng/akurasi ditulis gelang ke Firebase. Dashboard tidak memanggil layanan itu; dashboard hanya membaca hasilnya.
  - Batasan: gelang hanya bisa mengirim lokasi saat tersambung WiFi. Di luar jangkauan WiFi, dashboard menampilkan **lokasi terakhir yang diketahui**.
- **Firebase Auth sungguhan** (email + password) untuk mode firebase. Mode demo tetap memakai login demo.
- **Fitur "Cari gelang"** dibuat: dashboard mengirim perintah, gelang merespons dengan lokasi terbaru.
- **Dipertahankan:** Laporan, grafik, impor/ekspor CSV, Log SOS, penugasan, Hubungkan Gelang, pengguna (setujui/nonaktifkan).
- **Integrasi** diganti halaman **Status Koneksi** yang jujur (Firebase, gelang online, lokasi terakhir masuk).
- **Dibuang:** Pesan (chat), pilihan font/bahasa/zona waktu, Pengaturan > Sidebar, mode pemeliharaan, OTP admin, Undang pengguna.
- Dashboard boleh menulis ke Firebase untuk tanggapan SOS (keputusan tim sebelumnya) dan untuk perintah "Cari gelang".

## Kontrak data Firebase (baru)

```
devices/<id>/location           { lat, lng, accuracy_m, source: "wifi", fix_ms }
devices/<id>/command            { type: "locate", at, by }      ← ditulis dashboard
devices/<id>/command_ack_ms     salinan persis command.at sebagai jawaban ← ditulis gelang
sos_events/<id>/<eventId>/location   salinan lokasi saat SOS (ditulis gelang)
users/<uid>                     { name, email, role, status, phone, device_ids: { "<id>": true }, created_at_ms }
device_accounts/<uid>           "<id>"  akun milik gelang, diisi lewat Firebase Console
```

`source` disiapkan untuk nilai lain (`gps`, `cell`) bila hardware diganti kelak, tanpa mengubah dashboard.

## Tahapan

Setiap tahap: lint, build, uji, lalu berhenti dan ringkas.

### Tahap A — Perampingan ✅ selesai
- Hapus Pesan (halaman, menu, data percakapan, komponen chat).
- Pengaturan: hapus halaman Akun (bahasa/zona waktu) dan Sidebar; Tampilan tinggal pilihan tema; hapus font tambahan.
- Hapus mode pemeliharaan, OTP admin, dan alur Undang pengguna.
- Integrasi → Status Koneksi.
- Ikut dihapus karena hanya simulasi yang bergantung pada Integrasi: notifikasi Telegram dan email ringkasan harian, halaman galat 503.

### Tahap B — Lokasi dan peta ✅ selesai
- Data contoh + simulator: tiap gelang punya lokasi (akurasi khas WiFi 20–150 m); gelang offline menyimpan lokasi terakhir.
- Peta Leaflet + OpenStreetMap (tanpa API key, dengan atribusi; alamat server peta bisa diganti lewat `.env`).
- Halaman **Peta Gelang** (admin & penanggap), kartu lokasi di detail gelang, lokasi di alarm dan detail SOS, tautan "Buka di Google Maps".
- Tombol **Cari gelang**: tulis `devices/<id>/command`, tunggu lokasi baru (mode demo mensimulasikan balasan).
- Panduan Engineer di Hubungkan Gelang ditambah field lokasi dan perintah.

### Tahap C — Firebase Auth ✅ selesai (diuji di emulator, belum dipasang di project asli)
- Mode firebase: masuk, daftar (langsung aktif tanpa gelang; keputusan 2026-12-13, sebelumnya menunggu persetujuan admin), lupa password lewat Firebase Auth; peran dan status dibaca dari `users/<uid>`.
- Ubah password di Pengaturan.
- Usulan `database.rules.json` (wajib login; penanggap hanya gelang yang ditugaskan; gelang menulis datanya sendiri dengan akun gelang). Dipasang tim lewat Firebase Console setelah dicek.
- Catatan untuk tim Engineer: gelang harus login dengan akun gelang setelah rules dipasang.

### Tahap D — Penyelesaian ✅ selesai
- Uji ulang semua alur, tampilan HP, README.

## Yang masih harus dikerjakan tim

- Menyiapkan Firebase: [panduan-firebase.md](panduan-firebase.md).
- Firmware lokasi dan login gelang: [panduan-engineer-lokasi.md](panduan-engineer-lokasi.md).
- Mencoba akurasi lokasi di tempat demo dengan gelang asli.
