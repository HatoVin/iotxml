import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { FormField, PasswordInput, TextInput } from '../../components/FormField'
import { useAuth } from '../../context/useAuth'
import { useData } from '../../context/useData'
import { PASSWORD_MIN, validateRegistration } from '../../services/auth'
import AuthLayout, { AuthHeading } from './AuthLayout'

const EMPTY = { name: '', email: '', password: '', confirm: '' }

// Pendaftaran penanggap. Akun langsung aktif; setelah berhasil, AuthLayout mengarahkan ke dashboard.
export default function RegisterPage() {
  const { register } = useAuth()
  const { users } = useData()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((x) => ({ ...x, [key]: undefined, form: undefined }))
  }

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    const found = validateRegistration(users, form)
    setErrors(found)
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus()
      return
    }
    setBusy(true)
    const result = await register(form)
    setBusy(false)
    if (result.error) return setErrors({ form: result.error })
    toast.success(`Akun dibuat. Selamat datang, ${form.name.trim()}`)
  }

  return (
    <AuthLayout>
      <AuthHeading title="Buat akun">
        Daftar sebagai penanggap. Akunmu langsung bisa dipakai, lalu admin menugaskan gelang kepadamu.
      </AuthHeading>
      <form onSubmit={submit} className="grid gap-4" noValidate>
        <FormField id="name" label="Nama lengkap" error={errors.name}>
          <TextInput id="name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} />
        </FormField>
        <FormField id="email" label="Email" error={errors.email}>
          <TextInput id="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} />
        </FormField>
        <FormField id="password" label="Password" error={errors.password}>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder={`Minimal ${PASSWORD_MIN} karakter`}
            value={form.password}
            onChange={set('password')}
            error={errors.password}
          />
        </FormField>
        <FormField id="confirm" label="Konfirmasi password" error={errors.confirm}>
          <PasswordInput id="confirm" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
        </FormField>
        {errors.form && (
          <p role="alert" className="rounded-md bg-crit-soft px-3 py-2 text-sm text-crit">
            {errors.form}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? 'Mendaftarkan…' : 'Daftar'}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Sudah punya akun?{' '}
        <Link to="/masuk" className="font-medium text-foreground underline-offset-4 hover:underline">
          Masuk
        </Link>
      </p>
    </AuthLayout>
  )
}
