import { Link } from 'react-router-dom'

// Kerangka tile di halaman utama: ikon + label, isi, satu baris status.
// Link menutupi seluruh tile; tombol di dalam tile memakai `relative z-10`.
export default function Tile({
  to,
  icon: Icon,
  label,
  status,
  statusTone = 'text-muted',
  surface = 'bg-white',
  dark = false,
  className = '',
  children,
}) {
  const soft = dark ? 'text-white' : 'text-muted'

  return (
    <section
      data-tile={label}
      className={`group relative flex min-h-36 min-w-0 flex-col justify-between gap-2 rounded-2xl p-4 transition-shadow hover:shadow-lg hover:shadow-forest-900/15 lg:min-h-0 ${surface} ${
        dark ? 'text-white' : ''
      } ${className}`}
    >
      <div className={`flex items-center gap-2 text-sm ${soft}`}>
        {Icon && <Icon size={16} className="shrink-0" />}
        <h2 className="truncate">{label}</h2>
      </div>

      {children}

      <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
        <p className={`truncate text-sm ${dark ? 'text-white' : statusTone}`}>{status}</p>
        <Link
          to={to}
          aria-label={`Lihat detail ${label}`}
          className={`shrink-0 text-xs after:absolute after:inset-0 after:rounded-2xl group-hover:underline ${soft}`}
        >
          Lihat detail →
        </Link>
      </div>
    </section>
  )
}

// Angka besar di tengah tile.
export function TileValue({ children, unit }) {
  return (
    <p className="text-3xl leading-none font-medium tracking-tight whitespace-nowrap">
      {children}
      {unit && <span className="ml-1 text-base text-muted">{unit}</span>}
    </p>
  )
}
