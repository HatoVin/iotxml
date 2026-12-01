import { Battery, BatteryFull, BatteryLow, BatteryMedium } from 'lucide-react'
import Tile, { TileValue } from '../Tile'

function level(pct) {
  if (pct == null) return [Battery, 'Belum ada data', 'text-muted']
  if (pct < 20) return [BatteryLow, 'Perlu diisi daya', 'text-crit']
  if (pct < 70) return [BatteryMedium, 'Daya cukup', 'text-ok']
  return [BatteryFull, 'Daya cukup', 'text-ok']
}

export default function BatteryTile({ device, className }) {
  const pct = device?.battery_pct
  const [Icon, status, tone] = level(pct)

  return (
    <Tile
      to="/perangkat"
      icon={Icon}
      label="Baterai"
      status={status}
      statusTone={tone}
      className={className}
    >
      <div className="flex items-center justify-between">
        <TileValue unit="%">{pct ?? '--'}</TileValue>
        <Icon size={34} strokeWidth={1.5} className={tone} />
      </div>
    </Tile>
  )
}
