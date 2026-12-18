import http from 'node:http'
import https from 'node:https'
import type { LookupFunction } from 'node:net'
import { assertSafeUrl, DEFAULT_PORTS, safeLookup, SsrfError } from './ssrf'

/** Fallo al obtener la página (timeout, estado, tipo de contenido, red...). */
export class FetchError extends Error {
  constructor(readonly reason: string) {
    super(reason)
    this.name = 'FetchError'
  }
}

export interface SafeGetOptions {
  timeoutMs?: number
  maxBytes?: number
  maxRedirects?: number
  lookup?: LookupFunction
  allowedPorts?: string[]
}

type Hop = { kind: 'redirect'; location: string } | { kind: 'body'; body: string }

function requestOnce(url: URL, lookup: LookupFunction, timeoutMs: number, maxBytes: number): Promise<Hop> {
  return new Promise((resolve, reject) => {
    const client = url.protocol === 'https:' ? https : http
    const headers = { 'user-agent': 'PRMonitorBot/1.0', accept: 'text/html,application/xhtml+xml' }
    const req = client.request(url, { method: 'GET', lookup, headers, agent: false }, (res) => {
      const status = res.statusCode ?? 0
      if (status >= 300 && status < 400 && res.headers.location) {
        res.resume()
        return resolve({ kind: 'redirect', location: res.headers.location })
      }
      if (status < 200 || status >= 300) return req.destroy(new FetchError('bad_status'))
      if (!/text\/html|application\/xhtml\+xml/i.test(res.headers['content-type'] ?? '')) {
        return req.destroy(new FetchError('unsupported_content'))
      }
      const chunks: Buffer[] = []
      let size = 0
      const done = () => resolve({ kind: 'body', body: Buffer.concat(chunks).subarray(0, maxBytes).toString('utf8') })
      res.on('data', (chunk: Buffer) => {
        chunks.push(chunk)
        size += chunk.length
        // Las etiquetas Open Graph están en el <head>: basta con el principio de la página
        if (size >= maxBytes) {
          done()
          req.destroy()
        }
      })
      res.on('end', done)
    })
    const timer = setTimeout(() => req.destroy(new FetchError('timeout')), timeoutMs)
    req.on('close', () => clearTimeout(timer))
    req.on('error', (e) => reject(e instanceof SsrfError || e instanceof FetchError ? e : new FetchError('network')))
    req.end()
  })
}

/** GET protegido contra SSRF: valida cada salto, limita tiempo total, tamaño y redirecciones. */
export async function safeGet(raw: string, options: SafeGetOptions = {}): Promise<{ url: string; body: string }> {
  const { timeoutMs = 5000, maxBytes = 1_000_000, maxRedirects = 3, lookup = safeLookup } = options
  const ports = options.allowedPorts ?? DEFAULT_PORTS
  const deadline = Date.now() + timeoutMs
  let url = assertSafeUrl(raw, ports)
  for (let redirects = 0; ; redirects++) {
    const remaining = deadline - Date.now()
    if (remaining <= 0) throw new FetchError('timeout')
    const hop = await requestOnce(url, lookup, remaining, maxBytes)
    if (hop.kind === 'body') return { url: url.toString(), body: hop.body }
    if (redirects >= maxRedirects) throw new FetchError('too_many_redirects')
    url = assertSafeUrl(new URL(hop.location, url).toString(), ports)
  }
}
