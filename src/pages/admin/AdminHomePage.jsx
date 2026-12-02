import { BellRing, Siren, Wifi, WifiOff } from 'lucide-react'
import DeviceCard from '../../components/DeviceCard'
import Tile, { TileValue } from '../../components/Tile'
import { useData } from '../../context/useData'

// Ringkasan semua gelang. Bila gelang banyak, hanya area kartu yang bisa di-scroll.
export default function AdminHomePage() {
  const { deviceIds, devices, totalPending } = useData()
  const count = (fn) => deviceIds.filter((id) => fn(devices[id])).length
  const online = count((d) => d?.status === 'ONLINE')
  const offline = deviceIds.length - online
  const active = count((d) => d?.sos_active)

  return (
    <div className="flex flex-col gap-3 lg:h-full lg:min-h-[480px]">
      <div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={Wifi}
          label="Gelang online"
          value={online}
          to="/admin/perangkat"
          status={`Dari ${deviceIds.length} gelang`}
        />
        <Stat
          icon={WifiOff}
          label="Gelang offline"
          value={offline}
          to="/admin/perangkat"
          status={offline ? 'Perlu dicek' : 'Semua terhubung'}
          tone={offline ? 'text-high' : 'text-ok'}
        />
        <Stat
          icon={Siren}
          label="SOS aktif"
          value={active}
          to="/admin/sos"
          status={active ? 'Sedang berlangsung' : 'Tidak ada'}
          tone={active ? 'text-crit' : 'text-ok'}
        />
        <Stat
          icon={BellRing}
          label="Belum ditanggapi"
          value={totalPending}
          to="/admin/sos"
          status={totalPending ? 'Perlu tanggapan' : 'Semua beres'}
          tone={totalPending ? 'text-crit' : 'text-ok'}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 lg:min-h-0 lg:flex-1 lg:auto-rows-[minmax(10rem,1fr)] lg:overflow-y-auto">
        {deviceIds.map((id) => (
          <DeviceCard key={id} deviceId={id} />
        ))}
      </div>
    </div>
  )
}

function Stat({ value, tone, ...tile }) {
  return (
    <Tile {...tile} statusTone={tone} className="lg:min-h-30">
      <TileValue>{value}</TileValue>
    </Tile>
  )
}
