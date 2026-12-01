import { Compass, Navigation2 } from 'lucide-react'
import Tile, { TileValue } from '../Tile'
import { compassLabel } from '../../utils/format'

export default function OrientationTile({ device, className }) {
  const heading = device?.heading_deg

  return (
    <Tile
      to="/orientasi"
      icon={Compass}
      label="Orientasi"
      status={heading == null ? 'Belum ada data' : compassLabel(device.compass_dir)}
      className={className}
    >
      <div className="flex items-center justify-between">
        <TileValue>{heading == null ? '--' : `${Math.round(heading)}°`}</TileValue>
        {heading != null && (
          <Navigation2
            size={30}
            strokeWidth={1.5}
            className="fill-leaf text-leaf"
            style={{ transform: `rotate(${heading}deg)` }}
          />
        )}
      </div>
    </Tile>
  )
}
