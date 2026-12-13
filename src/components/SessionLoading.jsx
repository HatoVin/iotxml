import { LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'

// Ditampilkan selama Firebase memeriksa apakah pengguna sudah masuk.
export default function SessionLoading() {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 8000)
    return () => clearTimeout(timer)
  }, [])
  return (
    <main role="status" className="grid min-h-svh place-content-center justify-items-center gap-3 p-6 text-center">
      <LoaderCircle className="size-8 text-primary motion-safe:animate-spin" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">
        {slow ? 'Belum tersambung ke Firebase. Periksa koneksi internetmu.' : 'Memuat…'}
      </p>
    </main>
  )
}
