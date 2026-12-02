import { Route, Routes } from 'react-router-dom'
import { toast } from 'sonner'
import DashboardSkeleton from './DashboardSkeleton'
import ErrorPage from './ErrorPage'
import { BasePathContext } from '../context/BasePathContext'
import { useData } from '../context/useData'
import { useAuth } from '../context/useAuth'
import DashboardPage from '../pages/DashboardPage'
import HeartRatePage from '../pages/HeartRatePage'
import SosHistoryPage from '../pages/SosHistoryPage'
import OrientationPage from '../pages/OrientationPage'
import DevicePage from '../pages/DevicePage'

// Dashboard + halaman detail satu gelang; dipakai penanggap dan admin.
// readOnly: tanpa tombol Tanggapi (hanya penanggap yang menanggapi).
export default function DeviceView({ deviceId, base = '', readOnly = false }) {
  const { user } = useAuth()
  const { devices, bpmHistoryOf, eventsOf, pendingOf, acknowledge, loading } = useData()

  const device = devices[deviceId]
  const events = eventsOf(deviceId)
  const bpmHistory = bpmHistoryOf(deviceId)
  const ack = readOnly
    ? null
    : {
        savingIds: [],
        acknowledge: (eventId) => {
          acknowledge(deviceId, eventId, user.id)
          toast.success(`${eventId} ditanggapi`)
        },
      }

  return (
    <BasePathContext.Provider value={base}>
      <Routes>
        <Route
          index
          element={
            loading ? (
              <DashboardSkeleton />
            ) : (
            <DashboardPage
              device={device}
              bpmHistory={bpmHistory}
              events={events}
              pending={pendingOf(deviceId)}
              ack={ack}
            />
            )
          }
        />
        <Route path="detak-jantung" element={<HeartRatePage bpmHistory={bpmHistory} />} />
        <Route path="riwayat-sos" element={<SosHistoryPage events={events} ack={ack} />} />
        <Route path="orientasi" element={<OrientationPage device={device} />} />
        <Route
          path="perangkat"
          element={<DevicePage device={device} events={events} deviceId={deviceId} />}
        />
        <Route path="*" element={<ErrorPage code={404} embedded />} />
      </Routes>
    </BasePathContext.Provider>
  )
}
