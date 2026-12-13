import { Bell, Palette, ServerCog, UserRound } from 'lucide-react'
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from 'cn'
import ErrorPage from '../../components/ErrorPage'
import { useAuth } from '../../context/useAuth'
import AppearanceSettings from './AppearanceSettings'
import NotificationSettings from './NotificationSettings'
import ProfileSettings from './ProfileSettings'
import SystemSettings from './SystemSettings'

const NAV = [
  { to: 'profil', label: 'Profil', icon: UserRound },
  { to: 'tampilan', label: 'Tampilan', icon: Palette },
  { to: 'notifikasi', label: 'Notifikasi', icon: Bell },
  { to: 'sistem', label: 'Sistem', icon: ServerCog, admin: true },
]

// /pengaturan (penanggap) dan /admin/pengaturan: menu samping + sub-halaman.
// base: '/pengaturan' atau '/admin/pengaturan'.
export default function SettingsLayout({ base }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const admin = user.role === 'admin'
  const items = NAV.filter((n) => admin || !n.admin)
  const current = pathname.slice(base.length + 1).split('/')[0]

  return (
    <div className="grid gap-4 lg:grid-cols-[13rem_minmax(0,42rem)] lg:gap-8">
      <nav aria-label="Menu pengaturan">
        {/* HP: menu jadi pilihan tarik-turun */}
        <Select value={items.some((n) => n.to === current) ? current : ''} onValueChange={(to) => navigate(`${base}/${to}`)}>
          <SelectTrigger className="w-full lg:hidden" aria-label="Pilih halaman pengaturan">
            <SelectValue placeholder="Pilih halaman" />
          </SelectTrigger>
          <SelectContent>
            {items.map(({ to, label, icon: Icon }) => (
              <SelectItem key={to} value={to}>
                <Icon /> {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <ul className="hidden gap-1 lg:grid">
          {items.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={`${base}/${to}`}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent',
                    isActive ? 'bg-accent font-medium' : 'text-muted-foreground hover:text-foreground',
                  )
                }
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0 rounded-xl border bg-card p-4 sm:p-6">
        <Routes>
          <Route index element={<Navigate to={`${base}/profil`} replace />} />
          <Route path="profil" element={<ProfileSettings />} />
          <Route path="akun" element={<Navigate to={`${base}/profil`} replace />} />
          <Route path="tampilan" element={<AppearanceSettings />} />
          <Route path="notifikasi" element={<NotificationSettings />} />
          <Route path="sistem" element={admin ? <SystemSettings /> : <ErrorPage code={403} embedded />} />
          <Route path="*" element={<ErrorPage code={404} embedded />} />
        </Routes>
      </div>
    </div>
  )
}
