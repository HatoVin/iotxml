import SosPanel from '../components/SosPanel'
import BatteryTile from '../components/tiles/BatteryTile'
import DeviceTile from '../components/tiles/DeviceTile'
import HeartTile from '../components/tiles/HeartTile'
import OrientationTile from '../components/tiles/OrientationTile'
import StatusTile from '../components/tiles/StatusTile'

// Semua parameter dalam satu layar. Kiri: status, detak jantung (terbesar), lalu sensor lain.
// Kanan: panel SOS setinggi halaman. Di HP urutannya mengikuti kepentingan.
export default function DashboardPage({ device, bpmHistory, events, pending, ack }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:h-full lg:min-h-120 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)]">
      <StatusTile
        device={device}
        pending={pending}
        className="sm:col-span-2 lg:col-span-5 lg:col-start-1 lg:row-start-1"
      />
      <SosPanel
        events={events}
        pending={pending}
        ack={ack}
        className="sm:col-span-2 lg:col-span-4 lg:col-start-9 lg:row-span-3 lg:row-start-1"
      />
      <HeartTile
        device={device}
        bpmHistory={bpmHistory}
        className="sm:col-span-2 lg:col-span-8 lg:col-start-1 lg:row-start-2"
      />
      <BatteryTile device={device} className="lg:col-span-3 lg:col-start-1 lg:row-start-3" />
      <DeviceTile
        device={device}
        events={events}
        className="lg:col-span-3 lg:col-start-6 lg:row-start-1"
      />
      <OrientationTile
        device={device}
        className="sm:col-span-2 lg:col-span-5 lg:col-start-4 lg:row-start-3"
      />
    </div>
  )
}
