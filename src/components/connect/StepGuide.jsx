import { Wifi } from 'lucide-react'
import CopyField from './CopyField'
import { COMMAND_FIELDS, DEVICE_FIELDS, EVENT_FIELDS, LOCATION_FIELDS, exampleDevice, firebaseUrl } from './firmware'

// Langkah 2: yang perlu diisi tim Engineer di firmware gelang.
export default function StepGuide({ deviceId }) {
  return (
    <div className="grid gap-4 text-sm">
      <p className="text-muted-foreground">
        Dashboard tidak tersambung langsung ke gelang. Gelang ESP32 menulis ke Firebase lewat WiFi, lalu dashboard membaca data yang sama.
        Berikan informasi ini ke tim Engineer.
      </p>
      <CopyField label="ID gelang (DEVICE_ID di firmware)" value={deviceId} />
      <CopyField label="URL Firebase Realtime Database" value={firebaseUrl()} placeholder="Belum diatur (VITE_FB_DATABASE_URL di .env)" />
      <p className="flex items-start gap-2 rounded-md bg-high-soft px-3 py-2 text-high">
        <Wifi size={16} className="mt-0.5 shrink-0" />
        <span>ESP32 hanya bisa memakai WiFi <strong>2,4 GHz</strong>, bukan 5 GHz. Pastikan jaringan di rumah pemakai mendukungnya.</span>
      </p>
      <details className="rounded-md border p-3">
        <summary className="cursor-pointer font-medium">Field yang wajib dikirim</summary>
        <div className="mt-3 grid gap-3">
          <FieldList title={`devices/${deviceId}`} rows={DEVICE_FIELDS} />
          <FieldList title={`devices/${deviceId}/location`} rows={LOCATION_FIELDS} />
          <FieldList title={`devices/${deviceId} (Cari gelang)`} rows={COMMAND_FIELDS} />
          <FieldList title={`sos_events/${deviceId}/<idKejadian>`} rows={EVENT_FIELDS} />
          <p className="rounded-md bg-muted px-3 py-2 text-xs">
            Kirim dengan <strong>update / PATCH</strong>, jangan set / PUT. PUT menimpa seluruh isi gelang, termasuk perintah Cari gelang.
          </p>
          <CopyField label="Contoh isi devices/" value={exampleDevice(deviceId)} multiline />
        </div>
      </details>
    </div>
  )
}

function FieldList({ title, rows }) {
  return (
    <div>
      <p className="mb-1 font-mono text-xs font-medium">{title}</p>
      <dl className="grid gap-1 text-xs">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-2">
            <dt className="shrink-0 font-mono">{k}</dt>
            <dd className="text-muted-foreground">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
