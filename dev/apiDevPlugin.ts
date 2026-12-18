import type { IncomingMessage, ServerResponse } from 'node:http'
import { resolve } from 'node:path'
import { loadEnv, type Plugin } from 'vite'
import { listRoutes, matchRoute } from './routes.ts'

type Handler = (request: Request) => Promise<Response>

async function toRequest(req: IncomingMessage, url: URL): Promise<Request> {
  const chunks: Buffer[] = []
  if (req.method !== 'GET' && req.method !== 'HEAD') for await (const c of req) chunks.push(c as Buffer)
  const headers = new Headers()
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v)
  return new Request(url, { method: req.method ?? 'GET', headers, body: chunks.length ? Buffer.concat(chunks) : null })
}

async function send(res: ServerResponse, response: Response): Promise<void> {
  res.statusCode = response.status
  response.headers.forEach((v, k) => k !== 'set-cookie' && res.setHeader(k, v))
  const cookies = response.headers.getSetCookie()
  if (cookies.length) res.setHeader('set-cookie', cookies)
  res.end(Buffer.from(await response.arrayBuffer()))
}

/**
 * Sirve las funciones de `api/` en `vite dev` con el formato Request → Response,
 * igual que Vercel (incluida la reescritura `/r/:slug`). Solo en desarrollo.
 */
export function apiDevServer(): Plugin {
  return {
    name: 'api-dev-server',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.root, '')
      for (const [k, v] of Object.entries(env)) process.env[k] ??= v
      const apiDir = resolve(server.config.root, 'api')

      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
        const pathname = url.pathname.startsWith('/r/') ? `/api${url.pathname}` : url.pathname
        if (!pathname.startsWith('/api/')) return next()
        const match = matchRoute(listRoutes(apiDir), pathname)
        if (!match) {
          res.statusCode = 404
          return res.end()
        }
        for (const [k, v] of Object.entries(match.params)) url.searchParams.set(k, v)
        void (async () => {
          const mod = (await server.ssrLoadModule(match.file)) as Record<string, Handler | undefined>
          const fn = mod[req.method ?? 'GET']
          if (!fn) {
            res.statusCode = 405
            return res.end()
          }
          await send(res, await fn(await toRequest(req, url)))
        })().catch(next)
      })
    },
  }
}
