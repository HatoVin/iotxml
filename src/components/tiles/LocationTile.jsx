import { MapPin } from 'lucide-react'
import DeviceMap from '../map/DeviceMap'
import { useDevicePoints } from '../map/points'
import Tile from '../Tile'
import { useNow } from '../../hooks/useNow'
import { fixLine, fixTitle, validLocation } from '../../utils/location'

// Peta kecil lokasi terakhir; klik → tab Lokasi.
export default function LocationTile({ deviceId, device, className }) {
  useNow()
  const points = useDevicePoints([deviceId])
  const loc = validLocation(device?.location)

  return (
    <Tile
      to="/lokasi"
      icon={MapPin}
      label={loc ? fixTitle(device) : 'Lokasi'}
      name="Lokasi"
      status={loc ? fixLine(loc) : 'Belum ada data'}
      visual
      className={className}
    >
      {loc ? (
        <DeviceMap points={points} interactive={false} label="Peta kecil lokasi gelang" className="h-full" />
      ) : (
        <p className="text-sm text-muted-foreground">Lokasi muncul setelah gelang tersambung ke WiFi.</p>
      )}
    </Tile>
  )
}
