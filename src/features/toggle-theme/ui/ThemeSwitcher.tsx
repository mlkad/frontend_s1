import { Moon, Sun } from 'lucide-react'
import { useTheme, type Theme } from '@/shared/lib/theme'
import { IconButton, Segmented } from '@/shared/ui'

const OPTIONS: ReadonlyArray<{ value: Theme; label: string }> = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()
  return <Segmented label="Theme" value={theme} options={OPTIONS} onChange={setTheme} />
}

export function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme()
  return (
    <IconButton label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'} onClick={toggleTheme}>
      {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
    </IconButton>
  )
}
