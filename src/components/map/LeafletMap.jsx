import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Server peta bisa diganti lewat .env (mis. bila kuota OSM tidak cukup).
const TILE_URL = import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION =
  import.meta.env.VITE_MAP_ATTRIBUTION ||
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>'

const TONE = { crit: 'bg-crit-solid', high: 'bg-high-solid', neutral: 'bg-offline', ok: 'bg-primary' }
const ZOOM = 16

function icon({ tone, text, active }) {
  const el = document.createElement('span')
  el.className = `map-pin ${TONE[tone] || TONE.ok} ${active ? 'map-pin-active' : ''}`
  el.textContent = text
  return L.divIcon({ html: el, className: '', iconSize: [32, 32], iconAnchor: [16, 16] })
}

// Peta Leaflet. points: [{ id, lat, lng, accuracy_m, tone, text (di dalam pin), label }].
// selected: titik yang disorot dan dipusatkan. interactive false = peta kecil tanpa geser/zoom.
export default function LeafletMap({ points, selected, onSelect, interactive = true, label }) {
  const box = useRef(null)
  const map = useRef(null)
  const layer = useRef(null)
  const framed = useRef(null)
  const select = useRef(onSelect)
  const [failed, setFailed] = useState(false)
  useEffect(() => void (select.current = onSelect))

  useEffect(() => {
    const m = L.map(box.current, {
      zoomControl: interactive,
      dragging: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
      touchZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
      zoomAnimation: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    })
    m.attributionControl.setPrefix(false)
    const tiles = L.tileLayer(TILE_URL, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(m)
    tiles.on('tileerror', () => setFailed(true))
    tiles.on('tileload', () => setFailed(false))
    map.current = m
    layer.current = L.layerGroup().addTo(m)
    framed.current = null
    const resize = new ResizeObserver(() => m.invalidateSize())
    resize.observe(box.current)
    return () => {
      resize.disconnect()
      m.remove()
    }
  }, [interactive])

  // Bingkai hanya digeser saat pilihan/daftar gelang berubah (atau titik yang dipilih keluar layar),
  // supaya peta tidak meloncat tiap data baru masuk. Dijalankan sebelum titik digambar karena
  // Leaflet butuh posisi peta lebih dulu.
  useEffect(() => {
    if (!points.length) return
    const m = map.current
    const focus = points.find((p) => p.id === selected) || (points.length === 1 ? points[0] : null)
    const key = focus ? focus.id : points.map((p) => p.id).join()
    if (focus) {
      const at = [focus.lat, focus.lng]
      if (framed.current !== key) m.setView(at, framed.current ? Math.max(m.getZoom(), ZOOM) : ZOOM)
      else if (!interactive || !m.getBounds().contains(at)) m.panTo(at)
    } else if (framed.current !== key) {
      m.fitBounds(points.map((p) => [p.lat, p.lng]), { padding: [40, 40], maxZoom: ZOOM })
    }
    framed.current = key
  }, [points, selected, interactive])

  // Titik digambar ulang saat data berubah.
  useEffect(() => {
    layer.current.clearLayers()
    const clickable = interactive && !!select.current
    for (const p of points) {
      const active = p.id === selected
      if (p.accuracy_m > 0 && (active || points.length === 1)) {
        L.circle([p.lat, p.lng], { radius: p.accuracy_m, className: 'map-accuracy', interactive: false }).addTo(layer.current)
      }
      L.marker([p.lat, p.lng], {
        icon: icon({ ...p, active }),
        title: p.label,
        alt: p.label,
        interactive: clickable,
        keyboard: clickable,
        zIndexOffset: active ? 1000 : p.tone === 'crit' ? 500 : 0,
      })
        .on('click', () => select.current?.(p.id))
        .addTo(layer.current)
    }
  }, [points, selected, interactive])

  return (
    <div className="relative isolate h-full min-h-0 w-full overflow-hidden rounded-lg border">
      <div ref={box} role="region" aria-label={label} className="h-full w-full" />
      {failed && (
        <p role="status" className="absolute inset-x-2 top-2 z-[1000] mx-auto w-fit rounded-md bg-card px-3 py-1.5 text-xs shadow">
          Gambar peta tidak bisa dimuat. Titik lokasinya tetap benar.
        </p>
      )}
    </div>
  )
}
