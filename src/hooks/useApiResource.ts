import { useCallback, useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api'

export type ResourceState<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error'; error: unknown }

const LOADING = { status: 'loading' } as const

/** Carga un recurso GET de la API, con estado de carga/error y `reload()`. */
export function useApiResource<T>(path: string | null) {
  const [version, setVersion] = useState(0)
  const key = `${path ?? ''}#${version}`
  // El resultado se asocia a su petición: si cambia la clave, el estado vuelve a "cargando"
  const [result, setResult] = useState<{ key: string; state: ResourceState<T> } | null>(null)

  useEffect(() => {
    if (!path) return
    let active = true
    apiFetch<T>(path)
      .then((data) => active && setResult({ key, state: { status: 'ready', data } }))
      .catch((error: unknown) => active && setResult({ key, state: { status: 'error', error } }))
    return () => {
      active = false
    }
  }, [path, key])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const state: ResourceState<T> = result?.key === key ? result.state : LOADING
  return { state, reload }
}
