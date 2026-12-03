import { ChevronDown, Cpu, MessagesSquare, Monitor, Phone, Search, Watch } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '../context/useAuth'
import { useBpmLimits } from '../hooks/useBpmLimits'
import { faqItems } from './help/faqItems'

const EMERGENCY = [
  { number: '112', label: 'Darurat umum', hint: 'Satu nomor untuk semua keadaan darurat' },
  { number: '118', label: 'Ambulans', hint: 'Atau 119, layanan gawat darurat kesehatan' },
  { number: '110', label: 'Polisi', hint: 'Kejahatan atau gangguan keamanan' },
]

const TEAM = [
  { icon: Monitor, name: 'Divisi Fullstack', hint: 'Dashboard ini: akun, tampilan, dan data.' },
  { icon: Cpu, name: 'Divisi Engineer', hint: 'Perangkat gelang, firmware ESP32, dan WiFi.' },
  { icon: Watch, name: 'Divisi Machine Learning', hint: 'Pengenalan gerakan Triple Wrist Twist.' },
]

const norm = (s) => s.toLowerCase().trim()

// Pusat Bantuan: FAQ, nomor darurat, kontak tim. base: '' (penanggap) atau '/admin'.
export default function HelpPage({ base = '' }) {
  const { user } = useAuth()
  const { lo, hi } = useBpmLimits()
  const [query, setQuery] = useState('')
  const admin = user.role === 'admin'
  const faq = faqItems({ base, admin, lo, hi })
  const shown = faq.filter((f) => !query.trim() || norm(`${f.q} ${f.text}`).includes(norm(query)))

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-labelledby="faq-title" className="grid content-start gap-4 rounded-xl border bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="faq-title" className="text-lg font-semibold">
              Pertanyaan umum
            </h2>
            <p className="text-sm text-muted-foreground">Cara memakai gelang dan menanggapi SOS.</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari bantuan…"
              aria-label="Cari pertanyaan"
              className="pl-8"
            />
          </div>
        </div>
        <div className="divide-y rounded-lg border">
          {shown.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-medium hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="px-4 pb-4 text-sm leading-relaxed text-muted-foreground">{f.a}</div>
            </details>
          ))}
          {shown.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground" role="status">
              Tidak ada pertanyaan yang cocok dengan "{query}".
            </p>
          )}
        </div>
      </section>

      <div className="grid content-start gap-4">
        <section aria-labelledby="emergency-title" className="grid gap-3 rounded-xl border bg-card p-4 sm:p-5">
          <div>
            <h2 id="emergency-title" className="font-semibold">
              Nomor darurat Indonesia
            </h2>
            <p className="text-sm text-muted-foreground">Simpan nomor ini di HP pemakai dan keluarganya.</p>
          </div>
          <ul className="grid gap-2">
            {EMERGENCY.map((e) => (
              <li key={e.number}>
                <a
                  href={`tel:${e.number}`}
                  className="flex items-center gap-3 rounded-lg border p-3 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  aria-label={`Telepon ${e.number}, ${e.label}`}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-crit-soft text-crit">
                    <Phone className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold tabular-nums">
                      {e.number} <span className="font-normal">· {e.label}</span>
                    </span>
                    <span className="block text-xs text-muted-foreground">{e.hint}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="team-title" className="grid gap-3 rounded-xl border bg-card p-4 sm:p-5">
          <div>
            <h2 id="team-title" className="font-semibold">
              Kontak tim
            </h2>
            <p className="text-sm text-muted-foreground">Kelompok 2, UAS IoT × ML.</p>
          </div>
          <ul className="grid gap-3">
            {TEAM.map(({ icon: Icon, name, hint }) => (
              <li key={name} className="flex gap-3">
                <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="text-sm">
                  <span className="block font-medium">{name}</span>
                  <span className="text-muted-foreground">{hint}</span>
                </span>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline">
            <Link to={`${base}/pesan`}>
              <MessagesSquare /> {admin ? 'Buka Pesan' : 'Kirim pesan ke admin'}
            </Link>
          </Button>
        </section>
      </div>
    </div>
  )
}
