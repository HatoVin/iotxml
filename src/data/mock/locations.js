// Titik lokasi contoh (tempat umum di Jakarta, bukan alamat siapa pun).
const PLACES = {
  'wristband-01': [-6.1994, 106.8325],
  'wristband-02': [-6.1754, 106.8272],
  'wristband-03': [-6.2186, 106.8019],
  'wristband-04': [-6.2375, 106.853],
  'wristband-05': [-6.1965, 106.829],
  'wristband-06': [-6.2443, 106.799],
}
const DEFAULT = [-6.2088, 106.8456]

const round = (v) => Math.round(v * 1e6) / 1e6

// Satu hasil posisi WiFi: bergeser ±30 m dari titik dasar, akurasi 20–150 m.
// precise = hasil pindaian ulang saat "Cari gelang" (20–50 m).
export function sampleLocation(deviceId, now, rng = Math.random, precise = false) {
  const [lat, lng] = PLACES[deviceId] || DEFAULT
  return {
    lat: round(lat + (rng() - 0.5) * 0.0006),
    lng: round(lng + (rng() - 0.5) * 0.0006),
    accuracy_m: Math.round(20 + rng() * (precise ? 30 : 130)),
    source: 'wifi',
    fix_ms: now,
  }
}
