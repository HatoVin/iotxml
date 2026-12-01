// Data contoh dengan struktur yang SAMA seperti di Firebase RTDB.
// Dipakai otomatis selama .env Firebase belum diisi.

const now = Date.now()
const MIN = 60 * 1000

// devices/<deviceId>
export const dummyDevice = {
  status: 'ONLINE', // ONLINE | OFFLINE
  last_seen_ms: now - 4000,
  battery_pct: 78,
  bpm: 84,
  bpm_valid: true,
  sos_active: false,
  urgency: 'NORMAL', // NORMAL | HIGH | CRITICAL
  model_version: 'rf-v1.2',
  roll_deg: 12.4,
  pitch_deg: -5.8,
  heading_deg: 132,
  compass_dir: 'SE',
}

// sos_events/<deviceId>/<eventId>
export const dummySosEvents = {
  evt_001: {
    timestamp_ms: now - 3 * MIN,
    sos_detected: true,
    gesture: 'triple_wrist_twist',
    trigger_source: 'gesture', // gesture | touch
    confidence: 0.93,
    urgency: 'CRITICAL',
    bpm: 118,
    bpm_valid: true,
    inference_ms: 12,
    model_version: 'rf-v1.2',
    acknowledged: false,
  },
  evt_002: {
    timestamp_ms: now - 25 * MIN,
    sos_detected: true,
    gesture: null,
    trigger_source: 'touch',
    confidence: 1.0,
    urgency: 'HIGH',
    bpm: 96,
    bpm_valid: true,
    inference_ms: 0,
    model_version: 'rf-v1.2',
    acknowledged: true,
  },
  evt_003: {
    timestamp_ms: now - 2 * 60 * MIN,
    sos_detected: true,
    gesture: 'triple_wrist_twist',
    trigger_source: 'gesture',
    confidence: 0.81,
    urgency: 'HIGH',
    bpm: 0,
    bpm_valid: false,
    inference_ms: 11,
    model_version: 'rf-v1.2',
    acknowledged: true,
  },
}

// Riwayat BPM awal untuk grafik (di Firebase hanya ada nilai terakhir)
export const dummyBpmHistory = Array.from({ length: 30 }, (_, i) => ({
  t: now - (30 - i) * 5000,
  bpm: Math.round(80 + Math.sin(i / 3) * 6 + (i % 4)),
}))
