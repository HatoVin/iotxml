import { Wifi, WifiOff } from 'lucide-react'
import Tile, { TileValue } from '../Tile'
import { useNow } from '../../hooks/useNow'
import { timeAgo } from '../../utils/format'

export default function ConnectionTile({ device, className }) {
  useNow()
  const online = device?.status === 'ONLINE'

  return (
    <Tile
      to="/perangkat"
      icon={online ? Wifi : WifiOff}
      label="Koneksi"
      status={device?.last_seen_ms ? timeAgo(device.last_seen_ms) : 'Belum ada data'}
      className={className}
    >
      <TileValue>{!device ? '--' : online ? 'Online' : 'Offline'}</TileValue>
    </Tile>
  )
}
