import { HttpError } from './http'

/**
 * Parámetro de ruta (`[id]`): Vercel y el servidor de desarrollo lo pasan en la query;
 * si no está, se toma el último segmento de la ruta.
 */
export function pathParam(request: Request, name: string): string {
  const url = new URL(request.url)
  const value = url.searchParams.get(name) ?? decodeURIComponent(url.pathname.split('/').filter(Boolean).at(-1) ?? '')
  if (!value) throw new HttpError(400, 'missing_param')
  return value
}
