import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FormField, PasswordInput, TextInput } from '../FormField'
import { useData } from '../../context/useData'
import { showSaved } from '../../utils/saved'
import { ROLE_META, STATUS_META, validateUser } from './userMeta'

const EMPTY = { username: '', name: '', email: '', phone: '', role: 'caregiver', status: 'active', password: '' }

// Form pengguna. mode: 'add' (Tambah Pengguna) atau 'edit'.
// target: pengguna yang diedit. open → tampil.
export default function UserFormDialog({ open, mode, target, selfId, onClose }) {
  return (
    <Dialog open={!!open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        {open && <Body key={`${mode}-${target?.id}`} mode={mode} target={target} selfId={selfId} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

const TITLES = {
  add: ['Tambah Pengguna', 'Akun langsung aktif dan bisa dipakai masuk.'],
  edit: ['Edit Pengguna', 'Ubah data akun.'],
}

function Body({ mode, target, selfId, onClose }) {
  const { mode: dataMode, users, upsertUser } = useData()
  const demo = dataMode === 'demo'
  const [form, setForm] = useState(target ? { ...EMPTY, ...target, phone: target.phone || '', password: '' } : EMPTY)
  const [errors, setErrors] = useState({})
  const self = target?.id === selfId
  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((x) => ({ ...x, [key]: undefined }))
  }

  function submit(e) {
    e.preventDefault()
    const found = validateUser(users, form, mode, target?.id, demo)
    setErrors(found)
    if (Object.keys(found).length) return
    const base = { name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: form.phone.trim(), role: form.role }
    if (mode === 'edit') {
      showSaved(upsertUser({ id: target.id, ...base, username: form.username.trim(), status: form.status }), `Data ${base.name} disimpan`)
    } else {
      showSaved(upsertUser({ ...base, username: form.username.trim(), status: 'active', password: form.password }), `${base.name} ditambahkan`)
    }
    onClose()
  }

  const [title, desc] = TITLES[mode]
  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{desc}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-3 sm:grid-cols-2">
        {demo && (
          <FormField id="u-username" label="Username" error={errors.username}>
            <TextInput id="u-username" value={form.username} onChange={set('username')} error={errors.username} autoComplete="off" />
          </FormField>
        )}
        <FormField id="u-name" label="Nama" error={errors.name}>
          <TextInput id="u-name" value={form.name} onChange={set('name')} error={errors.name} />
        </FormField>
        <FormField id="u-email" label="Email" error={errors.email}>
          <TextInput id="u-email" type="email" value={form.email} onChange={set('email')} error={errors.email} disabled={!demo} />
        </FormField>
        <FormField id="u-phone" label="Nomor HP" error={errors.phone}>
            <TextInput id="u-phone" type="tel" value={form.phone} onChange={set('phone')} error={errors.phone} placeholder="0812-…" />
          </FormField>
        <div className="grid gap-2">
          <Label htmlFor="u-role">Peran</Label>
          <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v }))} disabled={self}>
            <SelectTrigger id="u-role" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(ROLE_META).map(([k, r]) => (
                <SelectItem key={k} value={k}>
                  <r.icon /> {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {mode === 'edit' && (
          <div className="grid gap-2">
            <Label htmlFor="u-status">Status</Label>
            <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))} disabled={self}>
              <SelectTrigger id="u-status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(STATUS_META).map(([k, s]) => (
                  <SelectItem key={k} value={k}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        {mode === 'add' && (
          <FormField id="u-password" label="Password awal" error={errors.password}>
            <PasswordInput id="u-password" value={form.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
          </FormField>
        )}
      </div>
      {!demo && <p className="text-xs text-muted-foreground">Email dipakai untuk masuk dan tidak bisa diubah di sini.</p>}
      {self && <p className="text-xs text-muted-foreground">Peran dan status akunmu sendiri tidak bisa diubah di sini.</p>}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button type="submit">Simpan</Button>
      </DialogFooter>
    </form>
  )
}
