import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { FormField, PasswordInput } from '../../components/FormField'
import { useAuth } from '../../context/useAuth'
import { PASSWORD_MIN, validatePassword } from '../../services/auth'

const EMPTY = { current: '', password: '', confirm: '' }

const FIELDS = [
  ['current', 'Password lama', 'current-password'],
  ['password', 'Password baru', 'new-password'],
  ['confirm', 'Konfirmasi password baru', 'new-password'],
]

// Ganti password akun sendiri (Pengaturan > Profil).
export default function PasswordForm() {
  const { changePassword } = useAuth()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((x) => ({ ...x, [key]: undefined }))
  }

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    const found = validatePassword(form)
    if (!form.current) found.current = 'Isi password lama.'
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    const result = await changePassword(form.current, form.password)
    setBusy(false)
    if (result.error) {
      if (result.field) setErrors({ [result.field]: result.error })
      else toast.error(result.error)
      return
    }
    setForm(EMPTY)
    toast.success('Password diganti')
  }

  return (
    <section aria-labelledby="password-title" className="grid gap-4 border-t pt-6">
      <div>
        <h3 id="password-title" className="text-lg font-semibold">
          Ganti password
        </h3>
        <p className="text-sm text-muted-foreground">Minimal {PASSWORD_MIN} karakter.</p>
      </div>
      <form onSubmit={submit} className="grid gap-5" noValidate>
        {FIELDS.map(([key, label, autoComplete]) => (
          <FormField key={key} id={`pw-${key}`} label={label} error={errors[key]}>
            <PasswordInput id={`pw-${key}`} autoComplete={autoComplete} value={form[key]} onChange={set(key)} error={errors[key]} />
          </FormField>
        ))}
        <div>
          <Button type="submit" variant="outline" className="cursor-pointer" disabled={busy}>
            {busy ? 'Menyimpan…' : 'Ganti password'}
          </Button>
        </div>
      </form>
    </section>
  )
}
