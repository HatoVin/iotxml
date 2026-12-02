import { useEffect } from 'react'

const EVERY_MS = 3000 // dua nada tiap 3 detik

// Bunyi peringatan Web Audio selama `active` dan suara dinyalakan.
// Browser baru mengizinkan suara setelah pengguna berinteraksi (klik/tombol), jadi
// AudioContext dilanjutkan pada interaksi pertama.
export function useAlarmSound(active, enabled) {
  useEffect(() => {
    if (!active || !enabled) return
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    let ctx
    try {
      ctx = new Ctx()
    } catch {
      return
    }

    const unlock = () => {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    }
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)

    const beep = () => {
      if (ctx.state !== 'running') return
      const t = ctx.currentTime
      for (const [offset, freq] of [
        [0, 880],
        [0.22, 660],
      ]) {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = freq
        gain.gain.setValueAtTime(0.0001, t + offset)
        gain.gain.exponentialRampToValueAtTime(0.2, t + offset + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.18)
        osc.connect(gain).connect(ctx.destination)
        osc.start(t + offset)
        osc.stop(t + offset + 0.2)
      }
    }
    unlock()
    beep()
    const timer = setInterval(beep, EVERY_MS)

    return () => {
      clearInterval(timer)
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
      ctx.close().catch(() => {})
    }
  }, [active, enabled])
}
