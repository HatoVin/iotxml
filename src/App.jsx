import { ArrowLeft, Bell } from 'lucide-react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import { MENU } from './menu'
import DashboardPage from './pages/DashboardPage'
import HeartRatePage from './pages/HeartRatePage'
import SosHistoryPage from './pages/SosHistoryPage'
import OrientationPage from './pages/OrientationPage'
import DevicePage from './pages/DevicePage'
import { useDevice } from './hooks/useDevice'
import { useSosEvents } from './hooks/useSosEvents'
import { useAcknowledge } from './hooks/useAcknowledge'
import { DEVICE_ID, isFirebaseConfigured } from './firebase'

export default function App() {
  // Hook dipanggil di sini (bukan per halaman) supaya riwayat BPM tidak hilang saat pindah halaman.
  const { device, bpmHistory, error: deviceError, loading } = useDevice(DEVICE_ID)
  const { events: rawEvents, error: eventsError } = useSosEvents(DEVICE_ID)
  const ack = useAcknowledge(DEVICE_ID)

  const events = rawEvents.map((e) =>
    ack.localIds.includes(e.id) ? { ...e, acknowledged: true } : e,
  )
  const pending = events.filter((e) => !e.acknowledged).length
  const readError = deviceError || eventsError

  const { pathname } = useLocation()
  const home = pathname === '/'

  return (
    <div className="min-h-screen p-2 lg:h-screen lg:p-4">
      <div className="mx-auto flex h-full max-w-[1500px] flex-col gap-2 rounded-3xl bg-linear-to-b from-forest-950 to-forest-900 p-2 lg:flex-row">
        <Sidebar
          deviceId={DEVICE_ID}
          online={device?.status === 'ONLINE'}
          pending={pending}
          usingDummy={!isFirebaseConfigured}
        />

        {/* Halaman utama tidak bisa di-scroll, kecuali layar terlalu pendek (mis. zoom besar). */}
        <main
          className={`flex min-w-0 flex-1 flex-col gap-3 rounded-2xl bg-mint p-3 sm:p-5 ${
            home
              ? 'lg:overflow-hidden lg:[@media(max-height:560px)]:overflow-y-auto'
              : 'lg:overflow-y-auto'
          }`}
        >
          <Header home={home} pathname={pathname} pending={pending} />

          {readError && <Alert>Gagal membaca Firebase: {readError}</Alert>}
          {ack.error && <Alert>Gagal menyimpan tanggapan: {ack.error}</Alert>}
          {loading && <Notice>Menghubungkan ke gelang.</Notice>}
          {!loading && !device && !readError && (
            <Notice>Data perangkat {DEVICE_ID} belum ada di Firebase.</Notice>
          )}

          <div className="min-h-0 flex-1">
            <Routes>
              <Route
                path="/"
                element={
                  <DashboardPage
                    device={device}
                    bpmHistory={bpmHistory}
                    events={events}
                    pending={pending}
                    ack={ack}
                  />
                }
              />
              <Route path="/detak-jantung" element={<HeartRatePage bpmHistory={bpmHistory} />} />
              <Route path="/riwayat-sos" element={<SosHistoryPage events={events} ack={ack} />} />
              <Route path="/orientasi" element={<OrientationPage device={device} />} />
              <Route
                path="/perangkat"
                element={<DevicePage device={device} events={events} deviceId={DEVICE_ID} />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  )
}

function Header({ home, pathname, pending }) {
  const title = MENU.find((m) => m.to === pathname)?.label || 'Dashboard'

  return (
    <header className="flex shrink-0 items-center justify-between">
      <div className="flex items-center gap-3">
        {!home && (
          <Link
            to="/"
            aria-label="Kembali ke dashboard"
            className="grid size-10 place-items-center rounded-full bg-white hover:bg-sage"
          >
            <ArrowLeft size={18} />
          </Link>
        )}
        <h1 className="text-2xl font-medium tracking-tight">{title}</h1>
      </div>
      <Link
        to="/riwayat-sos"
        aria-label={`${pending} SOS belum ditanggapi`}
        className="relative grid size-10 place-items-center rounded-full bg-white hover:bg-sage"
      >
        <Bell size={18} />
        {pending > 0 && (
          <span className="absolute top-2 right-2 size-2.5 rounded-full border-2 border-white bg-crit" />
        )}
      </Link>
    </header>
  )
}

function Alert({ children }) {
  return (
    <p role="alert" className="shrink-0 rounded-xl bg-crit-soft px-4 py-2 text-sm text-crit">
      {children}
    </p>
  )
}

function Notice({ children }) {
  return <p className="shrink-0 rounded-xl bg-white px-4 py-2 text-sm text-muted">{children}</p>
}
