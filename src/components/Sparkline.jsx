const W = 100
const H = 32
const MIN_SPAN = 30 // rentang minimum, supaya naik-turun kecil tidak terlihat dramatis

// Garis tren kecil tanpa sumbu, menampilkan 30 nilai terakhir.
export default function Sparkline({ values, className = '' }) {
  const data = values.slice(-30)
  if (data.length < 2) return null

  const lo = Math.min(...data)
  const hi = Math.max(...data)
  const span = Math.max(hi - lo, MIN_SPAN)
  const min = (lo + hi - span) / 2
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * W},${H - 2 - ((v - min) / span) * (H - 4)}`)
    .join(' ')

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={`h-8 text-leaf ${className}`}
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
