import { MapPinOff } from 'lucide-react'
import { cn } from 'cn'
import EmptyState from '../EmptyState'
import DeviceMap from './DeviceMap'
import { GoogleMapsButton, LocationFields } from './LocationInfo'
import LocateButton from './LocateButton'
import { useDevicePoints } from './points'
import { useData } from '../../context/useData'
import { useNow } from '../../hooks/useNow'
import { fixTitle, isCurrentFix, validLocation } from '../../utils/location'

// Lokasi satu gelang: peta + rincian + Cari gelang + Google Maps.
// Dipakai tab Lokasi di Dashboard dan halaman detail Gelang Saya.
export default function LocationPanel({ deviceId, className }) {
  useNow()
  const { devices, wearerOf } = useData()
  const points = useDevicePoints([deviceId])
  const device = devices[deviceId]
  const loc = validLocation(device?.location)

  return (
    <section
      aria-labelledby="lokasi"
      data-location
      className={cn('grid gap-4 rounded-xl border bg-card p-4 lg:grid-cols-[minmax(0,1fr)_19rem]', className)}
    >
      {loc ? (
        <DeviceMap points={points} label={`Peta lokasi ${wearerOf(deviceId)}`} className="h-72 lg:h-full lg:min-h-72" />
      ) : (
        <div className="grid min-h-72 place-items-center rounded-lg border border-dashed">
          <EmptyState icon={MapPinOff} title="Belum ada lokasi">
            Gelang belum pernah mengirim lokasi. Lokasi dikirim saat gelang tersambung ke WiFi.
          </EmptyState>
        </div>
      )}
      <div className="flex flex-col gap-4">
        <div>
          <h2 id="lokasi" className="font-medium">
            {loc ? fixTitle(device) : 'Lokasi'}
          </h2>
          {loc && (
            <p className="text-sm text-muted-foreground">
              {isCurrentFix(device)
                ? `Perkiraan posisi ${wearerOf(deviceId)}: di dalam lingkaran pada peta.`
                : 'Pemakai mungkin sudah berpindah. Gelang hanya bisa mengirim lokasi saat tersambung WiFi.'}
            </p>
          )}
        </div>
        {loc && <LocationFields location={loc} />}
        <div className="grid gap-2">
          <LocateButton deviceId={deviceId} />
          {loc && <GoogleMapsButton location={loc} />}
        </div>
      </div>
    </section>
  )
}
