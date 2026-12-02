import { createContext, useContext } from 'react'

export const RoleContext = createContext(null)

// { user, role, signInAs, signOut }
export const useRole = () => useContext(RoleContext)

export const homeOf = (role) => (role === 'admin' ? '/admin' : '/')
