import { MailCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { FormField, TextInput } from '../../components/FormField'
import { useAuth } from '../../context/useAuth'
import { useData } from '../../context/useData'
import { isEmail } from '../../services/auth'
import AuthLayout, { AuthHeading } from './AuthLayout'

// Lupa password. Mode firebase: Firebase mengirim email sungguhan. Pesannya sama untuk email terdaftar atau tidak,
// supaya halaman ini tidak bisa dipakai menebak email siapa yang terdaftar.
export default function ForgotPasswordPage() {
  const { sendReset } = useAuth()
  const demo = useData().mode === 'demo'
  const [busy, setBusy] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState(null)
  const [sent, setSent] = useState(null)

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    if (!isEmail(email)) {
      setError('Format email tidak valid.')
      return
    }
    setBusy(true)
    const result = await sendReset(email)
    setBusy(false)
    if (result.error) setError(result.error)
    else setSent(email.trim())
  }

  if (sent) {
    return (
      <AuthLayout>
        <div role="status" className="text-center">
          <MailCheck size={40} className="mx-auto text-ok" />
          <h1 className="mt-3 text-2xl font-semibold tracking-tight">Tautan reset dikirim</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Jika <strong className="text-foreground">{sent}</strong> terdaftar, tautan untuk membuat
            password baru sudah dikirim ke email itu.
          </p>
          {demo ? (
            <p className="mt-4 rounded-lg border border-dashed p-3 text-left text-sm">
              <span className="font-medium">Mode demo:</span> email tidak benar-benar dikirim.{' '}
              <Link
                to={`/reset-password?email=${encodeURIComponent(sent)}`}
                className="font-medium underline underline-offset-4"
              >
                Buka tautan reset
              </Link>
            </p>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">Tidak ada di kotak masuk? Periksa folder spam.</p>
          )}
          <Button asChild variant="outline" className="mt-6 w-full">
            <Link to="/masuk">Kembali ke halaman masuk</Link>
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <AuthHeading title="Lupa password">
        Masukkan email akunmu. Kami akan mengirim tautan untuk membuat password baru.
      </AuthHeading>
      <form onSubmit={submit} className="grid gap-4" noValidate>
        <FormField id="email" label="Email" error={error}>
          <TextInput
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError(null)
            }}
            error={error}
            autoFocus
          />
        </FormField>
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? 'Mengirim…' : 'Kirim tautan reset'}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm">
        <Link to="/masuk" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          Kembali ke halaman masuk
        </Link>
      </p>
    </AuthLayout>
  )
}
