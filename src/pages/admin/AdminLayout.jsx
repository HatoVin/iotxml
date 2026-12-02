import { Route, Routes, useLocation, useParams } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import ErrorPage from '../../components/ErrorPage'
import DeviceSubtitle from '../../components/DeviceSubtitle'
import DeviceView from '../../components/DeviceView'
import Sidebar from '../../components/Sidebar'
import { useData } from '../../context/useData'
import { ADMIN_MENU, MENU } from '../../menu'
import AdminHomePage from './AdminHomePage'
import AdminSosPage from './AdminSosPage'
import AdminDevicesPage from './AdminDevicesPage'
import AdminUsersPage from './AdminUsersPage'

const DETAIL = /^\/admin\/gelang\/([^/]+)(\/[^/]+)?\/?$/

// Judul dan tombol kembali; detail gelang punya dua tingkat (gelang → halamannya).
function describe(pathname, wearerOf, deviceIds) {
  const [, id, sub] = pathname.match(DETAIL) || []
  if (!id) {
    const home = pathname === '/admin'
    const title = ADMIN_MENU.find((m) => m.to === pathname)?.label || (home ? 'Ringkasan' : 'Tidak ditemukan')
    return { title, backTo: home ? null : '/admin', fixed: home }
  }
  if (!deviceIds.includes(id)) return { title: 'Tidak ditemukan', backTo: '/admin' }
  const page = MENU.find((m) => m.to === sub)?.label
  return {
    title: page ? `${page}, ${wearerOf(id)}` : `${wearerOf(id)}, ${id}`,
    subtitle: deviceIds.includes(id) && <DeviceSubtitle deviceId={id} showDevice={false} />,
    backTo: sub ? `/admin/gelang/${id}` : '/admin',
    fixed: !sub,
  }
}

export default function AdminLayout() {
  const { totalPending, wearerOf, deviceIds } = useData()
  const { pathname } = useLocation()

  return (
    <AppShell
      {...describe(pathname, wearerOf, deviceIds)}
      bellTo="/admin/sos"
      pending={totalPending}
      sidebar={<Sidebar menu={ADMIN_MENU} badgeTo="/admin/sos" pending={totalPending} />}
    >
      <Routes>
        <Route index element={<AdminHomePage />} />
        <Route path="sos" element={<AdminSosPage />} />
        <Route path="perangkat" element={<AdminDevicesPage />} />
        <Route path="pengguna" element={<AdminUsersPage />} />
        <Route path="gelang/:deviceId/*" element={<AdminDeviceDetail />} />
        <Route path="*" element={<ErrorPage code={404} embedded />} />
      </Routes>
    </AppShell>
  )
}

function AdminDeviceDetail() {
  const { deviceId } = useParams()
  const { deviceIds } = useData()

  if (!deviceIds.includes(deviceId)) return <ErrorPage code={404} embedded />
  return (
    <DeviceView
      key={deviceId}
      deviceId={deviceId}
      base={`/admin/gelang/${deviceId}`}
      readOnly
    />
  )
}
