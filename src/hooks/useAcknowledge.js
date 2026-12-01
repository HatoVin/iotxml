import { useState } from 'react'
import { ref, update } from 'firebase/database'
import { db, isFirebaseConfigured } from '../firebase'

// Menandai kejadian SOS sudah ditanggapi.
// Firebase: tulis acknowledged = true. Data contoh: id cukup disimpan di state.
export function useAcknowledge(deviceId) {
  const [localIds, setLocalIds] = useState([])
  const [savingIds, setSavingIds] = useState([])
  const [error, setError] = useState(null)

  async function acknowledge(eventId) {
    setError(null)
    if (!isFirebaseConfigured) {
      setLocalIds((ids) => [...ids, eventId])
      return
    }

    setSavingIds((ids) => [...ids, eventId])
    try {
      await update(ref(db, `sos_events/${deviceId}/${eventId}`), { acknowledged: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSavingIds((ids) => ids.filter((id) => id !== eventId))
    }
  }

  return { acknowledge, localIds, savingIds, error }
}
