// Menentukan keadaan tile Status SOS.
// tone: netral (belum ada data / offline) | hijau | amber | merah
export function sosState(device, pending) {
  if (!device) return { label: 'Belum ada data', tone: 'neutral', active: false }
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
