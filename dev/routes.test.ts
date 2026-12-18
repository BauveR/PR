import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { listRoutes, matchRoute, toRoute } from './routes.ts'

describe('rutas de la API en desarrollo', () => {
  it('convierte archivos en rutas al estilo Vercel', () => {
    expect(toRoute('f', 'session.ts').pattern.test('/api/session')).toBe(true)
    expect(toRoute('f', 'clients/index.ts').pattern.test('/api/clients')).toBe(true)
    expect(toRoute('f', 'r/[slug].ts').params).toEqual(['slug'])
  })

  it('lista solo funciones (sin _lib, tests ni testkits) y prioriza rutas estáticas', () => {
    const dir = mkdtempSync(join(tmpdir(), 'pr-routes-'))
    for (const f of ['clients/index.ts', 'clients/[id].ts', 'clients/export.ts', '_lib/http.ts', 'session.test.ts', 'a.testkit.ts']) {
      mkdirSync(join(dir, f, '..'), { recursive: true })
      writeFileSync(join(dir, f), '')
    }
    const routes = listRoutes(dir)
    expect(routes).toHaveLength(3)
    expect(matchRoute(routes, '/api/clients/export')?.params).toEqual({})
    expect(matchRoute(routes, '/api/clients/abc123')).toEqual({ file: join(dir, 'clients/[id].ts'), params: { id: 'abc123' } })
    expect(matchRoute(routes, '/api/nada')).toBeNull()
    rmSync(dir, { recursive: true, force: true })
  })
})
