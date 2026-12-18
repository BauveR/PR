import { useTheme } from '@/app/theme/themeContext'
import { useContent } from '@/content/useContent'

/** Interruptor de modo oscuro (aria-pressed indica si está activo). */
export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  return (
    <button type="button" onClick={toggle} aria-pressed={dark}
      className="inline-flex items-center gap-2 rounded-control px-3 py-1.5 text-sm font-medium hover:bg-white/40 dark:hover:bg-white/10">
      <span aria-hidden="true" className="relative inline-block h-4 w-7 rounded-full bg-ink/20 dark:bg-paper/25">
        <span className={`absolute top-0.5 size-3 rounded-full bg-action transition-transform motion-reduce:transition-none ${dark ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
      </span>
      {useContent().layout.darkMode}
    </button>
  )
}
