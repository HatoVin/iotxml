// Menentukan keadaan tile Status SOS.
// tone: netral (belum ada data / offline) | hijau | amber | merah
export function sosState(device, pending) {
  if (!device) return { label: 'Belum ada data', tone: 'neutral', active: false }
  if (device.stale) return { label: 'Data Kedaluwarsa', tone: 'neutral', active: false, stale: true}
  if (device.sos_active) {
    return {
      label: 'SOS aktif',
      tone: device.urgency === 'CRITICAL' ? 'crit' : 'high',
      active: true,
    }
  }
  const elevated = device.urgency === 'HIGH' || device.urgency === 'CRITICAL'
  if (pending > 0 || elevated) return { label: 'Perlu perhatian', tone: 'high', active: false }
  // Offline: kondisi terkini tidak terbaca, jadi jangan ditampilkan sebagai aman.
  if (device.status !== 'ONLINE') return { label: 'Tidak diketahui', tone: 'neutral', active: false }
  return { label: 'Aman', tone: 'ok', active: false }
}

// Permukaan kartu: netral saat aman, tint amber saat perlu perhatian, warna penuh saat SOS aktif.
export function cardTone({ tone, active }) {
  if (active) {
    return { solid: true, className: `border-transparent ${tone === 'crit' ? 'bg-crit-solid' : 'bg-high-solid'}` }
  }
  if (tone === 'high') return { solid: false, className: 'border-high/30 bg-high-soft' }
  return { solid: false, className: tone === 'neutral' ? 'bg-offline-soft' : '' }
}

// Kejadian gestur terbaru; waktu inferensi tidak ada di devices/.
export const lastGesture = (events) =>
  events.find((e) => e.trigger_source === 'gesture' && e.inference_ms != null)

export const lastInferenceMs = (events) => lastGesture(events)?.inference_ms

// Status kejadian SOS. Data Firebase belum punya field status, jadi diturunkan dari acknowledged.
// triggered (Terpicu) | acknowledged (Ditanggapi) | resolved (Selesai) | false_alarm (Alarm palsu)
export const eventStatus = (e) => e.status || (e.acknowledged ? 'acknowledged' : 'triggered')

// Kejadian masih terbuka (alarm belum boleh padam) selama belum selesai atau alarm palsu.
export const isEventOpen = (e) => ['triggered', 'acknowledged'].includes(eventStatus(e))

// Daftar gangguan sensor saat perangkat ONLINE (BPM atau IMU tidak valid).
export function sensorFaults(device) {
  if (!device || device.status !== 'ONLINE' || device.stale) return []
  const faults = []
  if (device.bpm_valid === false) {
    faults.push({
      key: 'bpm',
      sensor: 'Sensor Detak Jantung (MAX30102)',
      detail: 'Pembacaan BPM tidak valid — periksa posisi sensor pada pergelangan.',
    })
  }
  if (device.imu_valid === false) {
    faults.push({
      key: 'imu',
      sensor: 'Sensor IMU (GY-87 / MPU6050)',
      detail: 'Pembacaan orientasi/gestur tidak valid — deteksi gestur SOS mungkin terganggu.',
    })
  }
  return faults
}
