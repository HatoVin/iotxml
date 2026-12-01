import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import PillSelect from './PillSelect'
import { BPM_HIGH, BPM_LOW, formatClock, isBpmOut } from '../utils/format'

const COLOR = { normal: '#5a7863', out: '#d92d3a', active: '#26313a', axis: '#5a6872' }

// Satu batang BPM: hijau normal, merah di luar batas, gelap saat disorot.
function BpmBar({ x, y, width, height, payload, isActive }) {
  const fill = isActive ? COLOR.active : isBpmOut(payload.bpm) ? COLOR.out : COLOR.normal
  const r = Math.min(3, width / 2)
  return (
    <path
      d={`M${x},${y + height} V${y + r} Q${x},${y} ${x + r},${y} H${x + width - r} Q${x + width},${y} ${x + width},${y + r} V${y + height} Z`}
      fill={fill}
    />
  )
}

function BpmTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { bpm, t } = payload[0].payload
  return (
    <div className="rounded-lg bg-forest-950 px-3 py-1.5 text-xs text-white">
      <strong className="font-semibold">{bpm} BPM</strong>
      <span className="ml-2 text-fog">{formatClock(t)}</span>
    </div>
  )
}

// Riwayat BPM, dikumpulkan di client dari update devices/<id>.
export default function BpmChart({ data }) {
  const [range, setRange] = useState('30')
  const shown = data.slice(-Number(range))

  return (
    <section id="detak" className="flex h-full flex-col rounded-2xl bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-medium">Riwayat detak jantung</h2>
        <div className="flex items-center gap-4 text-xs text-muted">
          <Legend color={COLOR.normal} text={`Normal ${BPM_LOW}–${BPM_HIGH}`} />
          <Legend color={COLOR.out} text="Di luar batas" />
          <PillSelect
            label="Jumlah data"
            value={range}
            onChange={setRange}
            options={[
              ['15', '15 data'],
              ['30', '30 data'],
              ['60', '60 data'],
            ]}
          />
        </div>
      </div>

      <BpmStats values={shown.map((p) => p.bpm)} />

      {shown.length === 0 ? (
        <p className="grid min-h-64 flex-1 place-items-center text-sm text-muted">
          Menunggu data BPM dari gelang.
        </p>
      ) : (
        <div className="h-64 lg:h-auto lg:min-h-64 lg:flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={shown} barCategoryGap="30%" margin={{ top: 8, right: 24, left: -22, bottom: 0 }}>
              <CartesianGrid stroke="#dfe6d6" vertical={false} />
              <XAxis
                dataKey="t"
                tickFormatter={formatClock}
                tick={{ fill: COLOR.axis, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                minTickGap={48}
              />
              <YAxis
                domain={[0, (max) => Math.max(140, max + 10)]}
                ticks={[0, BPM_LOW, BPM_HIGH, 140]}
                tick={{ fill: COLOR.axis, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<BpmTooltip />} cursor={{ fill: '#ebf4dd' }} />
              <Bar
                dataKey="bpm"
                maxBarSize={14}
                shape={BpmBar}
                isAnimationActive={false}
              />
              <ReferenceLine y={BPM_HIGH} stroke={COLOR.axis} strokeDasharray="3 4" />
              <ReferenceLine y={BPM_LOW} stroke={COLOR.axis} strokeDasharray="3 4" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}

// Min, maks, dan rata-rata dari data yang sedang tampil.
function BpmStats({ values }) {
  const n = values.length
  const stats = [
    ['Minimum', n ? Math.min(...values) : '--'],
    ['Maksimum', n ? Math.max(...values) : '--'],
    ['Rata-rata', n ? Math.round(values.reduce((a, b) => a + b, 0) / n) : '--'],
  ]
  return (
    <dl className="mb-5 flex flex-wrap gap-x-10 gap-y-3">
      {stats.map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="text-3xl font-medium tracking-tight">
            {value}
            <span className="ml-1 text-base text-muted">BPM</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}

function Legend({ color, text }) {
  return (
    <span className="hidden items-center gap-1.5 sm:flex">
      <span className="size-2 rounded-sm" style={{ background: color }} />
      {text}
    </span>
  )
}
