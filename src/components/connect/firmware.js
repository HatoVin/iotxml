// Kontrak data antara gelang (firmware ESP32) dan dashboard. Gelang menulis path ini; dashboard
// membacanya, dan hanya menulis balik tanggapan SOS dan perintah Cari gelang (lihat data/firebaseSource.js).

export const DEVICE_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function validateDeviceId(id, registered) {
  if (!id) return 'ID gelang wajib diisi.'
  if (id.length < 3 || id.length > 40) return 'ID gelang 3–40 karakter.'
  if (!DEVICE_ID_PATTERN.test(id)) return 'Hanya huruf kecil, angka, dan tanda minus (contoh: wristband-07).'
  if (registered.includes(id)) return 'ID ini sudah terdaftar.'
  return null
}

// URL Firebase dari .env (bukan rahasia: URL database memang dipakai di sisi klien).
export const firebaseUrl = () => import.meta.env.VITE_FB_DATABASE_URL || ''

// Field yang wajib dikirim gelang ke devices/<id>
export const DEVICE_FIELDS = [
  ['status', '"ONLINE" | "OFFLINE"'],
  ['last_seen_ms', 'waktu kirim (epoch ms)'],
  ['bpm', 'angka; 0 bila tidak terbaca'],
  ['bpm_valid', 'true / false'],
  ['battery_pct', '0–100'],
  ['sos_active', 'true saat SOS'],
  ['urgency', '"NORMAL" | "HIGH" | "CRITICAL"'],
  ['model_version', 'versi model TinyML'],
  ['roll_deg, pitch_deg, heading_deg, compass_dir', 'orientasi IMU'],
]

// Lokasi dari pemindaian WiFi (lihat docs/panduan-engineer-lokasi.md)
export const LOCATION_FIELDS = [
  ['lat, lng', 'angka desimal, dari layanan geolokasi WiFi'],
  ['accuracy_m', 'radius akurasi dalam meter'],
  ['source', '"wifi"'],
  ['fix_ms', 'waktu pemindaian (epoch ms)'],
]

// Perintah "Cari gelang" dari dashboard
export const COMMAND_FIELDS = [
  ['command', 'dibaca gelang: { type: "locate", at, by }'],
  ['command_ack_ms', 'ditulis gelang setelah lokasi baru terkirim; isinya salinan command.at'],
]

// Field kejadian di sos_events/<id>/<eventId>
export const EVENT_FIELDS = [
  ['timestamp_ms', 'waktu SOS (epoch ms)'],
  ['trigger_source', '"gesture" | "touch"'],
  ['gesture, confidence, inference_ms', 'hasil model (untuk gestur)'],
  ['urgency, bpm, bpm_valid', 'kondisi saat SOS'],
  ['acknowledged', 'false (dashboard yang menandai)'],
  ['location', 'salinan lokasi terakhir saat SOS'],
]

export const exampleDevice = (id) =>
  JSON.stringify(
    {
      devices: {
        [id]: {
          status: 'ONLINE',
          last_seen_ms: 1764730000000,
          bpm: 78,
          bpm_valid: true,
          battery_pct: 95,
          sos_active: false,
          urgency: 'NORMAL',
          model_version: 'rf-v1.2',
          roll_deg: 0,
          pitch_deg: 0,
          heading_deg: 90,
          compass_dir: 'E',
          location: { lat: -6.1994, lng: 106.8325, accuracy_m: 45, source: 'wifi', fix_ms: 1764730000000 },
        },
      },
    },
    null,
    2,
  )
