import { Compass, HeartPulse, LayoutGrid, Siren, Watch } from 'lucide-react'

// Daftar halaman; dipakai sidebar dan judul header.
export const MENU = [
  { icon: LayoutGrid, label: 'Dashboard', to: '/' },
  { icon: HeartPulse, label: 'Detak jantung', to: '/detak-jantung' },
  { icon: Siren, label: 'Riwayat SOS', to: '/riwayat-sos' },
  { icon: Compass, label: 'Orientasi', to: '/orientasi' },
  { icon: Watch, label: 'Perangkat', to: '/perangkat' },
]
