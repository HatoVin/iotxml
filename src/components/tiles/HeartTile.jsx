import { HeartPulse } from 'lucide-react'
import Tile, { TileValue } from '../Tile'
import Sparkline from '../Sparkline'
import { formatBpm, isBpmOut } from '../../utils/format'

function bpmStatus(device) {
  if (device?.bpm == null) return ['Belum ada data', 'text-muted']
  if (!device.bpm_valid) return ['Tidak stabil', 'text-high']
  if (isBpmOut(device.bpm)) return ['Valid, di luar batas', 'text-crit']
  return ['Valid, normal', 'text-ok']
}

export default function HeartTile({ device, bpmHistory, className }) {
  const [status, tone] = bpmStatus(device)

  return (
    <Tile
      to="/detak-jantung"
      icon={HeartPulse}
      label="Detak jantung"
      status={status}
      statusTone={tone}
      className={className}
    >
      <div className="flex items-center gap-3">
        <TileValue unit="BPM">{formatBpm(device?.bpm, device?.bpm_valid)}</TileValue>
        <Sparkline values={bpmHistory.map((p) => p.bpm)} className="min-w-0 flex-1" />
      </div>
    </Tile>
  )
}
