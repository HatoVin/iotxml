import { Database, Wifi, WifiOff } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from 'cn'
import { isFresh } from '../../components/connect/connection'
import { useData } from '../../context/useData'
import { useNow } from '../../hooks/useNow'
import { formatTime, timeAgo } from '../../utils/format'
import { accuracyLabel, validLocation } from '../../utils/location'

const FIREBASE = {
  demo: {
    label: 'Mode demo',
    className: 'bg-high-soft text-high',
    hint: 'Data contoh dari simulator. Isi .env dan set VITE_DATA_MODE=firebase untuk membaca gelang asli.',
  },
  connecting: { label: 'Menghubungkan…', className: 'bg-muted text-muted-foreground', hint: 'Menunggu data pertama dari Firebase.' },
  connected: {
    label: 'Terhubung',
    className: 'bg-ok-soft text-ok',
    hint: 'Membaca data gelang, SOS, dan akun; menulis tanggapan SOS, perintah Cari gelang, dan data akun.',
  },
  error: { label: 'Gagal', className: 'bg-crit-soft text-crit', hint: 'Periksa konfigurasi .env dan aturan Firebase.' },
}

// Status Koneksi: apakah dashboard tersambung ke Firebase, dan gelang mana yang masih mengirim data.
export default function ConnectionStatusPage() {
  const now = useNow()
  const { connection, connectionError, deviceIds, devices, wearerOf } = useData()
  const fb = FIREBASE[connection] || FIREBASE.demo
  const online = deviceIds.filter((id) => isFresh(devices[id], now)).length

  return (
    <div className="grid gap-4">
      <section aria-labelledby="fb-title" className="flex flex-wrap items-start gap-3 rounded-xl border bg-card p-5">
        <span className="grid size-10 place-items-center rounded-lg bg-muted">
          <Database size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="fb-title" className="font-medium">
              Firebase Realtime Database
            </h2>
            <span data-connection={connection} className={cn('rounded-md px-2 py-0.5 text-xs font-medium', fb.className)}>
              {fb.label}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            {fb.hint}
            {connection === 'error' && connectionError ? ` (${connectionError})` : ''}
          </p>
        </div>
      </section>

      <section aria-labelledby="dev-title" className="grid gap-3 rounded-xl border bg-card p-5">
        <div>
          <h2 id="dev-title" className="font-medium">
            Gelang
          </h2>
          <p className="text-sm text-muted-foreground">
            {online} dari {deviceIds.length} gelang mengirim data dalam 15 detik terakhir.
          </p>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Gelang</TableHead>
              <TableHead>Koneksi</TableHead>
              <TableHead>Terakhir terlihat</TableHead>
              <TableHead>Lokasi terakhir</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deviceIds.map((id) => {
              const d = devices[id]
              const fresh = isFresh(d, now)
              const loc = validLocation(d?.location)
              const Icon = fresh ? Wifi : WifiOff
              return (
                <TableRow key={id} data-device={id}>
                  <TableCell>
                    <Link to={`/admin/gelang/${id}`} className="font-medium hover:underline">
                      {wearerOf(id)}
                    </Link>
                    <span className="block font-mono text-xs text-muted-foreground">{id}</span>
                  </TableCell>
                  <TableCell>
                    <span className={cn('inline-flex items-center gap-1.5 text-sm', fresh ? 'text-ok' : 'text-muted-foreground')}>
                      <Icon size={14} aria-hidden="true" /> {fresh ? 'Terhubung' : 'Tidak terhubung'}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">
                    {d?.last_seen_ms ? (
                      <>
                        {timeAgo(d.last_seen_ms)}
                        <span className="block text-xs text-muted-foreground">{formatTime(d.last_seen_ms)}</span>
                      </>
                    ) : (
                      <span className="text-muted-foreground">Belum pernah</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm">
                    {loc ? (
                      <Link to={`/admin/peta?gelang=${id}`} className="underline-offset-4 hover:underline">
                        {loc.fix_ms ? timeAgo(loc.fix_ms) : 'Waktu tidak diketahui'}
                        <span className="block text-xs text-muted-foreground">{accuracyLabel(loc)}</span>
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">Belum pernah</span>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </section>
    </div>
  )
}
