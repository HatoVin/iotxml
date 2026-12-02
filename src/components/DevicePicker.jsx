import { ChevronsUpDown, Watch } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar'
import { useData } from '../context/useData'

// Gelang yang sedang dipantau penanggap; menjadi pilihan bila gelangnya lebih dari satu.
export default function DevicePicker({ deviceIds, selected, onSelect }) {
  const { devices, wearerOf } = useData()
  const { isMobile, setOpenMobile } = useSidebar()
  if (!selected) return null

  const many = deviceIds.length > 1
  const online = devices[selected].status === 'ONLINE'
  const content = (
    <>
      <span className="relative grid size-8 shrink-0 place-items-center rounded-md border bg-background">
        <Watch className="size-4" />
        <span
          title={online ? 'Online' : 'Offline'}
          className={`absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-sidebar ${
            online ? 'bg-ring' : 'bg-offline'
          }`}
        />
      </span>
      <span className="grid flex-1 text-left leading-tight">
        <span className="truncate font-medium">{wearerOf(selected)}</span>
        <span className="truncate text-xs text-muted-foreground">{selected}</span>
      </span>
      {many && <ChevronsUpDown className="ml-auto size-4" />}
    </>
  )

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        {many ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton size="lg" aria-label="Pilih gelang">
                {content}
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent side={isMobile ? 'bottom' : 'right'} align="start" className="w-56">
              <DropdownMenuLabel>Gelang yang dipantau</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={selected}
                onValueChange={(id) => {
                  onSelect(id)
                  setOpenMobile(false)
                }}
              >
                {deviceIds.map((id) => (
                  <DropdownMenuRadioItem key={id} value={id}>
                    {wearerOf(id)}, {id}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <SidebarMenuButton asChild size="lg" tooltip={`${wearerOf(selected)}, ${selected}`}>
            <div>{content}</div>
          </SidebarMenuButton>
        )}
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
