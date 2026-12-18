import { FetchError } from './_lib/metadata/safeGet'
import { SsrfError } from './_lib/metadata/ssrf'
import { adminCookie, makeRequest, stubAuthEnv } from './_lib/request.testkit'
import { createMetadataHandlers } from './metadata'

const meta = { title: 'Acme abre oficina', outlet: 'Diario Ejemplo' }
const call = async (fetch: () => Promise<unknown>, body: unknown = { url: 'https://medio.example/n' }, auth = true) => {
  const { POST } = createMetadataHandlers({ fetch: vi.fn(fetch) as never })
  const cookie = auth ? await adminCookie() : undefined
  return POST(makeRequest('POST', '/api/metadata', { body, ...(cookie ? { cookie } : {}) }))
}

describe('/api/metadata', () => {
  beforeEach(stubAuthEnv)

  it('devuelve los metadatos de la noticia', async () => {
    const res = await call(async () => meta)
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual(meta)
  })

  it('exige sesión de administrador (no es un proxy abierto)', async () => {
    expect((await call(async () => meta, undefined, false)).status).toBe(401)
  })

  it('valida la URL con zod antes de pedir nada', async () => {
    const fetch = vi.fn()
    expect((await call(fetch, { url: 'file:///etc/passwd' })).status).toBe(400)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('responde 400 si la URL apunta a una red bloqueada y 502 si la página falla', async () => {
    const blocked = await call(() => Promise.reject(new SsrfError()))
    expect([blocked.status, await blocked.json()]).toEqual([400, { error: 'blocked_url' }])
    const failed = await call(() => Promise.reject(new FetchError('timeout')))
    expect([failed.status, await failed.json()]).toEqual([502, { error: 'fetch_failed' }])
  })

  it('cualquier otro error es un 500 genérico', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect((await call(() => Promise.reject(new Error('bug')))).status).toBe(500)
  })
})
