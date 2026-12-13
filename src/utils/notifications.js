import { gestureLabel } from './format'

const MAX_SOS = 50

// Mode firebase: notifikasi diturunkan dari data terbaru (SOS, baterai lemah, offline, pendaftar baru).
// readIds: id yang sudah dibaca di browser ini. Bentuknya sama dengan data/mock/notifications.js.
export function liveNotifications({ deviceIds, devices, allEvents, users, wearerOf, readIds }) {
  const list = allEvents.slice(0, MAX_SOS).map((e) => ({
    id: `sos-${e.deviceId}-${e.id}`,
    type: 'sos',
    title: `SOS ${e.urgency === 'CRITICAL' ? 'kritis ' : ''}dari ${wearerOf(e.deviceId)}`,
    body: e.trigger_source === 'touch' ? 'Sensor sentuh ditekan.' : `Gestur ${gestureLabel(e.gesture)}.`,
    device_id: e.deviceId,
    event_id: e.id,
    audience: 'all',
    ts: e.timestamp_ms,
  }))

  for (const id of deviceIds) {
    const { status, last_seen_ms: seen, battery_pct: battery } = devices[id]
    if (!seen) continue
    if (status !== 'ONLINE') {
      list.push({
        id: `offline-${id}-${seen}`,
        type: 'offline',
        title: `${wearerOf(id)} offline`,
        body: 'Tidak ada data baru. Kondisi pemakai tidak diketahui.',
        device_id: id,
        audience: 'all',
        ts: seen,
      })
    } else if (battery != null && battery < 20) {
      list.push({
        // Satu pengingat per hari, bukan satu tiap data masuk
        id: `battery-${id}-${new Date(seen).toDateString()}`,
        type: 'battery',
        title: `Baterai ${wearerOf(id)} lemah`,
        body: `Sisa ${battery}%. Minta keluarga mengisi daya gelang.`,
        device_id: id,
        audience: 'all',
        ts: seen,
      })
    }
  }

  for (const u of users) {
    // Akun lama yang masih pending, dan penanggap baru yang belum diberi gelang
    const pending = u.status === 'pending'
    if (!pending && !(u.status === 'active' && u.role === 'caregiver' && !u.device_ids.length)) continue
    list.push({
      id: `user-${u.id}`,
      type: 'user',
      title: `${pending ? 'Pendaftar' : 'Penanggap'} baru: ${u.name}`,
      body: pending ? 'Menunggu persetujuan admin.' : 'Belum memegang gelang. Tugaskan lewat Gelang & Penugasan.',
      audience: 'admin',
      ts: u.created_at_ms,
    })
  }

  const read = new Set(readIds)
  return list.map((n) => ({ ...n, read: read.has(n.id) })).sort((a, b) => b.ts - a.ts)
}
