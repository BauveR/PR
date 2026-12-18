import { readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

/** Rutas de las funciones de `api/`, con la misma convención de archivos que Vercel. */
export interface Route {
  file: string
  pattern: RegExp
  params: string[]
}

const isFunctionFile = (rel: string) =>
  rel.endsWith('.ts') && !/\.(test|testkit)\.ts$/.test(rel) && !rel.split('/').some((s) => s.startsWith('_'))

/** `clients/[id].ts` → `/api/clients/:id`. Las rutas estáticas van antes que las dinámicas. */
export function toRoute(file: string, rel: string): Route {
  const params: string[] = []
  const path = rel
    .replace(/\.ts$/, '')
    .replace(/(^|\/)index$/, '')
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      const param = /^\[(\w+)\]$/.exec(segment)?.[1]
      if (!param) return segment.replace(/[.*+?^${}()|\\]/g, '\\$&')
      params.push(param)
      return '([^/]+)'
    })
  return { file, params, pattern: new RegExp(`^/api${path.length ? `/${path.join('/')}` : ''}/?$`) }
}

export function listRoutes(apiDir: string): Route[] {
  return readdirSync(apiDir, { recursive: true, encoding: 'utf8' })
    .map((f) => f.split(sep).join('/'))
    .filter(isFunctionFile)
    .map((rel) => toRoute(join(apiDir, rel), relative(apiDir, join(apiDir, rel)).split(sep).join('/')))
    .sort((a, b) => a.params.length - b.params.length)
}

export function matchRoute(routes: Route[], pathname: string) {
  for (const route of routes) {
    const m = route.pattern.exec(pathname)
    if (m) return { file: route.file, params: Object.fromEntries(route.params.map((p, i) => [p, m[i + 1] ?? ''])) }
  }
  return null
}
