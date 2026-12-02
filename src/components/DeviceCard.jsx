import { Siren, Watch } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { CardTitle } from '@/components/ui/card'
import { cn } from 'cn'
import StatusBadge from './StatusBadge'
import Tile from './Tile'
import { useData } from '../context/useData'
import { useNow } from '../hooks/useNow'
import { formatBpm, timeAgo, urgencyStyle } from '../utils/format'
import { cardTone, sosState } from '../utils/status'

function statusLine(device, pending) {
  const stale = device.status !== 'ONLINE' ? ', data terakhir' : ''
  if (device.sos_active) return (pending ? 'SOS belum ditanggapi' : 'SOS sudah ditanggapi') + stale
  if (pending) return `${pending} SOS menunggu${stale}`
  if (device.status !== 'ONLINE') return `Terakhir terlihat ${timeAgo(device.last_seen_ms)}`
  if (device.battery_pct != null && device.battery_pct < 20) return 'Baterai lemah, perlu diisi daya'
  return `Diperbarui ${timeAgo(device.last_seen_ms)}`
}

// Kartu satu gelang di ringkasan admin; warnanya mengikuti urgensi.
// to: tujuan saat kartu diklik (admin: detail gelang; penanggap: Gelang Saya).
export default function DeviceCard({ deviceId, to = `/admin/gelang/${deviceId}` }) {
  useNow()
  const { devices, pendingOf, wearerOf } = useData()
  const device = devices[deviceId]
  const pending = pendingOf(deviceId)
  const online = device.status === 'ONLINE'
  const low = device.battery_pct != null && device.battery_pct < 20

  const state = sosState(device, pending)
  const unknown = state.tone === 'neutral'
  const surface = cardTone(state)

  return (
    <Tile
      to={to}
      icon={device.sos_active ? Siren : Watch}
      label={`${wearerOf(deviceId)}, ${deviceId}`}
      action={<StatusBadge urgency={device.urgency} offline={unknown} />}
      status={statusLine(device, pending)}
      statusTone={state.tone === 'high' || low ? 'text-high' : 'text-muted-foreground'}
      solid={surface.solid}
      className={surface.className}
    >
      <CardTitle className="text-2xl tracking-tight">
        {state.label}
      </CardTitle>
      <dl className="mt-2 grid grid-cols-4 gap-2">
        <Field label="Status" value={online ? 'Online' : 'Offline'} solid={surface.solid} />
        <Field
          label="BPM"
          value={formatBpm(device.bpm, device.bpm_valid)}
          solid={surface.solid}
        />
        <Field
          label="Baterai"
          value={low ? <Badge variant="high">{device.battery_pct}%</Badge> : device.battery_pct == null ? '—' : `${device.battery_pct}%`}
          solid={surface.solid}
        />
        <Field label="Urgensi" value={urgencyStyle(device.urgency).label} solid={surface.solid} />
      </dl>
    </Tile>
  )
}

function Field({ label, value, solid }) {
  return (
    <div className="min-w-0 leading-tight">
      <dt className={cn('text-xs', solid ? 'text-white' : 'text-muted-foreground')}>{label}</dt>
      <dd className="truncate text-sm font-medium tabular-nums">{value}</dd>
    </div>
  )
}
