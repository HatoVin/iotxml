import { BatteryLow, BatteryMedium, ChevronRight, HeartPulse, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from 'cn'
import { useData } from '../../context/useData'
import { useNow } from '../../hooks/useNow'
import { statusLine } from '../../utils/deviceStatus'
import { formatBpm } from '../../utils/format'
import { fixLine, validLocation } from '../../utils/location'
import { sosState } from '../../utils/status'

const TONE = {
  ok: 'bg-ok-soft text-ok',
  high: 'bg-high-soft text-high',
  crit: 'bg-crit-soft text-crit',
  neutral: 'bg-offline-soft text-offline',
}
const ACTIVE = { crit: 'bg-crit-solid text-white', high: 'bg-high-solid text-white' }

// Satu gelang dalam satu baris (tampilan Ringkas di Gelang Saya).
export default function DeviceListRow({ deviceId, to }) {
  useNow()
  const { devices, pendingOf, wearerOf } = useData()
  const d = devices[deviceId]
  const pending = pendingOf(deviceId)
  const state = sosState(d, pending)
  const loc = validLocation(d.location)
  const low = d.battery_pct != null && d.battery_pct < 20
  const Battery = low ? BatteryLow : BatteryMedium

  return (
    <Link
      to={to}
      data-tile={`${wearerOf(deviceId)}, ${deviceId}`}
      className="flex items-center gap-4 p-4 transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
    >
      <span className="grid min-w-0 flex-1 gap-x-4 gap-y-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_5.5rem_4.5rem_minmax(0,1.1fr)] lg:items-center">
        <span className="min-w-0">
          <span className="block truncate font-medium">{wearerOf(deviceId)}</span>
          <span className="block font-mono text-xs text-muted-foreground">{deviceId}</span>
        </span>
        <span className="min-w-0">
          <span className={cn('inline-block rounded-md px-2 py-0.5 text-xs font-medium', (state.active && ACTIVE[state.tone]) || TONE[state.tone])}>
            {state.label}
          </span>
          <span className="block truncate text-xs text-muted-foreground">{statusLine(d, pending)}</span>
        </span>
        <span className="flex flex-wrap gap-x-4 gap-y-1 sm:col-span-2 lg:contents">
          <span className="flex items-center gap-1.5 text-sm tabular-nums">
            <HeartPulse size={14} className="shrink-0 text-muted-foreground" aria-hidden="true" /> {formatBpm(d.bpm, d.bpm_valid)} BPM
          </span>
          <span className={cn('flex items-center gap-1.5 text-sm tabular-nums', low && 'font-medium text-high')}>
            <Battery size={14} className={cn('shrink-0', !low && 'text-muted-foreground')} aria-hidden="true" />
            <span className="sr-only">Baterai</span> {d.battery_pct == null ? 'N/A' : `${d.battery_pct}%`}
          </span>
          <span className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin size={14} className="shrink-0" aria-hidden="true" />
            <span className="truncate">{loc ? fixLine(loc) : 'Belum ada lokasi'}</span>
          </span>
        </span>
      </span>
      <ChevronRight size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  )
}
