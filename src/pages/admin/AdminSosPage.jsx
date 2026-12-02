import SosTable from '../../components/SosTable'
import { useData } from '../../context/useData'

// Log SOS dari semua gelang, lengkap dengan siapa yang menanggapi dan kapan.
export default function AdminSosPage() {
  const { allEvents, deviceIds, wearerOf, userName, caregiverOf } = useData()

  const rows = allEvents.map((e) => ({
    ...e,
    wearer: wearerOf(e.deviceId),
    responder: e.acknowledged
      ? userName(e.acknowledged_by)
      : caregiverOf(e.deviceId)?.name || 'Belum ditugaskan',
  }))

  return <SosTable events={rows} adminDeviceIds={deviceIds} />
}
