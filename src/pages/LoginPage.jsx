import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { FormField, PasswordInput, TextInput } from '../components/FormField'
import { useAuth } from '../context/useAuth'
import { useData } from '../context/useData'
import { DEMO_ACCOUNTS } from '../services/auth'
import AuthLayout, { AuthHeading } from './auth/AuthLayout'

// Halaman masuk. Setelah berhasil, AuthLayout mengarahkan ke halaman tujuan.
export default function LoginPage() {
  const { signIn } = useAuth()
  const demo = useData().mode === 'demo'
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    if (!login.trim() || !password) {
      setError(`Isi ${demo ? 'username/email' : 'email'} dan password.`)
      return
    }
    setBusy(true)
    const result = await signIn(login, password, remember)
    setBusy(false)
    if (result.error) {
      setError(result.error)
      return
    }
    toast.success(`Selamat datang, ${result.user.name}`)
  }

  function fillDemo(account) {
    setLogin(account.username)
    setPassword(account.password)
    setError(null)
  }

  return (
    <AuthLayout>
      <AuthHeading title="Masuk">{demo ? 'Masukkan username atau email dan password akunmu.' : 'Masukkan email dan password akunmu.'}</AuthHeading>

      <form onSubmit={submit} className="grid gap-4" noValidate>
        <FormField id="login" label={demo ? 'Username atau email' : 'Email'}>
          <TextInput
            id="login"
            type={demo ? 'text' : 'email'}
            autoComplete="username"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            autoFocus
          />
        </FormField>
        <FormField
          id="password"
          label="Password"
          extra={
            <Link to="/lupa-password" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              Lupa password?
            </Link>
          }
        >
          <PasswordInput
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </FormField>
        <div className="flex items-center gap-2">
          <Checkbox id="remember" checked={remember} onCheckedChange={(v) => setRemember(v === true)} />
          <Label htmlFor="remember" className="font-normal">
            Ingat saya
          </Label>
        </div>
        {error && (
          <p role="alert" className="rounded-md bg-crit-soft px-3 py-2 text-sm text-crit">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? 'Memeriksa…' : 'Masuk'}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Belum punya akun?{' '}
        <Link to="/daftar" className="font-medium text-foreground underline-offset-4 hover:underline">
          Daftar
        </Link>
      </p>

      {demo && <DemoAccounts onPick={fillDemo} />}
    </AuthLayout>
  )
}

function DemoAccounts({ onPick }) {
  return (
    <section aria-labelledby="demo-title" className="mt-5 rounded-lg border border-dashed p-3 text-sm">
      <h2 id="demo-title" className="font-medium">
        Akun demo
      </h2>
      <p className="text-xs text-muted-foreground">Pilih untuk mengisi form, lalu tekan Masuk.</p>
      <ul className="mt-2 grid gap-1">
        {DEMO_ACCOUNTS.map((a) => (
          <li key={a.username}>
            <button
              type="button"
              onClick={() => onPick(a)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span className="font-mono text-xs">{a.username}</span>
              <span className="font-mono text-xs text-muted-foreground">{a.password}</span>
              <span className="ml-auto text-xs text-muted-foreground">
                {a.role}, {a.note}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
