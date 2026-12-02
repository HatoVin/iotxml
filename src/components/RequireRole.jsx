import { Navigate } from 'react-router-dom'
import DashboardSkeleton from './DashboardSkeleton'
import { homeOf, useRole } from '../context/useRole'

// Mengarahkan pengguna sesuai peran. Ini hanya navigasi, bukan keamanan data;
// keamanan sesungguhnya nanti diatur di Firebase Rules.
export default function RequireRole({ role, children }) {
  const { user } = useRole()

  if (user === undefined) return <DashboardSkeleton />
  if (!user) return <Navigate to="/masuk" replace />
  if (user.role !== role) return <Navigate to={homeOf(user.role)} replace />
  return children
}
