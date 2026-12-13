import {
  EmailAuthProvider,
  browserLocalPersistence,
  browserSessionPersistence,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth'
import { get, onValue, ref, set, update } from 'firebase/database'
import { app, db } from '../firebase'

// Firebase Auth (email + password) untuk mode firebase. Peran, status, dan gelang yang dipegang
// ada di users/<uid>; password hanya ada di Firebase Auth. Dimuat dengan import() dinamis,
// jadi tidak ikut di bundle mode demo.
// Akun baru langsung aktif sebagai penanggap tanpa gelang, jadi belum bisa melihat data siapa pun
// sampai admin menugaskan gelang. Admin pertama diangkat lewat Firebase Console
// (lihat docs/panduan-firebase.md).

const auth = app ? getAuth(app) : null
if (auth) auth.languageCode = 'id' // bahasa email reset password
if (auth && import.meta.env.VITE_FB_AUTH_EMULATOR) {
  connectAuthEmulator(auth, import.meta.env.VITE_FB_AUTH_EMULATOR, { disableWarnings: true })
}

const NOT_CONFIGURED = 'Konfigurasi Firebase di .env belum diisi.'

const MESSAGES = {
  'auth/invalid-credential': 'Email atau password salah.',
  'auth/user-not-found': 'Email atau password salah.',
  'auth/wrong-password': 'Email atau password salah.',
  'auth/invalid-email': 'Format email tidak valid.',
  'auth/user-disabled': 'Akun ini dinonaktifkan. Hubungi admin.',
  'auth/email-already-in-use': 'Email ini sudah terdaftar.',
  'auth/weak-password': 'Password terlalu lemah.',
  'auth/too-many-requests': 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.',
  'auth/network-request-failed': 'Tidak ada koneksi internet. Coba lagi.',
  'auth/operation-not-allowed': 'Login email/password belum diaktifkan di Firebase Console.',
  'auth/configuration-not-found': 'Firebase Authentication belum diaktifkan di Firebase Console.',
  PERMISSION_DENIED: 'Ditolak oleh aturan Firebase.',
}

// Galat Firebase Auth memakai code; galat Realtime Database kadang hanya menulisnya di message.
export const errorText = (e) =>
  MESSAGES[e?.code] ||
  (/permission.denied/i.test(`${e?.code} ${e?.message}`) ? MESSAGES.PERMISSION_DENIED : e?.message || 'Terjadi galat Firebase.')

const STATUS_ERROR = {
  pending: 'Akun ini masih menunggu persetujuan admin.',
  inactive: 'Akun ini dinonaktifkan. Hubungi admin.',
}

// users/<uid> di Firebase → bentuk pengguna yang dipakai dashboard
export const toUser = (uid, v) => ({
  id: uid,
  username: (v.email || '').split('@')[0] || uid.slice(0, 8),
  name: v.name || v.email || 'Tanpa nama',
  email: v.email || '',
  phone: v.phone || '',
  role: v.role === 'admin' ? 'admin' : 'caregiver',
  status: ['active', 'pending', 'inactive'].includes(v.status) ? v.status : 'pending',
  device_ids: Object.entries(v.device_ids || {}).filter(([, on]) => on === true).map(([id]) => id).sort(),
  created_at_ms: v.created_at_ms || 0,
})

const createProfile = (fbUser, name) =>
  set(ref(db, `users/${fbUser.uid}`), {
    name: name || fbUser.displayName || fbUser.email.split('@')[0],
    email: fbUser.email,
    phone: '',
    role: 'caregiver',
    status: 'active',
    created_at_ms: Date.now(),
  })

// Selama akun baru ditulis, perubahan sesi ditahan: Firebase menampilkan data lokal sebelum server
// menjawab, dan pengguna tidak boleh masuk sebentar lalu terlempar kalau ternyata ditolak.
let held = false
let replay = () => {}
async function saveProfile(fbUser, name) {
  held = true
  try {
    await createProfile(fbUser, name)
  } catch (e) {
    await fbSignOut(auth)
    throw e
  } finally {
    held = false
    replay()
  }
}

// Mengikuti sesi: onChange(user | null) saat masuk, keluar, atau saat admin mengubah peran,
// status, atau gelang pengguna ini.
export function watchSession(onChange, onError) {
  if (!auth) {
    onError(NOT_CONFIGURED)
    onChange(null)
    return () => {}
  }
  let stopProfile = () => {}
  let active = false
  const stopAuth = onAuthStateChanged(auth, (fbUser) => {
    stopProfile()
    stopProfile = () => {}
    replay = () => {}
    if (!fbUser) {
      active = false
      return onChange(null)
    }
    stopProfile = onValue(
      ref(db, `users/${fbUser.uid}`),
      function handle(snap) {
        replay = () => handle(snap)
        if (held) return
        const profile = snap.exists() ? toUser(fbUser.uid, snap.val()) : null
        const wasActive = active
        active = profile?.status === 'active'
        onChange(profile)
        // Dinonaktifkan atau dihapus admin saat sedang dipakai: sesinya langsung berakhir.
        if (wasActive && !active) fbSignOut(auth)
      },
      (e) => {
        onError(errorText(e))
        onChange(null)
      },
    )
  })
  return () => {
    stopProfile()
    stopAuth()
  }
}

// Semua fungsi di bawah mengembalikan { error } bila gagal.
async function run(fn) {
  if (!auth) return { error: NOT_CONFIGURED }
  try {
    return await fn()
  } catch (e) {
    return { error: errorText(e) }
  }
}

export const signIn = (email, password, remember) =>
  run(async () => {
    await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence)
    const { user } = await signInWithEmailAndPassword(auth, email.trim(), password)
    try {
      let snap = await get(ref(db, `users/${user.uid}`))
      // Pendaftaran yang terputus di tengah jalan, atau datanya dihapus admin: dibuat sekarang.
      if (!snap.exists()) {
        await saveProfile(user)
        snap = await get(ref(db, `users/${user.uid}`))
      }
      const profile = toUser(user.uid, snap.val())
      if (profile.status === 'active') return { user: profile }
      await fbSignOut(auth)
      return { error: STATUS_ERROR[profile.status] }
    } catch (e) {
      await fbSignOut(auth)
      throw e
    }
  })

