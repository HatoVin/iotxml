// Autentikasi demo. Akun diambil dari data pengguna (DataProvider), sesi disimpan di browser.
// Mode firebase memakai firebaseAuth.js; validasi form di bawah dipakai keduanya.

const SESSION_KEY = 'sos-session'

export const PASSWORD_MIN = 8

// Ditampilkan di kotak "Akun demo" pada halaman masuk.
export const DEMO_ACCOUNTS = [
  { username: 'admin', password: 'admin123', role: 'Admin', note: 'semua gelang' },
  { username: 'penanggap', password: 'penanggap123', role: 'Penanggap', note: 'wristband-01 & 02' },
  { username: 'penanggap2', password: 'penanggap123', role: 'Penanggap', note: 'wristband-03' },
]

const STATUS_ERROR = {
  pending: 'Akun ini masih menunggu persetujuan admin.',
  inactive: 'Akun ini dinonaktifkan. Hubungi admin.',
}

const norm = (s) => (s || '').trim().toLowerCase()

export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((s || '').trim())

export const findByLogin = (users, login) =>
  users.find((u) => norm(u.username) === norm(login) || norm(u.email) === norm(login))

export const findByEmail = (users, email) => users.find((u) => norm(u.email) === norm(email))

// { user } kalau benar, { error } kalau salah. Pesan sengaja sama untuk username dan password salah.
export function checkCredentials(users, login, password) {
  const user = findByLogin(users, login)
  if (!user || user.password !== password) {
    return { error: 'Username/email atau password salah.' }
  }
  if (user.status !== 'active') return { error: STATUS_ERROR[user.status] || 'Akun tidak aktif.' }
  return { user }
}

// ---- Penyimpanan di browser (semua dibungkus try/catch) ----
function read(storage, key) {
  try {
    return JSON.parse(storage.getItem(key))
  } catch {
    return null
  }
}
function write(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value))
  } catch {
    // mode privat / kuota penuh: sesi hanya bertahan di memori
  }
}
function drop(key) {
  try {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  } catch {
    // abaikan
  }
}

// "Ingat saya" → localStorage (tetap masuk setelah browser ditutup); selain itu sessionStorage.
export const readSession = () => read(localStorage, SESSION_KEY) || read(sessionStorage, SESSION_KEY)

export function writeSession(userId, remember) {
  drop(SESSION_KEY)
  write(remember ? localStorage : sessionStorage, SESSION_KEY, { userId, at: Date.now() })
}

export const clearSession = () => drop(SESSION_KEY)

// ---- Pendaftaran & reset password ----
export function validateRegistration(users, { name, email, password, confirm }) {
  const errors = {}
  if (!name.trim()) errors.name = 'Nama wajib diisi.'
  if (!isEmail(email)) errors.email = 'Format email tidak valid.'
  else if (findByEmail(users, email)) errors.email = 'Email ini sudah terdaftar.'
  Object.assign(errors, validatePassword({ password, confirm }))
  return errors
}

export function validatePassword({ password, confirm }) {
  const errors = {}
  if (password.length < PASSWORD_MIN) errors.password = `Password minimal ${PASSWORD_MIN} karakter.`
  if (confirm !== password) errors.confirm = 'Konfirmasi password tidak sama.'
  return errors
}

// Username dari bagian depan email, dibuat unik.
export function makeUsername(users, email) {
  const base = norm(email).split('@')[0].replace(/[^a-z0-9._-]/g, '') || 'pengguna'
  let name = base
  for (let i = 2; users.some((u) => norm(u.username) === name); i++) name = `${base}${i}`
  return name
}
