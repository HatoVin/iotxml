// Pemetaan warna urgensi: hijau = NORMAL, amber = HIGH, merah = CRITICAL
export const URGENCY_STYLE = {
  NORMAL: { label: 'Normal', pill: 'bg-ok-soft text-ok' },
  HIGH: { label: 'Tinggi', pill: 'bg-high-soft text-high' },
  CRITICAL: { label: 'Kritis', pill: 'bg-crit-soft text-crit' },
}

export const urgencyStyle = (u) => URGENCY_STYLE[u] || URGENCY_STYLE.NORMAL

export const TRIGGER_LABEL = {
  gesture: 'Gestur',
  touch: 'Sentuhan',
}

// Batas BPM bawaan (bisa diubah admin di Pengaturan > Sistem; baca lewat useBpmLimits).
export const BPM_LOW = 50
export const BPM_HIGH = 110
export const isBpmOut = (bpm, lo = BPM_LOW, hi = BPM_HIGH) => bpm < lo || bpm > hi
// Bawaan timeout offline: gelang tanpa data selama ini dianggap offline.
export const OFFLINE_TIMEOUT_S = 60

// Semua jam ditampilkan dalam WIB.
export const TIME_ZONE = 'Asia/Jakarta'
const timeZone = TIME_ZONE

const COMPASS_LABEL = {
  N: 'Utara',
  NE: 'Timur Laut',
  E: 'Timur',
  SE: 'Tenggara',
  S: 'Selatan',
  SW: 'Barat Daya',
  W: 'Barat',
  NW: 'Barat Laut',
}

export const compassLabel = (dir) => COMPASS_LABEL[dir] || dir || '-'

// triple_wrist_twist → Triple Wrist Twist
export const gestureLabel = (g) =>
  g ? g.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '-'

export function formatTime(ms) {
  if (!ms) return '-'
  return new Date(ms).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  })
}

export const formatClock = (ms) =>
  new Date(ms).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone,
  })

export function timeAgo(ms) {
  if (!ms) return '-'
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000))
  if (s < 60) return `${s} detik lalu`
  if (s < 3600) return `${Math.floor(s / 60)} menit lalu`
  if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`
  return `${Math.floor(s / 86400)} hari lalu`
}

export const formatBpm = (bpm, valid) => (valid && bpm > 0 ? `${bpm}` : '—')

export const EVENT_STATUS_LABEL = {
  triggered: 'Terpicu',
  acknowledged: 'Ditanggapi',
  resolved: 'Selesai',
  false_alarm: 'Alarm palsu',
}

export const USER_STATUS_LABEL = {
  active: 'Aktif',
  inactive: 'Nonaktif',
  pending: 'Menunggu persetujuan',
}

// Tindakan penanggap saat menanggapi SOS
export const RESPONSE_ACTIONS = {
  contact: { label: 'Menghubungi pemakai', hint: 'Menelepon atau mengirim pesan ke pemakai / keluarga.' },
  on_the_way: { label: 'Menuju lokasi', hint: 'Sedang berangkat ke tempat pemakai.' },
  false_alarm: { label: 'Alarm palsu', hint: 'SOS tidak disengaja. Kejadian langsung ditutup.' },
}
