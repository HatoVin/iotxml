import { useState } from 'react'
import { FONTS } from './fonts'
import { ThemeContext } from './useTheme'

const root = document.documentElement

function remember(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Penyimpanan diblokir browser: pilihan tetap berlaku, hanya tidak diingat.
  }
}

// Tema terang/gelap dan font, disimpan di browser ini. Kelas/atribut awal dipasang skrip di
// index.html supaya tidak berkedip.
export function ThemeProvider({ children }) {
  const [dark, setDarkState] = useState(() => root.classList.contains('dark'))
  const [font, setFontState] = useState(() => (FONTS[root.dataset.font] ? root.dataset.font : 'figtree'))

  function setDark(next) {
    root.classList.toggle('dark', next)
    remember('sos-theme', next ? 'dark' : 'light')
    setDarkState(next)
  }

  function setFont(next) {
    const value = FONTS[next] ? next : 'figtree'
    if (value === 'figtree') delete root.dataset.font
    else root.dataset.font = value
    remember('sos-font', value)
    setFontState(value)
  }

  const value = { dark, toggle: () => setDark(!dark), setDark, font, setFont }
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
