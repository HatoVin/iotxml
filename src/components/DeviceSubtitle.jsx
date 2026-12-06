import { useData } from '../context/useData'
import { useNow } from '../hooks/useNow'
import { timeAgo } from '../utils/format'

// Teks kecil di header: pemakai, ID gelang, dan waktu data terakhir.
export default function DeviceSubtitle({ deviceId, showDevice = true }) {
  useNow()
  const { devices, wearerOf } = useData()
  const device = devices[deviceId]
  const verb = device.stale
    ? 'Offline (Data kedaluwarsa), terakhir terlihat'
    : device.status === 'ONLINE'
      ? 'Diperbarui'
      : 'Offline, terakhir terlihat'


  return (
    <>
      {showDevice && `${wearerOf(deviceId)}, ${deviceId} · `}
      {verb} {timeAgo(device.last_seen_ms)}
    </>
  )
}
