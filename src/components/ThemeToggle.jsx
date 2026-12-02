import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTheme } from '../context/useTheme'

export default function ThemeToggle({ className }) {
  const { dark, toggle } = useTheme()
  const label = dark ? 'Pakai tema terang' : 'Pakai tema gelap'

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      onClick={toggle}
      className={className}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  )
}
