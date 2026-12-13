import { limitToLast, onValue, orderByChild, query, ref, update } from 'firebase/database'
import { db, isFirebaseConfigured } from '../firebase'

const denied = (e) => (/permission.denied/i.test(`${e?.code} ${e?.message}`) ? 'ditolak oleh aturan Firebase.' : e?.message)

// Mode firebase: membaca devices/<id> dan sos_events/<id> lewat onValue, dan menulis
// tanggapan SOS (writeEventPatch) dan perintah Cari gelang (writeCommand). Akun ada di
// services/firebaseAuth.js; nama pemakai dan pengaturan tetap di localStorage. File ini dimuat
// dengan import() dinamis, jadi Firebase tidak ikut di bundle mode demo.
export function subscribe(deviceIds, { onDevice, onEvents, onError }) {
  if (!isFirebaseConfigured) {
    onError('Konfigurasi Firebase di .env belum diisi.')
    return () => {}
  }

  const stops = deviceIds.flatMap((id) => [
    onValue(
      ref(db, `devices/${id}`),
      (snap) => onDevice(id, snap.val()),
      (err) => onError(err.message),
    ),
    onValue(
      query(ref(db, `sos_events/${id}`), orderByChild('timestamp_ms'), limitToLast(200)),
      (snap) => onEvents(id, snap.val() || {}),
      (err) => onError(err.message),
    ),
  ])
  return () => stops.forEach((stop) => stop())
}

// "Cari gelang": gelang membaca path ini, memindai lokasi, lalu menyalin `at` ke command_ack_ms.
export async function writeCommand(deviceId, command) {
  if (!db) throw new Error('Konfigurasi Firebase di .env belum diisi.')
  try {
    await update(ref(db, `devices/${deviceId}/command`), command)
  } catch (e) {
    throw new Error(denied(e), { cause: e })
  }
}

export async function writeEventPatch(deviceId, eventId, patch, clearDeviceSos = false) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Konfigurasi Firebase di .env belum diisi.')
  }

  const updates = {}
  for (const [key, value] of Object.entries(patch || {})) {
    if (value !== undefined) {
      updates[`sos_events/${deviceId}/${eventId}/${key}`] = value
    }
  }
  if (clearDeviceSos) {
    updates[`devices/${deviceId}/sos_active`] = false
    updates[`devices/${deviceId}/urgency`] = 'NORMAL'
  }
  if (Object.keys(updates).length === 0) return

  try {
    await update(ref(db), updates)
  } catch (e) {
    throw new Error(denied(e), { cause: e })
  }
}
