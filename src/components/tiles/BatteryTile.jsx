import { BatteryMedium } from 'lucide-react'
import { cn } from 'cn'
import Tile, { TileValue } from '../Tile'

function level(pct, offline) {
  if (pct == null) return ['Belum ada data', undefined, '']
  if (pct < 20) return ['Perlu diisi', 'text-high', 'bg-high']
  if (offline) return ['Data terakhir', undefined, 'bg-offline']
  return ['Daya cukup', 'text-ok', 'bg-chart-1']
}

// Persen + gambar baterai yang terisi sesuai nilainya.
export default function BatteryTile({ device, className }) {
  const pct = device?.battery_pct
  const [status, tone, fill] = level(pct, device?.status !== 'ONLINE')

  return (
    <Tile
      to="/perangkat"
      icon={BatteryMedium}
      label="Baterai"
      status={status}
      statusTone={tone}
      visual
      className={className}
    >
      <div className="flex h-full items-center gap-4">
        <TileValue unit="%" className="text-4xl">
          {pct ?? '—'}
        </TileValue>
        <div className="flex h-full max-h-14 min-w-0 flex-1 items-center" aria-hidden="true">
          <div className="h-full flex-1 rounded-lg border-2 border-muted-foreground/40 p-1">
            <div className={cn('h-full rounded', fill)} style={{ width: `${pct ?? 0}%` }} />
          </div>
          <div className="ml-0.5 h-1/3 w-1.5 rounded-r bg-muted-foreground/40" />
        </div>
      </div>
    </Tile>
  )
}
