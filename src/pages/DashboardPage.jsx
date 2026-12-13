import { AlertCircle, TriangleAlert, WifiOff } from 'lucide-react'
import SosPanel from '../components/SosPanel'
import BatteryTile from '../components/tiles/BatteryTile'
import DeviceTile from '../components/tiles/DeviceTile'
import HeartTile from '../components/tiles/HeartTile'
import LocationTile from '../components/tiles/LocationTile'
import StatusTile from '../components/tiles/StatusTile'
import { useData } from '../context/useData'
import { timeAgo } from '../utils/format'
import { sensorFaults } from '../utils/status'

export default function DashboardPage({ deviceId, device, bpmHistory, events, pending, ack }) {
  const { connectionError } = useData()
  const faults = sensorFaults(device)
  const stale = Boolean(device?.stale)

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      {connectionError && (
        <div
          role="alert"
          className="flex shrink-0 items-start gap-2.5 rounded-xl border border-crit/30 bg-crit-soft px-4 py-2.5 text-sm text-crit"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div className="min-w-0 leading-snug">
            <p className="font-semibold">Gangguan Koneksi Firebase</p>
            <p className="text-xs text-foreground/90">{connectionError}</p>
          </div>
        </div>
      )}

      {stale && (
        <div
          role="status"
          className="flex shrink-0 items-start gap-2.5 rounded-xl border border-border bg-offline-soft px-4 py-1.5 text-sm"
        >
          <WifiOff className="mt-0.5 size-4 shrink-0 text-offline" aria-hidden="true" />
          <div className="min-w-0 leading-snug lg:flex lg:flex-wrap lg:items-baseline lg:gap-x-3">
            <p className="font-semibold">Data Kedaluwarsa · Perangkat Offline</p>
            <p className="text-xs text-muted-foreground">
              Gelang terakhir mengirim data {timeAgo(device.last_seen_ms)}. Status prediksi SOS dan sensor tidak bersifat live.
            </p>
          </div>
        </div>
      )}

      {faults.length > 0 && (
        <div
          role="alert"
          className="flex shrink-0 items-start gap-2.5 rounded-xl border border-high/40 bg-high-soft px-4 py-2.5 text-sm text-high"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div className="min-w-0 leading-snug">
            <p className="font-semibold">Peringatan Gangguan Sensor</p>
            <ul className="mt-0.5 list-disc pl-4 text-xs text-foreground/90">
              {faults.map((f) => (
                <li key={f.key}>
                  <strong>{f.sensor}:</strong> {f.detail}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="grid min-h-0 flex-1 gap-3 sm:grid-cols-2 lg:min-h-128 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)]">
        <StatusTile
          device={device}
          pending={pending}
          className="sm:col-span-2 lg:col-span-5 lg:col-start-1 lg:row-start-1"
        />
        <SosPanel
          events={events}
          pending={pending}
          ack={ack}
          stale={stale}
          className="sm:col-span-2 lg:col-span-4 lg:col-start-9 lg:row-span-3 lg:row-start-1"
        />
        <HeartTile
          device={device}
          bpmHistory={bpmHistory}
          className="sm:col-span-2 lg:col-span-8 lg:col-start-1 lg:row-start-2"
        />
        <BatteryTile device={device} className="lg:col-span-3 lg:col-start-1 lg:row-start-3" />
        <DeviceTile
          device={device}
          events={events}
          className="lg:col-span-3 lg:col-start-6 lg:row-start-1"
        />
        <LocationTile
          deviceId={deviceId}
          device={device}
          className="sm:col-span-2 lg:col-span-5 lg:col-start-4 lg:row-start-3"
        />
      </div>
    </div>
  )
}
