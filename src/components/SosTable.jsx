import { useState } from 'react'
import { Hand, RotateCw } from 'lucide-react'
import AckButton from './AckButton'
import PillSelect from './PillSelect'
import {
  TRIGGER_LABEL,
  formatBpm,
  formatTime,
  gestureLabel,
  timeAgo,
  urgencyStyle,
} from '../utils/format'

const TRIGGER_FILTERS = {
  all: () => true,
  gesture: (e) => e.trigger_source === 'gesture',
  touch: (e) => e.trigger_source === 'touch',
  pending: (e) => !e.acknowledged,
}

const HEADERS = ['Pemicu', 'Waktu', 'Keyakinan', 'BPM', 'Urgensi', 'Model', 'Tanggapan']

// Riwayat kejadian dari sos_events/<deviceId>.
export default function SosTable({ events, ack }) {
  const [trigger, setTrigger] = useState('all')
  const [urgency, setUrgency] = useState('all')
  const rows = events
    .filter(TRIGGER_FILTERS[trigger])
    .filter((e) => urgency === 'all' || e.urgency === urgency)

  return (
    <section id="riwayat" className="flex h-full min-w-0 flex-col rounded-2xl bg-white p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-medium">
          {rows.length} kejadian
        </h2>
        <div className="flex flex-wrap gap-2">
          <PillSelect
            label="Filter pemicu"
            value={trigger}
            onChange={setTrigger}
            options={[
              ['all', 'Semua pemicu'],
              ['gesture', 'Gestur'],
              ['touch', 'Sentuhan'],
              ['pending', 'Belum ditanggapi'],
            ]}
          />
          <PillSelect
            label="Filter urgensi"
            value={urgency}
            onChange={setUrgency}
            options={[
              ['all', 'Semua urgensi'],
              ['NORMAL', 'Normal'],
              ['HIGH', 'Tinggi'],
              ['CRITICAL', 'Kritis'],
            ]}
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted">Tidak ada kejadian SOS di sini.</p>
      ) : (
        <div className="min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[640px] text-left text-sm whitespace-nowrap">
            <thead className="sticky top-0 bg-white text-xs text-muted">
              <tr>
                {HEADERS.map((h) => (
                  <th key={h} className="py-2 pr-4 font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <Row key={e.id} event={e} ack={ack} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function Row({ event: e, ack }) {
  const u = urgencyStyle(e.urgency)
  const touch = e.trigger_source === 'touch'
  const Icon = touch ? Hand : RotateCw
  const confidence = Math.round((e.confidence ?? 0) * 100)

  return (
    <tr className="border-t border-line">
      <td className="py-2.5 pr-4">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-mint text-ok">
            <Icon size={16} />
          </span>
          <TwoLines
            top={TRIGGER_LABEL[e.trigger_source] || e.trigger_source}
            bottom={touch ? 'Sensor sentuh' : gestureLabel(e.gesture)}
          />
        </div>
      </td>
      <td className="pr-4">
        <TwoLines top={formatTime(e.timestamp_ms)} bottom={timeAgo(e.timestamp_ms)} />
      </td>
      <td className="pr-4">
        <div className="flex items-center gap-2 tabular-nums">
          <span className="h-1 w-12 overflow-hidden rounded-full bg-line">
            <span className="block h-full bg-leaf" style={{ width: `${confidence}%` }} />
          </span>
          {confidence}%
        </div>
      </td>
      <td className="pr-4 tabular-nums">{formatBpm(e.bpm, e.bpm_valid)}</td>
      <td className="pr-4">
        <span className={`rounded-lg px-2.5 py-1 text-xs font-medium ${u.pill}`}>{u.label}</span>
      </td>
      <td className="pr-4">
        <TwoLines
          top={e.model_version || '-'}
          bottom={touch ? 'Tanpa inferensi' : `${e.inference_ms ?? '-'} ms`}
        />
      </td>
      <td className="text-muted">
        {e.acknowledged ? 'Ditanggapi' : <AckButton eventId={e.id} ack={ack} />}
      </td>
    </tr>
  )
}

function TwoLines({ top, bottom }) {
  return (
    <div className="leading-tight">
      <p>{top}</p>
      <p className="mt-0.5 text-xs text-muted">{bottom}</p>
    </div>
  )
}
