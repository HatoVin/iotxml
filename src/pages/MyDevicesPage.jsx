import { Link2, Watch } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import DeviceCard from '../components/DeviceCard'
import EmptyState from '../components/EmptyState'

// Gelang Saya: kartu tiap gelang yang dipegang penanggap.
export default function MyDevicesPage({ deviceIds }) {
  const connect = (
    <Button
      className="cursor-pointer"
      onClick={() => toast.info('Langkah menghubungkan gelang dibuat di tahap berikutnya.')}
    >
      <Link2 /> Hubungkan Gelang
    </Button>
  )

  if (!deviceIds.length) {
    return (
      <section className="rounded-xl border bg-card">
        <EmptyState icon={Watch} title="Belum ada gelang" action={connect} className="py-16">
          Belum ada gelang yang ditugaskan kepadamu. Hubungi admin, atau hubungkan gelang baru.
        </EmptyState>
      </section>
    )
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{deviceIds.length} gelang dipantau</p>
        {connect}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {deviceIds.map((id) => (
          <DeviceCard key={id} deviceId={id} to={`/gelang-saya/${id}`} />
        ))}
      </div>
    </div>
  )
}
