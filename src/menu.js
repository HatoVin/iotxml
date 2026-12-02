import {
  Compass,
  HeartPulse,
  LayoutGrid,
  LifeBuoy,
  MessagesSquare,
  ScrollText,
  Settings,
  Siren,
  Users,
  Watch,
} from 'lucide-react'

// Halaman satu gelang (dipakai penanggap dan detail gelang di admin).
export const MENU = [
  { icon: LayoutGrid, label: 'Dashboard', to: '/' },
  { icon: HeartPulse, label: 'Detak jantung', to: '/detak-jantung' },
  { icon: Siren, label: 'Riwayat SOS', to: '/riwayat-sos' },
  { icon: Compass, label: 'Orientasi', to: '/orientasi' },
  { icon: Watch, label: 'Perangkat', to: '/perangkat' },
]

const page = (to) => MENU.find((m) => m.to === to)

// Grup sidebar penanggap. Detak jantung & orientasi kini ada di tab Analitik Dashboard,
// info perangkat di Gelang Saya.
export const CAREGIVER_GROUPS = [
  {
    label: 'Umum',
    items: [
      page('/'),
      page('/riwayat-sos'),
      { icon: Watch, label: 'Gelang Saya', to: '/gelang-saya', nested: true },
      { icon: MessagesSquare, label: 'Pesan', to: '/pesan' },
    ],
  },
  {
    label: 'Lainnya',
    items: [
      { icon: Settings, label: 'Pengaturan', to: '/pengaturan', nested: true },
      { icon: LifeBuoy, label: 'Pusat Bantuan', to: '/bantuan' },
    ],
  },
]

export const ADMIN_MENU = [
  { icon: LayoutGrid, label: 'Ringkasan', to: '/admin' },
  { icon: ScrollText, label: 'Log SOS', to: '/admin/sos' },
  { icon: Watch, label: 'Perangkat', to: '/admin/perangkat' },
  { icon: Users, label: 'Pengguna', to: '/admin/pengguna' },
]

export const ADMIN_GROUPS = [
  { label: 'Umum', items: ADMIN_MENU },
  {
    label: 'Lainnya',
    items: [
      { icon: Settings, label: 'Pengaturan', to: '/admin/pengaturan', nested: true },
      { icon: LifeBuoy, label: 'Pusat Bantuan', to: '/admin/bantuan' },
    ],
  },
]

export const flatItems = (groups) => groups.flatMap((g) => g.items)

// Menu yang aktif untuk path ini; nested = sub-halamannya (mis. /pengaturan/profil) ikut aktif.
export const itemOf = (groups, pathname) =>
  flatItems(groups).find((m) => pathname === m.to || (m.nested && pathname.startsWith(m.to + '/')))
