import { useState } from 'react'
import { THEMES } from './themes'
import { ThemeContext } from './useTheme'

const root = document.documentElement

function remember(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Penyimpanan diblokir browser: pilihan tetap berlaku, hanya tidak diingat.
  }
}

const readTheme = () => (root.classList.contains('dark') ? 'dark' : root.classList.contains('theme-palet') ? 'palet' : 'light')

function readLastLight() {
  try {
    return localStorage.getItem('sos-theme-light') === 'light' ? 'light' : 'palet'
  } catch {
    return 'palet'
  }
}

// Tema (Palet Hijau bawaan, Terang, Gelap), disimpan di browser ini.
// Kelas awal dipasang skrip di index.html supaya tidak berkedip.
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readTheme)
  // Tombol bulan/matahari di header: gelap ↔ tema terang terakhir (Palet atau Terang).
  const [lastLight, setLastLight] = useState(() => (readTheme() === 'dark' ? readLastLight() : readTheme()))

  function setTheme(next) {
    const value = THEMES[next] ? next : 'palet'
    root.classList.toggle('dark', value === 'dark')
    root.classList.toggle('theme-palet', value === 'palet')
    remember('sos-theme', value)
    if (value !== 'dark') {
      remember('sos-theme-light', value)
      setLastLight(value)
    }
    setThemeState(value)
  }

  const dark = theme === 'dark'
  const value = {
    theme,
    setTheme,
    dark,
    lastLight,
    toggle: () => setTheme(dark ? lastLight : 'dark'),
  }
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
