import { compassLabel } from '../utils/format'

const TICKS = Array.from({ length: 72 }, (_, i) => i * 5)
const POINTS = [
  ['U', 100, 41],
  ['T', 160, 105],
  ['S', 100, 168],
  ['B', 40, 105],
]

const deg = (v) => (v == null ? '--' : `${Math.round(v)}°`)

// Arah hadap dan kemiringan gelang dari IMU GY-87.
export default function CompassCard({ device }) {
  const heading = device.heading_deg ?? 0

  return (
    <section
      id="orientasi"
      className="flex h-full flex-col rounded-2xl bg-linear-to-b from-forest-900 to-forest-950 p-5 text-white"
    >
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-medium">Orientasi gelang</h2>
        <p className="text-sm text-lime">{compassLabel(device.compass_dir)}</p>
      </div>

      <svg
        viewBox="0 0 200 200"
        className="mx-auto my-4 w-full max-w-[min(26rem,52vh)]"
        role="img"
        aria-label={`Kompas menghadap ${Math.round(heading)} derajat`}
      >
        {TICKS.map((a) => (
          <line
            key={a}
            x1="100"
            x2="100"
            y1="8"
            y2={a % 30 === 0 ? 20 : 14}
            stroke={a % 30 === 0 ? '#b9cbb4' : '#71836f'}
            strokeWidth="1.5"
            transform={`rotate(${a} 100 100)`}
          />
        ))}
        {POINTS.map(([t, x, y]) => (
          <text key={t} x={x} y={y} fill="#b9cbb4" fontSize="13" textAnchor="middle">
            {t}
          </text>
        ))}
        {/* Jarum mengikuti heading; nilai di tengah tetap tegak */}
        <path d="M100 5 L107 24 L100 20 L93 24 Z" fill="#ebf4dd" transform={`rotate(${heading} 100 100)`} />
        <text x="100" y="111" fill="#fff" fontSize="34" fontWeight="500" textAnchor="middle">
          {deg(device.heading_deg)}
        </text>
      </svg>

      <dl className="mt-auto grid gap-2 text-sm sm:grid-cols-3">
        <div className="rounded-xl bg-white/6 px-3 py-2">
          <dt className="text-xs text-fog">Heading</dt>
          <dd className="font-medium tabular-nums">{deg(device.heading_deg)}</dd>
        </div>
        <Tilt label="Roll" value={device.roll_deg} />
        <Tilt label="Pitch" value={device.pitch_deg} />
      </dl>
    </section>
  )
}

// Garis kecil ikut miring sesuai sudut.
function Tilt({ label, value }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-white/6 px-3 py-2">
      <div>
        <dt className="text-xs text-fog">{label}</dt>
        <dd className="font-medium tabular-nums">{deg(value)}</dd>
      </div>
      <span className="h-0.5 w-7 bg-lime" style={{ transform: `rotate(${value ?? 0}deg)` }} />
    </div>
  )
}
