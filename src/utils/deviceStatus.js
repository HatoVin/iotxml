import { timeAgo } from './format'
import { sensorFaults } from './status'

// Keterangan singkat kondisi gelang (dipakai kartu gelang admin & penanggap).
export function statusLine(device, pending) {
  if (device.stale) {
    return pending
      ? `Data kedaluwarsa · ${pending} SOS lama menunggu`
      : `Data kedaluwarsa · terakhir terlihat ${timeAgo(device.last_seen_ms)}`
  }
  const stale = device.status !== 'ONLINE' ? ', data terakhir' : ''
  if (device.sos_active) return (pending ? 'SOS belum ditanggapi' : 'SOS sudah ditanggapi') + stale
  if (pending) return `${pending} SOS menunggu${stale}`
  if (device.status !== 'ONLINE') return `Terakhir terlihat ${timeAgo(device.last_seen_ms)}`
  const faults = sensorFaults(device)
  if (faults.length > 0) return `Gangguan sensor (${faults.map((f) => f.key.toUpperCase()).join(' & ')})`
  if (device.battery_pct != null && device.battery_pct < 20) return 'Baterai lemah, perlu diisi daya'
  return `Diperbarui ${timeAgo(device.last_seen_ms)}`
}
