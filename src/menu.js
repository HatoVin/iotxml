import {
  Compass,
  HeartPulse,
  LayoutGrid,
  ScrollText,
  Siren,
  Users,
  Watch,
} from 'lucide-react'

// Daftar halaman; dipakai sidebar dan judul header.
export const MENU = [
  { icon: LayoutGrid, label: 'Dashboard', to: '/' },
  { icon: HeartPulse, label: 'Detak jantung', to: '/detak-jantung' },
  { icon: Siren, label: 'Riwayat SOS', to: '/riwayat-sos' },
  { icon: Compass, label: 'Orientasi', to: '/orientasi' },
  { icon: Watch, label: 'Perangkat', to: '/perangkat' },
]

export const ADMIN_MENU = [
  { icon: LayoutGrid, label: 'Ringkasan', to: '/admin' },
  { icon: ScrollText, label: 'Log SOS', to: '/admin/sos' },
  { icon: Watch, label: 'Perangkat', to: '/admin/perangkat' },
  { icon: Users, label: 'Pengguna', to: '/admin/pengguna' },
]
