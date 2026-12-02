import { useState } from 'react'
import { ThemeContext } from './useTheme'

const root = document.documentElement

// Tema terang/gelap. Kelas awal dipasang skrip di index.html supaya tidak berkedip.
export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => root.classList.contains('dark'))

  function toggle() {
    const next = !dark
    root.classList.toggle('dark', next)
    try {
      localStorage.setItem('sos-theme', next ? 'dark' : 'light')
    } catch {
      // Penyimpanan diblokir browser: tema tetap berganti, hanya tidak diingat.
    }
    setDark(next)
  }

  return <ThemeContext.Provider value={{ dark, toggle }}>{children}</ThemeContext.Provider>
}
