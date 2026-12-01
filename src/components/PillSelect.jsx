import { ChevronDown } from 'lucide-react'

// Dropdown gelap kecil untuk filter. options: [[value, label], ...]
export default function PillSelect({ label, value, onChange, options }) {
  return (
    <span className="relative inline-flex shrink-0 items-center">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer appearance-none rounded-lg bg-forest-950 py-1.5 pr-8 pl-3 text-xs font-medium text-white"
      >
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-2.5 text-white" />
    </span>
  )
}
