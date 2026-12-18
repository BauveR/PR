import type { Server } from 'node:http'
import { safeGet } from './safeGet'
import { SsrfError } from './ssrf'
import { loopbackLookup, startServer } from './localServer.testkit'

let server: Server
let base: string
let get: (path: string, extra?: Parameters<typeof safeGet>[1]) => ReturnType<typeof safeGet>
const hits: string[] = []

beforeAll(async () => {
  const started = await startServer((req, res) => {
    hits.push(req.url ?? '')
    const html = (body: string) => res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(body)
    if (req.url === '/ok') return html('<title>Hola</title>')
    if (req.url === '/redirect') return res.writeHead(302, { location: '/ok' }).end()
    if (req.url === '/loop') return res.writeHead(301, { location: '/loop' }).end()
    if (req.url === '/to-metadata') return res.writeHead(302, { location: 'http://169.254.169.254/latest/' }).end()
    if (req.url === '/to-ftp') return res.writeHead(302, { location: 'ftp://medio.example/' }).end()
    if (req.url === '/json') return res.writeHead(200, { 'content-type': 'application/json' }).end('{}')
    if (req.url === '/big') return html('<title>x</title>' + 'a'.repeat(50_000))
    if (req.url === '/slow') return // nunca responde
    res.writeHead(404).end()
  })
  server = started.server
  base = `http://noticias.example:${started.port}`
  get = (path, extra) => safeGet(`${base}${path}`, { lookup: loopbackLookup, allowedPorts: [started.port], ...extra })
})
afterAll(() => {
  server.closeAllConnections()
  server.close()
})

describe('safeGet', () => {
  it('descarga el HTML y sigue redirecciones devolviendo la URL final', async () => {
    expect(await get('/redirect')).toEqual({ url: `${base}/ok`, body: '<title>Hola</title>' })
  })

  it('limita el número de redirecciones', async () => {
    await expect(get('/loop', { maxRedirects: 2 })).rejects.toThrow('too_many_redirects')
  })

  it('valida cada redirección: nunca llega a metadatos de la nube ni a otros protocolos', async () => {
    await expect(get('/to-metadata')).rejects.toBeInstanceOf(SsrfError)
    await expect(get('/to-ftp')).rejects.toBeInstanceOf(SsrfError)
  })

  it('rechaza lo que no es HTML y los errores HTTP', async () => {
    await expect(get('/json')).rejects.toThrow('unsupported_content')
    await expect(get('/no-existe')).rejects.toThrow('bad_status')
  })

  it('corta la descarga al llegar al tamaño máximo', async () => {
    const { body } = await get('/big', { maxBytes: 1000 })
    expect(body.length).toBeLessThanOrEqual(1000)
    expect(body.startsWith('<title>x</title>')).toBe(true)
  })

  it('aborta si el servidor tarda demasiado', async () => {
    await expect(get('/slow', { timeoutMs: 150 })).rejects.toThrow('timeout')
  })

  it('sin el lookup de test, la guarda real bloquea la conexión a 127.0.0.1', async () => {
    const port = new URL(base).port
    await expect(safeGet(`http://localhost:${port}/ok`, { allowedPorts: [port] })).rejects.toBeInstanceOf(SsrfError)
    await expect(safeGet(`http://127.0.0.1:${port}/ok`, { allowedPorts: [port] })).rejects.toBeInstanceOf(SsrfError)
  })
})
