import { cn } from 'cn'
import { useData } from '../context/useData'

const STATES = {
  demo: { label: 'Mode demo', dot: 'bg-high', hint: 'Data contoh dengan simulator; tidak tersambung ke gelang asli.' },
  connecting: { label: 'Menghubungkan…', dot: 'bg-offline', hint: 'Menunggu data pertama dari Firebase.' },
  connected: { label: 'Terhubung ke Firebase', dot: 'bg-ok', hint: 'Membaca data gelang dari Firebase (hanya baca).' },
  error: { label: 'Firebase gagal', dot: 'bg-crit', hint: 'Tidak bisa membaca Firebase.' },
}

// Label sumber data di header: mode demo atau status koneksi Firebase.
export default function ModeBadge({ className }) {
  const { connection, connectionError } = useData()
  const s = STATES[connection] || STATES.demo
  return (
    <span
      title={connectionError ? `${s.hint} ${connectionError}` : s.hint}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap',
        className,
      )}
    >
      <span className={cn('size-2 rounded-full', s.dot)} aria-hidden="true" />
      {s.label}
    </span>
  )
}
