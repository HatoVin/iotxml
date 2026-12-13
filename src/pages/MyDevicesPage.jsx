import { Watch } from 'lucide-react'
import ConnectDeviceDialog from '../components/connect/ConnectDeviceDialog'
import { useAuth } from '../context/useAuth'
import { useData } from '../context/useData'
import DeviceCard from '../components/DeviceCard'
import DeviceListRow from '../components/devices/DeviceListRow'
import DeviceRowCard from '../components/devices/DeviceRowCard'
import DeviceViewOptions from '../components/devices/DeviceViewOptions'
import EmptyState from '../components/EmptyState'

// Gelang Saya: gelang yang dipegang penanggap, dengan tampilan pilihan pengguna (tersimpan di preferensinya).
export default function MyDevicesPage({ deviceIds }) {
  const { user, savePrefs } = useAuth()
  const view = user.prefs.deviceView
  // Mode firebase: gelang hanya bisa ditugaskan admin.
  const demo = useData().mode === 'demo'
  const connect = demo && <ConnectDeviceDialog fixedCaregiver={user} detailPath={(id) => `/gelang-saya/${id}`} />

  if (!deviceIds.length) {
    return (
      <section className="rounded-xl border bg-card">
        <EmptyState icon={Watch} title="Belum ada gelang" action={connect} className="py-16">
          Belum ada gelang yang ditugaskan kepadamu. Hubungi admin{demo && ', atau hubungkan gelang baru'}.
        </EmptyState>
      </section>
    )
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{deviceIds.length} gelang dipantau</p>
        <div className="flex flex-wrap items-center gap-2">
          <DeviceViewOptions view={view} onChange={(patch) => savePrefs({ deviceView: { ...view, ...patch } })} />
          {connect}
        </div>
      </div>
      {view.layout === 'grid' ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {deviceIds.map((id) => (
            <DeviceCard key={id} deviceId={id} to={`/gelang-saya/${id}`} />
          ))}
        </div>
      ) : view.layout === 'list' ? (
        <div className="divide-y overflow-hidden rounded-xl border bg-card">
          {deviceIds.map((id) => (
            <DeviceListRow key={id} deviceId={id} to={`/gelang-saya/${id}`} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {deviceIds.map((id) => (
            <DeviceRowCard key={id} deviceId={id} to={`/gelang-saya/${id}`} parts={view} />
          ))}
        </div>
      )}
    </div>
  )
}
