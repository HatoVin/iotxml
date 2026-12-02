import { stamp, toCsv } from '../../utils/csv'
import { EVENT_STATUS_LABEL, RESPONSE_ACTIONS, TRIGGER_LABEL, formatBpm, formatTime, gestureLabel, urgencyStyle } from '../../utils/format'

const minutes = (e) =>
  e.acknowledged_at_ms ? Math.max(1, Math.round((e.acknowledged_at_ms - e.timestamp_ms) / 60000)) : ''

// Isi CSV kejadian SOS.
export function sosCsv(events, { wearerOf, userName }) {
  return toCsv(events, [
    ['ID SOS', (e) => e.id],
    ['Gelang', (e) => e.deviceId],
    ['Pemakai', (e) => wearerOf(e.deviceId)],
    ['Waktu', (e) => formatTime(e.timestamp_ms)],
    ['Pemicu', (e) => TRIGGER_LABEL[e.trigger_source]],
    ['Gestur', (e) => (e.trigger_source === 'touch' ? '' : gestureLabel(e.gesture))],
    ['Urgensi', (e) => urgencyStyle(e.urgency).label],
    ['BPM', (e) => formatBpm(e.bpm, e.bpm_valid)],
    ['Status', (e) => EVENT_STATUS_LABEL[e.status]],
    ['Penanggap', (e) => (e.acknowledged_by ? userName(e.acknowledged_by) : '')],
    ['Tindakan', (e) => RESPONSE_ACTIONS[e.response_action]?.label || ''],
    ['Waktu tanggap (menit)', minutes],
    ['Catatan', (e) => e.note || ''],
  ])
}

export const sosFilename = (suffix = '') => `riwayat-sos${suffix}-${stamp()}.csv`
