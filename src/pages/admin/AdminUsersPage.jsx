import { UserRound, Users, Watch } from 'lucide-react'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/EmptyState'
import { useData } from '../../context/useData'

// Daftar penanggap dan gelang yang mereka pegang.
export default function AdminUsersPage() {
  const { caregivers, pendingOf } = useData()

  if (caregivers.length === 0) {
    return (
      <section className="rounded-xl border bg-card">
        <EmptyState icon={Users} title="Belum ada penanggap aktif">Penanggap yang aktif akan muncul di sini.</EmptyState>
      </section>
    )
  }

  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {caregivers.map(({ id, name, device_ids: ids }) => {
        const pending = ids.reduce((sum, d) => sum + pendingOf(d), 0)
        return (
          <section key={id} data-user={id} className="rounded-xl border bg-card p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-mint text-ok">
                <UserRound size={20} />
              </span>
              <div>
                <h2 className="text-lg leading-tight font-medium">{name}</h2>
                <p className="text-sm text-muted-foreground">Penanggap, {ids.length} gelang</p>
              </div>
              {pending > 0 && (
                <span className="ml-auto rounded-lg bg-crit-soft px-2.5 py-1 text-xs font-medium text-crit">
                  {pending} menunggu
                </span>
              )}
            </div>
            {ids.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">Belum memegang gelang.</p>
            ) : (
              <ul className="mt-3">
                {ids.map((d) => (
                  <HeldDevice key={d} deviceId={d} />
                ))}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}

function HeldDevice({ deviceId }) {
  const { devices, wearerOf } = useData()

  return (
    <li className="border-t border-line first:border-0">
      <Link
        to={`/admin/gelang/${deviceId}`}
        className="flex items-center gap-2 py-2.5 text-sm hover:underline"
      >
        <Watch size={15} className="text-muted-foreground" />
        <span className="font-medium">{deviceId}</span>
        <span className="text-muted-foreground">{wearerOf(deviceId)}</span>
        <span className="ml-auto text-muted-foreground">
          {devices[deviceId].status === 'ONLINE' ? 'Online' : 'Offline'}
        </span>
      </Link>
    </li>
  )
}
