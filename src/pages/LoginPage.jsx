import { HeartHandshake, ShieldUser, Watch } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { homeOf, useRole } from '../context/useRole'

// Halaman masuk sementara; nanti diganti form Firebase Auth.
export default function LoginPage() {
  const { user, signInAs } = useRole()

  if (user === undefined) return null
  if (user) return <Navigate to={homeOf(user.role)} replace />

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-linear-to-b from-forest-950 to-forest-900 p-2">
        <div className="flex items-center gap-2.5 px-4 py-4 text-white">
          <Watch size={22} className="text-lime" />
          <span className="text-lg font-semibold tracking-tight">Smart SOS</span>
        </div>
        <div className="rounded-2xl bg-mint p-6">
          <h1 className="text-2xl font-medium tracking-tight">Masuk</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Versi contoh, belum memakai kata sandi. Pilih peran untuk mencoba.
          </p>
          <div className="mt-6 grid gap-3">
            <RoleButton
              icon={HeartHandshake}
              label="Masuk sebagai Penanggap"
              hint="Memantau gelang yang ditugaskan"
              iconClass="bg-mint text-ok"
              onClick={() => signInAs('caregiver')}
            />
            <RoleButton
              icon={ShieldUser}
              label="Masuk sebagai Admin"
              hint="Memantau semua gelang dan penugasan"
              iconClass="bg-high-soft text-high"
              onClick={() => signInAs('admin')}
            />
          </div>
        </div>
      </div>
    </main>
  )
}

function RoleButton({ icon: Icon, label, hint, iconClass, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex cursor-pointer items-center gap-4 rounded-2xl border bg-card p-4 text-left transition-shadow hover:shadow-lg hover:shadow-forest-900/15"
    >
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${iconClass}`}>
        <Icon size={20} />
      </span>
      <span>
        <span className="block font-medium">{label}</span>
        <span className="block text-sm text-muted-foreground">{hint}</span>
      </span>
    </button>
  )
}
