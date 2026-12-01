import StatusTile from '../components/tiles/StatusTile'
import HeartTile from '../components/tiles/HeartTile'
import BatteryTile from '../components/tiles/BatteryTile'
import ConnectionTile from '../components/tiles/ConnectionTile'
import OrientationTile from '../components/tiles/OrientationTile'
import SosCountTile from '../components/tiles/SosCountTile'
import LastSosTile from '../components/tiles/LastSosTile'
import ModelTile from '../components/tiles/ModelTile'

// Ringkasan sekilas: 3 baris tile yang mengisi tinggi layar.
export default function DashboardPage({ device, bpmHistory, events, pending, ack }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:h-full lg:min-h-[430px] lg:grid-cols-12 lg:grid-rows-3">
      <StatusTile device={device} pending={pending} className="sm:col-span-2 lg:col-span-6" />
      <HeartTile device={device} bpmHistory={bpmHistory} className="lg:col-span-3" />
      <BatteryTile device={device} className="lg:col-span-3" />

      <ConnectionTile device={device} className="lg:col-span-3" />
      <OrientationTile device={device} className="lg:col-span-3" />
      <SosCountTile events={events} pending={pending} className="sm:col-span-2 lg:col-span-6" />

      <LastSosTile event={events[0]} ack={ack} className="sm:col-span-2 lg:col-span-9" />
      <ModelTile device={device} events={events} className="sm:col-span-2 lg:col-span-3" />
    </div>
  )
}
