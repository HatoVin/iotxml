import { timeAgo } from './format'

// Keterangan singkat kondisi gelang (dipakai kartu gelang admin & penanggap).
export function statusLine(device, pending) {
  const stale = device.status !== 'ONLINE' ? ', data terakhir' : ''
  if (device.sos_active) return (pending ? 'SOS belum ditanggapi' : 'SOS sudah ditanggapi') + stale
  if (pending) return `${pending} SOS menunggu${stale}`
  if (device.status !== 'ONLINE') return `Terakhir terlihat ${timeAgo(device.last_seen_ms)}`
  if (device.battery_pct != null && device.battery_pct < 20) return 'Baterai lemah, perlu diisi daya'
  return `Diperbarui ${timeAgo(device.last_seen_ms)}`
}
