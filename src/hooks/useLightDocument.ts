import { useLayoutEffect } from 'react'

/**
 * Fuerza el tema claro mientras la página está montada (el reporte se lee e imprime en claro)
 * y devuelve el tema anterior al salir.
 */
export function useLightDocument(): void {
  useLayoutEffect(() => {
    const root = document.documentElement
    const wasDark = root.classList.contains('dark')
    root.classList.remove('dark')
    return () => {
      if (wasDark) root.classList.add('dark')
    }
  }, [])
}
