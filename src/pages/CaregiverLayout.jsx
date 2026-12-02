import { Watch } from 'lucide-react'
import { useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import AppShell from '../components/AppShell'
import ComingSoon from '../components/ComingSoon'
import DeviceSubtitle from '../components/DeviceSubtitle'
import DevicePicker from '../components/DevicePicker'
import DeviceView from '../components/DeviceView'
import EmptyState from '../components/EmptyState'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../context/useAuth'
import { useData } from '../context/useData'
import { CAREGIVER_GROUPS, itemOf } from '../menu'

// Tampilan penanggap: hanya gelang yang ditugaskan kepadanya.
export default function CaregiverLayout() {
  const { user } = useAuth()
  const { devicesOf, pendingOf, eventsOf, acknowledge } = useData()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [picked, setPicked] = useState(null)

  const deviceIds = devicesOf(user.id)
  const deviceId = deviceIds.includes(picked) ? picked : deviceIds[0]
  const pending = deviceId ? pendingOf(deviceId) : 0
  const home = pathname === '/'

  // Semua kejadian di gelang yang dipegang (untuk banner alarm dan pencarian).
  const events = deviceIds.flatMap(eventsOf).sort((a, b) => b.timestamp_ms - a.timestamp_ms)
  const waiting = events.filter((e) => !e.acknowledged)

  function ackEvent(e) {
    acknowledge(e.deviceId, e.id, user.id)
    toast.success(`${e.id} ditanggapi`)
  }

  return (
    <AppShell
      title={itemOf(CAREGIVER_GROUPS, pathname)?.label || (home ? 'Dashboard' : 'Tidak ditemukan')}
      subtitle={deviceId && <DeviceSubtitle deviceId={deviceId} />}
      backTo={home ? null : '/'}
      settingsTo="/pengaturan"
      fixed={home}
      command={{
        groups: CAREGIVER_GROUPS,
        deviceIds,
        events,
        onDevice: (id) => {
          setPicked(id)
          navigate('/')
        },
        onEvent: (e) => {
          setPicked(e.deviceId)
          navigate(`/riwayat-sos?sos=${e.id}`)
        },
      }}
      alarm={{
        events: waiting,
        // Di Dashboard, alarm gelang yang sedang dilihat sudah tampil besar di kartu Status SOS.
        bannerEvents: home ? waiting.filter((e) => e.deviceId !== deviceId) : waiting,
        onAck: ackEvent,
      }}
      sidebar={
        <Sidebar groups={CAREGIVER_GROUPS} badgeTo="/riwayat-sos" pending={pending}>
          <DevicePicker deviceIds={deviceIds} selected={deviceId} onSelect={setPicked} />
        </Sidebar>
      }
    >
      <Routes>
        <Route path="pengaturan/*" element={<ComingSoon title="Pengaturan" />} />
        <Route path="bantuan" element={<ComingSoon title="Pusat Bantuan" />} />
        <Route
          path="*"
          element={
            deviceId ? (
              <DeviceView key={deviceId} deviceId={deviceId} />
            ) : (
              <section className="rounded-xl border bg-card">
                <EmptyState icon={Watch} title="Belum ada gelang" className="py-16">
                  Belum ada gelang yang ditugaskan kepadamu. Hubungi admin untuk penugasan.
                </EmptyState>
              </section>
            )
          }
        />
      </Routes>
    </AppShell>
  )
}
