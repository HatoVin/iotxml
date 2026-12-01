import { useEffect, useState } from 'react'
import { onValue, ref } from 'firebase/database'
import { db, isFirebaseConfigured } from '../firebase'
import { dummyBpmHistory, dummyDevice } from '../data/dummy'

const MAX_POINTS = 60 // jumlah titik BPM yang disimpan untuk grafik

// Membaca status terkini gelang dari devices/<deviceId>.
// Karena Firebase hanya menyimpan BPM terakhir, riwayatnya dikumpulkan di state client.
export function useDevice(deviceId) {
  const [device, setDevice] = useState(isFirebaseConfigured ? undefined : dummyDevice) // undefined = belum dimuat, null = data kosong
  const [bpmHistory, setBpmHistory] = useState(isFirebaseConfigured ? [] : dummyBpmHistory)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isFirebaseConfigured) return

    const unsubscribe = onValue(
      ref(db, `devices/${deviceId}`),
      (snap) => {
        const data = snap.val()
        setDevice(data)
        if (data?.bpm_valid && data.bpm > 0) {
          setBpmHistory((prev) =>
            [...prev, { t: data.last_seen_ms || Date.now(), bpm: data.bpm }].slice(-MAX_POINTS),
          )
        }
      },
      (err) => setError(err.message),
    )
    return () => unsubscribe()
  }, [deviceId])

  return { device, bpmHistory, error, loading: device === undefined && !error }
}
