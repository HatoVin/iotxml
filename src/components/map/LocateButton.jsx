import { LoaderCircle, LocateFixed } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useAuth } from '../../context/useAuth'
import { useData } from '../../context/useData'
import { useNow } from '../../hooks/useNow'
import { LOCATE_TIMEOUT_MS, locateState } from '../../utils/location'

const RESULT_MS = 5 * 60 * 1000 // hasil pencarian lama tidak perlu ditampilkan lagi

const MESSAGE = {
  waiting: 'Menunggu gelang memindai WiFi di sekitarnya…',
  done: 'Gelang menjawab. Lokasi di peta sudah yang terbaru.',
  timeout: `Gelang belum menjawab dalam ${LOCATE_TIMEOUT_MS / 1000} detik. Peta menampilkan lokasi terakhir yang diketahui.`,
}

// "Cari gelang": meminta gelang mengirim lokasi terbaru, lalu menampilkan hasilnya.
export default function LocateButton({ deviceId }) {
  const now = useNow()
  const { user } = useAuth()
  const { devices, locateAt, locateDevice } = useData()
  const device = devices[deviceId]
  const at = locateAt(deviceId)
  const state = at && now - at < RESULT_MS ? locateState(at, device, now) : 'idle'
  const waiting = state === 'waiting'

  function locate() {
    locateDevice(deviceId, user.id).catch((e) => toast.error(`Perintah gagal dikirim: ${e.message}`))
  }

  return (
    <div data-locate={state} className="grid gap-1.5">
      <Button type="button" className="w-full cursor-pointer" onClick={locate} disabled={waiting || !device?.last_seen_ms}>
        {waiting ? <LoaderCircle className="motion-safe:animate-spin" /> : <LocateFixed />}
        {waiting ? 'Mencari…' : 'Cari gelang'}
      </Button>
      <p role="status" className="text-xs text-muted-foreground empty:hidden">
        {MESSAGE[state]}
      </p>
    </div>
  )
}
