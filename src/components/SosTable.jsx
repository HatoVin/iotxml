import { useState } from 'react'
import { Hand, RotateCw, SearchX } from 'lucide-react'
import { Link } from 'react-router-dom'
import AckButton from './AckButton'
import EmptyState from './EmptyState'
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

const STATUS_FILTERS = {
  all: () => true,
  pending: (e) => !e.acknowledged,
  done: (e) => e.acknowledged,
}

// Kolom penanggap dan admin; sel Pemicu, Waktu, dan Urgensi dipakai bersama.
const COLUMNS = [
  ['Pemicu', TriggerCell],
  ['Waktu', TimeCell],
  ['BPM', BpmCell],
  ['Urgensi', UrgencyCell],
  ['Model', ModelCell],
  ['Tanggapan', AckCell],
]
const ADMIN_COLUMNS = [
  ['Gelang', DeviceCell],
  ['Pemakai', WearerCell],
  ['Pemicu', TriggerCell],
  ['Waktu', TimeCell],
  ['Urgensi', UrgencyCell],
  ['Penanggap', ResponderCell],
  ['Status', StatusCell],
]

// Riwayat kejadian SOS. adminDeviceIds diisi = log admin (semua gelang).
// ack null = hanya lihat, tanpa tombol Tanggapi.
export default function SosTable({ events, ack = null, adminDeviceIds = null }) {
  const admin = adminDeviceIds !== null
  const columns = admin ? ADMIN_COLUMNS : COLUMNS
  const [device, setDevice] = useState('all')
  const [status, setStatus] = useState('all')
  const [trigger, setTrigger] = useState('all')
  const [urgency, setUrgency] = useState('all')
  const rows = events
    .filter(TRIGGER_FILTERS[trigger])
    .filter((e) => urgency === 'all' || e.urgency === urgency)
    .filter((e) => device === 'all' || e.deviceId === device)
    .filter(STATUS_FILTERS[status])

  return (
    <section id="riwayat" className="flex h-full min-w-0 flex-col rounded-xl border bg-card p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-medium">{rows.length} kejadian</h2>
        <div className="flex flex-wrap gap-2">
          {admin && (
            <PillSelect
              label="Filter gelang"
              value={device}
              onChange={setDevice}
              options={[['all', 'Semua gelang'], ...adminDeviceIds.map((id) => [id, id])]}
            />
          )}
          <PillSelect
            label="Filter pemicu"
            value={trigger}
            onChange={setTrigger}
            options={[
              ['all', 'Semua pemicu'],
              ['gesture', 'Gestur'],
              ['touch', 'Sentuhan'],
              ...(admin ? [] : [['pending', 'Belum ditanggapi']]),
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
          {admin && (
            <PillSelect
              label="Filter status"
              value={status}
              onChange={setStatus}
              options={[
                ['all', 'Semua status'],
                ['pending', 'Belum ditanggapi'],
                ['done', 'Ditanggapi'],
              ]}
            />
          )}
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={SearchX} title="Tidak ada kejadian SOS">
          {events.length ? 'Tidak ada yang cocok dengan filter. Coba ubah atau hapus filter.' : 'Belum ada kejadian SOS yang tercatat.'}
        </EmptyState>
      ) : (
        <div className="min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[720px] text-left text-sm whitespace-nowrap">
            <thead className="sticky top-0 bg-card text-xs text-muted-foreground">
              <tr>
                {columns.map(([h]) => (
                  <th key={h} className="py-2 pr-4 font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={`${e.deviceId}/${e.id}`} className="h-14 border-t border-line">
                  {columns.map(([h, Cell]) => (
                    <td key={h} className="pr-4">
                      <Cell event={e} ack={ack} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function TriggerCell({ event: e }) {
  const touch = e.trigger_source === 'touch'
  const Icon = touch ? Hand : RotateCw
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-9 place-items-center rounded-full bg-mint text-ok">
        <Icon size={16} />
      </span>
      <TwoLines
        top={TRIGGER_LABEL[e.trigger_source] || e.trigger_source}
        bottom={touch ? 'Sensor sentuh' : gestureLabel(e.gesture)}
      />
    </div>
  )
}

function TimeCell({ event: e }) {
  return <TwoLines top={formatTime(e.timestamp_ms)} bottom={timeAgo(e.timestamp_ms)} />
}

function BpmCell({ event: e }) {
  return <span className="tabular-nums">{formatBpm(e.bpm, e.bpm_valid)}</span>
}

function UrgencyCell({ event: e }) {
  const u = urgencyStyle(e.urgency)
  return <span className={`rounded-lg px-2.5 py-1 text-xs font-medium ${u.pill}`}>{u.label}</span>
}

function ModelCell({ event: e }) {
  const touch = e.trigger_source === 'touch'
  return (
    <TwoLines
      top={e.model_version || '-'}
      bottom={touch ? 'Tanpa inferensi' : `${e.inference_ms ?? '-'} ms`}
    />
  )
}

function AckCell({ event: e, ack }) {
  if (!e.acknowledged && ack) return <AckButton eventId={e.id} ack={ack} />
  return <StatusCell event={e} />
}

function StatusCell({ event: e }) {
  return e.acknowledged ? (
    <span className="text-muted-foreground">Ditanggapi</span>
  ) : (
    <span className="font-medium text-crit">Menunggu</span>
  )
}

function DeviceCell({ event: e }) {
  return (
    <Link to={`/admin/gelang/${e.deviceId}`} className="font-medium hover:underline">
      {e.deviceId}
    </Link>
  )
}

function WearerCell({ event: e }) {
  return e.wearer
}

// Sudah ditanggapi: siapa dan kapan. Belum: penanggap yang bertugas.
function ResponderCell({ event: e }) {
  return (
    <TwoLines
      top={e.responder}
      bottom={e.acknowledged ? formatTime(e.acknowledged_at_ms) : 'Belum menanggapi'}
    />
  )
}

function TwoLines({ top, bottom }) {
  return (
    <div className="leading-tight">
      <p>{top}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{bottom}</p>
    </div>
  )
}
