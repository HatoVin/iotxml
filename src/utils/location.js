import { timeAgo } from './format'

// Lokasi gelang: devices/<id>/location { lat, lng, accuracy_m, source, fix_ms }.
// Data yang tidak masuk akal (bukan angka, di luar rentang, atau 0,0) dianggap tidak ada.
export function validLocation(loc) {
  if (!loc || typeof loc.lat !== 'number' || typeof loc.lng !== 'number') return null
  const { lat, lng } = loc
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null
  if (lat === 0 && lng === 0) return null
  return loc
}

export const OLD_FIX_MS = 10 * 60 * 1000

// Lokasi dianggap terkini hanya bila gelang online dan titiknya belum lama diambil.
export const isCurrentFix = (device, now = Date.now()) => {
  const loc = validLocation(device?.location)
  return !!loc && device.status === 'ONLINE' && !!loc.fix_ms && now - loc.fix_ms <= OLD_FIX_MS
}

export const googleMapsUrl = ({ lat, lng }) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`

export const accuracyLabel = (loc) =>
  typeof loc?.accuracy_m === 'number' && loc.accuracy_m > 0 ? `±${Math.round(loc.accuracy_m)} m` : 'akurasi tidak diketahui'

const SOURCE = { wifi: 'WiFi', gps: 'GPS', cell: 'Seluler' }
export const sourceLabel = (loc) => SOURCE[loc?.source] || '-'

export const coords = (loc) => `${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}`

// "Lokasi saat ini, ±40 m, 5 detik lalu" / "Lokasi terakhir, ±40 m, 2 jam lalu"
export const fixTitle = (device) => (isCurrentFix(device) ? 'Lokasi saat ini' : 'Lokasi terakhir')
export const fixLine = (loc) => `${accuracyLabel(loc)}, ${loc.fix_ms ? timeAgo(loc.fix_ms) : 'waktu tidak diketahui'}`

// ---- Cari gelang ----
// Dashboard menulis command.at; gelang menjawab dengan menyalin nilai itu ke command_ack_ms.
// Dibandingkan sama persis, jadi selisih jam gelang dan browser tidak berpengaruh.
export const LOCATE_TIMEOUT_MS = 30 * 1000

// idle | waiting | done | timeout
export function locateState(at, device, now = Date.now()) {
  if (!at) return 'idle'
  if (device?.command_ack_ms === at) return 'done'
  return now - at < LOCATE_TIMEOUT_MS ? 'waiting' : 'timeout'
}
