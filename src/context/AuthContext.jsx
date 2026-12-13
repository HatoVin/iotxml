import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  checkCredentials,
  clearSession,
  findByEmail,
  makeUsername,
  readSession,
  writeSession,
} from '../services/auth'
import { prefsOf } from '../utils/prefs'
import { AuthContext } from './useAuth'
import { useData } from './useData'

// Firebase Auth hanya dimuat di mode firebase.
const firebaseAuth = () => import('../services/firebaseAuth')

// Sesi masuk. Akun dibaca dari DataProvider, jadi perubahan admin langsung berlaku:
// akun yang dinonaktifkan otomatis keluar.
//   demo     → akun contoh di localStorage (services/auth.js)
//   firebase → Firebase Auth (services/firebaseAuth.js), peran dan status dari users/<uid>
export function AuthProvider({ children }) {
  const { mode, session, users, upsertUser, addNotification } = useData()
  const demo = mode === 'demo'
  const [demoUserId, setUserId] = useState(() => readSession()?.userId ?? null)
  const [leaving, setLeaving] = useState(false) // keluar dari Firebase sedang berjalan
  const userId = demo ? demoUserId : leaving ? null : session.profile?.id
  const navigate = useNavigate()

  const account = users.find((u) => u.id === userId && u.status === 'active')
  const user = account
    ? {
        id: account.id,
        name: account.name,
        email: account.email,
        username: account.username,
        phone: account.phone || '',
        role: account.role,
        prefs: prefsOf(account),
      }
    : null

  // Mengembalikan { error } | { user }. Halaman masuk berpindah sendiri begitu `user` terisi.
  async function signIn(login, password, remember) {
    if (!demo) {
      setLeaving(false)
      return (await firebaseAuth()).signIn(login, password, remember)
    }
    const result = checkCredentials(users, login, password)
    if (result.error) return result
    writeSession(result.user.id, remember)
    setUserId(result.user.id)
    return { user: result.user }
  }

  // Selalu kembali ke halaman masuk (bukan 401 di halaman yang sedang dibuka).
  function signOut() {
    if (demo) {
      clearSession()
      setUserId(null)
    } else {
      setLeaving(true)
      firebaseAuth().then((fb) => fb.signOut())
    }
    navigate('/masuk', { replace: true })
  }

  // Akun baru langsung aktif dan langsung masuk, tetapi belum memegang gelang.
  // Mengembalikan { error } | { ok }.
  async function register({ name, email, password }) {
    if (!demo) {
      setLeaving(false)
      return (await firebaseAuth()).register({ name, email, password })
    }
    const id = `user-${Date.now().toString(36)}`
    upsertUser({
      id,
      username: makeUsername(users, email),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      phone: '',
      role: 'caregiver',
      status: 'active',
    })
    addNotification({
      type: 'user',
      title: `Penanggap baru: ${name.trim()}`,
      body: 'Belum memegang gelang. Tugaskan lewat Gelang & Penugasan.',
      audience: 'admin',
    })
    writeSession(id, false)
    setUserId(id)
    return { ok: true }
  }

  // Mengirim email reset password. Mode demo tidak mengirim apa pun.
  const sendReset = async (email) => (demo ? { ok: true } : (await firebaseAuth()).sendReset(email))

  // Mengembalikan { ok } | { error, field }
  async function changePassword(current, next) {
    if (!demo) return (await firebaseAuth()).changePassword(current, next)
    if (account.password !== current) return { error: 'Password lama salah.', field: 'current' }
    return upsertUser({ id: account.id, password: next })
  }

  // Mode demo: simulasi tautan reset (firebase memakai halaman reset dari Firebase); hanya berhasil kalau email terdaftar.
  function resetPassword(email, password) {
    const account = findByEmail(users, email)
    if (!account) return { error: 'Tautan reset tidak berlaku untuk email ini.' }
    upsertUser({ id: account.id, password })
    return { ok: true }
  }

  const value = {
    // false = mode firebase masih memeriksa sesi
    ready: demo || session.ready,
    user,
    role: user?.role,
    signIn,
    signOut,
    register,
    sendReset,
    changePassword,
    // Simpan sebagian preferensi pengguna yang sedang masuk
    savePrefs: (patch) => account && upsertUser({ id: account.id, prefs: { ...account.prefs, ...patch } }),
    resetPassword,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
