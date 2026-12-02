import { ArrowLeft, Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { cn } from 'cn'
import ThemeToggle from './ThemeToggle'

// Sidebar shadcn menyimpan status ciut di cookie; dibaca lagi di sini saat halaman dibuka.
const sidebarOpen = () => !document.cookie.includes('sidebar_state=false')

// Bingkai halaman untuk kedua peran: sidebar + header + isi.
export default function AppShell({ sidebar, title, subtitle, backTo, bellTo, pending, fixed, children }) {
  return (
    <SidebarProvider defaultOpen={sidebarOpen()}>
      {sidebar}

      <SidebarInset className="min-w-0 lg:h-[calc(100svh-1rem)] lg:overflow-hidden">
        <header className="flex min-h-16 shrink-0 items-center gap-2 border-b px-4 py-2 sm:h-16 sm:py-0">
          <SidebarTrigger
            className="-ml-1 cursor-pointer"
            aria-label="Buka atau ciutkan menu"
            title="Buka atau ciutkan menu (Ctrl+B)"
          />
          <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-4" />
          {backTo && (
            <Button asChild variant="ghost" size="icon-sm">
              <Link to={backTo} aria-label="Kembali">
                <ArrowLeft />
              </Link>
            </Button>
          )}
          <div className="min-w-0 leading-tight">
            <h1 className="truncate text-xl font-bold tracking-tight">{title}</h1>
            {subtitle && <p className="text-xs text-muted-foreground sm:truncate sm:text-sm">{subtitle}</p>}
          </div>
          <ThemeToggle className="ml-auto cursor-pointer" />
          <Button asChild variant="outline" size="icon" className="relative shadow-none">
            <Link to={bellTo} aria-label={`${pending} SOS belum ditanggapi`}>
              <Bell />
              {pending > 0 && (
                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-crit-solid" />
              )}
            </Link>
          </Button>
        </header>

        {/* fixed = tidak bisa di-scroll, kecuali layar terlalu pendek (mis. zoom besar). */}
        <div
          data-content
          className={cn(
            'min-h-0 flex-1 p-3 sm:p-4',
            fixed
              ? 'lg:overflow-hidden lg:[@media(max-height:560px)]:overflow-y-auto'
              : 'lg:overflow-y-auto',
          )}
        >
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
