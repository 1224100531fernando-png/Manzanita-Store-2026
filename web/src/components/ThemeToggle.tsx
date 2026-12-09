import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../theme/ThemeContext'

export function ThemeToggle({
  compact = false,
}: {
  compact?: boolean
}) {
  const { theme, toggleTheme } = useTheme()
  const dark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? 'Activar modo claro' : 'Activar modo oscuro'}
      title={dark ? 'Modo claro' : 'Modo oscuro'}
      className={`flex items-center justify-center gap-2 rounded-lg border border-line text-sm text-muted transition hover:bg-paper hover:text-ink ${
        compact ? 'p-2' : 'w-full px-3 py-2.5'
      }`}
    >
      {dark
        ? <Sun className="size-4 text-yellow-400" />
        : <Moon className="size-4" />}

      {!compact && (
        <span>{dark ? 'Modo claro' : 'Modo oscuro'}</span>
      )}
    </button>
  )
}
