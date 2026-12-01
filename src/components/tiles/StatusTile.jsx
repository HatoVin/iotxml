import { CircleHelp, ShieldCheck, Siren, TriangleAlert } from 'lucide-react'
import Tile from '../Tile'
import { sosState } from '../../utils/status'
import { urgencyStyle } from '../../utils/format'

const SURFACE = {
  neutral: 'bg-linear-to-br from-forest-950 to-forest-900',
  ok: 'bg-linear-to-br from-[#3f5a48] to-leaf',
  high: 'bg-linear-to-br from-[#6b3800] to-high',
  crit: 'bg-linear-to-br from-[#7d0f1a] to-crit',
}

function statusText(device, pending) {
  if (!device) return 'Menunggu data gelang'
  const urgency = `Urgensi ${urgencyStyle(device.urgency).label.toLowerCase()}`
  if (device.status !== 'ONLINE') return `${urgency}, data terakhir sebelum offline`
  return pending > 0 ? `${urgency}, ${pending} menunggu` : urgency
}

// Tile paling menonjol; warnanya mengikuti keadaan.
export default function StatusTile({ device, pending, className }) {
  const { label, tone, active } = sosState(device, pending)
  const Icon = active ? Siren : { neutral: CircleHelp, ok: ShieldCheck, high: TriangleAlert }[tone]

  return (
    <Tile
      to="/riwayat-sos"
      label="Status SOS"
      status={statusText(device, pending)}
      surface={SURFACE[tone]}
      dark
      className={className}
    >
      <p
        role={active ? 'alert' : 'status'}
        className="flex items-center gap-3 text-3xl sm:text-4xl leading-none font-medium tracking-tight xl:text-5xl"
      >
        <Icon size={40} strokeWidth={1.75} className="shrink-0" />
        {label}
      </p>
    </Tile>
  )
}
