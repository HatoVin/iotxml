// Sesi masuk sementara dengan data contoh.
// Bentuknya meniru Firebase Auth, jadi nanti cukup isi file ini yang diganti:
//   signInAs     → signInWithEmailAndPassword + baca users/<uid>
//   signOut      → signOut(auth)
//   onAuthChange → onAuthStateChanged(auth, ...)
import { demoUsers as dummyUsers } from '../data/mock/users'

const KEY = 'sos-demo-user'
const listeners = new Set()

function currentUser() {
  const user = dummyUsers.find((u) => u.id === sessionStorage.getItem(KEY))
  return user ? { id: user.id, name: user.name, role: user.role } : null
}

const notify = () => listeners.forEach((fn) => fn(currentUser()))

// Masuk sebagai pengguna contoh pertama dengan peran itu.
export async function signInAs(role) {
  const user = dummyUsers.find((u) => u.role === role)
  sessionStorage.setItem(KEY, user.id)
  notify()
}

export async function signOut() {
  sessionStorage.removeItem(KEY)
  notify()
}

// Memanggil fn dengan { id, name, role } atau null; mengembalikan fungsi berhenti.
export function onAuthChange(fn) {
  listeners.add(fn)
  fn(currentUser())
  return () => listeners.delete(fn)
}
