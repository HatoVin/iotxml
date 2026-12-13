import { useMemo } from 'react'
import { useData } from '../../context/useData'
import { accuracyLabel, validLocation } from '../../utils/location'
import { sosState } from '../../utils/status'

// Titik peta untuk daftar gelang; gelang tanpa lokasi dilewati.
// Teks pin = angka di akhir ID gelang (wristband-03 → "3").
// Hasilnya tetap sama selama isinya tidak berubah, jadi peta tidak digambar ulang tiap detik.
export function useDevicePoints(deviceIds) {
  const { devices, wearerOf, pendingOf } = useData()
  const raw = JSON.stringify(
    deviceIds.flatMap((id) => {
      const device = devices[id]
      const loc = validLocation(device?.location)
      if (!loc) return []
      const state = sosState(device, pendingOf(id))
      return {
        id,
        lat: loc.lat,
        lng: loc.lng,
        accuracy_m: loc.accuracy_m,
        tone: state.tone,
        text: String(Number(id.match(/(\d+)$/)?.[1]) || '•'),
        label: `${wearerOf(id)}, ${id}: ${state.label}, ${accuracyLabel(loc)}`,
      }
    }),
  )
  return useMemo(() => JSON.parse(raw), [raw])
}
