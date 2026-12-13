import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import ErrorPage from './ErrorPage'
import SessionLoading from './SessionLoading'
import { useAuth } from '../context/useAuth'

// Penjaga rute. Ini hanya navigasi, bukan keamanan data; keamanan data diatur
// di Firebase Rules (database.rules.json).
//   belum masuk        → beranda: ke /masuk, halaman lain: 401
//   penanggap ke admin → 403
//   admin ke halaman penanggap → /admin
export default function RequireRole({ role, children }) {
  const { user, ready } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  if (!ready) return <SessionLoading />
  if (!user) {
    if (pathname === '/') return <Navigate to="/masuk" replace />
    return <ErrorPage code={401} onLogin={() => navigate('/masuk', { state: { from: pathname } })} />
  }
  if (role === 'admin' && user.role !== 'admin') return <ErrorPage code={403} />
  if (role === 'caregiver' && user.role === 'admin') return <Navigate to="/admin" replace />
  return children
}
