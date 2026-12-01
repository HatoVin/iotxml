import { Hand, History, RotateCw } from 'lucide-react'
import Tile from '../Tile'
import AckButton from '../AckButton'
import { useNow } from '../../hooks/useNow'
import { TRIGGER_LABEL, formatBpm, formatTime, timeAgo, urgencyStyle } from '../../utils/format'

// Satu kejadian SOS terbaru + tombol Tanggapi.
export default function LastSosTile({ event, ack, className }) {
  useNow()

  return (
    <Tile
      to="/riwayat-sos"
      icon={History}
      label="SOS terakhir"
      status={!event ? 'Riwayat kosong' : event.acknowledged ? 'Sudah ditanggapi' : 'Belum ditanggapi'}
      statusTone={event && !event.acknowledged ? 'text-crit' : 'text-muted'}
      className={className}
    >
      {event ? <EventLine event={event} ack={ack} /> : <p className="text-xl">Belum ada SOS</p>}
    </Tile>
  )
}

function EventLine({ event: e, ack }) {
  const u = urgencyStyle(e.urgency)
  const Icon = e.trigger_source === 'touch' ? Hand : RotateCw

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 whitespace-nowrap">
      <span className="flex items-center gap-2.5 text-xl font-medium">
        <span className="grid size-9 place-items-center rounded-full bg-mint text-ok">
          <Icon size={16} />
        </span>
        {TRIGGER_LABEL[e.trigger_source] || e.trigger_source}
      </span>
      <span className="text-sm">
        {formatTime(e.timestamp_ms)}
        <span className="ml-2 text-muted">{timeAgo(e.timestamp_ms)}</span>
      </span>
      <span className="text-sm tabular-nums">{formatBpm(e.bpm, e.bpm_valid)} BPM</span>
      <span className={`rounded-lg px-2.5 py-1 text-xs font-medium ${u.pill}`}>{u.label}</span>
      {!e.acknowledged && (
        <span className="ml-auto">
          <AckButton eventId={e.id} ack={ack} />
        </span>
      )}
    </div>
  )
}
