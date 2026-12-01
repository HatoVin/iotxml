import { Cpu } from 'lucide-react'
import Tile from '../Tile'
import { lastInferenceMs } from '../../utils/status'

export default function ModelTile({ device, events, className }) {
  const ms = lastInferenceMs(events)

  return (
    <Tile
      to="/perangkat"
      icon={Cpu}
      label="Info model"
      status={ms == null ? 'Inferensi -' : `Inferensi ${ms} ms`}
      className={className}
    >
      <p className="truncate text-xl leading-tight font-medium">{device?.model_version || '-'}</p>
    </Tile>
  )
}
