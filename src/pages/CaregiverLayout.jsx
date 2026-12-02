import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import AppShell from '../components/AppShell'
import DeviceSubtitle from '../components/DeviceSubtitle'
import DevicePicker from '../components/DevicePicker'
import DeviceView from '../components/DeviceView'
import Sidebar from '../components/Sidebar'
import { useData } from '../context/useData'
import { useAuth } from '../context/useAuth'
import { MENU } from '../menu'

// Tampilan penanggap: hanya gelang yang ditugaskan kepadanya.
export default function CaregiverLayout() {
  const { user } = useAuth()
  const { devicesOf, pendingOf } = useData()
  const { pathname } = useLocation()
  const [picked, setPicked] = useState(null)

  const deviceIds = devicesOf(user.id)
  const deviceId = deviceIds.includes(picked) ? picked : deviceIds[0]
  const pending = deviceId ? pendingOf(deviceId) : 0
  const home = pathname === '/'

  return (
    <AppShell
      title={MENU.find((m) => m.to === pathname)?.label || (home ? 'Dashboard' : 'Tidak ditemukan')}
      subtitle={deviceId && <DeviceSubtitle deviceId={deviceId} />}
      backTo={home ? null : '/'}
      bellTo="/riwayat-sos"
      pending={pending}
      fixed={home}
      sidebar={
        <Sidebar menu={MENU} badgeTo="/riwayat-sos" pending={pending}>
          <DevicePicker deviceIds={deviceIds} selected={deviceId} onSelect={setPicked} />
        </Sidebar>
      }
    >
      {deviceId ? (
        <DeviceView key={deviceId} deviceId={deviceId} />
      ) : (
        <p className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
          Belum ada gelang yang ditugaskan kepadamu. Hubungi admin untuk penugasan.
        </p>
      )}
    </AppShell>
  )
}
