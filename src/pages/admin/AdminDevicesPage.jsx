import { useState } from 'react'
import { Watch } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import EmptyState from '../../components/EmptyState'
import PillSelect from '../../components/PillSelect'
import { useData } from '../../context/useData'
import { urgencyStyle } from '../../utils/format'

const HEADERS = ['Gelang', 'Pemakai', 'Status', 'Baterai', 'Urgensi', 'Penanggap', '']

// Semua gelang + penanggap yang ditugaskan. Perubahan hanya di state lokal.
export default function AdminDevicesPage() {
  const { deviceIds } = useData()

  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="mb-3 text-lg font-medium">{deviceIds.length} gelang</h2>
      {deviceIds.length === 0 ? (
        <EmptyState icon={Watch} title="Belum ada gelang">Gelang yang terdaftar akan muncul di sini.</EmptyState>
      ) : (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm whitespace-nowrap">
          <thead className="text-xs text-muted-foreground">
            <tr>
              {HEADERS.map((h) => (
                <th key={h} className="py-2 pr-4 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {deviceIds.map((id) => (
              <DeviceRow key={id} deviceId={id} />
            ))}
          </tbody>
        </table>
      </div>
      )}
    </section>
  )
}

function DeviceRow({ deviceId }) {
  const { devices, wearerOf, caregiverOf, caregivers, assignDevice } = useData()
  const [draft, setDraft] = useState(null) // null = tidak sedang diganti
  const device = devices[deviceId]
  const caregiver = caregiverOf(deviceId)
  const u = urgencyStyle(device.urgency)
  const low = device.battery_pct != null && device.battery_pct < 20

  function save() {
    assignDevice(deviceId, draft || null)
    const name = caregivers.find((c) => c.id === draft)?.name
    toast.success(name ? `${deviceId} kini dipegang ${name}` : `${deviceId} tidak lagi ditugaskan`)
    setDraft(null)
  }

  return (
    <tr className="h-14 border-t border-line">
      <td className="pr-4">
        <Link to={`/admin/gelang/${deviceId}`} className="font-medium hover:underline">
          {deviceId}
        </Link>
      </td>
      <td className="pr-4">{wearerOf(deviceId)}</td>
      <td className="pr-4">{device.status === 'ONLINE' ? 'Online' : 'Offline'}</td>
      <td className={`pr-4 tabular-nums ${low ? 'font-medium text-crit' : ''}`}>
        {device.battery_pct == null ? '—' : `${device.battery_pct}%`}{low && ', lemah'}
      </td>
      <td className="pr-4">
        <span className={`rounded-lg px-2.5 py-1 text-xs font-medium ${u.pill}`}>{u.label}</span>
      </td>
      <td className="w-48 pr-4">
        {draft === null ? (
          <span className={caregiver ? '' : 'text-crit'}>
            {caregiver?.name || 'Belum ditugaskan'}
          </span>
        ) : (
          <PillSelect
            label={`Penanggap ${deviceId}`}
            value={draft}
            onChange={setDraft}
            options={[['', 'Belum ditugaskan'], ...caregivers.map((c) => [c.id, c.name])]}
          />
        )}
      </td>
      <td className="w-44 text-right">
        {draft === null ? (
          <RowButton onClick={() => setDraft(caregiver?.id || '')}>Ganti penanggap</RowButton>
        ) : (
          <span className="inline-flex gap-2">
            <RowButton onClick={() => setDraft(null)}>Batal</RowButton>
            <RowButton onClick={save} primary>
              Simpan
            </RowButton>
          </span>
        )}
      </td>
    </tr>
  )
}

function RowButton({ onClick, primary, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium ${
        primary ? 'bg-leaf text-white hover:opacity-90' : 'bg-mint text-ink hover:bg-sage'
      }`}
    >
      {children}
    </button>
  )
}
