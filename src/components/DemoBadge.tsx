import { useContent } from '@/content/useContent'

/** Marca visible de datos de ejemplo (modo demo). */
export function DemoBadge() {
  return (
    <span className="inline-flex items-center rounded-full border border-amber-700/40 bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:border-amber-300/40 dark:bg-amber-950 dark:text-amber-100">
      {useContent().common.demoBadge}
    </span>
  )
}
