import { BatteryLow, BatteryMedium, HeartPulse, MapPin, ShieldCheck, Siren, TriangleAlert, Wifi, WifiOff } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from 'cn'
import { useData } from '../../context/useData'
import { useNow } from '../../hooks/useNow'
import { statusLine } from '../../utils/deviceStatus'
import { formatBpm, timeAgo } from '../../utils/format'
import { fixLine, fixTitle, validLocation } from '../../utils/location'
import { sosState } from '../../utils/status'
import HeartLine from '../HeartLine'
import DeviceMap from '../map/DeviceMap'
import { useDevicePoints } from '../map/points'
import { useRespond } from '../sos/useRespond'

// Panel kiri mengikuti keadaan: penuh warna saat SOS aktif, lembut saat lainnya.
const PANEL = {
  ok: { icon: ShieldCheck, className: 'bg-ok-soft', accent: 'text-ok' },
  high: { icon: TriangleAlert, className: 'bg-high-soft', accent: 'text-high' },
  crit: { icon: TriangleAlert, className: 'bg-crit-soft', accent: 'text-crit' },
  neutral: { icon: WifiOff, className: 'bg-offline-soft', accent: 'text-offline' },
}

// Kartu selebar halaman di Gelang Saya. parts: bagian yang ditampilkan { chart, info, map }.
// Susunannya mengikuti lebar kartu (container query), jadi tetap rapi saat sidebar dibuka atau ditutup.
// Seluruh kartu menuju `to`; tombol di dalamnya memakai `relative z-10`.
export default function DeviceRowCard({ deviceId, to, parts }) {
  useNow()
  const { devices, eventsOf, pendingOf, wearerOf, bpmHistoryOf } = useData()
  const act = useRespond()
  const device = devices[deviceId]
  const pending = pendingOf(deviceId)
  const waiting = pending > 0 ? eventsOf(deviceId).find((e) => !e.acknowledged) : null
  const state = sosState(device, pending)
  const name = `${wearerOf(deviceId)}, ${deviceId}`
  const panel = PANEL[state.tone]
  const solid = state.active
  const Icon = solid ? Siren : panel.icon

  return (
    <div className="@container">
      <article
        data-tile={name}
        className="relative flex flex-col overflow-hidden rounded-2xl border bg-card transition-[border-color,box-shadow] hover:border-ring hover:shadow-md @4xl:min-h-52 @4xl:flex-row"
      >
        <div
          className={cn(
            'flex flex-col justify-between gap-4 p-5 @4xl:w-64 @4xl:shrink-0',
            solid ? cn('text-white', state.tone === 'crit' ? 'bg-crit-solid' : 'bg-high-solid') : panel.className,
          )}
        >
          <div className="min-w-0">
            <h2 className="truncate text-lg leading-tight font-semibold">
              <Link
                to={to}
                aria-label={`Lihat detail ${name}`}
                className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
              >
                {wearerOf(deviceId)}
              </Link>
            </h2>
            <p className={cn('font-mono text-xs', !solid && 'text-foreground/75')}>{deviceId}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={cn('grid size-12 shrink-0 place-items-center rounded-full', solid ? 'bg-white/20' : 'bg-card', !solid && panel.accent)}>
              <Icon size={24} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xl leading-tight font-semibold tracking-tight">{state.label}</p>
              <p className={cn('text-xs', !solid && 'text-foreground/75')}>
                {state.stale && !pending ? `Terakhir terlihat ${timeAgo(device.last_seen_ms)}` : statusLine(device, pending)}
              </p>
            </div>
          </div>
          {waiting && act && (
            <Button
              size="sm"
              variant={solid ? 'outline' : 'destructive'}
              className={cn('relative z-10 w-full cursor-pointer', solid && 'border-transparent bg-white text-neutral-900 hover:bg-white/90 hover:text-neutral-900 dark:bg-white dark:hover:bg-white/90')}
              onClick={() => act.respond(waiting)}
            >
              Tanggapi
            </Button>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-px bg-border @xl:flex-row @xl:flex-wrap @4xl:flex-nowrap">
          <Heart device={device} history={bpmHistoryOf(deviceId)} chart={parts.chart} />
          {parts.info && <Info device={device} />}
          {parts.map && <Place deviceId={deviceId} device={device} />}
        </div>
      </article>
    </div>
  )
}

function Section({ icon: Icon, title, className, children }) {
  return (
    <section className={cn('flex min-w-0 flex-col gap-3 bg-card p-5', className)}>
      <h3 className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon size={16} aria-hidden="true" /> {title}
      </h3>
      {children}
    </section>
  )
}

function Heart({ device, history, chart }) {
  const online = device.status === 'ONLINE'
  return (
    <Section icon={HeartPulse} title={online ? 'Detak jantung' : 'Detak jantung terakhir'} className="flex-1 @xl:basis-full @4xl:basis-0">
      <div className={cn('flex min-h-0 flex-1 gap-x-5 gap-y-3', chart ? 'flex-col @xl:flex-row @xl:items-center' : 'items-center')}>
        <p className="shrink-0 text-4xl font-semibold tracking-tight tabular-nums">
          {formatBpm(device.bpm, device.bpm_valid)}
          <span className="ml-1 text-sm font-normal text-muted-foreground">BPM</span>
        </p>
        {chart && (
          <div className="h-28 min-w-0 @xl:flex-1">
            <HeartLine points={history} faded={!online} />
          </div>
        )}
      </div>
    </Section>
  )
}

function Info({ device }) {
  const pct = device.battery_pct
  const low = pct != null && pct < 20
  const online = device.status === 'ONLINE'
  const Signal = online ? Wifi : WifiOff
  return (
    <Section icon={low ? BatteryLow : BatteryMedium} title="Baterai" className="justify-between @xl:flex-1 @4xl:w-44 @4xl:flex-none">
      <div>
        <p className={cn('text-2xl font-semibold tracking-tight tabular-nums', low && 'text-high')}>
          {pct == null ? 'N/A' : `${pct}%`}
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div className={cn('h-full rounded-full', low ? 'bg-high' : online ? 'bg-chart-1' : 'bg-offline')} style={{ width: `${pct ?? 0}%` }} />
        </div>
        {low && <p className="mt-1.5 text-xs font-medium text-high">Perlu diisi daya</p>}
      </div>
      <div className="text-sm">
        <p className={cn('flex items-center gap-1.5 font-medium', online ? 'text-ok' : 'text-offline')}>
          <Signal size={14} aria-hidden="true" /> {online ? 'Online' : 'Offline'}
        </p>
        <p className="text-xs text-muted-foreground">{device.last_seen_ms ? timeAgo(device.last_seen_ms) : 'Belum pernah mengirim data'}</p>
      </div>
    </Section>
  )
}

function Place({ deviceId, device }) {
  const points = useDevicePoints([deviceId])
  const loc = validLocation(device.location)
  return (
    <Section icon={MapPin} title={loc ? fixTitle(device) : 'Lokasi'} className="@xl:flex-1 @4xl:w-60 @4xl:flex-none">
      {loc ? (
        <>
          <DeviceMap points={points} interactive={false} label={`Peta kecil lokasi ${deviceId}`} className="h-32 @4xl:h-auto @4xl:min-h-24 @4xl:flex-1" />
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="text-muted-foreground">{fixLine(loc)}</span>
            <Link to={`/peta?gelang=${deviceId}`} aria-label={`Buka peta ${deviceId}`} className="relative z-10 shrink-0 font-medium underline-offset-4 hover:underline">
              Buka peta
            </Link>
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Lokasi muncul setelah gelang tersambung ke WiFi.</p>
      )}
    </Section>
  )
}
