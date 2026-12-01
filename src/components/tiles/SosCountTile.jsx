import { BellRing, Hand, RotateCw } from 'lucide-react'
import Tile from '../Tile'

// Jumlah kejadian, yang belum ditanggapi, dan pembagian pemicunya.
export default function SosCountTile({ events, pending, className }) {
  const count = (source) => events.filter((e) => e.trigger_source === source).length
  const status =
    events.length === 0
      ? 'Belum ada kejadian'
      : pending
        ? `${pending} belum ditanggapi`
        : 'Semua sudah ditanggapi'

  return (
    <Tile
      to="/riwayat-sos"
      icon={BellRing}
      label="Ringkasan SOS"
      status={
        pending ? (
          <span className="rounded-md bg-crit-soft px-2 py-0.5 font-medium text-crit">{status}</span>
        ) : (
          status
        )
      }
      statusTone="text-ink"
      surface="bg-sage [&_h2]:text-ink [&_a]:text-ink"
      className={className}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-4xl leading-none font-medium tracking-tight whitespace-nowrap">
          {events.length}
          <span className="ml-2 text-base">kejadian</span>
        </p>
        <ul className="flex gap-5 whitespace-nowrap">
          <Source icon={RotateCw} label="Gestur" value={count('gesture')} />
          <Source icon={Hand} label="Sentuhan" value={count('touch')} />
        </ul>
      </div>
    </Tile>
  )
}

function Source({ icon: Icon, label, value }) {
  return (
    <li className="flex items-center gap-2 text-sm">
      <span className="grid size-8 place-items-center rounded-full bg-white/45">
        <Icon size={15} />
      </span>
      {label}
      <strong className="text-lg font-medium tabular-nums">{value}</strong>
    </li>
  )
}
