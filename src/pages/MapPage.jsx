import { MapPinOff } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { cn } from 'cn'
import EmptyState from '../components/EmptyState'
import DeviceMap from '../components/map/DeviceMap'
import { GoogleMapsButton, LocationFields } from '../components/map/LocationInfo'
import LocateButton from '../components/map/LocateButton'
import { useDevicePoints } from '../components/map/points'
import StatusBadge from '../components/StatusBadge'
import { useData } from '../context/useData'
import { useNow } from '../hooks/useNow'
import { fixLine, isCurrentFix, validLocation } from '../utils/location'
import { sosState } from '../utils/status'

const STATE_TONE = { crit: 'font-medium text-crit', high: 'font-medium text-high' }

// Peta Gelang: semua gelang di satu peta + daftar. Pilihan disimpan di URL (?gelang=wristband-01),
// jadi banner alarm bisa langsung menuju gelang yang SOS.
export default function MapPage({ deviceIds, detailPath }) {
  useNow()
  const [params, setParams] = useSearchParams()
  const points = useDevicePoints(deviceIds)
  const picked = params.get('gelang')
  const selected = deviceIds.includes(picked) ? picked : deviceIds.length === 1 ? deviceIds[0] : null
  const select = (id) => setParams(id === selected ? {} : { gelang: id }, { replace: true })

  if (!deviceIds.length) {
    return (
      <section className="rounded-xl border bg-card">
        <EmptyState icon={MapPinOff} title="Belum ada gelang" className="py-16">
          Peta muncul setelah ada gelang yang terdaftar untuk akunmu.
        </EmptyState>
      </section>
    )
  }

  return (
    <div className="grid gap-3 lg:h-full lg:min-h-96 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-label="Peta" className="rounded-xl border bg-card p-2">
        {points.length ? (
          <DeviceMap points={points} selected={selected} onSelect={select} label="Peta lokasi semua gelang" className="h-80 sm:h-96 lg:h-full" />
        ) : (
          <EmptyState icon={MapPinOff} title="Belum ada lokasi" className="py-16">
            Belum ada gelang yang mengirim lokasi. Lokasi dikirim saat gelang tersambung ke WiFi.
          </EmptyState>
        )}
      </section>

      <div className="flex min-h-0 flex-col gap-3 lg:overflow-y-auto">
        {selected && <Selected deviceId={selected} detailPath={detailPath} />}
        <ul aria-label="Daftar gelang" className="grid shrink-0 divide-y overflow-hidden rounded-xl border bg-card">
          {deviceIds.map((id) => (
            <Row key={id} deviceId={id} selected={id === selected} onSelect={() => select(id)} />
          ))}
        </ul>
      </div>
    </div>
  )
}

// Gelang yang dipilih: rincian lokasi dan tindakan.
function Selected({ deviceId, detailPath }) {
  const { devices, wearerOf } = useData()
  const device = devices[deviceId]
  const loc = validLocation(device.location)
  return (
    <section aria-labelledby="pilihan" data-selected={deviceId} className="grid shrink-0 gap-3 rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 id="pilihan" className="truncate font-medium">
            {wearerOf(deviceId)}
          </h2>
          <Link to={detailPath(deviceId)} className="font-mono text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground">
            {deviceId}
          </Link>
        </div>
        <StatusBadge urgency={device.urgency} offline={device.status !== 'ONLINE'} />
      </div>
      {loc ? <LocationFields location={loc} /> : <p className="text-sm text-muted-foreground">Gelang ini belum pernah mengirim lokasi.</p>}
      {loc && !isCurrentFix(device) && (
        <p className="rounded-md bg-offline-soft px-3 py-2 text-sm">Ini lokasi terakhir yang diketahui. Pemakai mungkin sudah berpindah.</p>
      )}
      <div className="grid gap-2">
        <LocateButton deviceId={deviceId} />
        {loc && <GoogleMapsButton location={loc} />}
      </div>
    </section>
  )
}

function Row({ deviceId, selected, onSelect }) {
  const { devices, wearerOf, pendingOf } = useData()
  const device = devices[deviceId]
  const loc = validLocation(device.location)
  const state = sosState(device, pendingOf(deviceId))
  return (
    <li>
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className={cn(
          'w-full cursor-pointer px-4 py-2.5 text-left text-sm hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset',
          selected && 'bg-accent',
        )}
      >
        <span className="flex justify-between gap-2">
          <span className="truncate font-medium">{wearerOf(deviceId)}</span>
          <span className={cn('shrink-0', STATE_TONE[state.tone] || 'text-muted-foreground')}>{state.label}</span>
        </span>
        <span className="block text-xs text-muted-foreground">{loc ? fixLine(loc) : 'Belum ada lokasi'}</span>
      </button>
    </li>
  )
}
