// Menentukan keadaan tile Status SOS.
// tone: netral (belum ada data) | hijau | amber | merah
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
  return { label: 'Aman', tone: 'ok', active: false }
}

// Waktu inferensi tidak ada di devices/, jadi diambil dari kejadian gestur terbaru.
export const lastInferenceMs = (events) =>
  events.find((e) => e.trigger_source === 'gesture' && e.inference_ms != null)?.inference_ms
