import { Route, Routes } from 'react-router-dom'
import RequireRole from './components/RequireRole'
import LoginPage from './pages/LoginPage'
import CaregiverLayout from './pages/CaregiverLayout'
import AdminLayout from './pages/admin/AdminLayout'

export default function App() {
  return (
    <Routes>
      <Route path="/masuk" element={<LoginPage />} />
      <Route
        path="/admin/*"
        element={
          <RequireRole role="admin">
            <AdminLayout />
          </RequireRole>
        }
      />
      <Route
        path="/*"
        element={
          <RequireRole role="caregiver">
            <CaregiverLayout />
          </RequireRole>
        }
      />
    </Routes>
  )
}
