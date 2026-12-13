import { ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatTime, timeAgo } from '../../utils/format'
import { accuracyLabel, coords, googleMapsUrl, sourceLabel } from '../../utils/location'

// Rincian satu titik lokasi: waktu, akurasi, sumber, koordinat.
export function LocationFields({ location: loc }) {
  const rows = [
    ['Diambil', loc.fix_ms ? timeAgo(loc.fix_ms) : 'Tidak diketahui'],
    ['Waktu', formatTime(loc.fix_ms)],
    ['Akurasi', accuracyLabel(loc)],
    ['Sumber', sourceLabel(loc)],
    ['Koordinat', coords(loc)],
  ]
  return (
    <dl className="grid gap-1.5 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3">
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="text-right font-medium tabular-nums">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function GoogleMapsButton({ location }) {
  return (
    <Button asChild variant="outline" className="w-full">
      <a href={googleMapsUrl(location)} target="_blank" rel="noreferrer">
        <ExternalLink /> Buka di Google Maps
      </a>
    </Button>
  )
}
