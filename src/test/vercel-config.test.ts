import config from '../../vercel.json'

const globalHeaders = (): Map<string, string> => {
  const rule = config.headers.find((h) => h.source === '/(.*)')
  return new Map(rule?.headers.map((h) => [h.key, h.value]))
}

describe('vercel.json', () => {
  it('envía las cabeceras de seguridad obligatorias', () => {
    const headers = globalHeaders()
    for (const key of ['X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy']) {
      expect(headers.get(key)).toBeTruthy()
    }
  })

  it('usa una CSP sin unsafe-inline en scripts y que impide el iframe', () => {
    const csp = globalHeaders().get('Content-Security-Policy') ?? ''
    const scriptSrc = csp.split(';').find((d) => d.trim().startsWith('script-src')) ?? ''
    expect(scriptSrc).not.toContain('unsafe-inline')
    expect(csp).toContain("frame-ancestors 'none'")
  })

  it('marca el reporte público como noindex', () => {
    const report = config.headers.find((h) => h.source === '/report/(.*)')
    expect(report?.headers).toContainEqual({ key: 'X-Robots-Tag', value: 'noindex, nofollow' })
  })

  it('envía /r/:slug a su función y el resto (salvo /api) a la SPA', () => {
    expect(config.rewrites).toContainEqual({ source: '/r/:slug', destination: '/api/r/:slug' })
    expect(config.rewrites.at(-1)?.destination).toBe('/index.html')
  })
})
