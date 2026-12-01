import { Watch } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { MENU } from '../menu'

// Menu samping (di layar kecil menjadi baris menu horizontal).
export default function Sidebar({ deviceId, online, pending, usingDummy }) {
  return (
    <aside className="flex min-w-0 shrink-0 flex-col text-white lg:w-56 lg:py-3">
      <div className="flex items-center gap-2.5 px-3 py-3 lg:border-b lg:border-white/10 lg:pb-5">
        <Watch size={22} className="text-lime" />
        <span className="text-lg font-semibold tracking-tight">Smart SOS</span>
      </div>

      <div className="mx-1 hidden items-center gap-3 rounded-xl bg-white/5 p-2.5 lg:mt-5 lg:flex">
        <span className="grid size-9 place-items-center rounded-lg bg-linear-to-br from-lime to-sage text-forest-950">
          <Watch size={18} />
        </span>
        <div className="min-w-0">
          <p className="text-xs text-fog">Perangkat</p>
          <p className="truncate text-sm font-medium">{deviceId}</p>
        </div>
        <span
          title={online ? 'Online' : 'Offline'}
          className={`ml-auto size-2 shrink-0 rounded-full ${online ? 'bg-sage' : 'border border-fog'}`}
        />
      </div>

      <nav className="flex gap-1 overflow-x-auto px-1 pb-1 lg:mt-6 lg:flex-col">
        <p className="mb-2 hidden px-2 text-xs text-fog lg:block">Navigasi</p>
        {MENU.map(({ icon: Icon, label, to }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-3 rounded-xl p-1.5 pr-3 text-sm transition-colors hover:bg-white/10 ${
                isActive ? 'bg-white/12 font-medium' : 'text-white/80'
              }`
            }
          >
            <span className="grid size-8 place-items-center rounded-lg bg-white/8">
              <Icon size={16} />
            </span>
            {label}
            {to === '/riwayat-sos' && pending > 0 && (
              <span className="ml-auto rounded-full bg-lime px-2 text-xs font-semibold tabular-nums text-forest-950">
                {pending}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto hidden px-3 text-sm lg:block">
        <p className="text-xs text-fog">Sumber data</p>
        <p className="mt-0.5 font-medium">{usingDummy ? 'Data contoh' : 'Firebase'}</p>
      </div>
    </aside>
  )
}
