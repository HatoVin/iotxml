import { LayoutGrid, List, Rows2, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from 'cn'

const LAYOUTS = [
  { value: 'row', label: 'Lebar', icon: Rows2 },
  { value: 'grid', label: 'Kotak', icon: LayoutGrid },
  { value: 'list', label: 'Ringkas', icon: List },
]

const PARTS = [
  { key: 'chart', label: 'Grafik detak jantung' },
  { key: 'info', label: 'Baterai dan koneksi' },
  { key: 'map', label: 'Peta lokasi' },
]

// Pilihan tampilan Gelang Saya. view: { layout, chart, info, map }; onChange(sebagian view).
export default function DeviceViewOptions({ view, onChange }) {
  return (
    <div className="flex items-center gap-2">
      {view.layout === 'row' && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="cursor-pointer" aria-label="Isi kartu">
              <SlidersHorizontal /> <span className="hidden sm:inline">Isi kartu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>Tampilkan di kartu</DropdownMenuLabel>
            {PARTS.map(({ key, label }) => (
              <DropdownMenuCheckboxItem
                key={key}
                checked={view[key]}
                onCheckedChange={(on) => onChange({ [key]: on })}
                onSelect={(e) => e.preventDefault()}
              >
                {label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <div role="group" aria-label="Tampilan daftar gelang" className="flex rounded-lg border bg-card p-0.5">
        {LAYOUTS.map(({ value, label, icon: Icon }) => {
          const on = view.layout === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={on}
              aria-label={label}
              title={label}
              onClick={() => onChange({ layout: value })}
              className={cn(
                'flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                on ? 'bg-primary font-medium text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Icon size={15} aria-hidden="true" />
              <span className="hidden md:inline">{label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
