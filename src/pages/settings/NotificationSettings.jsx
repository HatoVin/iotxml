import { useState } from 'react'
import { toast } from 'sonner'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useAuth } from '../../context/useAuth'
import { useData } from '../../context/useData'
import SettingsSection from './SettingsSection'
import SwitchRow from './SwitchRow'

const NOTIFY = [
  ['all', 'Semua SOS'],
  ['critical', 'Hanya SOS CRITICAL'],
  ['none', 'Tidak ada'],
]

export default function NotificationSettings() {
  const { user, savePrefs } = useAuth()
  const { settings, setSettings } = useData()
  const p = user.prefs
  const [form, setForm] = useState({
    notify: p.notify,
    alarmSound: settings.alarmSound !== false,
    lowBattery: p.lowBattery,
    offline: p.offline,
  })
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))

  function save() {
    const { alarmSound, ...prefs } = form
    savePrefs(prefs)
    setSettings({ alarmSound })
    toast.success('Pengaturan notifikasi disimpan')
  }

  return (
    <SettingsSection
      title="Notifikasi"
      description="Atur kapan alarm berbunyi dan peringatan apa yang ditampilkan."
      onSubmit={save}
      saveLabel="Simpan notifikasi"
    >
      <fieldset className="grid gap-3">
        <legend className="mb-3 text-sm font-medium">Beri tahu saya tentang</legend>
        <RadioGroup value={form.notify} onValueChange={set('notify')} aria-describedby="n-notify-desc">
          {NOTIFY.map(([value, label]) => (
            <div key={value} className="flex items-center gap-3">
              <RadioGroupItem value={value} id={`n-${value}`} />
              <Label htmlFor={`n-${value}`} className="cursor-pointer font-normal">
                {label}
              </Label>
            </div>
          ))}
        </RadioGroup>
        <p id="n-notify-desc" className="text-sm text-muted-foreground">
          Mengatur suara alarm. Banner merah tetap tampil untuk semua SOS sampai ditanggapi.
        </p>
      </fieldset>

      <div className="grid gap-3">
        <h3 className="text-sm font-medium">Suara dan peringatan</h3>
        <SwitchRow
          id="n-sound"
          label="Suara alarm"
          description="Bunyi peringatan di browser ini selama ada SOS yang belum ditanggapi."
          checked={form.alarmSound}
          onChange={set('alarmSound')}
        />
        <SwitchRow
          id="n-battery"
          label="Peringatan baterai lemah"
          description="Tampilkan notifikasi saat baterai gelang di bawah 20%."
          checked={form.lowBattery}
          onChange={set('lowBattery')}
        />
        <SwitchRow
          id="n-offline"
          label="Peringatan gelang offline"
          description="Tampilkan notifikasi saat gelang berhenti mengirim data."
          checked={form.offline}
          onChange={set('offline')}
        />
      </div>
    </SettingsSection>
  )
}
