# Panduan Engineer: lokasi dan "Cari gelang"

Yang perlu ditambahkan di firmware ESP32-S3 supaya lokasi gelang muncul di dashboard. Dashboard hanya membaca hasilnya; semua pencarian lokasi dilakukan gelang.

> Contoh kode di sini belum dicoba di perangkat. Pakai sebagai titik awal.

## Cara kerjanya

1. Gelang memindai access point WiFi di sekitarnya (MAC address dan kekuatan sinyal).
2. Daftar itu dikirim ke layanan geolokasi, yang membalas perkiraan `lat`, `lng`, dan `accuracy`.
3. Gelang menulis hasilnya ke Firebase.

Gelang harus tersambung ke internet untuk langkah 2 dan 3. Di luar jangkauan WiFi, dashboard menampilkan lokasi terakhir.

## Yang ditulis gelang

```
devices/<id>/location        { lat, lng, accuracy_m, source: "wifi", fix_ms }
devices/<id>/command_ack_ms  salinan command.at, setelah lokasi baru terkirim
sos_events/<id>/<eventId>/location   salinan lokasi terakhir saat SOS
```

`lat`, `lng`, `accuracy_m`, dan `fix_ms` berupa angka, bukan teks. `fix_ms` adalah waktu pemindaian (epoch ms, dari NTP).

**Selalu pakai update / PATCH, jangan set / PUT, di `devices/<id>`.** PUT menimpa seluruh isi gelang, termasuk perintah Cari gelang yang belum dibaca.

## Kapan memindai

| Keadaan | Saran |
|---|---|
| Biasa | Tiap 5 menit. Pemindaian memutus WiFi sesaat dan menghabiskan baterai, jadi jangan tiap detik. |
| SOS terpicu | Kirim SOS **dulu** dengan lokasi terakhir, baru pindai ulang. Jangan menahan SOS demi lokasi. |
| Ada perintah Cari gelang | Segera. |

Kalau hasil pindaian kurang dari 2 access point, atau layanan tidak menemukan lokasi, jangan tulis apa pun. Lokasi lama tetap tampil dengan waktunya.

## Menanggapi "Cari gelang"

Saat tombol ditekan, dashboard menulis:

```
devices/<id>/command = { type: "locate", at: 1764730000000, by: "<uid>" }
```

Gelang membaca path ini tiap beberapa detik (atau lewat stream). Kalau `command.at` berbeda dari `command_ack_ms` terakhir:

1. pindai dan kirim lokasi baru,
2. tulis `command_ack_ms` dengan **nilai yang sama persis** dengan `command.at`, bukan jam gelang.

Kirim keduanya dalam satu PATCH. Dashboard menunggu 30 detik sebelum menampilkan "Gelang belum menjawab"; jawaban yang datang setelah itu tetap diterima.

## Layanan geolokasi

Dua pilihan dengan format yang sama, jadi bisa ditukar dengan mengganti URL:

| | beaconDB | Google Geolocation API |
|---|---|---|
| URL | `https://api.beacondb.net/v1/geolocate` | `https://www.googleapis.com/geolocation/v1/geolocate?key=API_KEY` |
| Biaya | Gratis, tanpa kunci | Ada kuota gratis bulanan, lalu berbayar; perlu akun penagihan |
| Cakupan | Data sukarela; di Indonesia bisa belum lengkap | Luas |

Coba beaconDB dulu di lokasi demo. Kalau hasilnya kosong atau meleset jauh, pakai Google. Kunci Google disimpan di firmware (jangan di-commit) dan dibatasi hanya untuk Geolocation API.

Permintaan:

```json
{
  "considerIp": false,
  "wifiAccessPoints": [
    { "macAddress": "01:23:45:67:89:ab", "signalStrength": -51 },
    { "macAddress": "01:23:45:67:89:cd", "signalStrength": -63 }
  ]
}
```

`considerIp: false` penting: tanpa itu, layanan bisa membalas lokasi penyedia internet, yang bisa meleset puluhan kilometer.

Balasan: `{ "location": { "lat": -6.1994, "lng": 106.8325 }, "accuracy": 45 }`. Tolak hasil dengan `accuracy` di atas ±1000 m.

## Contoh kode

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// Mengisi lat/lng/acc dari WiFi di sekitar. false = tidak ada hasil yang bisa dipakai.
bool locateByWifi(double &lat, double &lng, float &acc) {
  int n = WiFi.scanNetworks();
  if (n < 2) return false;

  JsonDocument req;
  req["considerIp"] = false;
  JsonArray aps = req["wifiAccessPoints"].to<JsonArray>();
  for (int i = 0; i < n && i < 15; i++) {
    if (WiFi.SSID(i).endsWith("_nomap")) continue;  // pemilik AP menolak dipetakan
    JsonObject ap = aps.add<JsonObject>();
    ap["macAddress"] = WiFi.BSSIDstr(i);
    ap["signalStrength"] = WiFi.RSSI(i);
  }
  WiFi.scanDelete();
  String body;
  serializeJson(req, body);

  HTTPClient http;
  http.begin("https://api.beacondb.net/v1/geolocate");  // pasang sertifikat root untuk HTTPS
  http.addHeader("Content-Type", "application/json");
  http.setUserAgent("smart-sos-wristband/1.0");
  int code = http.POST(body);
  JsonDocument res;
  bool ok = code == 200 && !deserializeJson(res, http.getString());
  http.end();
  if (!ok) return false;

  lat = res["location"]["lat"];
  lng = res["location"]["lng"];
  acc = res["accuracy"];
  return acc > 0 && acc <= 1000;
}
```

Hasilnya dikirim ke Firebase dengan PATCH ke `devices/<id>`:

```json
{
  "location": { "lat": -6.1994, "lng": 106.8325, "accuracy_m": 45, "source": "wifi", "fix_ms": 1764730000000 },
  "command_ack_ms": 1764729990000
}
```

`command_ack_ms` hanya disertakan bila sedang menjawab perintah.

## Login gelang

Setelah aturan Firebase dipasang, gelang tanpa login **tidak bisa menulis apa pun**, termasuk SOS. Tiap gelang butuh satu akun email/password; cara membuatnya ada di [panduan-firebase.md](panduan-firebase.md#4-akun-gelang). Library Firebase untuk ESP32 sudah mendukung login email/password dan memperbarui tokennya sendiri. Kalau memakai REST langsung, tambahkan `?auth=<idToken>` di tiap permintaan dan perbarui token sebelum 1 jam.
