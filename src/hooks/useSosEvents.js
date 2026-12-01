import { useEffect, useState } from 'react'
import { limitToLast, onValue, orderByChild, query, ref } from 'firebase/database'
import { db, isFirebaseConfigured } from '../firebase'
import { dummySosEvents } from '../data/dummy'

// Ubah objek { eventId: {...} } menjadi array, terbaru di atas.
const toList = (obj) =>
  Object.entries(obj || {})
    .map(([id, e]) => ({ id, ...e }))
    .sort((a, b) => b.timestamp_ms - a.timestamp_ms)

// Membaca riwayat SOS dari sos_events/<deviceId>.
export function useSosEvents(deviceId, limit = 50) {
  const [events, setEvents] = useState(isFirebaseConfigured ? null : toList(dummySosEvents))
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isFirebaseConfigured) return

    const q = query(
      ref(db, `sos_events/${deviceId}`),
      orderByChild('timestamp_ms'),
      limitToLast(limit),
    )
    const unsubscribe = onValue(
      q,
      (snap) => setEvents(toList(snap.val())),
      (err) => setError(err.message),
    )
    return () => unsubscribe()
  }, [deviceId, limit])

  return { events: events || [], error, loading: events === null && !error }
}
