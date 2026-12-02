import { useParams } from 'react-router-dom'
import CompassCard from '../components/CompassCard'
import ErrorPage from '../components/ErrorPage'
import { useData } from '../context/useData'
import DevicePage from './DevicePage'

// Detail satu gelang milik penanggap: status, baterai, terakhir terlihat, model, inferensi, kompas.
export default function MyDeviceDetailPage({ deviceIds }) {
  const { deviceId } = useParams()
  const { devices, eventsOf } = useData()
  if (!deviceIds.includes(deviceId)) return <ErrorPage code={404} embedded />

  const device = devices[deviceId]
  return (
    <div className="grid gap-3 xl:grid-cols-3">
      <div className="xl:col-span-2">
        <DevicePage device={device} events={eventsOf(deviceId)} deviceId={deviceId} />
      </div>
      <div className="min-h-96">
        <CompassCard device={device} />
      </div>
    </div>
  )
}
