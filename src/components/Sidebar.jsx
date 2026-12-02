import { LogOut, UserRound, Watch } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import {
  Sidebar as SidebarRoot,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { useAuth } from '../context/useAuth'

// Menu aktif; detail gelang (/admin/gelang/...) dihitung bagian dari Ringkasan admin.
const isActive = (to, pathname) =>
  pathname === to || (to === '/admin' && pathname.startsWith('/admin/gelang/'))

// Menu samping kedua peran: bisa diciutkan jadi ikon; di HP menjadi panel geser.
// children: blok di bawah logo, misalnya gelang yang sedang dipantau.
export default function Sidebar({ menu, badgeTo, pending, children }) {
  const { user, signOut } = useAuth()
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()
  const admin = user.role === 'admin'

  return (
    <SidebarRoot collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" tooltip={admin ? 'Smart SOS, Admin' : 'Smart SOS'}>
              <Link to={menu[0].to} onClick={() => setOpenMobile(false)}>
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
                  <Watch className="size-4" />
                </span>
                <span className="flex items-center gap-2 text-base font-semibold">
                  Smart SOS
                  {admin && <Badge>Admin</Badge>}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        {children}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigasi</SidebarGroupLabel>
          <SidebarGroupContent>
            <nav>
              <SidebarMenu>
                {menu.map((item) => (
                  <MenuItem
                    key={item.to}
                    {...item}
                    active={isActive(item.to, pathname)}
                    count={item.to === badgeTo ? pending : 0}
                    onClick={() => setOpenMobile(false)}
                  />
                ))}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" tooltip={`${user.name}, data contoh`}>
              <div>
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted">
                  <UserRound className="size-4" />
                </span>
                <span className="grid flex-1 leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-xs text-muted-foreground">Data contoh</span>
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton type="button" tooltip="Keluar" onClick={signOut} className="cursor-pointer">
              <LogOut />
              <span>Keluar</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </SidebarRoot>
  )
}

function MenuItem({ icon: Icon, label, to, active, count, onClick }) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={active}
        tooltip={count > 0 ? `${label}, ${count} belum ditanggapi` : label}
      >
        <Link to={to} aria-current={active ? 'page' : undefined} onClick={onClick}>
          <Icon />
          <span>{label}</span>
        </Link>
      </SidebarMenuButton>
      {count > 0 && (
        <>
          <SidebarMenuBadge className="bg-crit-solid text-white peer-hover/menu-button:text-white peer-data-[active=true]/menu-button:text-white">
            {count}
          </SidebarMenuBadge>
          {/* Pengganti angka saat sidebar diciutkan */}
          <span className="pointer-events-none absolute top-1 right-1 hidden size-2 rounded-full bg-crit-solid group-data-[collapsible=icon]:block" />
        </>
      )}
    </SidebarMenuItem>
  )
}
