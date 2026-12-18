import { mockFetch } from '@/test/fetch'
import { ApiError, apiFetch } from './api'

describe('apiFetch', () => {
  it('envía JSON con la cookie de sesión y devuelve la respuesta', async () => {
    const fetchMock = mockFetch({ 'POST /api/x': (body) => ({ body: { echo: body } }) })
    expect(await apiFetch('/api/x', { method: 'POST', body: { a: 1 } })).toEqual({ echo: { a: 1 } })
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/x',
      expect.objectContaining({ credentials: 'same-origin', headers: { 'content-type': 'application/json' } }),
    )
  })

  it('devuelve undefined en respuestas 204', async () => {
    mockFetch({ 'DELETE /api/x': { status: 204 } })
    expect(await apiFetch('/api/x', { method: 'DELETE' })).toBeUndefined()
  })

  it('lanza ApiError con el código y los campos del servidor', async () => {
    mockFetch({ 'GET /api/x': { status: 400, body: { error: 'invalid_input', fields: { name: 'too_big' } } } })
    await expect(apiFetch('/api/x')).rejects.toMatchObject({ status: 400, code: 'invalid_input', fields: { name: 'too_big' } })
  })

  it('usa un código genérico si el error no trae JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>', { status: 502 })))
    const error = await apiFetch('/api/x').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 502, code: 'unknown_error' })
  })
})