// Berhasil mendaftar = langsung masuk.
export const register = ({ name, email, password }) =>
  run(async () => {
    const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password)
    await saveProfile(user, name.trim())
    await updateProfile(user, { displayName: name.trim() }).catch(() => {}) // hanya pelengkap
    return { ok: true }
  })

export const signOut = () => run(() => fbSignOut(auth))

// Email yang tidak terdaftar tidak dibocorkan ke pengunjung.
export const sendReset = (email) =>
  run(async () => {
    try {
      await sendPasswordResetEmail(auth, email.trim())
    } catch (e) {
      if (e.code !== 'auth/user-not-found') throw e
    }
    return { ok: true }
  })

export const changePassword = (current, next) =>
  run(async () => {
    const { currentUser } = auth
    if (!currentUser) return { error: 'Sesi berakhir. Silakan masuk lagi.' }
    try {
      await reauthenticateWithCredential(currentUser, EmailAuthProvider.credential(currentUser.email, current))
    } catch (e) {
      if (['auth/invalid-credential', 'auth/wrong-password'].includes(e.code)) return { error: 'Password lama salah.', field: 'current' }
      throw e
    }
    await updatePassword(currentUser, next)
    return { ok: true }
  })

// ---- Data pengguna (admin) ----
export const watchUsers = (onChange, onError) =>
  onValue(
    ref(db, 'users'),
    (snap) => onChange(Object.entries(snap.val() || {}).map(([uid, v]) => toUser(uid, v))),
    (e) => onError(errorText(e)),
  )

// updates: { '<uid>/role': 'admin', ... } relatif terhadap users/
export const writeUsers = async (updates) => {
  try {
    await update(ref(db, 'users'), updates)
  } catch (e) {
    throw new Error(errorText(e), { cause: e })
  }
}
