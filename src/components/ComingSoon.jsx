import { Construction } from 'lucide-react'
import EmptyState from './EmptyState'

// Halaman yang menu-nya sudah ada tetapi isinya dibuat di tahap berikutnya.
export default function ComingSoon({ title }) {
  return (
    <section className="rounded-xl border bg-card">
      <EmptyState icon={Construction} title={`${title} sedang disiapkan`} className="py-16">
        Menunya sudah tersedia; isi halaman ini menyusul di tahap berikutnya.
      </EmptyState>
    </section>
  )
}
