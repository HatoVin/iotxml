import { useEffect, useState } from 'react'
import { onAuthChange, signInAs, signOut } from '../services/auth'
import { RoleContext } from './useRole'

// Pengguna yang sedang masuk. undefined = belum dicek, null = belum masuk.
export function RoleProvider({ children }) {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    const stop = onAuthChange(setUser)
    return () => {
      stop()
    }
  }, [])

  return (
    <RoleContext.Provider value={{ user, role: user?.role, signInAs, signOut }}>
      {children}
    </RoleContext.Provider>
  )
}
