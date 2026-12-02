// Data contoh. Struktur devices/ dan sos_events/ SAMA seperti di Firebase RTDB.
// Field tambahan yang belum ada di Firebase ditandai (usulan);
// lihat docs/usulan-struktur-users.md.

const now = Date.now()
const MIN = 60 * 1000
const HOUR = 60 * MIN

// devices/<deviceId>
export const dummyDevices = {
  // SOS kritis, belum ditanggapi
  'wristband-01': {
    status: 'ONLINE', // ONLINE | OFFLINE
    last_seen_ms: now - 4000,
    battery_pct: 78,
    bpm: 118,
    bpm_valid: true,
    sos_active: true,
    urgency: 'CRITICAL', // NORMAL | HIGH | CRITICAL
    model_version: 'rf-v1.2',
    roll_deg: 12.4,
    pitch_deg: -5.8,
    heading_deg: 132,
    compass_dir: 'SE',
  },
  // Offline
  'wristband-02': {
    status: 'OFFLINE',
    last_seen_ms: now - 2 * HOUR,
    battery_pct: 41,
    bpm: 0,
    bpm_valid: false,
    sos_active: false,
    urgency: 'NORMAL',
    model_version: 'rf-v1.2',
    roll_deg: 2.1,
    pitch_deg: 1.4,
    heading_deg: 270,
    compass_dir: 'W',
  },
  // Baterai lemah
  'wristband-03': {
    status: 'ONLINE',
    last_seen_ms: now - 6000,
    battery_pct: 12,
    bpm: 76,
    bpm_valid: true,
    sos_active: false,
    urgency: 'NORMAL',
    model_version: 'rf-v1.2',
    roll_deg: -18.2,
    pitch_deg: 9.5,
    heading_deg: 15,
    compass_dir: 'N',
  },
  // Normal
  'wristband-04': {
    status: 'ONLINE',
    last_seen_ms: now - 2000,
    battery_pct: 92,
    bpm: 72,
    bpm_valid: true,
    sos_active: false,
    urgency: 'NORMAL',
    model_version: 'rf-v1.2',
    roll_deg: 4.6,
    pitch_deg: -2.2,
    heading_deg: 88,
    compass_dir: 'E',
  },
}

// (usulan) Nama pemakai; dipisah dari devices/ karena devices/ ditulis oleh gelang.
export const dummyDeviceMeta = {
  'wristband-01': { wearer_name: 'Bu Sari' },
  'wristband-02': { wearer_name: 'Pak Hadi' },
  'wristband-03': { wearer_name: 'Bu Wati' },
  'wristband-04': { wearer_name: 'Pak Joko' },
}

// sos_events/<deviceId>/<eventId>
// acknowledged_by dan acknowledged_at_ms adalah (usulan).
export const dummySosEventsByDevice = {
  'wristband-01': {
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
      acknowledged_by: 'user-dapin',
      acknowledged_at_ms: now - 23 * MIN,
    },
    evt_003: {
      timestamp_ms: now - 2 * HOUR,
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
      acknowledged_by: 'user-dapin',
      acknowledged_at_ms: now - 2 * HOUR + 4 * MIN,
    },
  },
  'wristband-02': {
    evt_001: {
      timestamp_ms: now - 26 * HOUR,
      sos_detected: true,
      gesture: null,
      trigger_source: 'touch',
      confidence: 1.0,
      urgency: 'HIGH',
      bpm: 101,
      bpm_valid: true,
      inference_ms: 0,
      model_version: 'rf-v1.2',
      acknowledged: true,
      acknowledged_by: 'user-rani',
      acknowledged_at_ms: now - 26 * HOUR + 2 * MIN,
    },
  },
  'wristband-03': {
    evt_001: {
      timestamp_ms: now - 5 * HOUR,
      sos_detected: true,
      gesture: 'triple_wrist_twist',
      trigger_source: 'gesture',
      confidence: 0.88,
      urgency: 'HIGH',
      bpm: 92,
      bpm_valid: true,
      inference_ms: 13,
      model_version: 'rf-v1.2',
      acknowledged: true,
      acknowledged_by: 'user-rani',
      acknowledged_at_ms: now - 5 * HOUR + 3 * MIN,
    },
  },
  'wristband-04': {},
}

// Riwayat BPM awal untuk grafik (di Firebase hanya ada nilai terakhir)
const history = (bpmAt, lastSeen = now) =>
  Array.from({ length: 30 }, (_, i) => ({
    t: lastSeen - (29 - i) * 5000,
    bpm: Math.round(bpmAt(i)),
  }))
const wave = (i) => Math.sin(i / 3) * 4 + (i % 3)

export const dummyBpmHistoryByDevice = {
  'wristband-01': history((i) => (i < 20 ? 84 + wave(i) : i < 29 ? 90 + (i - 19) * 3 : 118)),
  'wristband-02': history((i) => 80 + wave(i), now - 2 * HOUR),
  'wristband-03': history((i) => (i < 29 ? 75 + wave(i) : 76)),
  'wristband-04': history((i) => (i < 29 ? 71 + wave(i) : 72)),
}

// (usulan) users/<userId>. Penugasan gelang hanya disimpan di device_ids.
export const dummyUsers = [
  { id: 'user-admin', name: 'Admin', role: 'admin', device_ids: [] },
  { id: 'user-dapin', name: 'Dapin', role: 'caregiver', device_ids: ['wristband-01'] },
  {
    id: 'user-rani',
    name: 'Rani',
    role: 'caregiver',
    device_ids: ['wristband-02', 'wristband-03'],
  },
  { id: 'user-bagas', name: 'Bagas', role: 'caregiver', device_ids: ['wristband-04'] },
]

// Nama lama, masih dipakai hook Firebase (useDevice, useSosEvents) yang disimpan untuk tahap berikutnya.
export const dummyDevice = dummyDevices['wristband-01']
export const dummySosEvents = dummySosEventsByDevice['wristband-01']
export const dummyBpmHistory = dummyBpmHistoryByDevice['wristband-01']
